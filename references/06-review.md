# 06 — The review gate

Ten checks. A page ships only when all ten pass. There is no partial credit: one failure means "not done", not "done with a note".

## The ten checks

**1. One curve.** Search the codebase for `transition` and `animation`. Every one uses `var(--ease)`. Exceptions must be argued in a comment.
Pass: zero hard-coded easings other than `--ease`.

**2. Duration budget.** No duration above 700 ms; feedback states ≤ 250 ms.
Pass: grep for `ms` in transition/animation values; all within the scale.

**3. No gray text.** Every text colour is `--ink-*` or a token-derived alpha.
Pass: grep for `#d{3,6}` in component CSS; only accents and surfaces may appear, never text.

**4. One shadow function.** Every `box-shadow` is a `--z-*` token.
Pass: grep for `box-shadow`; all are `var(--z-*)` or `none`.

**5. Hairline structure.** Borders are 1px and `--line-*`.
Pass: grep for `border`; no 2px+ (progress bars excepted), no rgb colours.

**6. Radius discipline.** Only 0, 12px, 38px appear.
Pass: grep for `border-radius`; values are tokens.

**7. One surface language.** No gradient on chrome, at most one `backdrop-filter` per screen.
Pass: count `backdrop-filter` and `linear-gradient` in chrome (backgrounds may use gradients for falloff only).

**8. Type discipline.** At most three font sizes visible on one screen; labels tracked, display tracked negatively.
Pass: count distinct `font-size` values in the rendered screen.

**9. Contrast.** Body text ≥ 4.5:1; any text below is non-essential and documented.
Pass: sample the five most common text/background pairs.

**10. Motion earns its place.** Every animation is an entrance or a state change. No autoplay looping outside ambient weather at ≤ 8% opacity.
Pass: list every animation and its purpose in one line each; delete the ones you cannot.

## Scoring

- 10/10 → ship
- 9/10 → fix the failing check, do not ship with a note
- ≤ 8/10 → the page has a system problem, not a detail problem; rewrite the section

## Self-critique prompt

Before you show anything, run this on yourself:

> Look at the page as a stranger for five seconds. What is the one thing you notice? If it is not the content, the decoration is too loud. Now look for ten seconds. Is there anywhere your eye has nothing to rest? If yes, add space, not elements. Now imagine it printed in black and white. Does the hierarchy survive? If not, you are using colour where you needed weight.

Then answer these five in writing:

1. What did I remove? (If nothing, you did not edit.)
2. Where is the focal point, and what competes with it?
3. Which element would I delete if forced?
4. Does it still work at 320px wide and at 200% zoom?
5. Would a designer recognise the source system without being told? (Yes is good; looking identical is not.)

## Common failures and the fix

| Symptom | Cause | Fix |
|---|---|---|
| Looks like a template | everything has the same radius and shadow | square the surfaces, drop shadows to z-1 |
| Feels flat despite dark theme | no photograph, no material | add a real texture at 10% |
| Feels busy | too many type sizes and accent colours | two sizes, one accent |
| Feels cheap | gray text, coloured shadows, emoji icons | ink tokens, z tokens, one icon set |
| Feels slow | long entrances, blur on scroll | ≤ 500 ms, one blur, transform only |
| Feels generic-AI | purple gradients, glass cards in glass cards | texture + hairlines + square |
