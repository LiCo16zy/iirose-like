# tests — cold-start agent runs

Pages here were built by agents that had **never seen the demo**, given only `SKILL.md`, `references/` and `assets/tokens.css`. They are kept as evidence that a cold reader can execute the system, and as regression fixtures.

| Folder | Brief | Gate | Notes |
|---|---|---|---|
| `settings-panel/` | dark "account settings" page (v1 docs) | 10/10 | found 4 contradictions |
| `landing/` | dark landing page for "Lumen" (v1 docs) | 10/10 | found 3 more |
| `v2-settings/` | settings page rebuilt on v2 docs | 10/10 | found 7 ambiguities |
| `v2-dialog/` | destructive-confirm modal on v2 docs | 10/10 | found 8 ambiguities |

Each folder holds the page, the agent's report (what it read, what it decided, its ten-check audit with evidence) and at least one screenshot.

## Round 1 → what changed

The first two agents independently hit the same five contradictions, fixed afterwards:

1. "at most three font sizes" could not be satisfied by the component recipes → **three type roles** (label / body / display).
2. Glass input on an opaque panel had nothing to blur → **glass only over a material**, plus a solid variant.
3. Mobile gutter documented as both 24 and 20, causing a 47px negative jump at the 720 breakpoint → **20 / 24 / 48** with tokens.
4. Two incompatible toasts, one breaking the 700ms ceiling → **one canonical toast** + optional status rail (3 × 200ms, the only allowed height animation).
5. The texture law demanded a photograph the repo cannot legally ship → **procedural material** is now an explicit option.

## Round 2 → what changed

The v2 agents still found real gaps, all fixed:

6. No tokens for the 20 / 24 gutters → `--gutter-sm`, `--gutter-md`.
7. No token for CJK label tracking → `--track-label-cjk` (.06em).
8. `--ink-3` was used for timestamps (3:1) while the contrast check demanded 4.5:1 → contrast is now **three tiers**: parsed text ≥ 4.5, decorative 12px labels ≥ 3, placeholder/disabled exempt.
9. A 32px pill is below the 40×40 tap target → documented hit-area extension (`::before { inset: -4px }`).
10. No presence colour existed → presence is **brightness, not hue** (ink-full / ink-3 / outline).
11. Panel body padding vs row padding could double → rule: full-bleed rows live in a `padding: 0` body.
12. Toast dwell (1600ms) read as a duration violation → the ceiling applies to animation duration; dwell and delay are explicitly exempt.
13. `--danger` added for destructive confirms (border + label only, never a fill).

Re-run the gate against these pages after changing any rule in `references/06-review.md`.
