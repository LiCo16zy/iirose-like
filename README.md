# iirose-like

一套「安静但贵」的界面系统，从一个已经漂亮了六年的中文虚拟世界 **iirose.com（蔷薇花园）** 里逆向提炼出来，整理成任何 agent 都能直接装载的 skill。

不是 iirose 的复刻，也不是它的插件——只借用它的克制：一条缓动曲线、一个阴影函数、一套字号，以及「不装饰」的纪律。

## 它解决什么问题

Agent 生成的界面通常不难看，而是**散**：六种缓动、十六像素圆角、灰字、彩色阴影、紫蓝渐变。这套系统用十条法 + 硬数值替代形容词，让"高级感"变成可执行、可检查的东西。

## 仓库结构

```
SKILL.md                 十条法、工作流、验收门（英文，触发词中英双语）
references/
  00-principles.md       每条法为什么存在，附 iirose 证据
  01-tokens.md           令牌表与推导
  02-motion.md           曲线、时长、入场、3D 面板
  03-layout.md           40px 轨道、栅格、密度、响应式
  04-type-color.md       字号、字距、对比度算法、图上文字
  05-components.md       可直接复制的组件
  06-review.md           十项验收清单
  07-sources.md          证据与版权
  08-experience.md       体验层：房间、响应、声音、天气、彩蛋
assets/tokens.css        全部变量
assets/ref-room.png      现场截图（仅研究用途）
examples/panel.html      组件画廊（单文件，可直接打开）
demo/                    用这套系统做出来的个人主页
```

## 怎么给 agent 用

1. 把整个目录放进 agent 的 skills 目录（或直接读 `SKILL.md`）。
2. 让 agent 先读 `SKILL.md` → `references/00-principles.md`，动手时查 `05-components.md`。
3. 交付前强制跑 `references/06-review.md` 的十项检查。

`SKILL.md` 的 frontmatter 带中英双语触发词，Claude Code / DSH / Codex 类 agent 都能命中。

## 最短路径

```html
<link rel="stylesheet" href="assets/tokens.css">
```

然后只用 `--ink-*`、`--line-*`、`--z-*`、`--fs-*`、`--ease`。新增颜色之前先读 `01-tokens.md` 的「Extending」一节。

## Demo

`demo/` 不是一张个人主页海报，而是一间**可以进的房间**，部署在 GitHub Pages：
https://lico16zy.github.io/iirose-like/

![demo](assets/demo-room.png)

进去之后：

- 左边五扇门：作品 / 近况 / 联系 / 主题 / 声音，打开会**推开**房间而不是跳转；
- 下面能打字，回车发言，对方会回你（还会打字动画）；输入「樱花」有彩蛋；
- 右上角切深浅色、关声音；声音是 WebAudio 现场合成的，没有音频文件；
- 启动页 700ms，可点击跳过；空气里有尘埃，暂停在后台标签页。

- `?boot=off` 跳过启动页，`?panel=works` 直接开某扇门，`?petals=1` 看樱花，`?mode=paper` 浅色，`?motion=off` 关动效。
- 没有使用任何 iirose 素材：木纹是 SVG 噪声程序化生成的，音效是振荡器合成的。

## 冷启动验证

`tests/` 里留着两个**没看过 demo** 的 agent 产出的页面与自检报告：只给它们 `SKILL.md` + `references/` + `tokens.css`，让它们分别做设置面板和落地页。两轮都跑出 10/10，并各自指出同一批文档矛盾（字号、玻璃、留白、Toast、材质），这些已全部修正。改动规则后可以用它们做回归。

## 研究笔记

`research/` 放置了三份中文原始调研：前端实现与视觉令牌、插件体系、桌面端 Electron 壳。它们是本 skill 的证据来源，包含对原站代码的引用，仅作研究用途。

## 许可

代码与文字 MIT。参考截图与第三方素材仅用于学习研究，**不得复用或商用**，详见 [NOTICE.md](NOTICE.md)。