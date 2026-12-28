"""The measures of a city for the scripts: cities/CITY/city.json, the same file the site reads."""

import json
from pathlib import Path

import numpy as np

ROOT = Path(__file__).parent.parent


class City:
    def __init__(self, id):
        self.id = id
        self.folder = ROOT / 'cities' / id
        self.data = ROOT / 'public/data' / id
        for key, value in json.loads((self.folder / 'city.json').read_text(encoding='utf-8')).items():
            setattr(self, key, value)
        i, j, nx, nz = self.squares  # squares of 1 km
        self.west, self.north, self.east, self.south = i * 1000, j * 1000, (i + nx) * 1000, (j + nz) * 1000

    def to_metres(self, lat, lon):
        """x to the east, z to the south of the middle of the city"""
        return (lon - self.lon) * self.metresPerLon, -(lat - self.lat) * self.metresPerLat

    def to_degrees(self, x, z):
        return self.lat - z / self.metresPerLat, self.lon + x / self.metresPerLon

    def contains(self, x, z):
        return self.west < x < self.east and self.north < z < self.south

    def longest_part(self, places):
        """Of a line that leaves the city: from where to where the most places in a row lie inside, as a slice"""
        best, start = slice(0, 0), 0
        for i, place in enumerate([*places, None]):
            if place and self.contains(*place):
                continue
            if i - start > best.stop - best.start:
                best = slice(start, i)
            start = i + 1
        return best


class Hills:
    """hills.bin of build_hills.py. Flat where a city has none"""

    def __init__(self, city):
        path = city.data / 'hills.bin'
        self.bytes = path.read_bytes() if path.exists() else None

    def over(self, x, z, metres):
        """At which of these places the hill is higher than so many metres"""
        x, z = np.asarray(x), np.asarray(z)
        if not self.bytes:
            return np.zeros(x.shape, bool)
        west, north, step, nx, nz = np.frombuffer(self.bytes[:20], '<i4')
        high = np.frombuffer(self.bytes[20:], np.uint8 if len(self.bytes) - 20 == nx * nz else '<u2').reshape(nz, nx)
        return high[np.clip(((z - north) / step).round().astype(int), 0, nz - 1), np.clip(((x - west) / step).round().astype(int), 0, nx - 1)] > metres


def read_city(id):
    return City(id)


def believable(heights, floors, names=None, wrong=()):
    """The heights of the map in metres, NaN for those that cannot be: a high house with more than 6 metres to each floor, which are often feet,
    and houses whose name is in "wrongHeights" of build.json"""
    heights, floors = (np.array([value or np.nan for value in column], float) for column in (heights, floors))
    is_wrong = (heights > 30) & (heights > 6 * floors)
    if wrong:
        is_wrong |= np.array([(name or {}).get('primary') in wrong for name in names])
    return np.where(is_wrong, np.nan, heights)
