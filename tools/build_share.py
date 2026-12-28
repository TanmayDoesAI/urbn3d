"""The picture that is shown with a link to a city, from its opening picture

  python tools/build_share.py CITY…

cities/CITY/pictures/day.webp -> public/share/CITY.jpg
"""
import sys
from pathlib import Path

from PIL import Image

SHARED = (1200, 630)


def cut(picture, size):
    """The middle of the picture in this shape"""
    width, height = picture.size
    share = max(size[0] / width, size[1] / height)
    wide, high = size[0] / share, size[1] / share
    left, top = (width - wide) / 2, (height - high) / 2
    return picture.resize(size, Image.LANCZOS, (left, top, left + wide, top + high))


for city in sys.argv[1:]:
    folder, shared = Path('cities') / city / 'pictures', Path('public/share')
    shared.mkdir(exist_ok=True)
    cut(Image.open(folder / 'day.webp').convert('RGB'), SHARED).save(shared / f'{city}.jpg', quality=82, optimize=True, progressive=True)
    print(city)
