import { useEffect, useState } from 'react'

type Work = {
  index: string
  title: string
  desc: string
  tag: string
  href: string
}

const works: Work[] = [
  {
    index: '01',
    title: 'InfinityExpansion 1.21.4',
    desc: '无尽贪婪的简体中文适配，Slimefun4 附属插件。',
    tag: 'SLIMEFUN',
    href: 'https://github.com/LiCo16zy/InfinityExpansion_1.21.4',
  },
  {
    index: '02',
    title: 'FinalTECH-Changed',
    desc: '乱序技艺的简中粘连适配，附带大量平衡性调整与修复。',
    tag: 'MODPACK',
    href: 'https://github.com/LiCo16zy/FinalTECH-Changed',
  },
  {
    index: '03',
    title: 'Tooltip-Scroll-Fabric',
    desc: '用滚轮或按键移动物品提示框的客户端模组。',
    tag: 'FABRIC',
    href: 'https://github.com/LiCo16zy/Tooltip-Scroll-Fabric',
  },
  {
    index: '04',
    title: 'NearLink camera ops',
    desc: '星闪相机在 OpenHarmony 上的操作实验。',
    tag: 'SYSTEM',
    href: 'https://github.com/LiCo16zy/NearLink-OpenHarmony-camera-ops',
  },
  {
    index: '05',
    title: 'LiCo and Obs',
    desc: 'Obsidian 的文档组织方式与日常记录习惯。',
    tag: 'NOTES',
    href: 'https://github.com/LiCo16zy/LiCo-and-Obs',
  },
  {
    index: '06',
    title: 'gugu-gallery',
    desc: 'Love from all ones. 一个安静的收藏夹。',
    tag: 'GALLERY',
    href: 'https://github.com/LiCo16zy/gugu-gallery',
  },
]

const now: [string, string][] = [
  ['正在', '把 Slimefun 的数值改到能长期玩下去。'],
  ['在读', 'Electron 与 Chromium 的渲染管线。'],
  ['在做', '这个站点本身——用一套刚整理完的界面规则写成。'],
]

function App() {
  const [mode, setMode] = useState<'noir' | 'paper'>(() => {
    const q = new URLSearchParams(window.location.search).get('mode')
    if (q === 'paper' || q === 'noir') return q
    return localStorage.getItem('mode') === 'paper' ? 'paper' : 'noir'
  })

  useEffect(() => {
    if (mode === 'paper') document.documentElement.setAttribute('data-mode', 'paper')
    else document.documentElement.removeAttribute('data-mode')
    localStorage.setItem('mode', mode)
  }, [mode])

  return (
    <>
      <div className="backdrop" aria-hidden="true">
        <div className="backdrop__grain" />
        <div className="backdrop__light" />
      </div>

      <a className="skip" href="#works">
        跳到作品
      </a>

      <header className="topbar">
        <a className="mark" href="./">
          LiCo16zy
        </a>
        <nav className="topbar__nav">
          <a href="#works">作品</a>
          <a href="#now">近况</a>
          <a href="#contact">联系</a>
          <button
            className="mode"
            onClick={() => setMode(mode === 'noir' ? 'paper' : 'noir')}
            aria-label={mode === 'noir' ? '切换到浅色' : '切换到深色'}
            title={mode === 'noir' ? '浅色' : '深色'}
          >
            {mode === 'noir' ? '◐' : '◑'}
          </button>
        </nav>
      </header>

      <main className="shell">
        <section className="hero">
          <div className="hero__main">
            <p className="eyebrow">PERSONAL SITE · 2026</p>
            <h1 className="hero__display">
              把复杂的东西，
              <br />
              做得安静。
            </h1>
            <p className="hero__lead">
              我写 Minecraft 的模组与平衡，整理 Obsidian 里的知识，也给 OpenHarmony
              写点小工具。界面和代码一样，是作品的一部分。
            </p>
            <div className="hero__meta">
              <span>MODS</span>
              <span>NOTES</span>
              <span>TOOLS</span>
            </div>
          </div>
          <aside className="hero__aside" aria-label="页面技术说明">
            <p className="aside__label">COLOPHON</p>
            <dl className="aside__list">
              <div>
                <dt>TYPE</dt>
                <dd>PingFang SC · 12 / 14 / 20 / 64</dd>
              </div>
              <div>
                <dt>MOTION</dt>
                <dd>cubic-bezier(.19, 1, .22, 1)</dd>
              </div>
              <div>
                <dt>MATERIAL</dt>
                <dd>程序化木纹 · 亮度 10%</dd>
              </div>
              <div>
                <dt>CODE</dt>
                <dd>MIT · iirose-like</dd>
              </div>
            </dl>
          </aside>
        </section>

        <section className="block" id="works">
          <div className="block__head">
            <h2 className="label">SELECTED WORKS</h2>
            <span className="count">06</span>
          </div>
          <ul className="works">
            {works.map((w, i) => (
              <li key={w.title} style={{ ['--i' as string]: i }}>
                <a className="work" href={w.href} target="_blank" rel="noreferrer">
                  <span className="work__index">{w.index}</span>
                  <span className="work__main">
                    <span className="work__title">{w.title}</span>
                    <span className="work__desc">{w.desc}</span>
                  </span>
                  <span className="work__tag">{w.tag}</span>
                  <span className="work__arrow" aria-hidden="true">
                    ↗
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section className="block" id="now">
          <div className="block__head">
            <h2 className="label">NOW</h2>
            <span className="count">03</span>
          </div>
          <dl className="now">
            {now.map(([k, v]) => (
              <div className="now__row" key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="block block--contact" id="contact">
          <div className="block__head">
            <h2 className="label">CONTACT</h2>
          </div>
          <div className="contact">
            <a className="contact__mail" href="mailto:3190219467@qq.com">
              3190219467@qq.com
            </a>
            <a className="contact__gh" href="https://github.com/LiCo16zy" target="_blank" rel="noreferrer">
              github.com/LiCo16zy ↗
            </a>
          </div>
          <p className="contact__note">
            这个页面用 <a href="https://github.com/LiCo16zy/iirose-like">iirose-like</a> 的规则写成：
            一条缓动曲线，一个阴影函数，两处留白。没有使用 iirose 的任何素材。
          </p>
        </section>
      </main>

      <footer className="foot">
        <span>© 2026 LiCo16zy</span>
        <span>一条曲线 · 一个阴影函数 · 40px 轨道</span>
      </footer>
    </>
  )
}

export default App