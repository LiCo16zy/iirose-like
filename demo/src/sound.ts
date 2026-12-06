// Tiny WebAudio synth: no assets, no licensing, opt-out.
let ctx: AudioContext | null = null
let muted = false

export function setMuted(v: boolean) {
  muted = v
}

function ac(): AudioContext | null {
  if (muted) return null
  if (!ctx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return null
    ctx = new Ctor()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

type Voice = { freq: number; to?: number; dur: number; type: OscillatorType; gain: number; delay?: number }

function voice(v: Voice) {
  const c = ac()
  if (!c) return
  const t0 = c.currentTime + (v.delay ?? 0)
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = v.type
  osc.frequency.setValueAtTime(v.freq, t0)
  if (v.to) osc.frequency.exponentialRampToValueAtTime(v.to, t0 + v.dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(v.gain, t0 + 0.008)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + v.dur)
  osc.connect(g).connect(c.destination)
  osc.start(t0)
  osc.stop(t0 + v.dur + 0.02)
}

export type SoundName = 'click' | 'open' | 'close' | 'send' | 'recv' | 'boot'

export function play(name: SoundName) {
  switch (name) {
    case 'click':
      voice({ freq: 880, dur: 0.045, type: 'triangle', gain: 0.035 })
      break
    case 'open':
      voice({ freq: 420, to: 720, dur: 0.12, type: 'sine', gain: 0.04 })
      break
    case 'close':
      voice({ freq: 700, to: 430, dur: 0.11, type: 'sine', gain: 0.035 })
      break
    case 'send':
      voice({ freq: 660, dur: 0.05, type: 'sine', gain: 0.04 })
      voice({ freq: 990, dur: 0.04, type: 'sine', gain: 0.02, delay: 0.05 })
      break
    case 'recv':
      voice({ freq: 520, dur: 0.05, type: 'sine', gain: 0.03 })
      break
    case 'boot':
      voice({ freq: 220, to: 440, dur: 0.35, type: 'sine', gain: 0.03 })
      break
  }
}
