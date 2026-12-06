# 04 — Type and colour

## Type roles (count these, not raw sizes)

A screen may use **three roles**, not three arbitrary values:

```
label    12px, tracking .12em     rails, eyebrows, tags, buttons, chips
body     14px (or 13px in dense rows — replaces 14, never beside it)
display  20 / 24 / 32 / 40 / 64px   one per screen (20 for list titles)
```

A hero with 12 + 16 + 64 is three roles. Adding a 13px button makes it four; buttons therefore use label (12). A 24px section title is display, so it cannot share a screen with a 64px display.

## Type scale usage

```
64px / -.02em / 1.15   display — one per page, a statement, not a headline
40px / -.02em / 1.2    page title
24px / 0 / 1.3         section title
20px / 0 / 1.4         card title
16px / 0 / 1.6         lead paragraph
14px / 0 / 1.7         body
13px / 0 / 1.6         dense rows, captions
12px / .12em / 1.4     labels, rails, uppercase metadata
```

Rules:

- **Two sizes per screen.** A page has one display or page title, and body. Section titles may add a third. Four sizes means the hierarchy is being propped up by scale instead of spacing.
- **Labels are small and spaced.** 12px with `--track-label` (.12em) reads as a label in Latin; CJK labels use `--track-label-cjk` (.06em), because .12em on Chinese looks like broken kerning. 12px with no tracking reads as small text. The distinction is what makes a dense UI legible.
- **Display tracking is negative for Latin only.** Above 40px, `-.02em` keeps a Latin line from falling apart — use `--track-display`. CJK display uses `--track-display-cjk` (0 to .02em): negative tracking on Chinese crushes strokes and looks broken. Below 24px, never use negative tracking.
- **Buttons are labels.** 12px with tracking, not 13 or 14.
- **Numbers are tabular.** `font-variant-numeric: tabular-nums` anywhere a value changes.

## CJK specifics

- Font stack: `"PingFang SC", "Microsoft YaHei", "Noto Sans SC", sans-serif` — test on Windows, because Microsoft YaHei is heavier than PingFang; prefer weight 400 over 300.
- Line-height for CJK body: 1.7–1.8 (CJK glyphs fill the em box; Latin-tuned 1.5 looks cramped).
- Letter-spacing for CJK display: 0 to `.02em`, never negative — Chinese is already tight.
- Mixed CJK + Latin: wrap Latin in `<span lang="en">` only if the font stack needs it; do not manually add spaces.

## Contrast maths

The only place this system computes colour is **deriving foreground from a user-chosen background**. iirose does exactly this for room colours:

```js
// iirose's actual rule, simplified
const sum = r + g + b;
const isDark = sum > 382;               // note: high sum = light background
const dl = clampSum(rgb, isDark ? 340 : 665); // push the colour until the sum hits the target
```

Read it as: if the background is light enough (`sum > 382`), the foreground must be *darkened* until its channel sum reaches 340; otherwise *lightened* until 665. It is a cheap, perceptual-enough guarantee that text never disappears.

For this system, prefer the simpler rule: **foreground is always white at alpha, except on a light chip**, where it is `rgba(0,0,0,.75)`. Only compute when the user can pick a colour.

## Text on images

A 1px four-way stroke plus a soft shadow, never a solid plate:

```css
.text-on-image {
  color: #fff;
  text-shadow:
    -1px 0 rgba(0,0,0,.5), 1px 0 rgba(0,0,0,.5),
    0 -1px rgba(0,0,0,.5), 0 1px rgba(0,0,0,.5),
    0 0 8px rgba(0,0,0,.35);
}
```

iirose uses exactly this for names over portraits. A solid backdrop is allowed only for a 2-line caption, and then it is `rgba(0,0,0,.6)` with no blur.

## Colour meaning

```
#FF0070  female / emphasis        (iirose's gender chip border)
#4EBBF9  male / info
#FFC48F  warm highlight / selection
#F00     destructive — border or text on the confirming control only
```

Budget: **one accent per screen**, at hairline weight or as a 1px border — never as a filled button. A filled accent button turns the whole page into a call to action, which is the opposite of quiet. A destructive confirm may use `--danger` on its border and label so it is not one hairline away from Cancel.

## Theme switching

iirose switches themes by resource prefix (`""` vs `"theme/"`), not by shipping two stylesheets. Copy the idea rather than the mechanism: one token file, one attribute (`data-mode="paper"`), and the entire page inverts. Never write component-level light/dark overrides — if a component needs one, its tokens are wrong.

## Self-check

- Squint: is there exactly one focal point?
- Is any text below 3:1? If yes, is it non-essential?
- Are there more than three type sizes? Remove one.
- Does the page still read with images turned off? It must.
