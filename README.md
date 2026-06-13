# Mcla Tables

A handcrafted-table business website. Static HTML / CSS / JS — no build step,
deployed to Cloudflare on merge to `master`.

> Mcla Tables is a Mcla Bytes brand.

## Run locally

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## Structure

| File          | Purpose                                                            |
| ------------- | ------------------------------------------------------------------ |
| `index.html`  | Landing + shop (hero, product grid, filters, about, contact)       |
| `style.css`   | Design tokens, components, responsive breakpoints                  |
| `script.js`   | Mock catalog generator (seeded RNG), category filter, image fallback |
| `README.md`   | This file                                                          |

## Mock catalog

The product catalog is generated client-side from a seeded RNG (seed
`0x4D434C41` — ASCII "MCLA"), so the same assortment shows on every reload.
Prices are random INR within per-category ranges and formatted in the Indian
lakh grouping (e.g. `₹1,85,000`). Photos are hot-linked from Unsplash; if a
photo fails to load, a styled `◆` placeholder is shown in its place.

### Categories

Dining, Coffee, Side, Console, Study, Bar, Outdoor — 2–4 products each
(≈ 18–25 total), all with material, finish, rating, and a 40% chance of a
"Sale" badge with a strikethrough original price.

## Deploy

Merges to `master` auto-deploy via Cloudflare Pages / Workers.
