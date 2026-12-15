"""H03 shelf cutouts: remove wall that shows through the towel slot, then warm the colour to rose gold.
Wall = bright, low-saturation pixels in the lower band (the rose-gold metal is always saturated).
Writes assets/src/cutouts/nerj_cut_shelf_<n>_clean.png
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
CUT = Path(__file__).resolve().parent.parent / "assets" / "src" / "cutouts"
for n in (3, 4, 5, 6):
    im = np.asarray(Image.open(CUT / f"nerj_cut_shelf_{n}_00001_.png").convert("RGBA")).astype(np.float32)
    rgb, a = im[..., :3], im[..., 3]
    mx, mn = rgb.max(-1), rgb.min(-1)
    sat = (mx - mn) / np.maximum(mx, 1)
    ys, xs = np.nonzero(a > 10); y0, y1 = ys.min(), ys.max()
    band = np.zeros_like(a, bool); band[int(y0 + .55 * (y1 - y0)):, :] = True
    bg = band & (sat < .16) & (mx > 70) & (a > 10)
    bg = ndimage.binary_opening(bg, iterations=1)
    lab, k = ndimage.label(bg); sizes = ndimage.sum(bg, lab, range(1, k + 1))
    bg = np.isin(lab, 1 + np.nonzero(sizes >= 150)[0])
    bg = ndimage.binary_dilation(ndimage.binary_closing(bg, iterations=2), iterations=2)
    m = np.asarray(Image.fromarray((bg * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1)), np.float32) / 255
    im[..., 3] = a * (1 - m)
    # rose-gold grade: lift, warm, a touch of pink
    g = rgb / 255
    g = np.clip(g * 1.18, 0, 1) ** 0.9
    g = g * np.array([1.07, 0.97, 0.93])
    im[..., :3] = np.clip(g * 255, 0, 255)
    Image.fromarray(im.astype(np.uint8)).save(CUT / f"nerj_cut_shelf_{n}_clean.png")
    print("ok", n, f"removed {bg[a > 10].mean() * 100:.1f}%")
