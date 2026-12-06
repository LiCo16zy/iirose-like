---
name: iirose-like
description: Compose calm, expensive-feeling dark interfaces — restrained type, hairline structure, layered translucency, one motion curve. Use when a page must read as quiet and high-end instead of flashy: landing pages, personal sites, dashboards, settings panels, chat UIs, portfolio pages. Triggers include "make it look premium", "高级感", "iirose 风格", "安静但贵", "审美".
license: MIT for code and prose. Third-party study assets are research-only — see NOTICE.md.
---

# iirose-like — the quiet interface system

A working design system distilled from **iirose.com** (蔷薇花园), a Chinese virtual world that has looked expensive for six years while shipping hand-written JavaScript, jQuery and zero build step. What makes it hold up is not ornament. It is restraint plus physics: one easing curve, one shadow function, one type scale, and a strict refusal to decorate.

This skill turns those observations into build rules an agent can execute without taste supervision.

## Precedence

**Laws > recipes > examples.** If a component recipe in `references/05-components.md` seems to violate a law here, the law wins and the recipe is a bug — say so instead of inventing a workaround. Numbers in this file and `assets/tokens.css` are identical; when they disagree, tokens.css wins.

## What this is

- A **portable design constitution**: ten laws with hard numbers, not mood words.
- A **token set** (`assets/tokens.css`) small enough to memorise.
- **Component recipes** for the surfaces that carry most interfaces: panel, row, pill button, glass input, toast, empty state, hero.
- A **review gate** (`references/06-review.md`) that catches the failures agents usually ship.

## When to use

Use it when the brief says quiet, premium, editorial, cinematic, "high-end dark", or when a page must survive being looked at for a long time. It is the right system for personal sites, product landing pages, dashboards, chat and settings surfaces.

## When not to use

Do not use it for playful/childlike brands, dense data tables, or marketing pages that need loud conversion energy. Do not use it to imitate iirose's content — only its discipline.

## The ten laws

1. **One curve rules everything.** `--ease: cubic-bezier(.19, 1, .22, 1)` on every transition and animation. A second easing is allowed only for drag or spring physics.
2. **Time is scaled, never invented.** Durations come from `--d-fast` 150 / `--d-base` 250 / `--d-slow` 500, ceiling `--d-max` 700. The ceiling applies to a single transition; animation **delays** (e.g. 40 ms stagger) are scheduling, not duration.
3. **Ink, not gray.** Text is white at .75 /.5 /.35. Never a gray hex — opacity keeps the text/background relationship intact across surfaces.
4. **Elevation is one function.** `0 0 Npx rgba(0,0,0,.12), 0 Npx Npx rgba(0,0,0,.24)` with N ∈ {0.5, 1, 2, 3, 4}. No coloured shadows, no glow.
5. **Hairlines carry structure.** 1px at `rgba(255,255,255,.08–.16)`. Borders are geometry; they never become decoration.
6. **Square is the default.** Radius 0 for surfaces, 12px leaf, 38px pill, and 50% only on status dots ≤ 8px. Rounding is a decision, not a default.
7. **Glass is a plane — and it needs something behind it.** One `--glass` fill plus blur, used only when a material (photograph or texture) sits behind. On an opaque panel, glass degrades to `--c-surface-2` + hairline, no blur. No multi-stop gradients on chrome.
8. **Texture beats gradient.** Background is a photograph **or a procedural material** (SVG turbulence, noise, grain), attenuated to 8–15% brightness. CSS gradients only for light falloff.
9. **State is opacity.** hover .7, active .35, disabled .35, selected = hairline + full ink. (iirose measured .1 on press; that reads as a flicker, so this system raises it.) Colour changes are reserved for meaning.
10. **Motion enters, never performs.** Content fades and translates on mount. The only loop allowed is ambient weather at ≤ 8% opacity.

## Workflow

1. **Pick a mode.** `noir` (black + material) or `paper` (light + material). Never mix.
2. **Load the tokens.** Copy `assets/tokens.css`; do not invent new colours, shadows or durations.
3. **Set the rails.** 40px header/footer rails, 12/24 spacing rhythm, content 980 / 1200, gutter 20 / 24 / 48 by breakpoint.
4. **Compose from recipes.** Panel → rows → controls. Every surface is a panel; every panel has a 40px rail.
5. **Run the gate.** All ten checks in `references/06-review.md` must pass before you show the result.

## The experience layer

Ten laws make a page look quiet. They do not make it fun. If someone opens the result and it feels like a poster, the missing part is `references/08-experience.md`:

- **Build a place, not a page** — a persistent scene + floating panels that push the scene, never a navigation.
- **Answer within 100 ms** — every click, key and hover replies immediately (and with a sound).
- **Sound is synthesized, 40–120 ms, −30 dB, mutable** — never a file, never a loop.
- **One hidden reply** — one keyword easter egg; two is a gimmick.
- **Ambient weather, not entertainment** — dust/petals ≤ 8% opacity, paused when hidden.

A static page is the degenerate case of this system. The intended target is a room you can walk into.

## Type roles (this replaces "at most three sizes")

Per screen, count **roles**, not raw values:

| Role | Values | May appear |
|---|---|---|
| label | 12px, tracking .12em | once per region (rails, eyebrows, tags) |
| body | 14px, or 13px in dense rows | once; 13 and 14 never on the same screen |
| display | 24 / 32 / 40 / 64px | once per screen |

A Hero with 12 + 16 + 64 is three roles; add a 13 px button and it is four — so buttons and chips use **label (12)**, not 13. A section title at 24 belongs to the display role, so it must not appear beside a 64 on the same screen.

Buttons, chips, tags: 12px. Nav and footer: 12px or 14px (chrome, not content).

## CJK tracking

`--track-display: -.02em` is for **Latin** display only. Chinese/Japanese/Korean display uses `--track-display-cjk` (0 to .02em) — negative tracking on CJK crushes strokes. Body CJK line-height 1.7–1.8.

## Icons

One source only: an icon font (iirose ships Material Design Icons, `font-family: md`) or inline SVG with 1.5px stroke. Sizes 16 or 20. Emoji are never the icon system.

## Hard numbers

| Thing | Values |
|---|---|
| Surface | `#000` base, `#101010` `#202020` `#303030` `#404040` `#505050` steps |
| Ink | `rgba(255,255,255,.75)` primary, `.5` secondary, `.35` tertiary, `.7` icon |
| Hairline | `rgba(255,255,255,.08)` faint, `.12` visible, `.16` active |
| Glass | `rgba(255,255,255,.05)` + `blur(12px)`, only over material |
| Elevation | `0 0 Npx rgba(0,0,0,.12), 0 Npx Npx rgba(0,0,0,.24)`, N = .5–4 |
| Radius | `0` surface, `12px` leaf, `38px` pill, `50%` dot ≤ 8px |
| Spacing | 4 / 8 / 12 / 16 / 24 / 40 / 80 |
| Type | 12 / 14 / 16 / 24 / 32 / 40 / 64 px, line-height 1.5–1.75 |
| Tracking | labels `.12em`, Latin display `-.02em`, CJK display `0` |
| Duration | 150 / 250 / 500 ms, ceiling 700 ms |
| Gutter | 20px < 720, 24px 720–1080, 48px > 1080 |
| Accent | `#FF0070` female, `#4EBBF9` male, `#FFC48F` highlight — at most one |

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
references/03-layout.md      rails, grids, gutters, material, responsive
references/04-type-color.md  roles, tracking, contrast maths, text-on-image
references/05-components.md  copy-paste recipes
references/06-review.md      the gate
references/07-sources.md     evidence, links, copyright
references/08-experience.md  place, response, sound, weather, easter egg
assets/tokens.css            the actual variables
examples/panel.html          standalone component gallery
demo/                        a page built with this system
~~~

## Review gate

A page ships only if all ten checks pass. If a check fails, fix the page — never relax the check. See `references/06-review.md` for pass criteria and the self-critique prompt.