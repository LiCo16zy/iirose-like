import { useCallback, useEffect, useRef, useState } from 'react'
import { play, setMuted, type SoundName } from './sound'

type Msg = { id: number; from: 'sys' | 'host' | 'me'; text: string; time: string }
type PanelKey = 'works' | 'now' | 'contact' | 'theme' | 'sound'

const works = [
  { n: '01', title: 'InfinityExpansion 1.21.4', desc: '无尽贪婪的简体中文适配，Slimefun4 附属。', tag: 'SLIMEFUN', href: 'https://github.com/LiCo16zy/InfinityExpansion_1.21.4' },
  { n: '02', title: 'FinalTECH-Changed', desc: '乱序技艺的简中适配与大量平衡性调整。', tag: 'MODPACK', href: 'https://github.com/LiCo16zy/FinalTECH-Changed' },
  { n: '03', title: 'Tooltip-Scroll-Fabric', desc: '用滚轮移动物品提示框的客户端模组。', tag: 'FABRIC', href: 'https://github.com/LiCo16zy/Tooltip-Scroll-Fabric' },
  { n: '04', title: 'NearLink camera ops', desc: '星闪相机在 OpenHarmony 上的操作实验。', tag: 'SYSTEM', href: 'https://github.com/LiCo16zy/NearLink-OpenHarmony-camera-ops' },
  { n: '05', title: 'LiCo and Obs', desc: 'Obsidian 的文档组织方式与记录习惯。', tag: 'NOTES', href: 'https://github.com/LiCo16zy/LiCo-and-Obs' },
  { n: '06', title: 'gugu-gallery', desc: 'Love from all ones. 一个安静的收藏夹。', tag: 'GALLERY', href: 'https://github.com/LiCo16zy/gugu-gallery' },
]

const now = [
  ['正在', '把 Slimefun 的数值改到能长期玩下去。'],
  ['在读', 'Electron 与 Chromium 的渲染管线。'],
  ['在做', '这个房间本身——用一套刚整理完的界面规则写成。'],
]

const replyPool: Record<string, string[]> = {
  works: ['六个东西，左边那扇门里全在。', '作品都在「作品」面板，点一下。'],
  contact: ['3190219467@qq.com，或者 GitHub 上找 LiCo16zy。'],
  hello: ['晚上好。随便坐。', '在的。'],
  default: ['嗯。', '这个房间是我用一套叫 iirose-like 的规则搭的。', '想看点别的就点左边的门。'],
}

function hhmm() {
  const d = new Date()
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0')
}

function pick(text: string) {
  const t = text.toLowerCase()
  if (/作品|project|repo|代码/.test(t)) return replyPool.works[Math.floor(Math.random() * 2)]
  if (/联系|邮箱|mail|contact|github/.test(t)) return replyPool.contact[0]
  if (/你好|hi|hello|在吗|嗨/.test(t)) return replyPool.hello[Math.floor(Math.random() * 2)]
  return replyPool.default[Math.floor(Math.random() * replyPool.default.length)]
}

export default function App() {
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [draft, setDraft] = useState('')
  const [panel, setPanel] = useState<PanelKey | null>(null)
  const [typing, setTyping] = useState(false)
  const [muted, setMutedState] = useState(false)
  const [booted, setBooted] = useState(() => new URLSearchParams(location.search).get('boot') === 'off')
  const [bootGone, setBootGone] = useState(() => new URLSearchParams(location.search).get('boot') === 'off')
  const [petals, setPetals] = useState<number[]>(() => (new URLSearchParams(location.search).get('petals') === '1' ? Array.from({ length: 26 }, (_, i) => i) : []))
  const [mode, setMode] = useState<'noir' | 'paper'>(() => {
    const q = new URLSearchParams(location.search).get('mode')
    if (q === 'paper' || q === 'noir') return q
    return localStorage.getItem('mode') === 'paper' ? 'paper' : 'noir'
  })
  const idRef = useRef(0)
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const push = useCallback((from: Msg['from'], text: string) => {
    setMsgs((m) => [...m, { id: ++idRef.current, from, text, time: hhmm() }])
  }, [])

  const sfx = useCallback((n: SoundName) => { play(n) }, [])

  // boot the room
  useEffect(() => {
    if (!booted) {
      const t = setTimeout(() => setBooted(true), 700)
      const t2 = setTimeout(() => setBootGone(true), 1200)
      return () => { clearTimeout(t); clearTimeout(t2) }
    }
    const q = new URLSearchParams(location.search)
    const t1 = setTimeout(() => push('sys', '你进入了「蔷薇花园 · 001」'), 120)
    const t2 = setTimeout(() => push('host', '随便坐。这里是我用 iirose-like 的规则搭的一个房间。'), 620)
    const t3 = setTimeout(() => push('host', '左边的门是作品、近况、联系。打字我也会回。'), 1180)
    const p = q.get('panel')
    const t4 = setTimeout(() => { if (p === 'works' || p === 'now' || p === 'contact' || p === 'theme' || p === 'sound') setPanel(p) }, 1400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4) }
  }, [booted, push])

  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [msgs, typing])

  useEffect(() => {
    if (mode === 'paper') document.documentElement.setAttribute('data-mode', 'paper')
    else document.documentElement.removeAttribute('data-mode')
    localStorage.setItem('mode', mode)
  }, [mode])

  useEffect(() => {
    setMutedState(localStorage.getItem('muted') === '1')
    setMuted(localStorage.getItem('muted') === '1')
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [panel])

  const openPanel = (p: PanelKey) => {
    if (panel === p) { closePanel(); return }
    setPanel(p)
    sfx('open')
  }

  const closePanel = () => {
    setPanel((cur) => {
      if (cur) sfx('close')
      return null
    })
  }

  const toggleMute = () => {
    const next = !muted
    setMutedState(next)
    setMuted(next)
    localStorage.setItem('muted', next ? '1' : '0')
    if (!next) play('click')
  }

  const send = () => {
    const text = draft.trim()
    if (!text) return
    push('me', text)
    setDraft('')
    sfx('send')
    if (/樱花|sakura|花/.test(text)) {
      const ids = Array.from({ length: 26 }, (_, i) => i + Date.now())
      setPetals(ids)
      window.setTimeout(() => setPetals([]), 5200)
    }
    setTyping(true)
    window.setTimeout(() => {
      setTyping(false)
      push('host', pick(text))
      sfx('recv')
    }, 700)
  }

  return (
    <div className="room" data-panel={panel ? 'true' : 'false'}>
      <div className="backdrop" aria-hidden="true">
        <div className="backdrop__light" />
        <div className="dust" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} style={{ ['--i' as string]: i }} />
          ))}
        </div>
      </div>

      {!bootGone && (
        <div className="boot" data-out={booted ? 'true' : 'false'} onClick={() => { setBooted(true); setBootGone(true) }}>
          <div className="boot__grid" />
          <div className="boot__title"><span>蔷薇花园 · 001</span></div>
          <p className="boot__hint">点击进入</p>
        </div>
      )}

      {petals.length > 0 && (
        <div className="petals" aria-hidden="true">
          {petals.map((p, i) => <span key={p} style={{ ['--i' as string]: i }} />)}
        </div>
      )}

      <header className="bar">
        <a className="mark" href="./">LiCo16zy</a>
        <div className="bar__meta">
          <span className="dot" />
          <span className="bar__count">在线 12</span>
        </div>
        <div className="bar__acts">
          <button className="icon-btn" onClick={() => { setMode(mode === 'noir' ? 'paper' : 'noir'); sfx('click') }} aria-label="切换深浅">
            {mode === 'noir' ? '◐' : '◑'}
          </button>
          <button className="icon-btn" onClick={toggleMute} aria-label={muted ? '打开声音' : '关闭声音'}>
            {muted ? '♪̸' : '♪'}
          </button>
        </div>
      </header>

      <main className="stage">
        <div className="roomcard">
          <p className="roomcard__kicker">蔷薇花园 · 001</p>
          <h1 className="roomcard__title">LiCo16zy 的房间</h1>
          <p className="roomcard__hint">左边是门，下面能说话。</p>
        </div>
        <div className="stream" ref={listRef} role="log" aria-live="polite">
          {msgs.map((m) => (
            m.from === 'sys'
              ? <p className="sys" key={m.id}>{m.text}</p>
              : (
                <article className={'msg' + (m.from === 'me' ? ' msg--me' : '')} key={m.id}>
                  <span className="msg__face" aria-hidden="true">{m.from === 'me' ? '我' : 'L'}</span>
                  <div className="msg__body">
                    <div className="msg__meta">
                      <span className="msg__name">{m.from === 'me' ? '你' : 'LiCo16zy'}</span>
                      <time>{m.time}</time>
                    </div>
                    <p className="msg__text">{m.text}</p>
                  </div>
                </article>
              )
          ))}
          {typing && (
            <div className="typing" aria-label="对方正在输入">
              <span /><span /><span />
            </div>
          )}
        </div>

        <form className="composer" onSubmit={(e) => { e.preventDefault(); send() }}>
          <button type="button" className="composer__ic" onClick={() => openPanel('works')} aria-label="作品">◈</button>
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="说点什么…"
            aria-label="输入消息"
            maxLength={120}
          />
          <button type="submit" className="composer__send" aria-label="发送">↗</button>
        </form>
      </main>

      <nav className="dock" aria-label="房间入口">
        {([['works', '◈', '作品'], ['now', '◷', '近况'], ['contact', '✉', '联系'], ['theme', '◐', '主题'], ['sound', '♪', '声音']] as const).map(([key, glyph, label]) => (
          <button key={key} className="dock__btn" data-on={panel === key} onClick={() => openPanel(key)}>
            <span className="dock__glyph">{glyph}</span>
            <span className="dock__label">{label}</span>
          </button>
        ))}
      </nav>

      <aside className="panel" data-open={panel ? 'true' : 'false'} aria-hidden={panel ? 'false' : 'true'}>
        <header className="panel__rail">
          <span className="panel__title">{panel ? ({ works: '作品', now: '近况', contact: '联系', theme: '主题', sound: '声音' } as Record<PanelKey, string>)[panel] : ''}</span>
          <button className="icon-btn" onClick={closePanel} aria-label="关闭">×</button>
        </header>
        <div className="panel__body">
          {panel === 'works' && (
            <ul className="list">
              {works.map((w) => (
                <li key={w.n}>
                  <a className="item" href={w.href} target="_blank" rel="noreferrer">
                    <span className="item__n">{w.n}</span>
                    <span className="item__main">
                      <span className="item__title">{w.title}</span>
                      <span className="item__desc">{w.desc}</span>
                    </span>
                    <span className="item__tag">{w.tag}</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {panel === 'now' && (
            <dl className="nowlist">
              {now.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
            </dl>
          )}
          {panel === 'contact' && (
            <div className="contact">
              <a className="contact__mail" href="mailto:3190219467@qq.com">3190219467@qq.com</a>
              <a className="contact__gh" href="https://github.com/LiCo16zy" target="_blank" rel="noreferrer">github.com/LiCo16zy ↗</a>
              <p className="contact__note">这个房间用 iirose-like 的规则写成，没有使用 iirose 的任何素材。</p>
            </div>
          )}
          {panel === 'theme' && (
            <div className="choice">
              <button className="btn" data-on={mode === 'noir'} onClick={() => { setMode('noir'); sfx('click') }}>深色</button>
              <button className="btn" data-on={mode === 'paper'} onClick={() => { setMode('paper'); sfx('click') }}>浅色</button>
            </div>
          )}
          {panel === 'sound' && (
            <div className="choice">
              <button className="btn" data-on={!muted} onClick={() => { if (muted) toggleMute() }}>开</button>
              <button className="btn" data-on={muted} onClick={() => { if (!muted) toggleMute() }}>关</button>
              <p className="contact__note">声音是 WebAudio 现场合成的，没有音频文件。</p>
            </div>
          )}
        </div>
      </aside>
    </div>
  )
}