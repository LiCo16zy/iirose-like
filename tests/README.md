# tests — independent agent runs

These two pages were built by **agents that had never seen the demo**, given only `SKILL.md`, `references/` and `assets/tokens.css`. They are kept as evidence that the skill is executable by a cold reader, and as regression fixtures for future edits.

| Folder | Brief | Result |
|---|---|---|
| `settings-panel/` | a dark "account settings" panel page | 10/10 after one fix |
| `landing/` | a dark landing page for a fictional product "Lumen" | 10/10 with two documented judgement calls |

Each folder contains the page and the agent's own report: what it read, what it decided, its ten-check self-audit, and the contradictions it found in the docs.

## What these runs changed in the skill

Both agents independently hit the same five contradictions, which have since been fixed:

1. "at most three font sizes" could not be satisfied by the component recipes → replaced by **three type roles** (label / body / display).
2. Glass input on an opaque panel had nothing to blur → **glass is only legal over a material**; a solid variant is now specified.
3. Mobile gutter was documented as both 24px and 20px, causing a 47px negative jump at the 720 breakpoint → **20 / 24 / 48 by breakpoint**.
4. Two incompatible toasts existed, one breaking the 700ms ceiling → **one canonical toast** plus an optional status rail (3 × 200ms, the only allowed height animation).
5. The texture law demanded a photograph, but the repo ships no reusable photo → **procedural material (SVG turbulence)** is now an explicit, legal option.

Re-run the gate against these pages after changing any rule in `references/06-review.md`.
