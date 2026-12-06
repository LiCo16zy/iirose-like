# 08 — The experience layer

A page is looked at. A room is **entered**. iirose is a room: a persistent scene, floating panels, a chat stream that answers, weather you can ignore, and sound you can turn off. This file is the difference between a page that looks quiet and a place that feels alive.

Static composition is the floor, not the ceiling. If the user says "it is not fun", the missing layer is almost always here.

## 1. Build a place, not a page

- One persistent scene fills the viewport: material, a title that says where you are, a status line.
- Panels float over the scene and **push** the scene aside (or slide over it) — they do not navigate away.
- The scene never reloads; only panels change. The user should feel they never left the room.

Minimum viable place: scene + room card (where am I) + stream (what is happening) + composer (what can I do) + dock (what else exists).

## 2. Every input answers within 100 ms

The rule that makes an interface feel alive: **something must happen immediately**, even if the real result takes longer.

| Input | Immediate reply |
|---|---|
| click a dock item | panel starts moving (250ms), click sound |
| press Enter | message appears at once, send sound |
| hover | opacity .7, 150ms |
| press | opacity .35, 150ms |
| open a menu | panel edge appears in the same frame |

If the real answer takes time, add a **typing indicator** (three 4px dots, 900ms pulse) rather than freezing. Never leave 300ms of nothing.

## 3. Sound: synthesize, keep it tiny, always mutable

iirose ships mp3 effects; you can do better with ten lines of WebAudio and no licensing.

```js
const c = new AudioContext()
function blip(freq, to, dur = 0.05, gain = 0.04) {
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime
  o.type = 'sine'; o.frequency.setValueAtTime(freq, t)
  if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(gain, t + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02)
}
```

Rules:

- **Length** 40–120 ms. A UI sound that lasts longer than a blink is a sound effect.
- **Gain** .02–.05 (−30 dB-ish). If it is audible over music, it is too loud.
- **Pitch carries meaning**: click 880 Hz triangle, open 420→720 sweep, close 700→430, message 660 + 990, error 220.
- **Default**: silent until the first user gesture (autoplay policy), then on; the mute toggle is always visible and persists.
- **Never** loop ambient audio, never play on hover in a list, never play more than one sound per action.

## 4. Entrance, then stillness

- The stream enters from the side (translateX 22px + opacity, 500ms) — a conversation is horizontal.
- Panels enter from the edge (translateX 100% → 0, 250ms) and push the stage by their width.
- The boot screen lasts 600–900 ms, is skippable by click, and is the only place a full-screen animation is allowed.
- Nothing animates after that except ambient dust and a slow status pulse.

## 5. Ambient weather

Dust, petals, snow: 20–30 particles, 2–4 px, opacity ≤ .5 individually and visually ≤ 8% overall, linear fall 20–30 s, paused when `document.hidden`. It is wallpaper, not entertainment — if a user notices it before the content, it is too strong.

## 6. One hidden reply

A place feels alive when it answers something unasked. Keep exactly **one** easter egg: a keyword that changes the weather (type "樱花" → petals + a chime), a konami code, a long-press. One. Two is a gimmick.

## 7. Mobile

- The dock becomes a bottom bar (icon + 10px label), the panel becomes full-width.
- The composer stays above the dock, never under the keyboard.
- Tap targets 40×40; hover styles are not used.

## 8. What still must hold

The ten laws still apply: one curve, one shadow function, ink not gray, hairlines, square-by-default, texture over gradient, opacity states, entrance-only motion. The experience layer adds **response**, not decoration. If a sound or a particle does not help the user understand where they are or what just happened, delete it.

## Self-check

- Click anything: did something happen within one frame?
- Turn sound off: is the interface still complete?
- Watch for 30 seconds doing nothing: is the only movement weather?
- Remove the easter egg: does the place still feel alive? (If not, the base layer is too thin.)
