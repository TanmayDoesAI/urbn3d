"""The hills in and around a city, for one that is not flat -> public/data/CITY/hills.bin

  python tools/build_hills.py CITY WORK

The streets of the 3D view are flat. What rises above the plain is put on top of them: the heights come from the open terrain tiles on AWS
(SRTM and others), the plain is the lowest ground within some kilometres, and along the main roads the hills are cut through.
hills.bin: west, north, metres of a step, how many to the east and to the south (Int32), then the metres above the plain, one byte each,
or two (Uint16) where a hill is higher than 255 metres.
Run build_city.py again afterwards: it leaves out what would stand inside a hill.
"""

import base64
import io
import json
import math
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
import pyarrow.parquet as pq
import shapely
from PIL import Image, ImageDraw, ImageFilter

from city import read_city

TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium'
ZOOM = 12
AROUND = 6000  # metres outside of the city
STEP = 60  # metres
PLAIN = 2400  # metres in which the lowest ground is the plain
BEDS = 480  # metres: a river bed or a quarry narrower than this is not the plain
LEAST = 17  # metres above it are not a hill yet
TOWN = 48  # metres: a slope that a town has been built on stays flat up to here
CUT = 150  # metres: how wide a road cuts through
LAKE = 30000  # square metres: from this size on it has a flat shore
SHORE = 130  # metres
# for a city that is built on slopes itself ("hills": "slopes")
FULL = 8  # houses in a square: from here on it is a town, and not some farms
NEAR = 480  # metres in which the houses say where the streets are
FROM, TO = 14, 44  # metres above the streets: from here on it is a hill, and from there on as high as it is


def tile_x(lon):
    return (lon + 180) / 360 * 2**ZOOM


def tile_y(lat):
    return (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * 2**ZOOM


def elevation(city, work, xs, zs):
    """Metres above the sea at these places"""
    columns = np.array([tile_x(city.lon + x / city.metresPerLon) for x in xs])
    rows = np.array([tile_y(city.lat - z / city.metresPerLat) for z in zs])
    left, top = int(columns.min()), int(rows.min())
    names = [(x, y) for x in range(left, int(columns.max()) + 1) for y in range(top, int(rows.max()) + 1)]
    folder = work / 'terrain'
    folder.mkdir(parents=True, exist_ok=True)

    def fetch(name):
        path = folder / f'{ZOOM}_{name[0]}_{name[1]}.png'
        if not path.exists():
            with urllib.request.urlopen(f'{TILES}/{ZOOM}/{name[0]}/{name[1]}.png', timeout=40) as answer:
                path.write_bytes(answer.read())
        red, green, blue = np.moveaxis(np.asarray(Image.open(io.BytesIO(path.read_bytes())).convert('RGB'), float), 2, 0)
        return red * 256 + green + blue / 256 - 32768

    sheet = np.zeros(((int(rows.max()) - top + 1) * 256, (int(columns.max()) - left + 1) * 256))
    with ThreadPoolExecutor(4) as pool:
        for (x, y), metres in zip(names, pool.map(fetch, names), strict=True):
            sheet[(y - top) * 256 : (y - top + 1) * 256, (x - left) * 256 : (x - left + 1) * 256] = metres
    px, py = (columns - left) * 256, (rows - top) * 256
    i, j = np.clip(px.astype(int), 0, sheet.shape[1] - 2), np.clip(py.astype(int), 0, sheet.shape[0] - 2)
    fx, fy = px - i, (py - j)[:, None]
    upper, lower = (sheet[row][:, i] * (1 - fx) + sheet[row][:, i + 1] * fx for row in (j, j + 1))
    return upper * (1 - fy) + lower * fy


def lowest_around(ground, reach):
    """The lowest place in a square this many steps to each side, smoothed. River beds do not count"""
    beds = round(BEDS / STEP)
    padded = np.pad(ground, beds, mode='edge')
    ground = np.percentile(np.lib.stride_tricks.sliding_window_view(padded, (2 * beds + 1,) * 2)[:, :, ::2, ::2], 45, axis=(2, 3))
    for axis in (0, 1):
        padded = np.pad(ground, [(reach, reach) if a == axis else (0, 0) for a in (0, 1)], mode='edge')
        ground = np.lib.stride_tricks.sliding_window_view(padded, 2 * reach + 1, axis).min(-1)
    for axis in (0, 1, 0, 1):
        padded = np.pad(ground, [(reach, reach) if a == axis else (0, 0) for a in (0, 1)], mode='edge')
        ground = np.lib.stride_tricks.sliding_window_view(padded, 2 * reach + 1, axis).mean(-1)
    return ground


def smooth(sheet, metres):
    reach = round(3 * metres / STEP)
    bell = np.exp(-((np.arange(-reach, reach + 1) * STEP / metres) ** 2) / 2)
    for axis in (0, 1):
        padded = np.pad(sheet, [(reach, reach) if a == axis else (0, 0) for a in (0, 1)], mode='edge')
        sheet = np.apply_along_axis(np.convolve, axis, padded, bell / bell.sum(), 'valid')
    return sheet


def above_streets(city, work, ground, west, north):
    """Metres above the streets of the nearest houses, and above the lowest ground around where there are none"""
    box = pq.read_table(work / 'ov/building.parquet', columns=['bbox'])['bbox'].combine_chunks()
    lat, lon = ((box.field(f'{v}min').to_numpy() + box.field(f'{v}max').to_numpy()) / 2 for v in 'yx')
    x, z = city.to_metres(lat, lon)
    i, j = np.round((z - north) / STEP).astype(int), np.round((x - west) / STEP).astype(int)
    known = (i >= 0) & (j >= 0) & (i < ground.shape[0]) & (j < ground.shape[1])
    houses = np.zeros(ground.shape)
    np.add.at(houses, (i[known], j[known]), 1)
    # outside of the city, where no houses are known, it goes on as at its edge
    out = AROUND // STEP
    inside = (slice(out, -out),) * 2
    town = np.clip(houses[inside] / FULL - 0.25, 0, 1)
    near = smooth(town, NEAR)
    streets, share = smooth(ground[inside] * town, NEAR) / np.maximum(near, 1e-6), np.clip(near / 0.2, 0, 1)
    streets, share = (np.pad(sheet, out, mode='edge') for sheet in (streets, share))
    rise = ground - lowest_around(ground, round(PLAIN / STEP)) * (1 - share) - streets * share
    return rise * np.clip((rise - FROM) / (TO - FROM), 0, 1)


def aside(city, work, west, north, shape):
    """0 on a main road and on water, 1 away from them"""
    numbers = np.fromfile(city.data / 'roads.bin', '<i2')
    sheet = Image.new('L', (shape[1] * 4, shape[0] * 4), 0)
    pen, at = ImageDraw.Draw(sheet), 0
    while at < len(numbers):
        count = numbers[at + 1]
        points = numbers[at + 2 : at + 2 + count * 2].reshape(-1, 2) * 2.0
        pen.line([((x - west) / STEP * 4, (z - north) / STEP * 4) for x, z in points], fill=255, width=round(CUT / STEP * 4))
        at += 2 + count * 2
    for sheet_of_water in shapely.get_parts(shapely.from_wkb(pq.read_table(work / 'ov/wide_water.parquet', columns=['geometry'])['geometry'].to_pylist())):
        if shapely.get_type_id(sheet_of_water) == 3:
            shore = [city.to_metres(lat, lon) for lon, lat in sheet_of_water.exterior.coords]
            shore = [((x - west) / STEP * 4, (z - north) / STEP * 4) for x, z in shore]
            pen.polygon(shore, fill=255)
            if shapely.area(sheet_of_water) * city.metresPerLon * city.metresPerLat > LAKE:
                pen.line(shore, fill=255, width=round(SHORE / STEP * 4))
    soft = sheet.filter(ImageFilter.GaussianBlur(4)).resize((shape[1], shape[0]), Image.BOX)
    return 1 - np.asarray(soft, float) / 255


def town(city, xs, zs):
    """How much is built there, from 0 to 1"""
    known = json.loads((city.data / 'base.json').read_text())['density']
    built = np.frombuffer(base64.b64decode(known['d']), np.uint8).reshape(known['nz'], known['nx'])
    sheet = np.pad(np.asarray(Image.fromarray(built).filter(ImageFilter.GaussianBlur(1.6)), float) / 255, 1)
    i, j = (np.clip(np.floor((v - start) / known['size']).astype(int) + 1, 0, n + 1) for v, start, n in ((xs, known['x0'], known['nx']), (zs, known['z0'], known['nz'])))
    return sheet[j][:, i]


def main():
    city, work = read_city(sys.argv[1]), Path(sys.argv[2])
    west, north = city.west - AROUND, city.north - AROUND
    xs, zs = np.arange(west, city.east + AROUND + 1, STEP), np.arange(north, city.south + AROUND + 1, STEP)
    ground = elevation(city, work, xs, zs)
    own = json.loads((city.folder / 'build.json').read_text(encoding='utf-8'))
    if own['hills'] == 'slopes':
        rise = above_streets(city, work, ground, west, north)
    else:
        rise = ground - lowest_around(ground, round(PLAIN / STEP)) - LEAST - TOWN * town(city, xs, zs)
    hills = np.maximum(rise, 0) * aside(city, work, west, north, rise.shape)
    # a few squares alone are a rubbish heap or a mistake
    high = Image.fromarray((np.clip(rise / 40, 0, 1) * 255).astype(np.uint8))
    hills *= np.clip((np.asarray(high.filter(ImageFilter.GaussianBlur(6)), float) / 255 - 0.03) / 0.09, 0, 1)
    # a terrace for a palace: its middle, width, depth, direction and height
    x, z = np.meshgrid(xs, zs)
    for px, pz, wide, deep, angle, metres in own.get('terraces', []):
        along, across = (x - px) * math.cos(angle) + (z - pz) * math.sin(angle), (z - pz) * math.cos(angle) - (x - px) * math.sin(angle)
        away = np.hypot(np.maximum(np.abs(along) - wide / 2, 0), np.maximum(np.abs(across) - deep / 2, 0))
        share = np.clip(1 - away / 110, 0, 1)
        hills = hills * (1 - share) + metres * share
    # not at the edge of the picture
    edge = np.minimum.outer(np.minimum(np.arange(len(zs)), np.arange(len(zs))[::-1]), np.full(len(xs), 99))
    edge = np.minimum(edge, np.minimum(np.arange(len(xs)), np.arange(len(xs))[::-1])[None])
    hills *= np.clip(edge / 25, 0, 1)
    hills = np.where(hills < 1.5, 0, hills).round()
    hills = hills.astype(np.uint8 if hills.max() < 256 else '<u2')
    head = np.array([west, north, STEP, len(xs), len(zs)], '<i4')
    (city.data / 'hills.bin').write_bytes(head.tobytes() + hills.tobytes())
    print(f'{(hills > 0).mean():.0%} of the area is hills, the highest {hills.max()} m, {np.count_nonzero(hills)} squares')


if __name__ == '__main__':
    main()
