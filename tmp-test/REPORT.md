# 能力测试报告 — iirose-like / 账号设置页

## 结论

- 交付物：`tmp-test/page.html`、`tmp-test/REPORT.md`。页面是单文件，唯一外部依赖是 `../assets/tokens.css`（page.html:7）。
- 自检：10/10 PASS；第 7、9 项是按门禁的字面标准通过，但各有一处需要记录的例外；第 8 项按 04 的 CJK 规则解释。
- 这份 skill 能在一个没有上下文的 agent 手里产出合格的页面，但代价是必须在几个互相矛盾的地方做判断。最严重的五处是：玻璃输入与面板规则冲突、字号门禁与组件配方冲突、移动端 gutter 自相矛盾、两套 toast 配方、纹理法则没有可用素材。
- 我只读了下面列出的文件；没有打开 `demo/`、`examples/`、`research/` 下的任何文件，没有联网，没有修改 `references/` 或 `assets/`。

## 1. 阅读顺序

先列出 `D:\codespace\iirose-like` 的目录名（PowerShell `Get-ChildItem`），确认有哪些文件；然后按顺序读：

1. `SKILL.md` — 十条法则、工作流、交付门禁。
2. `references/00-principles.md` — 每条法则的原因和要防止的失败。
3. `references/01-tokens.md` — 令牌来源、对比度数学、扩展边界。
4. `references/02-motion.md` — 曲线、时长、入场、toast、性能。
5. `references/03-layout.md` — 40px 轨道、页面壳、网格、响应式。
6. `references/04-type-color.md` — 字号阶梯、CJK、对比度、强调色。
7. `references/05-components.md` — panel / row / pill / glass input / toast / empty 的配方。
8. `references/06-review.md` — 十项门禁与五问自答。
9. `references/07-sources.md` — 证据、来源、版权。
10. `assets/tokens.css` — 实际变量。

`demo/`、`examples/`、`research/` 只在根目录列表里出现过名字，我没有进入目录、没有读取文件。

## 2. 关键决定

| 决定 | 一行理由 |
|---|---|
| 只做 noir，不做 paper | 题面要求深色；混用两种模式是 SKILL 明令禁止的。 |
| 面板 720px 上限、40px 头/底轨道、z-1、1px `--line-1` | 直接照 05 的 panel 配方，只把宽度收窄到适合设置页的阅读宽度。 |
| 字号只用 12 / 14 / 24 | 为了满足 06 #8，主动删掉 `--fs-13` 和 `--fs-20`；24 只出现在页面标题和空状态装饰字形。 |
| 行标签用 14，行值也用 14 | 05 的 row name（13）会引入第四种字号；改用 14，靠颜色 `--ink-2` 区分主次。 |
| 拉丁大写标签用 `--track-label`（.12em），中文 12px 标签用 .02em | 01 要求标签 tracking，04 又规定 CJK 只能 0–.02em；这是唯一能同时接近两条规则的写法。 |
| 选中胶囊 = `--line-3` 边框 + `--ink-full` 文字，不用填充强调色 | 09 法则说 selected = hairline + full ink；04 说强调色不能做填充按钮。 |
| 全页一个强调色都不用 | 预算是“最多一个”，零个最安静，也避免把选中态误读为品牌色。 |
| 玻璃输入保留 `backdrop-filter`，填充用 `color-mix(var(--ink-full) 5%)` | 题面明确要玻璃输入；05 的 `rgba(255,255,255,.05)` 是令牌外的颜色，改成从 `--ink-full` 派生。 |
| Toast 采用 05 的 opacity/translate 版本，不采用 02 的三段高度版本 | 02 的版本总计 750ms，且动画 height，违反 700ms 上限和“只动 transform/opacity”。 |
| 只做一组 500ms 入场（页头 + 面板同时），不做 stagger | 02 的 40ms stagger 不在时长令牌里；只有两个元素，错峰收益很小。 |
| 720px 断点：24px 外边距、16px 面板内边距、隐藏页脚 note、移除 hover | 照 03 的 `<720` 规则；hover 用宽度断点而不是 `hover: none`，因为 03 自己就是这么写的。 |
| 设置行是静态展示，只有胶囊组、输入框、取消、保存可交互 | 避免做出“看起来能点、其实没有行为”的行；保存时记录快照，取消可以真正回滚。 |

## 3. 十项自检

### 1. One curve — PASS

页面里所有 transition / animation 都走 `var(--ease)`：入场 page.html:47，按钮 page.html:162-164，玻璃输入 page.html:198，toast page.html:299-300。没有 `ease`、`ease-in-out`、`linear` 字面量。

### 2. Duration budget — PASS

`grep -nE "[0-9.]+ms" page.html` 为 0 命中；时长全部是 `--d-fast`（150）/ `--d-base`（250）/ `--d-slow`（500），没有 `--d-max` 以上的动画。实测：按钮 transition 0.15s，toast 0.25s，入场 0.5s。

一个需要说明的点：JS 里 toast 停留 2400ms（page.html:452-454），这是阅读时间，不是 CSS transition/animation 的时长；门禁的 grep 只针对 transition/animation 值。

### 3. No gray text — PASS

`grep -nE "#[0-9a-fA-F]{3,8}|rgba?\(" page.html` 为 0 命中。所有文字颜色都是 `--ink-*`；玻璃填充是 `color-mix(in srgb, var(--ink-full) 5%, transparent)`（page.html:195），不是灰色十六进制。

### 4. One shadow function — PASS

`box-shadow` 只有两处：面板 `var(--z-1)`（page.html:55）和 toast `var(--z-2)`（page.html:293）。没有彩色阴影、没有 glow、没有自定义模糊。

### 5. Hairline structure — PASS

所有 border 都是 1px + `--line-1/2/3`：page.html:54、64、69、101、108、126、157、196、272、292。没有 2px 分隔线。焦点环是 1px `--line-3` 的 outline（page.html:201-204），不是粗边框。

### 6. Radius discipline — PASS

`border-radius` 只有两处：胶囊 `var(--r-pill)`（page.html:158）和 chip `var(--r-leaf)`（page.html:273）。面板、行、输入框、toast 都没有声明 radius，即 0。没有 16px 卡片。

### 7. One surface language — PASS（按门禁字面）

`backdrop-filter` 1 处（page.html:197），`gradient` 0 处。按 06 #7 的字面标准通过。

但 05:133 明确说：“If the input sits on a panel, drop the blur and keep the fill.” 这个页面的玻璃输入就在 panel 上，题面又要求玻璃输入；我保留了 blur，并在这里记录这个例外。见反馈 4.1。

### 8. Type discipline — PASS

用 Edge/DevTools 在 720、721、375、320 四个宽度实测，渲染出的 `font-size` 集合都是 `12px, 14px, 24px`，正好三种。

标签 tracking：英文大写标签用 `var(--track-label)`（page.html:22、84、256）；中文 12px 标签用 .02em（page.html:97、185），符合 04:27 的 CJK 0–.02em。页面没有 ≥40px 的 display，所以不需要负 tracking。

### 9. Contrast — PASS（例外均已记录）

| 文本 | 背景 | 颜色 | 近似对比度 | 用途 |
|---|---|---|---|---|
| 页面标题 / 选中标签 / 主按钮 | `#101010`（标题在 `#000`） | `--ink-full` | 19.0:1（21:1） | 标题、主操作 |
| 行标签、正文 | `#101010` | `--ink-1`（.75） | 10.8:1 | 主要内容 |
| toast | `#202020` | `--ink-1`（.75） | 9.6:1 | 保存反馈 |
| 行值、页首 lead、组标题、helper | `#101010` | `--ink-2`（.5） | 5.4:1 | 次要内容 |
| eyebrow、setting meta、empty hint、rail note | `#101010` | `--ink-3`（.35） | 3.2:1 | 非必要装饰/元数据，按 01:29 记录 |
| 输入框 placeholder | 5% 玻璃填充 | `--ink-3` | 约 3.2:1 | 01:29 明确允许的 placeholder |

正文、标题、按钮、行标签、行值、toast 全部 ≥4.5:1。低于 4.5 的只有 01:29 列出的非必要文字和 placeholder。

### 10. Motion earns its place — PASS

| 动画/过渡 | 目的 |
|---|---|
| `enter-up` 500ms，page-head + panel（page.html:42-47、337、343） | 页面挂载时从下方 12px 淡入；只动 transform/opacity。 |
| toast opacity/translate 250ms（page.html:299-306） | 保存/撤销后的状态反馈，不是循环。 |
| hover/active/focus 150ms（page.html:162-164、198） | 按钮和输入框的状态变化。 |

没有循环动画、没有 scroll 触发、没有视差、没有数字滚动。`prefers-reduced-motion` 由 tokens.css:134-140 全局处理，入场会直接落到最终状态。

### 实测补充

用 Edge 158.0.4370.33 headless + CDP 在 720、721、375、320 四个 CSS 宽度渲染：`document.documentElement.scrollWidth` 始终等于 `innerWidth`（没有横向溢出）；720 与 721 两种布局都正常（内容宽 672 / 625）；375 和 320 下胶囊组、玻璃框、页脚按钮都在容器内。点击保存后 toast `data-open="true"`、文字为“设置已保存”，约 2.6s 后回到 `false`；点取消可以恢复保存时的天数和邮箱。

## 4. 最重要的部分：让我困惑 / 信息不足 / 自相矛盾 / 不得不猜的地方

### 4.1 玻璃输入在 panel 上没有合法位置，而且没有玻璃令牌

- `05-components.md:133`：“One glass surface per screen. If the input sits on a panel, drop the blur and keep the fill.”
- `05-components.md:122` 的 glass fill 是字面量 `rgba(255,255,255,.05)`，但 `01-tokens.md:99` 说不能添加令牌外的颜色。
- 这个任务同时要求“设置面板”和“玻璃输入框”，也就是要求 05 自己判定为不该存在的组合。

我的处理：填充改成 `color-mix(in srgb, var(--ink-full) 5%, transparent)`（page.html:195），保留 `backdrop-filter: blur(12px)`（page.html:197）。但 panel 的背景是不透明的 `--c-surface-1: #101010`（page.html:53），blur 没有任何东西可以采样；视觉上它只是一个 5% 白色填充加 hairline，不是真正的玻璃。

建议：在 tokens 里加 `--glass-fill` 和 `--glass-blur`，并给一个“glass over opaque panel”的替代配方（半透明 panel、或输入框后面放一条局部纹理）；否则就把“面板上的玻璃”定义为只有填充、没有 blur，别让 agent 自己猜。

### 4.2 十项门禁的“最多三种字号”被组件配方自己打破

- `06-review.md:28`：At most three font sizes visible on one screen.
- `04-type-color.md:18`：Two sizes per screen（section title 可加第三种）。
- 但 `05-components.md` 自己的配方是：panel 标题 12（05:42）、row name 13（05:75）、body 14（tokens.css:120）、empty glyph 24（05:200）。一个照抄配方的设置页会同时出现四种字号，直接失败 #8。

我的处理：把 row name 从 13 改成 14，删掉 20，只留 12/14/24；empty glyph 保留 24。也就是说，我为了过门禁，主动偏离了 05 的 row 配方。

建议：明确“装饰字形不计入字号数”，或把 empty glyph 降到 20/14；或者把门禁改成“最多三种正文字号”。否则 05 和 06 必须有一个改。

### 4.3 移动端 gutter 有三个互相矛盾的数字，hover 规则绑错维度

- `03-layout.md:28`：Side gutter 24px on mobile, 48px on desktop.
- `03-layout.md:88`：`< 720: single column, 4px gutters become 20px ... all hover states remove (no hover on touch).`
- “4px gutters”在全文没有定义；20px 与前面的 24px 冲突。

我的处理：采用 24px（page.html:316-318）。实测这个选择会在 720→721 时让内容宽度从 672 跳到 625（因为外侧 24 变 48），是一个 47px 的负跳变；不算溢出，但肉眼能看出面板在断点处变窄。

另外 “no hover on touch” 被写成宽度条件，结果是 700px 宽的桌面窗口也会失去 hover。应该用 `@media (hover: none)`，而不是 `<720px`。

建议：只保留一组 gutter 数字；hover 用能力查询；如果要保留 24/48 的切换，就说明断点处允许这个宽度跳变。

### 4.4 “Toast”有两套互不兼容的配方，其中一套违反自己的 law

- `02-motion.md:68-74`：Three stages, 250 ms each；collapse 到 40px → 换字 → expand 到 432px；示例 transition 里有 height。
- `02-motion.md:18`：700ms 是 ceiling；`02-motion.md:85`：Animate only transform and opacity。
- 3 × 250 = 750ms，已经超过 700ms；height 动画也违反 02:85。
- `05-components.md:151-165` 则是另一个 toast：opacity + translate，250ms，固定底部。

我的处理：采用 05 的版本（page.html:280-306），因为 02 的版本更像“status rail”，而且自身违反两条法则。

建议：把 “toast” 和 “status rail” 分成两个组件，各自给一条配方；把 750ms 的总时长或 height 例外写清楚。现在 agent 只能靠猜哪一个是 canonical。

### 4.5 纹理法则没有合法素材，单文件页只能“平”

- `SKILL.md:37`：背景是 8–15% 的照片；`06-review.md` 的常见失败表又说“Feels flat despite dark theme → add a real texture at 10%”。
- `07-sources.md:39`：`assets/` 下的截图 “are **not** licensed for reuse”。
- `assets/` 实际只有三张研究截图和 tokens.css，没有可用的木纹/纸纹/混凝土素材。题面又只允许 link tokens.css。

我的处理：用纯 `#000` + surface 层级 + hairline，没有纹理。这是我有意没有执行第 8 条法则；页面因此更接近“平”，只能靠 40px 轨道和层级撑住。

建议：在 assets 里放一张明确可复用的低分辨率纹理（或给一个纯 CSS 的 noise 配方），并加一条“工具型设置页可以无纹理”的豁免。否则单文件测试永远无法同时满足 law 8 和授权。

### 4.6 active 用 opacity .1，按下态几乎消失

- `SKILL.md:38` 和 `05-components.md:96`：`.btn:active { opacity: .1; }`。
- 在 `#101010` 上，整个按钮（文字 + 边框）降到 10%，150ms 的按压更像闪一下黑，而不是“按下了”。它比默认态更难看见，不是更清楚。

我照做了（page.html:168），因为法则 9 和 05 的配方都要求它。但我无法判断 `.1` 是故意的品牌行为，还是把“10% 的强调色叠加”误写成了整个控件的 opacity。

建议：如果本意是按下反馈，用 `--ink-3`（.35）或 `--c-surface-2` 填充 + full ink，比 .1 可读；如果坚持 .1，至少在 05 里解释它只适用于有背景填充的按钮。

### 4.7 中文标签和 .12em 规则没有明确交界

- `01-tokens.md:72` 说 12px labels 用 .12em；`01-tokens.md:82` 又限定为 uppercase labels；`04-type-color.md:27` 说 CJK letter-spacing 0–.02em。
- 一个中文 12px 标签到底算不算 “label”？如果算，.12em 会让中文散开；如果不算，门禁 #8 的 “labels tracked” 又靠什么满足？

我的处理：英文大写 rail/eyebrow/note 用 .12em（page.html:22、84、256），中文 12px 组标题和字段标签用 .02em（page.html:97、185）。代价是这个中文页面的“RAIL / EYEBROW”必须是英文，才能承载 .12em 的标签系统；题面并没有要求双语界面。

建议：直接写“tracking .12em 仅用于拉丁大写标签；CJK 标签 0–.02em”，并给一个中文 rail 的例子。

### 4.8 次要但会浪费时间的缺口

- `03-layout.md:18` 说 “40px body offset”，`05-components.md:47` 的 panel body 却是 24px padding。我按 05 用了 24；这两个数字需要统一。
- 反模式表禁止 emoji 图标（`SKILL.md:70`），但没有任何“允许的图标系统”。05 自己用 `◈`、`×`、`◌` 这些文字字形。我用 `◈` / `◌` 和一个 4px 方块，只能猜这算不算合格。
- 门禁 #2 让人 grep `ms`，但 02:30 推荐的 stagger 是 `40ms`，不在 150/250/500/700 的令牌里。照抄 stagger 会被字面 grep 抓到。我因此没有用 stagger；建议明确 delay 不属于 duration。
- `01-tokens.md:99` 说不能加“a colour outside this file”，但 05 的 glass fill 本身就是字面量。规则和配方需要对齐。

## 5. 五问自答（06 的 self-critique）

1. **What did I remove?** 强调色、行的 hover、页面 display 字号、stagger、额外的设置项、行内的“编辑”按钮。
2. **Focal point?** 面板和“账号设置”标题。唯一会短暂竞争的是 toast，但它只在保存后出现 2.4s。
3. **Which element would I delete if forced?** `UID 2041` chip；它是元数据，不是内容，删掉后 rail 更安静。
4. **320px / 200% zoom?** 320px 实测无横向溢出；200% zoom 在 1280 视口等效 640px，走同一套单列布局，720/375 已验证。
5. **Recognizable?** 方形面板、40px 轨道、hairline、opacity ink、38px 胶囊、无强调色填充——是 iirose 的纪律，不是照抄它的内容。

## 6. 验证方式与限制

- 浏览器：Edge 158.0.4370.33 headless，通过 CDP 设置 720 / 721 / 375 / 320 四个 CSS 宽度。
- 无横向溢出：四个宽度下 `scrollWidth == innerWidth`。
- 实测字号集合：`12px, 14px, 24px`。
- 实测交互：点保存 → toast 打开并显示“设置已保存”；2.6s 后关闭；点取消 → 恢复保存时的胶囊选择和邮箱；重复点击已选中的胶囊不会把状态误标为 UNSAVED。
- 没有测试：真实触摸设备、屏幕阅读器、4x CPU throttle、Safari/Firefox。没有联网。

## 7. 文件

- `tmp-test/page.html` — 单文件页面，link `../assets/tokens.css`，原生 JS。
- `tmp-test/REPORT.md` — 本报告。
- 没有修改 `references/` 或 `assets/` 中的任何文件。
