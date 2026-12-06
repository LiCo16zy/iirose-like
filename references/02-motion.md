# 02 — Motion

Motion in this system is short, one-directional, and physical. It exists to explain where a thing came from, then it stops.

## The curve

`cubic-bezier(.19, 1, .22, 1)` — control points at x=.19, y=1 and x=.22, y=1. It is nearly an ease-out-expo: fast departure, long glide, no overshoot. At 250 ms it feels immediate; at 500 ms it feels deliberate; at 700 ms it starts to feel slow, which is why 700 is the ceiling.

Never use `ease`, `ease-in-out`, or `linear` for UI. A single exception: a dragging element may use `linear` while the pointer moves, then hand back to `--ease` on release.

## Durations

| Token | Use |
|---|---|
| 150 ms | hover, focus ring, chip toggle, icon colour |
| 250 ms | panel in/out, toast, tab indicator, menu |
| 500 ms | page/section entrance, image reveal, hero |
| 700 ms | the ceiling — only for a full-page composition change |

Rules: feedback is always shorter than navigation; an entrance never blocks input (pointer-events stay live); nothing animates while the user is reading, except ambient weather. The 700 ms ceiling applies to one transition's **duration**; a stagger **delay** (40 ms per item) is scheduling and does not count.

## Entrance pattern (the workhorse)

```css
@keyframes enter-up {
  from { opacity: 0; transform: translate3d(0, 12px, 0); }
  to   { opacity: 1; transform: none; }
}
.enter { animation: enter-up var(--d-slow) var(--ease) both; }
.stagger > * { animation-delay: calc(var(--i) * 40ms); }
```

Rules for entrance:

- Distance 8–16px, never more. A 40px slide reads as a website, not a surface.
- Opacity starts at 0, ends at 1 — never .2 → .9.
- Stagger 40 ms per item, cap the total at 6 items (240 ms) so the last item is not late.
- Use `translate3d` (or `translateY`) only; never animate `top`, `left`, `width`, `height`, `box-shadow`.

## Message row entrance

The pattern iirose uses for chat, and the best default for any list that grows:

```css
@keyframes row-in {
  from { opacity: 0; transform: translateX(22px); }
  to   { opacity: 1; transform: none; }
}
.row { animation: row-in var(--d-slow) var(--ease) both; }
.row.is-mine { animation-name: row-in-left; }
```

Consecutive messages from the same author are merged rather than re-animated: the new row gets `margin-top: 5px` and the previous row drops `translateY(10%)` while its avatar fades to .5. That is the whole "we are in a conversation" effect — no bubbles, no tails.

## 3D panel transition

iirose's panel switch is a real 3D cube, not a skew:

```css
.stage { perspective: calc((var(--w) + var(--h)) / 4); }
.panel { transform-style: preserve-3d; backface-visibility: hidden; }
.panel.is-leaving { transform: translateZ(calc(var(--w) / 2)) rotateX(90deg); }
.panel.is-entering { transform: translateZ(calc(var(--w) / 2)) rotateX(-90deg); }
```

Perspective is `(width + height) / 4` — tied to the surface, so a small panel and a large panel have the same apparent lens. Duration 500 ms. Use it at most once per interaction; two cubes on one screen is a toy.

## Toast

The canonical toast is opacity + translate, 250 ms, no layout change:

```css
.toast {
  transform: translate(-50%, 12px); opacity: 0;
  transition: opacity var(--d-base) var(--ease), transform var(--d-base) var(--ease);
}
.toast[data-open="true"] { transform: translate(-50%, 0); opacity: 1; }
```

Auto-dismiss after 1600 ms. Never animate its height.

## Status rail (optional, mechanical)

If the surface is a status bar rather than a floating toast, a three-stage collapse reads as machinery: 200 ms each (600 ms total, under the ceiling), collapse → swap text instantly → expand. This is the **one** place a `height` transition is allowed, because the layout must actually reflow:

```css
.rail { transition: height 200ms var(--ease); }
.rail[data-state="collapsed"] { height: 40px; }
```

Use it at most once per interaction and never together with a toast.

## Ambient weather (the only loop)

Sakura/snow/dust: 9–14px elements, three superimposed animations (fall + blow + sway), 300 ms per particle cycle offset randomly, total opacity ≤ .08. In CSS, generate 20–40 particles with random `animation-delay`; in Canvas, draw at 30 fps and stop when `document.hidden`.

Never: floating blobs, gradient meshes that move, parallax layers behind text, cursor-following glows.

## Performance rules

1. Animate only `transform` and `opacity`.
2. `will-change` on at most 3 elements; remove it after the animation ends.
3. Blur (`backdrop-filter`) is expensive: one per screen, never on a scrolling list.
4. Any list longer than 50 rows: no per-row entrance animation.
5. Honour `prefers-reduced-motion`: durations to .01 ms, keep the final state.
6. Test at 4x CPU throttle; if the entrance drops below 45 fps, shorten the distance, not the duration.

## Self-check

- Can you name where each element enters *from*? If not, the motion is decoration.
- Does anything animate while the user reads? Remove it.
- Is there any easing other than the one curve? Justify it in one sentence or delete it.
