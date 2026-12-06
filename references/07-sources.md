# 07 — Sources and evidence

## What was measured, and how

| Finding | Evidence |
|---|---|
| Single global ease | `* { transition-timing-function: cubic-bezier(.19,1,.22,1) !important }` in the inline stylesheet of `iirose.com/messages.html` |
| Duration scale + global speed | `speed50 … speed5000` tokens multiplied by `speedRatio` (default .5), speed stored in the `speed` cookie |
| Elevation family | 24 occurrences of `box-shadow: 0 0 1px rgba(0,0,0,.12), 0 1px 1px rgba(0,0,0,.24)` plus the N = .5/2/3/4 variants |
| Surface ramp | `#000` ×69, `#101010`, `#202020`, `#303030`, `#404040`, `#505050` |
| Ink ladder | `rgba(255,255,255,.75)`, `.5`, `.35`, icon `.7` |
| 40px rails | `.panelHolderItem` header/footer `height:40px`, `contentItemContent { top:40px; bottom:40px }` |
| Square avatars / chips | `.row__face` 32px, gender chips 1px outline at 12px radius |
| Custom cursors | `images/cursor/*.cur` declared on `body`, buttons and inputs |
| Theme by resource prefix | `theme = ""` vs `"theme/"`, cookie `0=light 1=dark 2=by-time(17–6) 3=system` |
| Foreground derivation | `darkOrLight(rgbSum > 382)`, `getDLColor` pushes channel sum to 665 / 340 |
| 3D panel cube | `perspective = (w+h)/4`, `translateZ(w/2) rotateX(±90deg)`, `preserve-3d` |
| Text-on-image stroke | four-way 1px `text-shadow` plus a soft halo |
| Weather loop | sakura/snow, 9–14px particles, three superimposed animations, ≤ 8% opacity |

## Sources

- https://iirose.com/ — shell page (inline packed bootstrap)
- https://iirose.com/messages.html — main application (single file, ~2.3 MB unpacked)
- https://iirose.com/i.html — login surface
- https://iirose-plugins.github.io/iirose-plugins-docs/ — plugin docs (VitePress)
- https://github.com/iirose-plugins — Koishi adapters and plugins (unrelated to the page-side JS injection)
- https://iirose.com/work/lab/win/iirose/latest.yml — official Windows client update feed (Electron 0.1.3)

## Method note

The site ships hand-written JavaScript with no build step and a custom module loader, so the design system had to be recovered from the shipped CSS and the DOM it produces rather than from source. Values above were counted from the stylesheet and cross-checked against a live screenshot of the official desktop client.

## Copyright

This repository is a **study**. The name "iirose", the site, its artwork, wallpapers, cursors, audio and fonts belong to their respective owners. Nothing here is an official iirose project, and no affiliation is claimed.

- Code and prose in this repository: MIT (see `LICENSE`).
- Reference screenshots under `assets/`: included solely to document the visual analysis, at reduced fidelity, with attribution. They are **not** licensed for reuse.
- If you are a rights holder and want something removed, open an issue and it will be deleted promptly.

Learn the discipline, not the assets.
