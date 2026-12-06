# 01 — Tokens

All values live in `assets/tokens.css`. This file explains where they came from and how far you may extend them.

## Surfaces

```
--c-bg        #000
--c-surface-1 #101010   panel body
--c-surface-2 #202020   raised row / control
--c-surface-3 #303030   hover of a raised row
--c-surface-4 #404040   pressed, or chip fill in paper mode
--c-surface-5 #505050   rare: scrollbar, disabled fill
```

Five steps, no more. Everything else is the same colour at an alpha. Measured from iirose's CSS: `#000` appears 69 times, `#101010`/`#202020`/`#303030`/`#404040`/`#505050` once each as deliberate steps, and `#909090` is used only for the disabled label.

## Ink

```
--ink-1      rgba(255,255,255,.75)   body copy
--ink-2      rgba(255,255,255,.5)    secondary, metadata, timestamps
--ink-3      rgba(255,255,255,.35)   placeholder, disabled
--ink-icon   rgba(255,255,255,.7)    icons, glyph buttons
--ink-full   #fff                    selected, active label, emphasis
--ink-inverse rgba(0,0,0,.75)        text on a light chip
```

**Contrast check.** White at .75 over `#000` resolves to `#bfbfbf` → 11.6:1. At .5 → `#808080` → 5.3:1. At .35 → `#595959` → 3.1:1, which is *below* 4.5:1 and is therefore only legal for non-essential text (placeholder, disabled, decorative labels). This is the one place the system accepts a contrast failure, and only because the text is never load-bearing.

## Hairlines

```
--line-1 rgba(255,255,255,.08)   section separators, table rules
--line-2 rgba(255,255,255,.12)   panel borders, chip outlines
--line-3 rgba(255,255,255,.16)   focus, hover border, active tab
```

Use 1px. On a 2x display a 1px hairline is already 2 device pixels; on a 1x display it is the minimum visible line. Never use 2px except for a progress bar.

## Glass

```
--glass       rgba(255,255,255,.05)
--glass-blur  12px
```

Glass is only legal when a **material** (photograph or procedural texture) sits behind it — that is what the blur samples. On an opaque panel the blur has nothing to sample and the surface turns into muddy grey: use `--c-surface-2` plus a hairline instead.

## Elevation

```
z-0  0 0 .5px rgba(0,0,0,.12), 0 .5px .5px rgba(0,0,0,.24)
z-1  0 0 1px  rgba(0,0,0,.12), 0 1px 1px  rgba(0,0,0,.24)
z-2  0 0 2px  rgba(0,0,0,.12), 0 2px 2px  rgba(0,0,0,.24)
z-3  0 0 3px  rgba(0,0,0,.12), 0 3px 3px  rgba(0,0,0,.24)
z-4  0 0 4px  rgba(0,0,0,.12), 0 4px 4px  rgba(0,0,0,.24)
```

This is one function with one parameter. The first shadow is an ambient ring (it exists at 0 offset in every direction); the second is the directional drop whose blur radius equals its y-offset. Because both scale linearly with N, a card at z-4 looks like the same card lifted, not a different material.

On black, a black shadow is invisible — that is the point. The shadow only shows where a panel overlaps a *lighter* surface or a photograph, which is exactly where physical depth is legible.

## Radius

```
0       surfaces, panels, inputs, images
12px    "leaf" — chips, tags, small floating labels (1px outline, no fill)
38px    pill — the only shape allowed for a button
50%     status dots only, and only at 8px or below
```

A pill button always pairs with the 1px hairline and 0 fill; contrast comes from ink and outline, not from a coloured fill.

## Spacing

4 / 8 / 12 / 16 / 24 / 40 / 80. The rhythm is 12 and 24: inside a group use 12, between groups use 24, between sections use 40–80. iirose's panel header is 40px tall, its content rows are 40px, and its default panel gutter is 12px — the 40px rail is the strongest repeated number in the entire UI.

## Type

```
12px   labels, metadata, tracking .12em (also buttons, chips, tags)
13px   dense rows
14px   body (default)
16px   lead paragraph
20px   card / list title (counts as display role)
24px   section title / page title (display role)
32px   small display (mobile 64 → 32)
40px   statement
64px   display (one per page, max)
```

Line-height: 1.25 for display, 1.5 for titles, 1.7 for body. Tracking: `.12em` on uppercase labels (this replaces letter-spacing hacks), `-.02em` on display sizes ≥ 40px so the headline reads as one mass.

## Layout numbers

```
--rail     40px   panel header/footer height
--content  980px  reading width (1200 for galleries)
--gutter   48px   desktop page gutter; 24px at 720–1080, 20px below 720
```

These three numbers decide whether a page looks engineered. The rail is internal to a panel; the gutter is outside the content column; they never trade places.

## Motion

```
--ease   cubic-bezier(.19, 1, .22, 1)
--d-fast 150ms   hover, focus, chip state
--d-base 250ms   panel slide, toast, tab switch
--d-slow 500ms   entrance, page transition
--d-max  700ms   the budget ceiling; never exceed
```

These are already halved relative to iirose's nominal tokens (its `speed500` = 250 ms real).

## Extending

You may add: a new accent (if semantic), a new font weight, a new photograph.
You may not add: a sixth surface step, a sixth elevation, a second radius for surfaces, a duration above 700 ms, a colour outside this file.

If a design needs something not here, the design is probably wrong — check `06-review.md` before extending.
