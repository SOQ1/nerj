"""
H03 rose-gold hairline shelf: place the real shelf (cut out from the owner's photos, cleaned by
tools/clean_shelf.py) on ComfyUI-generated walls. No personal items: props are generated, unbranded.
Outputs site/img/products/H03-shelf(.webp/.jpg), -2, -3 and H03-shelf-cut.webp  (1216 x 832)
Usage: python -I tools/compose_h03.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageEnhance, ImageChops

ROOT = Path(__file__).resolve().parent.parent
CUT, SC, OUT = ROOT / "assets/src/cutouts", ROOT / "assets/src/scenes", ROOT / "site/img/products"
W, H = 1216, 832

SHOTS = [
    # out name,      shelf view, wall,                               width, centre(x,y), shadow(dx,dy), props
    ("H03-shelf",   5, "h03_bg_studio_s23_00001_.png", 760, (608, 350), (26, 44), False),
    ("H03-shelf-2", 4, "h03_bg_bath_s11_00001_.png",   720, (680, 400), (34, 46), True),
    ("H03-shelf-3", 3, "h03_bg_sage_s23_00001_.png",   680, (580, 400), (28, 46), False),
]


def load_shelf(n, width):
    im = Image.open(CUT / f"nerj_cut_shelf_{n}_front.png").convert("RGBA")
    im = im.crop(im.getchannel("A").getbbox())
    return im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)


def shadow(alpha, size, pos, d, blur=22, op=0.5):
    m = Image.new("L", size, 0)
    m.paste(alpha, (pos[0] + d[0], pos[1] + d[1]))
    m = m.filter(ImageFilter.GaussianBlur(blur)).point(lambda v: int(v * op))
    return m


def place(bg, obj, pos, d):
    sh = shadow(obj.getchannel("A"), bg.size, pos, d)
    dark = Image.new("RGBA", bg.size, (40, 30, 26, 255))
    bg = Image.composite(dark, bg, sh)
    bg.alpha_composite(obj, pos)
    return bg


def main():
    for name, view, wall, width, (cx, cy), d, props in SHOTS:
        bg = Image.open(SC / wall).convert("RGBA").resize((W, H), Image.LANCZOS)
        shelf = load_shelf(view, width)
        pos = (cx - shelf.width // 2, cy - shelf.height // 2)
        out = place(bg, shelf, pos, d)
        if props:
            p = Image.open(SC / "nerj_cut_h03_props_00001_.png").convert("RGBA")
            p = p.crop(p.getchannel("A").getbbox())
            ph = int(shelf.height * 0.40)
            p = p.resize((round(p.width * ph / p.height), ph), Image.LANCZOS)
            p = ImageEnhance.Brightness(p).enhance(0.93)
            lip_y = pos[1] + int(shelf.height * 0.75)          # front lip of the tray (front view)
            ppos = (pos[0] + int(shelf.width * 0.12), lip_y - ph + 8)
            out = place(out, p, ppos, (14, 10))
            # front lip back on top, so the props stand INSIDE the tray
            lip = shelf.copy()
            a = np.asarray(lip.getchannel("A")).copy(); a[: int(shelf.height * 0.705)] = 0
            lip.putalpha(Image.fromarray(a))
            out.alpha_composite(lip, pos)
        rgb = out.convert("RGB")
        rgb.save(OUT / f"{name}.webp", "WEBP", quality=88, method=6)
        rgb.save(OUT / f"{name}.jpg", "JPEG", quality=90)
        print("ok", name)
    cut = load_shelf(5, 900)
    cut.save(OUT / "H03-shelf-cut.webp", "WEBP", quality=90, method=6)


if __name__ == "__main__":
    main()
