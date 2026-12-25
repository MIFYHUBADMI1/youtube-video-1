"""Normalise every supplied still into a 1920x1080 plate.

Sources live in assets/img (any size, any aspect); the renderer only ever
reads assets/plate. Re-run after dropping in new art.
"""

import glob
import os

from PIL import Image, ImageFilter

SRC = 'assets/img'
DST = 'assets/plate'
W, H = 1920, 1080


def plate(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    if w / h > W / H:
        nw = int(h * W / H)
        box = ((w - nw) // 2, 0, (w - nw) // 2 + nw, h)
    else:
        nh = int(w / (W / H))
        box = (0, (h - nh) // 2, w, (h - nh) // 2 + nh)
    im = im.crop(box).resize((W, H), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=85, threshold=2))


def main():
    os.makedirs(DST, exist_ok=True)
    for path in sorted(glob.glob(os.path.join(SRC, '*.*'))):
        out = os.path.join(DST, os.path.splitext(os.path.basename(path))[0] + '.jpg')
        plate(path).save(out, quality=93, subsampling=0)
        print(f'{out}  {os.path.getsize(out) // 1024} KB')


if __name__ == '__main__':
    main()
