# settings.html — 交付说明

- 交付物：`tmp-verify/settings.html`（417 行，单文件，无构建、无外部资源）
- 唯一外部依赖：`<link rel="stylesheet" href="../assets/tokens.css">`（第 7 行）
- 模式：noir（不写 `data-mode`，深色来自 tokens.css 的 `:root`）
- 页面含：2 个面板（各 40px 头/底轨道）、3 个设置行、2 组胶囊按钮、2 个输入框（1 个在面板上）、Toast、空状态、带状态圆点的在线列表

## 1. 读了哪些文件

- `SKILL.md`
- `references/00-principles.md`
- `references/01-tokens.md`
- `references/02-motion.md`
- `references/03-layout.md`
- `references/04-type-color.md`
- `references/05-components.md`
- `references/06-review.md`
- `references/07-sources.md`
- `assets/tokens.css`

`demo/`、`examples/`、`tests/`、`research/` 未打开；未联网；`references/` 与 `assets/` 未改动。

**文档在任务中途更新过**：22:11 的 commit `074ef44` 改了 `04-type-color.md`（CJK 标签改为 `.06em`、新增 `--danger`）、`05-components.md`（rail 说明、modal 必须 solid）和 `assets/tokens.css`（新增 `--danger: #f00`）。上面的清单是我 22:00 读到的版本；之后我读了该 commit 的 diff 并按新版执行，所以 12px 中文标签（轨道标题、按钮、chip、区块头）现在全部是 `.06em`；行内说明 `.field-row__hint` 仍是无 tracking 的 12px 小字，按 04 里“12px with no tracking reads as small text”处理。

## 2. 关键决定（每行一条）

- 版心用 `.shell`：`max-width: calc(var(--content) + 2 * var(--gutter))`，gutter 48 / 24 / 20 分别对应 >1080 / ≥720 / <720。
- 20px gutter 没有 token，用 `calc(var(--s-4) + var(--s-1))` 合成（第 28 行），不引入新数值。
- CJK 标签 tracking 按 04 新版取 `.06em`，写成 `calc(var(--track-label) / 2)`（第 78、79、111、129、141、164 行）：tokens 里只有 `.12em` 的 `--track-label`，没有 `.06em` 变量。
- 布局：<720 单列；≥720 页头横排 + `1fr / 320px` 两列（8/4）；720–1080 的 4 栏只有 320px，设置行改为“标签在上、控件在下”，控件封顶 320px；≥1080 才回到左右一行。
- 面板是 `grid-template-rows: var(--rail) 1fr var(--rail)`，头/底轨道都严格 40px（第 68 行）。
- 面板正文 24px 内边距；行列表用负 margin 出血，行自带 `12px 24px` 内边距（第 82、85、86 行）。
- 行间分隔用 `.rows > .row + .row { border-top }` 与 `.member + .member { border-top }`（第 88、136 行），所以全页没有一处 `border: 0` 补丁。
- 背景是程序材质：一个内联 `feTurbulence`（`baseFrequency="0.012 0.32"`）+ `opacity: .2`（第 15、224–230 行），实测亮度 #14/#17（8–9%），再叠一层 `radial-gradient(..., var(--glass), transparent)` 光衰减（第 19 行）。
- 全页只有一处 `backdrop-filter`：页头玻璃搜索框（第 52 行），它下面确实是材质；面板上的输入框用 `--c-surface-2` 的 solid 变体（第 97 行），不 blur。
- 两个输入框：面板内“显示名”（solid，第 267 行）+ 页头“搜索成员或会话”（glass，第 247 行），正好覆盖 05 的 A/B 两个变体。
- 胶囊按钮组两组（语言 / 在线状态），选中态 = `--line-3` 细线 + `--ink-full` 文字（第 119 行），不加填充。
- 保存用 `.btn--primary`：同一颗按钮，只是更亮的墨与线（第 120 行），不是强调色实心按钮。
- 状态点 6px（≤8，满足 50% 半径规则），在线 `--accent`、离开 `--ink-2`、离线 `--ink-3`（第 153–154 行）；`--accent` 是整页唯一的强调色。
- 次级文字一律 `--ink-2` 而非 05 写的 `--ink-3`：ink-3 在 surface-1 上只有 3.0:1，过不了检查 9（理由见歧义 2）。
- 入场只有一次：3 个块 fade + 12px 上移，500ms，40ms 级联（第 186–190 行），不逐行动画。
- Toast 250ms opacity + `translate(-50%, 12px → 0)`，1600ms 自动收，不动 height（第 171–182、392 行）。
- 交互 JS 约 30 行：保存/取消/邀请开 toast、胶囊组切换 `aria-pressed`、Esc 关 toast（第 383–415 行），无框架。
- 图标只有 16px 内联 SVG 放大镜 + 几何字形 ◈ ◌，不混第二套图标，无 emoji。
- 未使用任何图片（assets 里的 png 一个都没引），文字在图片关闭时仍成立。

## 3. 按 06-review.md 十项验收

### 1. One curve — PASS

全页 transition / animation 只有这 5 条，全部带 `var(--ease)`：

```
53: transition: border-color var(--d-fast) var(--ease);
100: transition: border-color var(--d-fast) var(--ease);
113: transition: opacity var(--d-fast) var(--ease), border-color var(--d-fast) var(--ease), color var(--d-fast) var(--ease);
180: transition: opacity var(--d-base) var(--ease), transform var(--d-base) var(--ease);
190: .enter { animation: enter-up var(--d-slow) var(--ease) both; animation-delay: calc(var(--i, 0) * 40ms); }
```

无硬编码 `ease` / `ease-in-out` / `linear` / `cubic-bezier(...)`；190 的 40ms 是 delay（检查 1 明确豁免）。

### 2. Duration budget — PASS

transition 只用 `--d-fast`(150) / `--d-base`(250)，入场用 `--d-slow`(500)，没有任何 >700ms 的过渡。grep `transition|animation` 的结果就是上面 5 条，没有字面量 ms。唯一的裸时间：190 行的 40ms 级联 delay（调度，非时长）与 392 行的 1600ms toast 停留（JS 定时器，02-motion 规定）。

### 3. No gray text — PASS

```
grep -nE '#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(' settings.html  → 0 命中
```

整页没有十六进制、rgb()、rgba() 字面量（连内联 SVG 都用 `stroke="currentColor"`）。文字色只有 `color: var(--ink-1 | --ink-2 | --ink-full)`；`--ink-3` 只出现在两处 placeholder（61、103 行）与装饰字形（167 行）。

### 4. One shadow function — PASS

```
72: box-shadow: var(--z-1);
177: box-shadow: var(--z-2);
```

没有裸 rgba 阴影，没有彩色阴影 / glow。

### 5. Hairline structure — PASS

所有 border 都是 1px + `--line-1/--line-2`：

```
51  search        border: 1px solid var(--line-1)
71  panel         border: 1px solid var(--line-1)
75  rail--head    border-bottom: 1px solid var(--line-1)
76  rail--foot    border-top: 1px solid var(--line-1)
88  rows          border-top: 1px solid var(--line-1)
98  input         border: 1px solid var(--line-1)
109 btn           border: 1px solid var(--line-2)
128 chip          border: 1px solid var(--line-2)
136 member+member border-top: 1px solid var(--line-1)
162 section-head  border-top: 1px solid var(--line-1)
176 toast         border: 1px solid var(--line-2)
```

没有 2px、没有颜色字面量；focus / hover / 选中只把边框颜色改到 `--line-3`（55、102、117、119、120 行）。相邻两行的分隔只用 `+` 选择器，不靠 `border: 0` 清零。

### 6. Radius discipline — PASS

```
109: border-radius: var(--r-pill);   /* 38 */
128: border-radius: var(--r-leaf);   /* 12 */
153: .dot { width: 6px; height: 6px; border-radius: var(--r-dot); }  /* 50%，6px ≤ 8px */
```

其余元素（面板、输入、头像、toast）不声明 radius，取 0。

### 7. One surface language — PASS

`backdrop-filter` 全页 1 处（第 52 行），采样对象是固定层里的程序材质（222–232 行）——不是不透明面板，所以合法。面板内的输入框明确用 solid 变体（97 行 `--c-surface-2`，无 blur）。没有 `linear-gradient`；唯一渐变是 19 行顶左径向光衰减，色标 `var(--glass)` → `transparent`。

### 8. Type roles — PASS

只用三档：

- label 12：页眉 eyebrow 36、轨道标题 78、按钮 111、chip 129、时间 146、提示 91、区块头 164/165
- body 14：行名 90、输入 99、成员名 145、正文 148、空状态 168、toast 183
- display 24：页面标题 41（`letter-spacing: var(--track-display-cjk)`）

未使用 13 / 16 / 20 / 32 / 40 / 64；167 行的空状态字形是 24px 图形（非文字，同值不新增字号）。

### 9. Contrast — PASS

| 用途 | 前景/背景 | 比值 |
|---|---|---|
| 正文 14 | ink-1 on surface-1 | #c3c3c3 / #101010 = **10.80:1** |
| 成员名 14 | ink-full on surface-1 | #ffffff / #101010 = **19.03:1** |
| 次级 12（时间/提示/轨道） | ink-2 on surface-1 | #888888 / #101010 = **5.37:1** |
| 头像首字 12 | ink-2 on surface-2 | #909090 / #202020 = **5.10:1** |
| toast 14 | ink-1 on surface-2 | #c7c7c7 / #202020 = **9.64:1** |
| 页眉/副标题 | ink-2 on 材质 #141211 | #8a8988 / #141211 = **5.35:1** |

低对比只出现在明确豁免项：placeholder ink-3 = 3.20:1（61、103 行），空状态装饰字形 ink-3×.6 = 1.89:1 且 `aria-hidden`（167、300 行）。

### 10. Motion earns its place — PASS

- 入场（186–190）：只做一次，3 个块（237 `--i:0`、253 `--i:1`、314 `--i:2`），fade + 12px 上移，500ms；不阻塞输入。
- Toast（180–182）：250ms 的 opacity + transform，纯状态切换。
- 按钮/输入（53、100、113）：150ms 的 opacity / border-color 反馈。
- 没有任何循环动画、parallax、逐行入场；`prefers-reduced-motion` 由 tokens.css 144–150 行全局兜底，最终态保留。

**结果：10/10 PASS。**

渲染验证：1440 / 1080 / 900 / 720 / 390 五档均用 Edge headless 截图核对（`settings-desktop.png`、`settings-mobile.png`；390 因 headless 窗口最小 500px，用等宽 iframe 精确渲染）。交互另用 DOM dump 验证：点“保存”后 `toast[data-open="true"]`、文案正确；点“English”后 `aria-pressed` 变为 `false,true,false`。

## 4. 歧义清单

1. **20px gutter 没有 token。** 03-layout 规定 <720 用 20px，但 tokens.css 只有 `--gutter: 48px`，间距刻度是 4/8/12/16/24/40/80，没有 20，也没有任何“响应式 gutter”变量。要“只用变量”就只能写 `calc(var(--s-4) + var(--s-1))`（第 28 行）；24 与 48 的切换同样没有任何 token 承载，每个页面都得自己写媒体查询。

2. **05 的 `--ink-3` 和 06 检查 9 直接打架。** 05 规定 `.row__meta time` 用 `--ink-3`、`.empty` 文字用 `--ink-3`；但 06 要求正文/小字 ≥4.5:1，而 ink-3 在 surface-1 上只有 3.0:1。06 开头说“配方违反法则就是配方的 bug”，所以我把时间和空状态文字改成 ink-2；文档没有说这两处属于可豁免的“非必要文字”。

3. **胶囊按钮 32px 与最小点按 40×40 冲突。** 05 的 `.btn` 是 32px 高、38px 圆角；03-layout 又写 “Minimum tap target 40×40px”。在 40px 的轨道里放 32px 按钮就是配方原样，触屏命中面积不够；文档没有给“视觉 32 / 命中区 40”的写法，我保留了 32，未做隐形扩展。

4. **状态圆点没有语义色。** tokens.css 的三个 accent 都带性别/高亮语义（female / male / warm），没有 green / success / presence；法则 9 又说颜色变化只留给意义、一个屏幕最多一个 accent。在线点要么花掉唯一的 accent（我这样做，用了 4 个点），要么退回墨色透明度——后者和“状态圆点”的通行语义脱节。文档没有定义 presence 色，也没说状态点算不算“强调”。（本轮文档刚补了 `--danger` 给破坏性操作，可见语义色是可以扩张的；presence 仍然缺。）

5. **“body padding 24”与“行自带 24 内边距”不能同时字面成立。** 03 说面板正文内边距 24px；05 的 `.row` 自己又是 `padding: 12px 24px` 且带通栏 border-bottom。两者直接相加会把行内容推到 48px 缩进、分隔线缩在内容里。我用负 margin 让行出血（第 85 行）来同时满足两条，文档没有承认这个折衷。

6. **1600ms 的 toast 停留 vs 700ms 上限。** 02 说 toast 1600ms 自动消失，06 检查 2 说 “nothing exceeds 700ms”。1600ms 是停留时长不是过渡时长，但两条规则的字面读法冲突；文档只写了“delay 不算 duration”，没写“停留不算 duration”。

7. **文档给了 `.06em`，token 里没有这个值。** 04 新版规定“CJK labels use `.06em`”，tokens.css 仍然只有 `--track-label: .12em`，没有对应的 CJK 标签变量。要“只用变量”就只能 `calc(var(--track-label) / 2)`，或者硬编码一个不在 token 文件里的 `.06em`。这是一个“规则已更新、token 没跟上”的缺口（和 20px gutter 同类）。
