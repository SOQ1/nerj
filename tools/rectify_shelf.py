"""Straighten H03 shelf cutouts to a front view.
The 4 screw holes on the back panel are a true rectangle (front photo shelf_5: ~4.95 : 1).
A perspective (homography) transform maps each view's holes onto that rectangle.
Writes assets/src/cutouts/nerj_cut_shelf_<n>_front.png
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
CUT = Path(__file__).resolve().parent.parent / "assets/src/cutouts"
HOLES = {  # TL, TR, BL, BR  (pixels in nerj_cut_shelf_<n>_clean.png)
    3: [(391, 272), (1413, 426), (384, 567), (1406, 621)],
    4: [(430, 426), (1485, 522), (418, 742), (1459, 724)],
    5: [(387, 500), (1632, 501), (388, 742), (1618, 759)],
}
RW, RH = 1240, 250            # hole rectangle in the output (from the front photo)
OW, OH, OX, OY = 1700, 900, 230, 200   # output canvas and where the rectangle's TL sits


def coeffs(dst, src):
    # PIL wants the map output(x,y) -> input; solve 8 unknowns
    A, b = [], []
    for (x, y), (u, v) in zip(dst, src):
        A += [[x, y, 1, 0, 0, 0, -u * x, -u * y], [0, 0, 0, x, y, 1, -v * x, -v * y]]
        b += [u, v]
    return np.linalg.solve(np.array(A, float), np.array(b, float)).tolist()


def smooth_panel(im):
    """Rebuild the flat back panel (it is a plain rectangle in the front view), which removes
    reflections: smooth rose-gold gradient x real hairline texture, original screw holes kept."""
    a = np.asarray(im).astype(np.float32)
    rgb, al = a[..., :3], a[..., 3]
    x0, x1, y0, y1 = OX - 30, OX + RW + 26, OY - 34, OY + RH + 152   # panel area (from the front photo)
    L = rgb.mean(-1) + 1
    # hairline texture: vertical lines -> ratio of the image to a sideways blur, taken from a clean strip
    tex = L / ndimage.gaussian_filter(L, (0.8, 7))
    strip = np.median(tex[OY + 40:OY + 110, x0:x1], axis=0)            # one row of hairline
    rng = np.random.default_rng(1)
    hair = np.tile(strip, (y1 - y0, 1)) * (1 + rng.normal(0, .012, (y1 - y0, x1 - x0)))
    hair = ndimage.gaussian_filter(hair, (6, 0))                         # lines run vertically
    hair = 1 + (hair - 1) * 1.15
    # smooth light: panel median colour, soft vertical + horizontal falloff
    col = np.median(rgb[y0:y1, x0:x1][al[y0:y1, x0:x1] > 250], axis=0)
    yy, xx = np.mgrid[0:1:complex(y1 - y0), 0:1:complex(x1 - x0)]
    light = (0.92 + 0.16 * np.sin(np.pi * np.clip(yy * 1.1, 0, 1))) * (0.95 + 0.07 * np.sin(np.pi * xx)) - 0.10 * np.exp(-yy * 18)
    panel = col[None, None, :] * (light * hair)[..., None]
    # keep the original screw holes: they sit exactly on the rectangle corners
    yy2, xx2 = np.mgrid[y0:y1, x0:x1]
    keep = np.zeros((y1 - y0, x1 - x0), bool)
    for hx, hy in [(OX, OY), (OX + RW, OY), (OX, OY + RH), (OX + RW, OY + RH)]:
        keep |= (xx2 - hx) ** 2 + (yy2 - hy) ** 2 < 15 ** 2
    w = np.zeros((y1 - y0, x1 - x0)); w[10:-10, 10:-10] = 1
    w = ndimage.gaussian_filter(w, 6) * (al[y0:y1, x0:x1] > 250)
    w = w * (1 - ndimage.gaussian_filter(keep.astype(float), 2))
    a[y0:y1, x0:x1, :3] = rgb[y0:y1, x0:x1] * (1 - w[..., None]) + np.clip(panel, 0, 255) * w[..., None]
    return Image.fromarray(a.astype(np.uint8))


for n, src in HOLES.items():
    im = Image.open(CUT / f"nerj_cut_shelf_{n}_clean.png").convert("RGBA")
    dst = [(OX, OY), (OX + RW, OY), (OX, OY + RH), (OX + RW, OY + RH)]
    out = im.transform((OW, OH), Image.PERSPECTIVE, coeffs(dst, src), Image.BICUBIC)
    out = smooth_panel(out)
    out = out.crop(out.getchannel("A").getbbox())
    out.save(CUT / f"nerj_cut_shelf_{n}_front.png")
    print("ok", n, out.size)
