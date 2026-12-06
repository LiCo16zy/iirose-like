# 05 — Components

Copy these. They assume `assets/tokens.css` is loaded.

## Panel

The base surface. 40px rail, 1px hairline, z-1.

```html
<section class="panel">
  <header class="panel__rail">
    <span class="panel__icon">◈</span>
    <span class="panel__title">ROOM SETTINGS</span>
    <button class="icon-btn" aria-label="Close">×</button>
  </header>
  <div class="panel__body">...</div>
  <footer class="panel__rail panel__rail--bottom">
    <button class="btn">Cancel</button>
    <button class="btn btn--primary">Save</button>
  </footer>
</section>
```

```css
.panel {
  background: var(--c-surface-1);
  border: 1px solid var(--line-1);
  box-shadow: var(--z-1);
  display: grid;
  grid-template-rows: var(--rail) 1fr auto;
}
.panel__rail {
  height: var(--rail);
  display: flex;
  align-items: center;
  gap: var(--s-3);
  padding: 0 var(--s-5);
  border-bottom: 1px solid var(--line-1);
}
.panel__rail--bottom { border-bottom: 0; border-top: 1px solid var(--line-1); }
.panel__title {
  font-size: var(--fs-12);
  letter-spacing: var(--track-label);
  color: var(--ink-2);
  text-transform: uppercase;
}
.panel__body { padding: var(--s-5); }
```

## Row list

For messages, settings items, search results. 40px is the minimum; 64px when there is a meta line.

```html
<li class="row">
  <img class="row__face" src="..." alt="">
  <div class="row__main">
    <div class="row__meta"><span class="row__name">name</span><time>20:41</time></div>
    <p class="row__text">Message text.</p>
  </div>
</li>
```

```css
.row {
  display: flex;
  gap: var(--s-3);
  padding: var(--s-3) var(--s-5);
  border-bottom: 1px solid var(--line-1);
  transition: background-color var(--d-fast) var(--ease);
}
.row:hover { background: var(--c-surface-2); }
.row__face { width: 32px; height: 32px; border-radius: 0; filter: grayscale(1); }
.row__meta { display: flex; gap: var(--s-2); align-items: baseline; }
.row__name { color: var(--ink-full); font-size: var(--fs-13); }
.row__meta time { color: var(--ink-3); font-size: var(--fs-12); }
.row__text { margin: 0; color: var(--ink-1); }
```

Avatars are square and desaturated. Round avatars are allowed only in a user profile header, never in a list — the list must read as a ledger.

## Pill button

```css
.btn {
  height: 32px;
  padding: 0 var(--s-5);
  border: 1px solid var(--line-2);
  border-radius: var(--r-pill);
  color: var(--ink-1);
  font-size: var(--fs-13);
  transition: opacity var(--d-fast) var(--ease),
              border-color var(--d-fast) var(--ease);
}
.btn:hover { opacity: .7; border-color: var(--line-3); }
.btn:active { opacity: .1; }
.btn--primary { color: var(--ink-full); border-color: var(--line-3); }
```

A primary button is the same button with brighter ink and border — never a filled accent.

## Chip

```css
.chip {
  display: inline-flex; align-items: center; gap: 6px;
  height: 24px; padding: 0 10px;
  border: 1px solid var(--line-2);
  border-radius: var(--r-leaf);
  font-size: var(--fs-12);
  color: var(--ink-2);
}
.chip--female { border-color: color-mix(in srgb, var(--accent) 45%, transparent); color: var(--accent); }
```

## Glass input

```css
.input-bar {
  display: flex; align-items: center; gap: var(--s-3);
  padding: 0 var(--s-5); height: 56px;
  background: rgba(255,255,255,.05);
  border: 1px solid var(--line-1);
  backdrop-filter: blur(12px) saturate(.8);
}
.input-bar input {
  flex: 1; height: 100%;
  color: var(--ink-1); caret-color: var(--ink-full);
}
.input-bar input::placeholder { color: var(--ink-3); }
```

One glass surface per screen. If the input sits on a panel, drop the blur and keep the fill.

## Tabs

```css
.tabs { display: flex; gap: var(--s-5); border-bottom: 1px solid var(--line-1); }
.tab {
  position: relative; padding: 0 0 var(--s-2);
  color: var(--ink-2); font-size: var(--fs-13);
  transition: color var(--d-base) var(--ease);
}
.tab[aria-selected="true"] { color: var(--ink-full); }
.tab[aria-selected="true"]::after {
  content: ""; position: absolute; left: 0; right: 0; bottom: -1px;
  height: 1px; background: var(--ink-full);
}
```

## Toast

```css
.toast {
  position: fixed; left: 50%; bottom: var(--s-5);
  transform: translate(-50%, 12px);
  min-width: 240px; max-width: 432px;
  padding: var(--s-3) var(--s-5);
  background: var(--c-surface-2);
  border: 1px solid var(--line-2);
  box-shadow: var(--z-2);
  opacity: 0;
  transition: opacity var(--d-base) var(--ease), transform var(--d-base) var(--ease);
}
.toast[data-open="true"] { opacity: 1; transform: translate(-50%, 0); }
```

## Hero statement

```html
<header class="hero">
  <p class="hero__eyebrow">PERSONAL SITE · 2026</p>
  <h1 class="hero__display">Quiet interfaces,<br>built to last.</h1>
  <p class="hero__lead">One paragraph. Two sentences maximum.</p>
</header>
```

```css
.hero { padding: 120px 0 80px; }
.hero__eyebrow {
  font-size: var(--fs-12); letter-spacing: var(--track-label);
  color: var(--ink-3); margin: 0 0 var(--s-5);
}
.hero__display {
  margin: 0; font-size: clamp(32px, 6vw, 64px);
  line-height: 1.15; letter-spacing: var(--track-display);
  font-weight: 500; color: var(--ink-full);
}
.hero__lead { margin: var(--s-5) 0 0; max-width: 46ch; color: var(--ink-2); font-size: var(--fs-16); }
```

## Empty state

```html
<div class="empty"><span class="empty__glyph">◌</span><p>Nothing here yet.</p></div>
```

```css
.empty { display: grid; place-items: center; gap: var(--s-3); padding: var(--s-7) 0; color: var(--ink-3); }
.empty__glyph { font-size: 24px; opacity: .5; }
```

## Anti-recipes

- Card with 16px radius + coloured shadow + gradient border.
- Button with three states defined by three background colours.
- Modal with both a scrim blur and a backdrop blur and a shadow.
- Icon set mixing emoji, SVG and a glyph font.
