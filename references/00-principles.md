# 00 — Principles

Ten laws, each with the reason it exists and the failure it prevents. Read this before touching tokens.

## 1. One curve rules everything

**Law.** Every transition uses `cubic-bezier(.19, 1, .22, 1)` (a sharp ease-out that keeps its final 20% of distance in the last 30% of time). A second curve is allowed only where physics demands it (drag, spring settle).

**Why.** iirose applies it once, globally: `* { transition-timing-function: cubic-bezier(.19,1,.22,1) !important }`. When every element decelerates on the same curve, unrelated components feel like they belong to one machine. Multiple easings are the most common reason an interface feels "assembled" rather than "designed".

**Failure prevented.** Six bespoke easings that each look fine alone and discordant together.

## 2. Time is scaled, never invented

**Law.** Durations come from a scale (150 / 250 / 500 / 700 ms). iirose's raw tokens are `speed50 … speed5000` multiplied by `speedRatio = 0.5`. Feedback lives under 250 ms; an entrance is 500 ms; nothing exceeds 700 ms.

**Why.** Duration is a system property, not a per-component choice. A user can set the site's global speed in one cookie, and every animation stays in proportion.

**Failure prevented.** A 1.2 s hero fade next to a 90 ms button that feels broken.

## 3. Ink, not gray

**Law.** Text is white at .75 / .5 / .35 opacity. Icons at .7. Never a gray hex on black.

**Why.** Opacity preserves the relationship between layers. `#999` on `#000` is 5.3:1, but the same "#999" over a photograph or a lighter panel flips to unreadable. White-at-alpha composites correctly on any backdrop, and it automatically respects the surface ramp.

**Failure prevented.** Body text that dies the moment a wallpaper sits behind it.

## 4. Elevation is one function

**Law.** `0 0 Npx rgba(0,0,0,.12), 0 Npx Npx rgba(0,0,0,.24)`, N ∈ {0.5, 1, 2, 3, 4}.

**Why.** iirose's CSS contains exactly this family — 24 occurrences of the N=1 form — which is why panels feel like stacked paper rather than floating glass. The double shadow (a tight ambient ring plus a directional drop) is what makes a 1px-offset card read as physically above the page without any blur halo.

**Failure prevented.** The uniform `0 8px 24px rgba(0,0,0,.4)` shadow that makes every card look like a floating sticker.

## 5. Hairlines carry structure

**Law.** 1px borders at `rgba(255,255,255,.08–.16)`. No 2px dividers, no thick frames, no borders plus shadows plus background fills on the same edge.

**Why.** On black, a 1px white line at 12% is the strongest structural signal available without adding light. It defines a region without brightening it. iirose's message rows, gender chips and dividers are all built this way.

**Failure prevented.** Boxes drawn three times over: border, shadow, and fill.

## 6. Square is the default

**Law.** Radius 0 for surfaces, 12px for the "leaf" shape, 38px for pills, 50% for status dots of 8px or less. Nothing else.

**Why.** Rounded corners are a semantic, not a default. A square panel reads as a place; a 12px leaf reads as a token; a 38px pill reads as an action. When everything is 16px, the eye stops distinguishing places from actions.

**Failure prevented.** The "SaaS card" look where every surface is a rounded rectangle.

## 7. Glass is a plane

**Law.** One rgba fill plus a backdrop blur. No multi-stop gradients on chrome, no nested blur, no frosted card inside a frosted card.

**Why.** iirose's input bar is a single translucent slab over the wallpaper — it reads as glass because the texture behind it is rich, not because the glass is elaborate. Gradient chrome plus blur produces mud.

**Failure prevented.** "Glassmorphism" that looks like frosted plastic at 3 layers deep.

## 8. Texture beats gradient

**Law.** Backgrounds are photographs (wood, paper, concrete) **or a procedural material** (SVG turbulence, noise, grain) darkened to 8–15% brightness, optionally blurred. CSS gradients are only for light falloff, never for "atmosphere".

**Why.** A real photograph carries micro-structure that no CSS gradient reproduces; at low luminance it reads as material instead of effect. iirose ships a wood-grain wallpaper behind nearly every screen, and it is doing most of the perceived quality work.

**Failure prevented.** Purple-blue mesh gradients — the single most recognisable "AI-generated UI" tell.

## 9. State is opacity

**Law.** hover .7, active .35, disabled .35, selected = hairline + full ink.

**Why.** Opacity is reversible and background-agnostic. iirose's `.whoisTouch2` and buttons use exactly `.7` / `.1`; this system keeps hover .7 but raises press to .35, because .1 on a 150 ms press reads as a flicker rather than a press. Colour changes then keep meaning: pink for female, blue for male, warm for highlight.

**Failure prevented.** Hover states that shift hue and make buttons look like links.

## 10. Motion enters, never performs

**Law.** Elements fade/translate in on mount. No infinite loops except ambient weather ≤ 8% opacity. No parallax on text. No scroll-jacking.

**Why.** A page that animates while you read is a page that competes with you. iirose's loops are weather (sakura, snow) — slow, peripheral, ignorable.

**Failure prevented.** The dashboard where every number counts up and every section slides in.

---

## The meta-law

**Remove one thing before shipping.** Every screen in this system has one fewer decorative element than the author wanted. Test: name what each element is for; if the answer is "to fill the space", delete it.
