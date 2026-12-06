# Lumen 落地页 — 构建报告

- 日期：2026-12-06
- 交付：`tmp-test2/landing.html`、`tmp-test2/REPORT.md`
- 只读文件：`SKILL.md`、`references/*.md`、`assets/tokens.css`；未打开 `demo/` 与 `examples/`；未联网取素材或查资料。
- 页面只 link 了 `../assets/tokens.css`，没有外部图片、字体或脚本。

## 1. 读了什么

- `SKILL.md`（94 行）：十律、workflow、硬数字、反模式。
- `references/00-principles.md`（89 行）：每条法存在的原因与要防止的失败。
- `references/01-tokens.md`（101 行）：token 推导、对比度数字、允许/禁止的扩展。
- `references/02-motion.md`（96 行）：curve、时长、入场、3D、ambient 的边界。
- `references/03-layout.md`（96 行）：rail、shell、背景三层、栅格、720/1080。
- `references/04-type-color.md`（80 行）：字号用法、CJK 规则、对比度、text-on-image。
- `references/05-components.md`（208 行）：panel、row、pill、chip、glass、tabs、toast、hero、empty。
- `references/06-review.md`（66 行）：十项 gate 与五个 self-critique 问题。
- `references/07-sources.md`（42 行）：证据与版权边界。
- `assets/tokens.css`（140 行）：实际变量，包括 paper 覆盖与 reduced-motion。
- 渲染校验只用本机 Edge headless 打开 `file://` 页面（关闭后台联网），不是联网取素材。

## 2. 成品一句话

Lumen 是一个虚构的「本地优先长文写作空间」。页面是 noir：40px 顶/底 rail，首屏 eyebrow + 64px 两行标题 + 一段 lead + 恰好两个 CTA，三条用 1px 发丝线分隔的特性，3/9 分栏的证言，以及 40px 页脚。中文文案，产品名和状态标签用拉丁字母。

## 3. 关键决定

### 3.1 文案与结构

- 标题是「写作需要的，／不是更多的界面。」第一行 `--ink-2`，第二行 `--ink-full`；层级只靠 ink 阶梯，不靠颜色，黑白打印仍成立。
- lead 用 16px、`--ink-2`、`max-width: 24em`（桌面）与 `30em`（<720）。24em 让桌面稳定在两行；移动端用 `word-break: keep-all`，避免「本地优先」被拆成「本地优／先」。
- 两个 CTA 都是 1px 描边的 pill（`--r-pill`）：primary 只提高 ink 与 border（`--ink-full` + `--line-3`），secondary 是 `--ink-1` + `--line-2`。没有填充 accent，符合 04「never a filled accent」。primary 是 `mailto:`，secondary 锚到 `#principles`。
- 三条特性是 ledger，不是卡片：40px 编号 + 180px 标题 + 1fr 正文，行间只有 1px `--line-1`。没有背景、没有阴影、没有圆角。
- 证言用 3/9 分栏：左侧 label 与 section label 同列（x≈230），右侧 quote 与 feature 正文同列（493 vs 498，差 5px）。没有大号引号装饰，只用中文引号本身。
- 页脚是 40px rail 的三格：版权、tagline、邮箱；<720 隐藏 tagline，让 320 宽仍是一行。

### 3.2 版式与字

- 内容 980，gutter 48/20，section 80/40/24，hero 桌面 120/80（`calc(var(--s-7) + var(--s-6))`），移动 80/64。720px 是唯一结构断点。
- display 用 `clamp(32px, 6vw, 64px)`：720 时 43.2，320 时 32；正文不随 vw 缩放。
- display 行高用 `--lh-tight` 1.25，而不是 05 的 1.15：CJK 字面更满，1.15 会让两行几乎相撞；1.25 仍在 token 内。
- 字号只用 12（label）/ 16（body、lead、feature）/ 24（桌面证言）/ 20（移动证言）/ 64（display）。按钮用 12，不用 05 的 13——原因见反馈 1。
- 按钮高 40（`--rail`），不是 05 的 32：40 是系统里最强的数字，也是触控尺寸；宽度由 24px 内边距决定。这是对 recipe 的有意偏离，gate 不约束高度。
- feature 正文用 16 而不是 tokens 的 body 14：三条特性是 landing 的主文案，16 让它们与 lead 同级；若用 14 会多出第四个字号，也削弱安静感。
- 移动端证言降到 20px：320 宽时 20px 一行约 14 字，能避开 24px 时的「三周／后」「写／作软件」这类断词；桌面仍用 24px 作为 section title 级。

### 3.3 材质（没有照片）

- 任务禁外部图片，但 00/03 的背景配方是「照片 + 70–85% scrim」。替代方案是一个固定 `.backdrop`：inline SVG 两层 `feTurbulence`（细 grain 0.9 + 拉长 fibre 0.0035/0.42）+ 两层径向 light falloff（`--line-3`、`--line-1`）。
- texture 整体 10%；实测 top-left 80×80 平均 #222，中部约 #101010，底部约 #070707。它不是纯 #000，而是一块有微观纤维的暗面；因为固定且不滚动，读的时候不抢字。
- 没有 `linear-gradient`、没有 `backdrop-filter`、没有 `box-shadow`；结构只靠 1px 发丝线。材质负责「不空」，hairline 负责「不糊」。

### 3.4 动效与状态

- 只做首屏入场：eyebrow、h1、lead、actions 四件，12px `translate3d`，500ms，40ms stagger，`both`；最后一件在 620ms 结束，低于 700 的上限。
- 不滚动触发、不循环、不 parallax；下面两节完全静态。
- 按钮 hover/active 与邮箱 hover 是 state（.7/.1），不是入场；hover 只在 `(hover: hover) and (pointer: fine)` 生效。
- reduced motion 下 `.enter` 规则不进入媒体查询，页面直接是终态；tokens.css 自己的 `.01ms` 兜底也在。

## 4. 按 06-review.md 十项自检

| # | 检查 | 结果 | 证据 |
|---|---|---|---|
| 1 | One curve | PASS | `landing.html:148,149,262,303` 的 transition/animation 全部 `var(--ease)`；页面内没有 `cubic-bezier` 字面量，curve 只在 tokens 定义一次。 |
| 2 | Duration budget | PASS | 反馈 150ms（`--d-fast`）、入场 500ms（`--d-slow`）；40ms 只是 stagger delay，不是 duration；没有 >700ms。 |
| 3 | No gray text | PASS | `grep #[0-9a-f]` 0 次、`rgba(` 0 次；所有 `color:` 都是 `--ink-*`。6px 暖色是 background，不是文字；SVG 是 `aria-hidden` 的纹理。 |
| 4 | One shadow function | PASS | `box-shadow` 0 次，也没有 `drop-shadow`；贴面靠 hairline 与 light，不靠阴影。gate 允许 `none`。 |
| 5 | Hairline structure | PASS | 6 处 border 全是 `1px solid var(--line-1/2/3)`；没有 2px、没有 rgb 边框。 |
| 6 | Radius discipline | PASS | 唯一的 `border-radius` 是按钮 `var(--r-pill)`（:143）；其余为默认 0；accent 是 6px 方块，不是 50%。 |
| 7 | One surface language | PASS | `backdrop-filter` 0、`linear-gradient` 0；2 个 `radial-gradient` 只出现在 `.backdrop__light` 做光衰减；没有第二层玻璃。 |
| 8 | Type discipline | PASS* | 桌面首屏 12/16/64，特性 12/16，证言 12/24，页脚 12；移动证言 12/20。每个 section ≤3。文档共 4–5 个字号；若把「one screen」解释成任意 900px 滚动视口，中段可同时看到 64/24/16/12 四个，见反馈 1。 |
| 9 | Contrast | PASS | ink-1 11.6:1、ink-2 5.3:1、ink-full 21:1；ink-3 只用于 01/02/03 装饰数字（约 3.1:1，非承载信息）。top-left 亮部实测 #222，ink-2 合成 #909090 约 5.0:1，仍 >4.5。 |
| 10 | Motion earns its place | PASS | 唯一 animation 是 `enter-up`，只服务首屏 4 件的入场；无循环、无滚动、无 parallax；hover/active 是 state；reduced-motion 下无动画。 |

> 如果按字面把第 8 项的「one screen」当成任意滚动视口，它会变成 FAIL。我按 section/screen 的读法判 PASS，并把这一处 gate 与 recipe 的冲突放在反馈 1；除此之外是 10/10。

## 5. 06-review 的五个 self-critique

1. **我删掉了什么？** 产品截图/mockup、顶部导航、第三个 CTA、填充式主按钮、第二个 accent、三条特性的卡片壳、12/16px 圆角、所有滚动触发的入场，以及一条本来想放在 right edge 的装饰竖线。留下的只有字、发丝线、材质和两个描边 pill。
2. **焦点在哪，谁在竞争？** 焦点是 display 的第二行「不是更多的界面。」它比第一行亮一档，也在 64px。竞争物只有 6px 的暖色方点和 top-left 的光，它们都是 ambient 级别；两个 CTA 是描边、不是填充，所以不抢。特性 ledger 是结构，不是色块。
3. **如果必须删一个？** 删 section rail 右边的 `01 — 03`。它是装饰（已经 `aria-hidden`），删掉只少一个节拍，不损信息。
4. **320px 和 200% zoom 还成立吗？** 成立。320 无横向滚动；footer 一行；lead 3 行；证言 20px/4 行；特性 01/02 各 3 行。200% 用 720 CSS px 视口验证（1440 缩一半的等效布局）：display 43，lead 2 行，特性为索引+正文两列，证言 2 行。残留：320 下特性 01/02 最后一行是 2 个字（「选项。」「出现。」），合法但还可再压文案。
5. **不告诉来源，设计师能认出来吗？** 能：ink 阶梯、1px 结构线、方形几何、一个 curve、低亮度材质。但不会像 iirose 本身：中文 editorial 文案、Lumen 的产品设定、程序化材质、3/9 的证言分栏都是这次新做的。

## 6. 对 skill 的歧义/缺口反馈

### 1. Gate 8 和 05 的组件字号互相矛盾
- 06:28 要求一屏 ≤3 个字号；04:18 说「two sizes per screen，section title may add a third」。
- 但 05 的 hero 本身就是 12 label + 16 lead + 64 display；再加上 recipe 的 13px 按钮（05:91）就是 4 个，再加 24 section title 就是 5 个。照抄 recipe 的页面过不了 gate。
- 我的处理：按钮压到 12；feature 正文用 16 不用 14；证言 24/20 当 section title。因此每个 section ≤3，但文档仍有 4–5 个字号。
- 建议：把 gate 8 定义成「每个 section ≤3 个 role」（display / body / label，或允许一个 section title），或明确 action 字号不计入；同时决定 13px 是否只用于 dense row。

### 2. CJK 标题的 tracking 没有合法解
- 05:186 给 `.hero__display` 写死 `letter-spacing: -.02em`；04:27 说 CJK display「0 to .02em, never negative」；SKILL:60 的 hard numbers 又无条件写「display -.02em」。
- 我的处理：中文 H1 用 0；西文 LUMEN/BETA 用 `.12em` label tracking。
- 建议：法条改成「Latin display -.02em; CJK 0–.02em」，并在 05 加一个 CJK hero 变体。

### 3. 32px display 不在 tokens 里，720–1080 的 40px 又和 clamp 冲突
- 03:88 要求 <720 display 32px；03:90 要求 `clamp(32px, 6vw, 64px)`；tokens.css:59-66 的 scale 是 24→40→64，没有 32；01:98 的「may not add」没有提字号。
- 03:87 说 720–1080 display 40px，但 05 的 clamp 在 900 宽给 54px。两个都是 skill 内的规则。
- 我的处理：在 clamp 里字面写 32px；900 宽用 54（跟 05 的 clamp），不跟 03 的固定 40。
- 建议：加 `--fs-32`，二选一（固定 40 或 fluid clamp），并让 03/05 引用同一条规则。

### 4. 状态点需要 50%，但 radius 法只允许 0/12/38
- SKILL:35 与 06:22 只允许 0 / 12px / 38px；一个 4–6px 的 live dot 通常需要 `border-radius: 50%`。
- 我的处理：用 6px 方块，radius 0；它仍然是页面唯一的 accent。
- 建议：加 `--r-round: 50%` 给 dot / indicator（明确不用于 surface），或写死「status marks are square」。

### 5. 背景只写了「照片」，没写程序化材质；「只用 tokens」与 03 自己的 raw rgba 也不一致
- 00:61-67 与 03:31-45 的配方是 photograph + 70–85% scrim + optional blur；没有 no-photo 方案。
- 03:42 的 `.backdrop::after` 用 `rgba(255,255,255,.05)`，不是 token；我的任务限制又是「只用其中变量」。
- 我的处理：inline SVG `feTurbulence` 的 grain+fibre，整体 10%；光用 `--line-3`/`--line-1` 的 radial；没有 linear-gradient / backdrop-filter。
- 建议：加「no-photo / procedural material」小节：6–12% 噪声、允许的 alpha token、feTurbulence 的一次性 raster 成本、以及低端设备的降级（tile 或 data URI）。

### 6. 没有 landing 的 hero-actions / footer 配方
- 05 的 hero（:168-190）没有 CTA；反模式只说「three competing CTAs」（SKILL.md:69），没有写「exactly two」、主次、顺序。
- 03 有 shell，但没有 footer 的三格结构；05 完全没有 footer。
- 我的处理：两个 outline pill，primary = ink-full + line-3，secondary = ink-1 + line-2；footer 是 40px rail 三格，<720 隐藏 tagline。
- 建议：加一个「landing hero + footer」recipe，明确 exactly two、primary/secondary 的 ink/border、footer 的 wordmark/legal/contact 三格与移动折叠。

### 7. 文档级的小矛盾与漏洞
- **gutter**：03:28 说 mobile 24 / desktop 48；03:88 又说 <720 是 20px。我用了 20。
- **hero 120px**：05:179 用 `padding: 120px 0 80px`，但 01:67 的 spacing 只到 80，03:29 的 section spacing 是 80；我写成 `calc(80 + 40)` 当作 120 的推导。120 到底是允许的 hero 例外，还是 typo？
- **gate 3 的 grep**：06:14 的 pass 判据写 `grep for #d{3,6}`，这个正则只匹配 `#ddd` / `#dddddd` 这种全 d 的串，不会匹配 `#999` 或 `#abcdef`。应写成 `#[0-9a-fA-F]{3,8}`；否则带 `#999` 文本的页面会在字面检查下通过。

### 8. ink-3 的「non-essential」没有允许列表
- 01:29 允许 ink-3 的 3.1:1 只用于 non-essential；但 01:23 又把 ink-3 定义成 placeholder/disabled。装饰编号 01/02/03 算不算？
- 我的处理：只把三个 feature index 放在 ink-3，其他小字一律 ink-2；并在报告里记录。
- 建议：在 01 给一个允许列表（placeholder、disabled、decorative numerals、time?），避免每个 agent 自己判断。

## 7. 测试记录与残余风险

- 视口：1440×900、1440×1600、720、390、320。320/390/720 用 iframe 固定 CSS 视口，避免 headless 窗口最小宽度把 320/390 夹成 500。
- 200% zoom：用 720 CSS px 视口代理（1440 宽缩一半）；结构仍成立。
- 对比度：用 100×100 像素采样 top-left 亮部，平均 #222；ink-2 合成 #909090 约 5.0:1。底部 #070707 区域更高。
- reduced motion：`.enter` 只在 `prefers-reduced-motion: no-preference` 中声明；reduce 时直接终态。
- 残余风险 1：第 8 项的解释。若要求「任意滚动视口 ≤3」，24px 证言与 64px display 在中段同屏会出现 4；修法是删掉 24（证言回到 16）或删掉一个 label，但两者都会损层级。
- 残余风险 2：320 下 feature 01/02 的末行是 2 字；这是中文排版的合法断行，但在更严格的稿子里可以再压一版移动文案。
- 残余风险 3：全屏 feTurbulence 在低端设备上是一次性栅格成本；它不参与动画，不会持续掉帧。若需要更稳，可把噪声预渲染成小尺寸 tile/data URI。
- 残余风险 4：证言里的两处 `.nowrap` 是内容特化；改文案后要重测 320/390/720 的断行。

## 8. 交付

- `D:/codespace/iirose-like/tmp-test2/landing.html`
- `D:/codespace/iirose-like/tmp-test2/REPORT.md`
- 未修改 `references/`、`assets/`、`SKILL.md`。
