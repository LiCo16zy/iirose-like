# 06 — The review gate

Ten checks. A page ships only when all ten pass. There is no partial credit: one failure means "not done", not "done with a note". If a component recipe from `05-components.md` fails a check, the recipe is a bug — fix the page to the law and note the recipe.

## The ten checks

**1. One curve.** Every `transition` and `animation` declares `var(--ease)`, or inherits it from a rule that does.
Pass: zero hard-coded `ease`/`ease-in`/`ease-out`/`linear`/`cubic-bezier(...)` in transition or animation properties.
Note: a delay (40ms stagger) is not an easing.

**2. Duration budget.** Every animation duration is 150, 250 or 500 ms (`--d-fast`/`--d-base`/`--d-slow`); nothing exceeds 700 ms.
Pass: grep the `transition`/`animation` declarations; all values are tokens. Two things are exempt and must not be confused with duration: `animation-delay` (scheduling) and a toast's dwell time (1600 ms of *no* animation).

**3. No gray text.** Text colour comes from `--ink-*` only.
Pass: grep `color:` and `fill:`; no `#` hex and no `rgb(`/`rgba(` literals, except inside `tokens.css`.
Grep pattern that actually works: `color:\s*#[0-9a-fA-F]{3,8}` (letters included — `#ddd` is text too).

**4. One shadow function.** Every `box-shadow` is `var(--z-*)` or `none`.
Pass: grep `box-shadow`; zero raw rgba() shadows.

**5. Hairline structure.** Every border is `1px` and uses `--line-*`.
Pass: grep `border`; no 2px+ except progress bars, no colour literals.

**6. Radius discipline.** Only four values exist: `0`, `12px`, `38px`, and `50%` on a dot ≤ 8px.
Pass: grep `border-radius`; a status dot at 50% must also be ≤ 8px, otherwise it is FAIL.

**7. One surface language.** At most one `backdrop-filter` per screen, and only where a material sits behind it. No `linear-gradient` on chrome (buttons, panels, headers) — gradients are for light falloff only.
Pass: count `backdrop-filter`; state where the glass is sampling from. If the answer is "an opaque panel", switch to the solid variant.

**8. Type roles.** At most three roles on one screen: one label (12), one body (14 or 13), one display (24/32/40/64).
Pass: list the sizes you use and map each to a role. Three sizes that are all "body" is still FAIL; four roles is FAIL.
Chrome (nav, footer) may use label or body and does not count against the content budget.

**9. Contrast.** Three tiers:
- text the reader parses (≥13px): ≥ 4.5:1 — use `--ink-1` or `--ink-2`;
- decorative 12px labels (eyebrow, index, tag, footer, aside labels): ≥ 3:1 — `--ink-3` is legal here;
- placeholder and disabled text: below 3:1 is tolerated because it is never load-bearing.

Pass: sample the five most common text/background pairs, write the ratios, and state which tier each belongs to.

**10. Motion earns its place.** Every animation is an entrance or a state change. No autoplay loop except ambient weather at ≤ 8% opacity.
Pass: one line per animation stating its purpose; delete the ones you cannot justify.

## Scoring

- 10/10 → ship
- 9/10 → fix the failing check, do not ship with a note
- ≤ 8/10 → the page has a system problem, not a detail problem; rewrite the section

## Self-critique prompt

> Look at the page as a stranger for five seconds. What is the one thing you notice? If it is not the content, the decoration is too loud. Look for ten seconds. Is there anywhere your eye has nothing to rest? If yes, add space, not elements. Now imagine it printed in black and white. Does the hierarchy survive? If not, you are using colour where you needed weight.

Then answer five questions in writing:

1. What did I remove? (If nothing, you did not edit.)
2. Where is the focal point, and what competes with it?
3. Which element would I delete if forced?
4. Does it still work at 320px wide and at 200% zoom?
5. Would a designer recognise the source system without being told? (Yes is good; looking identical is not.)

## Common failures and the fix

| Symptom | Cause | Fix |
|---|---|---|
| Looks like a template | everything has the same radius and shadow | square the surfaces, drop shadows to z-1 |
| Feels flat despite dark theme | no material behind the page | photograph or turbulence texture at 10% |
| Feels busy | too many type roles and accents | one label, one body, one display, one accent |
| Feels cheap | gray text, coloured shadows, emoji icons | ink tokens, z tokens, one icon set |
| Feels slow | long entrances, blur on scroll | ≤ 500 ms, one blur, transform only |
| Feels generic-AI | purple gradients, glass cards in glass cards | material + hairlines + square |
