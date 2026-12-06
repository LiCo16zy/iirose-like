---
name: iirose-like
description: Compose calm, expensive-feeling dark interfaces — restrained type, hairline structure, layered translucency, one motion curve. Use when a page must read as quiet and high-end instead of flashy: landing pages, personal sites, dashboards, settings panels, chat UIs, portfolio pages. Triggers include "make it look premium", "高级感", "iirose 风格", "安静但贵", "审美".
license: MIT for code and prose. Third-party study assets are research-only — see NOTICE.md.
---

# iirose-like — the quiet interface system

A working design system distilled from **iirose.com** (蔷薇花园), a Chinese virtual world that has looked expensive for six years while shipping hand-written JavaScript, jQuery and zero build step. What makes it hold up is not ornament. It is restraint plus physics: one easing curve, one shadow function, one type scale, and a strict refusal to decorate.

This skill turns those observations into build rules an agent can execute without taste supervision.

## What this is

- A **portable design constitution**: ten laws with hard numbers, not mood words.
- A **token set** (~~~assets/tokens.css~~~) that is small enough to memorise.
- **Component recipes** for the surfaces that carry most interfaces: panel, message row, pill button, glass input, toast, empty state, hero.
- A **review gate** (~~~references/06-review.md~~~) that catches the failures agents usually ship.

## When to use

Use it when the brief says quiet, premium, editorial, cinematic, "high-end dark", or when a page must survive being looked at for a long time. It is the right system for personal sites, product landing pages, dashboards, chat and settings surfaces.

## When not to use

Do not use it for playful/childlike brands, dense data tables, or marketing pages that need loud conversion energy. Do not use it to imitate iirose's content — only its discipline.

## The ten laws

1. **One curve rules everything.** `--ease: cubic-bezier(.19, 1, .22, 1)` on every transition. A second easing is allowed only for drag or spring physics.
2. **Time is scaled, never invented.** Duration tokens are nominal × 0.5. Feedback ≤ 250 ms, entrance 500 ms, nothing above 700 ms.
3. **Ink, not gray.** Text is white at .75 /.5 /.35. Never a gray hex on black — opacity keeps contrast relationship intact across backgrounds.
4. **Elevation is one function.** `0 0 Npx rgba(0,0,0,.12), 0 Npx Npx rgba(0,0,0,.24)` with N ∈ {0.5, 1, 2, 3, 4}. No coloured shadows, no glow.
5. **Hairlines carry structure.** 1px at `rgba(255,255,255,.08–.16)`. Dividers are geometry; they never become decoration.
6. **Square is the default.** Radius 0 for surfaces, 12px for the leaf shape, 38px for pills. Rounding is a decision, not a default.
7. **Glass is a plane.** One rgba fill plus blur. No multi-stop gradients on chrome, no frosted cards on frosted cards.
8. **Texture beats gradient.** A photograph at 8–15% opacity, darkened and desaturated, is the background. CSS gradients only for light falloff.
9. **State is opacity.** hover .7, active .1, disabled .35. Colour changes are reserved for meaning (gender, status, warning).
10. **Motion enters, never performs.** Content fades and translates on mount. The only loop allowed is ambient weather at ≤ 8% opacity.

## Workflow

1. **Pick a mode.** `noir` (black + photograph) or `paper` (light + wood/linen). Never mix.
2. **Load the tokens.** Copy `assets/tokens.css`; do not invent new colours, shadows or durations.
3. **Set the rails.** 40px header/footer rails, 12/24 spacing rhythm, content max 980–1200px.
4. **Compose from recipes.** Panel → rows → controls. Every surface is a panel; every panel has a 40px rail.
5. **Run the gate.** All ten checks in `references/06-review.md` must pass before you show the result.

## Hard numbers

| Thing | Values |
|---|---|
| Surface | `#000` base, `#101010` `#202020` `#303030` `#404040` `#505050` steps |
| Ink | `rgba(255,255,255,.75)` primary, `.5` secondary, `.35` tertiary, `.7` icon |
| Hairline | `rgba(255,255,255,.08)` faint, `.12` visible, `.16` active |
| Elevation | `0 0 Npx rgba(0,0,0,.12), 0 Npx Npx rgba(0,0,0,.24)`, N = .5–4 |
| Radius | `0` surface, `12px` leaf, `38px` pill |
| Spacing | 4 / 8 / 12 / 16 / 24 / 40 / 80 |
| Type | 12 / 14 / 16 / 20 / 24 / 40 / 64 px, line-height 1.5–1.75 |
| Tracking | labels `.12em`, display `-.02em`, body `0` |
| Duration | 150 / 250 / 500 / 700 ms (already halved) |
| Accent | `#FF0070` female, `#4EBBF9` male, `#FFC48F` highlight — use at most one |

## Anti-patterns (instant reject)

- Gradient text, neon glow, coloured drop shadows.
- 16px radius on every card.
- Six different easings in one page.
- A hero with three competing CTAs.
- Emoji used as the icon system.
- Blur applied over busy imagery without a contrast pass.
- Scroll-triggered animation on everything, parallax on text.
- `#999` body text on `#000` — contrast falls below 4.5:1 once opacity stacks.

## Files

~~~
SKILL.md                     this file: laws, workflow, gate
references/00-principles.md  why each law exists, with evidence
references/01-tokens.md      full token table and derivation
references/02-motion.md      curves, durations, entrance patterns, 3D panel
references/03-layout.md      rails, grids, density, responsive rules
references/04-type-color.md  scale, tracking, contrast maths, text-on-image
references/05-components.md  copy-paste recipes
references/06-review.md      the gate
references/07-sources.md     evidence, links, copyright
assets/tokens.css            the actual variables
examples/panel.html          standalone component gallery
demo/                        a page built with this system
~~~

## Review gate

A page ships only if all ten checks pass. If a check fails, fix the page — never relax the check. See `references/06-review.md` for the pass criteria and the self-critique prompt.
