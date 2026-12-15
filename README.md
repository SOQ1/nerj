# SOQ - Нэрж Гэр Ахуй: online shop (menu style)

Full plan, design system, motion plan and growth strategy are in **[PLAN.md](PLAN.md)**.

## Product codes
| Code | Product |
|---|---|
| H01 | Угаалтуурын савангийн тавиур |
| H02 | Хананы савангийн тавиур |
| H03 | Алчуурын хөндлөвчтэй хананы тавиур (rose gold hairline) |
| T01–T03 | Тоглоом (тун удахгүй): 3D пазл, хутга фиджет, гэр пазл |
| C01 | Банхар хананы пано |
| C02 | Морь хананы пано |
| C03 | "Анхаар! Нохойтой" самбар |

**H** = Гэр ахуй, **T** = Тоглоом, **C** = Захиалгат. Image files (`site/img/products/H01-…`) and FB posts (`marketing/posts/H01-…`) start with the code.
Direct link to any product: `https://sodoo-tx.github.io/soq-nerj/#H02`. Customers can also type the code in the site's search box.
New product: give it the next free code in `products.js` (for example `H04`) and name its image `H04-<name>` in `tools/standardize.py`.

## Folder map
| Path | What |
|---|---|
| `site/` | **The website.** Upload this folder as is. |
| `site/js/products.js` | **Edit products, prices, labels, phone, FB links here.** |
| `site/fb/templates.html` | Facebook post designer (6 templates, 1080×1080 / 1080×1350) |
| `marketing/fb-captions.md` | 30-day posting calendar + Mongolian captions |
| `marketing/posts/` | Ready-to-post PNGs (regenerate with `tools/export_posts.ps1`) |
| `tools/comfy/` | ComfyUI workflows: background removal (BiRefNet) + dark studio backdrop (Z-Image-Turbo) |
| `tools/standardize.py` | Puts every product into the standard 1216×832 dark studio format |
| `assets/src/` | Source cutouts, backdrop, preview sheets (not uploaded) |

## Preview locally
```powershell
python -m http.server 5173 --directory site
```
Open http://localhost:5173. Open http://localhost:5173/fb/templates.html for the post designer.

## Publish (GitHub Pages)
Repo: https://github.com/sodoo-tx/soq-nerj
1. One-time: on GitHub open the repo, go to **Settings → Pages → Source**, and choose **GitHub Actions**.
2. Every `git push` to `main` publishes `site/` automatically (`.github/workflows/pages.yml`).
3. Live at **https://sodoo-tx.github.io/soq-nerj/**
4. Product links for FB posts look like `https://sodoo-tx.github.io/soq-nerj/#H02`
5. After you change CSS/JS, bump `?v=` in `site/index.html` so phones load the new version.

## Add a new product
1. Put the render in ComfyUI `input`. Copy `tools/comfy/cutout_template.json`, replace `__IMAGE__` and `__PREFIX__`, then run it.
2. Copy the output PNG into `assets/src/cutouts/` and add it to `JOBS` in `tools/standardize.py`.
3. Optional: if holes still show the old photo background, run `tools/clean_holes.py` (or a product-specific cleaner like `tools/clean_wall_dish.py`).
4. Run `python -I tools/standardize.py` to create `site/img/products/<slug>.webp`, `-cut.webp` and `.jpg`.
5. Copy a product block in `site/js/products.js`, give it a new `code`, and edit it.

## Fonts (temporary switcher)
The `Aa` button (bottom right) switches between IRINA / ISOCPEUR / QUADRAT. When you decide, delete the other
`html[data-font=…]` rules in `site/css/style.css`, the `fonts` list in `products.js` and the `.font-switch` block in `index.html`.
⚠ Check that the Mogul / ISOCPEUR MON font licenses allow web embedding before going public.
