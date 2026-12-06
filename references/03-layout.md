# 03 — Layout

## The rail

Every surface that holds content has a 40px rail at the top and, if it has actions, a 40px rail at the bottom.

```
┌──────────────────────────────┐
│ rail 40px: icon + label      │
├──────────────────────────────┤
│ content, padding 24px        │
│                              │
├──────────────────────────────┤
│ rail 40px: actions           │
└──────────────────────────────┘
```

Two different numbers, two different jobs: the **rail is 40px tall**; the **body padding is 24px**. They do not contradict — a panel is `grid-template-rows: 40px 1fr auto`, and the body inside adds its own 24px. iirose does exactly this (`contentItemContent { top:40px; bottom:40px }` with 24px inner padding), which is why its panels line up across screens.

## Page shell

```css
.shell {
  width: min(100% - 2 * var(--gutter), var(--content));
  margin-inline: auto;
}
```

| Breakpoint | Token | Gutter | Content | Display |
|---|---|---|---|---|
| > 1080px | `--gutter` | 48px | 980px (1200 gallery) | 64px |
| 720–1080px | `--gutter-md` | 24px | fluid | 40px |
| < 720px | `--gutter-sm` | 20px | fluid | 32–40px |

The gutter only shrinks at a breakpoint, never grows: 48 → 24 → 20. A *negative* jump (48 → 20 between 720 and 721) is a bug — that is why the middle band exists.

Section spacing 80px; within a section 40px; within a group 24px.

## Background composition

Three layers:

1. **Material** — either a photograph (wood, concrete, paper) **or a procedural texture**. Both are darkened to 8–15% brightness. A photograph is `object-fit: cover`; a procedural texture is a small tiled SVG.
2. **Scrim** — flat `#000` at 65–85% (noir) or the paper colour at 55–65%. This is what turns an image into a surface.
3. **Light falloff** — one radial gradient, top-left, `rgba(255,255,255,.04–.07)` → transparent, 60% radius. Optional.

```css
.backdrop { position: fixed; inset: 0; z-index: -1; overflow: hidden; }
.backdrop img { width: 100%; height: 100%; object-fit: cover; filter: saturate(.6) brightness(.35); }
.backdrop::after { content: ""; position: absolute; inset: 0; background: radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,.05), transparent 60%); }
```

**Important:** if `body` has an opaque background, a `z-index:-1` fixed layer is painted *behind* it and disappears. Keep `html` as the colour carrier and leave `body` transparent when you use a backdrop layer.

### Procedural material (no photograph needed)

An SVG turbulence tile reads as brushed wood / concrete and has no licensing problem. Two octaves of `feTurbulence` with an anisotropic frequency (very low in x, higher in y) plus a colour matrix:

```html
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200">
  <filter id="w" x="0" y="0" width="100%" height="100%">
    <feTurbulence type="fractalNoise" baseFrequency="0.006 0.16" numOctaves="5" seed="11" stitchTiles="stitch"/>
    <feColorMatrix type="matrix" values="0 0 0 0 0.42  0 0 0 0 0.36  0 0 0 0 0.30  1 0 0 0 0"/>
  </filter>
  <rect width="1200" height="1200" filter="url(#w)"/>
</svg>
```

Place it as `background-image` at `opacity: .2` over black, or darken the colour matrix. The result is a material that never repeats visibly and cannot be mistaken for a mesh gradient.

## Grid

12 columns, 24px gutter, content 980/1200.

| Span | Use |
|---|---|
| 12 | hero statement, full-width image |
| 7 / 5 | text + meta |
| 8 / 4 | list + sidebar |
| 6 / 6 | two equal cards |
| 4 / 4 / 4 | three cards — maximum card count in a row |

Cards never go four-across at 980px; if you need four, the content is a list, not cards.

## Density

- Line-height 1.7 for body on black: tight text vibrates.
- Minimum 40% empty space in any hero.
- Maximum 3 levels of nesting visible at once.
- Lists: 40px rows for labels, 64–80px for title + meta.

## Z-index scale

```
0    page
10   sticky header
20   floating rail (theme switch, dock)
30   dropdown / menu
40   modal scrim
50   modal / panel
60   toast
```

Never `z-index: 9999`.

## Responsive

- Breakpoints: 720px and 1080px, nothing else.
- < 720: single column, gutter 20, display 32–40, cards become rows.
- Hover is a capability, not a width: put hover styles inside `@media (hover: hover)`; on touch, rely on `:active` and visible hairline states.
- Never scale body type with `vw`; `clamp(32px, 6vw, 64px)` is allowed for the display line only, and never below 32px.
- Minimum tap target 40×40px.

## Motion + layout together

- A panel that pushes content reflows by 40px (rail) or 80px (rail + gutter) and may animate its width/height — the one layout exception, used only by status rails.
- A panel that overlays uses transform and does not reflow the page.
- Sticky headers translate out by their own height, 250ms, on scroll down; back on scroll up. Never shrink them.
