# 删除房间 · 单文件验证报告

产物：`tmp-verify/dialog.html`（单文件，366 行 / 15,662 字符，内联 tokens + 组件层 + 脚本）。
证据图：`dialog-open.png`、`dialog-closed.png`、`dialog-after.png`、`dialog-375.png`、`dialog-320.png`（Edge headless 实拍；375/320 两图用同源 iframe 锁定视口拍摄，因为 headless 窗口有最小宽度）。

## 1. 读了哪些文件

| 文件 | 用途 |
|---|---|
| `D:\codespace\iirose-like\SKILL.md` | 十条法则、类型角色、硬数字、反模式 |
| `references/00-principles.md` | 每条法则的「为什么 / 防止什么」 |
| `references/01-tokens.md` | surface / ink / hairline / glass / elevation / radius 的取值与限制 |
| `references/02-motion.md` | 曲线、时长表、入场模式、Toast 规范、性能规则 |
| `references/03-layout.md` | 40px 轨道、页面壳、背景三层、z-index 阶梯、断点 |
| `references/04-type-color.md` | 角色计数、CJK 字距、对比度算式 |
| `references/05-components.md` | panel / row / pill / toast 的配方 |
| `references/06-review.md` | 十项闸门与自评问题 |
| `references/07-sources.md` | 证据来源与版权边界 |
| `assets/tokens.css` | 原文整段内联进页面（校验：与源文件逐字节一致） |

未打开 `demo/`、`examples/`、`tests/`、`research/` 下任何文件；只在根目录列过文件名以确认路径存在。全程未联网，页面里 0 个 `http(s)://`、0 个 `<img>`。

## 2. 关键决定

1. **单文件 = 令牌原文 + 只用 var()**。`assets/tokens.css` 整段放进第一个 `<style>`，组件层第二个 `<style>` 里没有出现任何颜色/阴影/时长的字面量；断言脚本比对过内联段与源文件完全相同。
2. **材质用内联 SVG turbulence**（`feTurbulence baseFrequency="0.006 0.16" numOctaves="5" seed="11"` + `feColorMatrix` 0.42/0.36/0.30，整层 `opacity: .22`）。无外链、无位图。实测背景像素峰值 `#161412`（约 8.6% 亮度），底部 `#090806`，落在法则 8 的 8–15% 暗部。
3. **只有一层玻璃**：房间列表面板 `--glass` + `blur(12px)`，因为它背后确实压着 turbulence 材质；弹窗是实心 `#101010` + `--line-2`，因为弹窗背后是 65% 黑 scrim，不是材质——01-tokens 明确说「在不透明面板上 blur 无可采样，会变浑浊」。
4. **scrim 是平涂 65% 黑，不用 backdrop-filter**。这样全屏只有 1 个 blur，也避开 05 的反例「scrim blur + panel blur + shadow 同时上」。选 65% 而不是 85%，是为了让材质在弹窗打开时仍可读。
5. **结构只靠发丝线**：面板上下各 40px 轨道，行高 64px，行间 1px `--line-1`；无卡片、无圆角（除胶囊与 6px 圆点）。
6. **类型角色三个**：label 12（面板标题、弹窗眉题、按钮、行 meta、计数）、body 14（房名、两行说明、Toast）、display 24（仅弹窗问题一处）。CJK 24px 用 `--track-display-cjk`（0），12px 标签用 `.12em`。
7. **动效只做进出**：弹窗 250ms `opacity` + `translate3d(0,8px,0)`；Toast 250ms `opacity` + `translate(-50%,12px)`；按钮 hover/press 150ms `opacity`/`border-color`。0 个 `@keyframes`，0 个循环。
8. **确认后的结果链**：关闭（250ms）→ 行在 scrim 收起时移除 → 计数改「共 2 间 · 1 间有人」→ 触发按钮 `disabled` → Toast 文案 `已删除「雨声与书页」`，1600ms 后收起。行在 scrim 后面消失，看不到布局跳动。
9. **可访问性**：`role="dialog"` + `aria-modal` + `aria-labelledby`(24px 问题) + `aria-describedby`(两句说明)；打开焦点到「取消」（破坏性操作不默认聚焦确认），关闭焦点回触发按钮；Tab 在两个按钮间循环；Esc / 取消 / 点 scrim 三种关闭；背景 `main` 置 `inert`。
10. **命中区**：按钮 32px 高（配方值），用 `::after { inset: -4px }` 补到 40×40，满足 03 的最小点按尺寸，视觉上仍是 32px。
11. **响应式**：gutter 48 / 24 / 20 三档（仅 720、1080 两个断点）；弹窗 `max-width: 420px`、满宽减内边距；`<span class="nw">` 保住「雨声与书页」与「30 天」不被拆行。

## 3. 十项闸门

| # | 检查 | 结果 | 证据 |
|---|---|---|---|
| 1 | 一条曲线 | **PASS** | 组件层共 4 条 `transition`，每条都以 `var(--ease)` 结尾（断言脚本：不合规条数 = 0）。唯一出现 `cubic-bezier(...)` 的地方是 `tokens.css` 里 `--ease` 的定义本身，不是 transition 属性。 |
| 2 | 时长预算 | **PASS** | 4 条过渡只用 `--d-fast`(150) 与 `--d-base`(250)；无 500/700，无字面量毫秒。脚本里的 250 与 `--d-base` 对齐；Toast 的 1600 是「停留时间」计时器（02-motion 规定），不是动画时长。 |
| 3 | 没有灰字 | **PASS** | 12 条 `color:` 全部是 `var(--ink-*)`（用到 ink-1 / ink-2 / ink-icon / ink-full）；组件层 0 个 `#hex`、0 个 `rgb(`/`rgba(` 出现在 `color:` 上。 |
| 4 | 一个阴影函数 | **PASS** | 3 条 `box-shadow`：`var(--z-1)` 面板、`var(--z-3)` 弹窗、`var(--z-2)` Toast；0 条原始 rgba 阴影。黑底上阴影本就看不见——这正是法则 4 的意思。 |
| 5 | 发丝线结构 | **PASS** | 11 条 border 声明：9 条绘制均为 `1px solid var(--line-1 / --line-2)`，2 条是 `border-bottom: 0` 的复位（末行、底栏）。无 2px、无颜色字面量。 |
| 6 | 圆角纪律 | **PASS** | 只有 2 条 `border-radius`：`var(--r-dot)`（6px 圆点，≤ 8px，合法 50%）与 `var(--r-pill)`（38px，按钮 32px 高成胶囊）。面板、弹窗、Toast、行全部 0 圆角。 |
| 7 | 一种表面语言 | **PASS** | `backdrop-filter` 计数 = 1，作用于 `.panel`，采样对象是背后的 turbulence 材质 + 左上角光衰；弹窗实心，没有嵌套玻璃。渐变只有 1 处 `radial-gradient`（`.backdrop::after` 的光衰），0 处 `linear-gradient`，按钮/面板/头部都没有渐变。组件层只有两处颜色字面量，且都不是文字：scrim 的 `rgba(0,0,0,.65)` 与光衰的 `rgba(255,255,255,.055)`——03-layout 自己就是这么写 scrim 与 falloff 的。 |
| 8 | 类型角色 | **PASS** | 组件层 `font-size` 只有三种：12（6 处，label）、14（3 处，body）、24（1 处，display）。24 只出现一次（弹窗问题），没有第二个 display。按钮/标签 12，没有 13。 |
| 9 | 对比度 | **PASS** | 按 WCAG 公式实算：`#fff`/`#101010` = **19.03:1**（24px 问题）；ink-1 `.75`/`#101010` = **10.80:1**（两行说明、Toast）；ink-2 `.5`/`#101010` = **5.37:1**（眉题、行 meta、计数、按钮）；ink-2 在玻璃面板上 = **5.30:1**。正文全部 ≥ 5.3，无一低于 4.5。ink-3（3.22:1）只用作「空房间」的状态圆点（非文字）。 |
| 10 | 动效有理由 | **PASS** | 0 个 `@keyframes`、0 个循环。4 条过渡逐条有理由：① 按钮 hover/press 150ms —— 反馈；② scrim 250ms —— 遮罩进出；③ 弹窗 250ms opacity+translate —— 说明它从下方浮入（8px，在 8–16 区间内）；④ Toast 250ms —— 从下缘浮入、自动收起。没有滚动触发、没有视差、没有边读边动。 |

**行为验证**（Edge headless + DOM 探针，非人工目测）：

```json
{"openOnLoad":"true","focused":"取消","cancelHidden":true,"focusBack":"删除房间",
 "reopened":"true","after":{"open":"false","hidden":true,"rows":2,
 "count":"共 2 间 · 1 间有人","triggerDisabled":true,"toastOpen":"true",
 "toastText":"已删除「雨声与书页」","scrollW":1414}}
```

即：载入即开、焦点在「取消」；取消后 250ms 隐藏、焦点回到「删除房间」；可重开；确认后关闭、行数 3→2、计数更新、触发按钮禁用、Toast 文案正确；1440 宽无横向溢出（scrollW 1414 = 视口减滚动条）。

## 4. 歧义清单

仍然要猜、且猜法会改变成品的地方：

1. **「40px 轨道标题」是高度还是字号**。我读成「40px 高的轨道，标题是 12px label」（05 的 panel 配方），所以弹窗标题栏 40px、文字 12px。若它指的是 40px 字号，弹窗就必须再上一个 40px display，与 24px 问题构成两个 display，直接违反检查 8——我选了前者。
2. **弹窗默认开还是关**。这是一个「弹窗场景」的展示页，我让它载入即开（入场动画 250ms），代价是房间列表要等关闭后才完全可见；若目标是「房间列表页 + 可触发弹窗」，默认态应反过来，且首屏截图会看不到弹窗。
3. **破坏性操作用什么颜色**。令牌里没有 danger 语义色：`#FF0070` 是 female/emphasis，`#4EBBF9` 是 male/info，拿它们表示删除属于挪用语义；体系又规定主按钮只能是「更亮的墨 + 更亮的描边」，不能填色。于是确认键是单色 `--ink-full` + `--line-3`，与取消键只差一档亮度——在「安静」和「危险要显眼」之间，我服从了体系。若评审认为删除必须刺眼，这条是设计分歧而非实现错误。
4. **玻璃放在列表还是弹窗**。法则 7 要玻璃「背后有材质」；弹窗背后是 scrim（不是材质），所以我把它做成实心，玻璃留给列表。另一种读法是「弹窗才是需要玻璃的那层」（因为它浮在最上），但那样 blur 采样的是 65% 黑 scrim，01-tokens 说这会变浑浊。
5. **底栏「删除房间」作用在哪一间**。这个 fixture 没有选中模型，底栏动作默认作用于唯一的主角房间（弹窗文案里点名）。真实列表里这个动作应该长在行上；我为了不引入 kebab 菜单/选中态而没有这么做，代价是「删的是哪一间」只能靠弹窗文案消歧。
6. **删除后留残影还是移除**。我选择移除行 + 改计数（在 scrim 收起时完成，看不到跳变）。另一条路是保留 .35 透明度的「墓碑行」更能演示「状态即透明度」，但会和「共 2 间」的计数打架。
7. **窄屏的「两行说明」会变成三到四行**。375px 下说明仍是一行、24px 问题仍是一行；320px 下问题折成两行、说明折成两行。我没有为了维持行数去降字号（会把 body 拖到 13 或 display 拖到 20/32，破坏角色计数），文案也保持原样。
8. **CJK 标签用 .12em 字距**。04 说 label 一律 `.12em`，又说 CJK display 必须 0；12px 中文标签处在两者之间，我按 label 处理用了 .12em（看上去更「轨道」），24px 中文用 0。这条属于体系没写死的灰区。

## 5. 附：自评五问（06 的收尾）

- **删掉了什么**：删了弹窗轨道上的 ◈ 图标（让轨道标题与正文左对齐成一条线）、删了页面顶部的 eyebrow、删了行的 hover 底色和 chevron、删了关闭 ×（Esc/取消/scrim 已够）。
- **焦点在哪**：24px 的那句问题（删除「雨声与书页」？）；竞争者只有背景里被 scrim 压暗的房间列表。
- **被迫再删一个会删谁**：底栏的「删除房间」胶囊（它只是为了能重开弹窗而存在）。
- **320px / 200% 缩放**：320px 已实拍（`dialog-320.png`），无横向滚动，按钮仍可点；200% 缩放下 1440 屏只剩 720px 逻辑宽，落到平板档（gutter 20），弹窗仍以 420 封顶，行不溢出。
- **不看说明能认出体系吗**：能认出「黑底 + 发丝线 + 胶囊 + 单一曲线」这套纪律；但它不复刻 iirose，只是同一套约束下的一个删除场景。
