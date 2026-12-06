# 03 — Layout

## The rail

Every surface that holds content has a 40px rail at the top and, if it has actions, a 40px rail at the bottom.

```
┌──────────────────────────────┐
│ rail 40px: icon + label      │
├──────────────────────────────┤
│ content                      │
│                              │
├──────────────────────────────┤
│ rail 40px: actions           │
└──────────────────────────────┘
```

The rail is what makes a page look engineered rather than assembled: the title and the footer share one height, one font size (12–14px, tracking .12em), one ink level. iirose's entire settings system is built on this — 40px header, 40px body offset, 40px footer.

## Page shell

```css
.shell { min-height: 100dvh; display: grid; grid-template-rows: auto 1fr auto; }
.shell__main { width: min(100% - 48px, var(--content)); margin-inline: auto; }
```

- Content max width 980px (reading), 1200px (gallery).
- Side gutter 24px on mobile, 48px on desktop.
- Section spacing 80px; within a section, 40px; within a group, 24px.

## Background composition

Three layers, in this order:

1. **Photograph** — a real material (wood, concrete, paper, fabric), `object-fit: cover`, full bleed, fixed.
2. **Scrim** — `background: #000` at 70–85% (noir) or `#f4f2ee` at 55–65% (paper). This is what turns a photo into a surface.
3. **Light falloff** — one radial gradient, top-left, `rgba(255,255,255,.04)` → transparent, 60% radius. Optional; if the photo already has light, skip it.

```css
.backdrop { position: fixed; inset: 0; z-index: -1; overflow: hidden; }
.backdrop img { width: 100%; height: 100%; object-fit: cover; filter: saturate(.6) brightness(.35); }
.backdrop::after { content: ""; position: absolute; inset: 0; background: radial-gradient(120% 90% at 20% 0%, rgba(255,255,255,.05), transparent 60%); }
```

Blur the photo only if text crosses it: `filter: blur(2px)` is enough; 20px blur is a crutch.

## Grid

12 columns, 24px gutter, content width 980/1200.

| Span | Use |
|---|---|
| 12 | hero statement, full-width image |
| 7 / 5 | text + meta |
| 8 / 4 | list + sidebar |
| 6 / 6 | two equal cards |
| 4 / 4 / 4 | three cards — maximum card count in a row |

Cards never go four-across at 980px; if you need four, the content is a list, not cards.

## Density

- Line-height 1.7 for body is generous on purpose: on black, tight text vibrates.
- Minimum 40% empty space in any hero. If the hero is full, it is a poster, not a page.
- Maximum 3 levels of nesting visible at once. A panel inside a panel inside a panel is a bug.
- Lists: 40px rows when the row is a label, 64–80px when it has a title plus meta.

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

Never `z-index: 9999`. If you need it, the stacking context is wrong.

## Responsive

Two breakpoints: 720px and 1080px.

- 1080px: content 980, 12 columns, display 64px.
- 720–1080: content fluid, 8 columns, display 40px, hero padding 40px.
- < 720: single column, 4px gutters become 20px, display 32px, rails 40px stay, cards become rows, all hover states remove (no hover on touch).

Never scale type with `vw`; use `clamp(32px, 6vw, 64px)` only for the display line, and never below 32px.

## Motion + layout together

- A panel that pushes content uses 40px (rail) or 80px (rail + gutter), animated with width/height — the one exception to "transform only", because the layout must actually reflow.
- A panel that overlays uses transform and does not reflow the page.
- Sticky headers: translate the header out by its own height, 250 ms, on scroll down; back in on scroll up. Never shrink it.
