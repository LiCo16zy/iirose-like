# IIROSE 前端实现与视觉设计反向工程

> 站点：https://iirose.com （蔷薇花园 / i站，中文虚拟世界·聊天室）
> 目标：提炼"同等审美水准"的可复用技术与设计知识
> 方法：curl 拉取 + Dean Edwards packer 多层解包（node/vm）+ 正则切片取证；**无浏览器**，全部结论来自源码

---

## 0. 结论速览

1. **整个产品只有一条缓动曲线**：`*{transition-timing-function:cubic-bezier(.19,1,.22,1) !important}`。所有 0.2s 级微交互、250ms 面板转场、500ms 大过渡共用同一条指数减速曲线——这是"手感统一"的第一来源。
2. **动画时长不是硬编码，而是一套全局速度令牌**：`speed50/100/168/200/250/500/1000/3000/5000`，全部乘 `speedRatio`（默认 0.5）。用户可在设置里整体调速（`Cookie("speed")`），一处改、全站变。
3. **面板不是组件库，是"字符串模板工厂 + 布局参数表"**：`Mod.template(case 12)` 生成 40px 头 / 内容区 / 40px 底 的标准面板；`panelParam` 描述每个面板是否需要挤开主区（+40px / +80px）；`panelAnimate(case 50)` 负责进出场，含 **真 3D 立方体翻转**。
4. **强调色是每个房间给的**（`roomcolor` = "R,G,B"），通过注入 `#panelId .mainBg_color{background-color:#hex}` 的作用域样式生效——同一套 DOM，千人千面。
5. **深色/浅色不是两套 CSS，而是"资源路径前缀"**：`theme` 为空字符串（深色）或 `"theme/"`（浅色），拼在图片/光标路径前面；`"202020"` 与 `"fff"` 在模板里就地三元切换。
6. **派生色靠两个启发式函数**：`darkOrLight`（RGB 总和 > 382 判为亮色 → 用黑字）与 `getDLColor`（把颜色 RGB 总和推到 665 或 340，模拟 Material 的 tone 400）。
7. **几何几乎为零圆角**：气泡、头像、面板都是直角；圆角只出现在胶囊（38px）、圆形按钮（50%/100%）、以及**叶片状不对称角**（`12px 1px`、`12px 0 12px 0`）。
8. **阴影是一套三级"纸片"系统**：静止 `0 0 1px rgba(0,0,0,.12), 0 1px 1px rgba(0,0,0,.24)`；悬停 `0 0 4px, 0 4px 4px`；按下 `0 0 .5px, 0 .5px .5px`——靠"模糊半径 = 偏移距离"保持一致的纸感。
9. **文字压在照片上时不用半透明底，而用 1px 四向描边**：`.deepTextShadow{text-shadow:1px 0 #000,-1px 0 #000,0 1px #000,0 -1px #000}`。
10. **启动动画是"网格 + 斜切多边形遮罩 + 高度揭示"**：75px 网格、43.75% 宽的 SVG polygon 斜切、标题容器 `height:0 → 85px` 的裁切式上滑，全程 500ms，配随机闪烁的方块。

---

## 1. 交付物与方法

### 1.1 抓取清单（<user>\AppData\Local\Temp\iirose-research）

| 文件 | 大小 | 说明 |
|---|---|---|
| `home.html` | 29,710 B | 外壳：全屏 `<iframe id="mainFrame">` + `#loadingBox` |
| `i.html` | 88,644 B | **登录页**：内联 CSS 7,837 B + 内联 packer JS 76,839 B（解包后 122,410 B） |
| `messages.html` | 1,554,142 B | **主应用**：内联 CSS 38,989 B + 内联 packer JS 1,483,563 B（解包后 2,335,267 B） |
| `lib/js/app/server/scriptLoader.js` | 1,172,602 B | 模块加载器（自身 packer），解包后 1,123,589 B，**36 个模块** |
| `lib/js/jquery.js` | — | jQuery（DOM 与 `.animate()` 主力） |
| `lib/css/app/server/sakura.css` | 8,337 B | 樱花瓣 keyframes |
| `lib/system/font/md/materialdesignicons-webfontV7_4_47.woff2` | — | 图标字体 V7.4.47，`font-family:md` |

### 1.2 解包管线（可复现）

```js
// 1) 单层：把 eval( 换成捕获器
const js = src.trim().replace(/^eval\(/, '__cap(');
vm.runInNewContext(js, { __cap: s => captured = s });
// 2) 递归：packer 内套 packer（scriptLoader 是双层的）
while (/^\s*eval\(function\(p,a,c,k,e/.test(cur)) cur = unpackOnce(cur);
// 3) scriptLoader 是 switch + eval.call(window, <packed>)：
//    把 "eval.call(window," 替换为 "__cap("，再调用 scriptLoader(path) 即可拿到单个模块源码
```

---

## 2. 架构

### 2.1 三层外壳

```html
<!-- home.html：唯一的外壳，几乎没有 UI -->
<body style="background:#000;...;cursor:url(images/cursor/0.cur),none">
  <div id="loadingBox" ...>…</div>
  <iframe id="mainFrame" scrolling="no" allow="camera;display-capture;fullscreen;gamepad;geolocation;microphone;web-share"></iframe>
</body>
```

- `home.html` 用一段内联 packer 决定去哪个 iframe：
  `sessionStorage.getItem("breakautologin") || checkUser ? mainFrame.src="i.html" : mainFrame.src="messages.html"`，
  其中 `checkUser = … , !Cookie("username")`（没有用户名 cookie 即“需要登录”）。
- 所以：**未登录 → `i.html`（登录/注册“纸张”页）；已登录 → `messages.html`（主应用）**。
- `i.html` 里还有一次兜底重定向：若 `Cookie("username")` 存在且未点“跳出自动登录”，直接 `location.href="messages.html"`。
- 两者共享同一套 CSS 语言（同一字体栈、同一光标、同一条缓动曲线），但样式各自内联，不共用样式表。

### 2.2 scriptLoader 机制（36 个模块）

`scriptLoader.js` 解包后是一个巨型 `switch`：

```js
function scriptLoader(e){
  switch(e){
    case "lib/js/app/server/RTC/RecordRTC.js":
      return void eval.call(window, (packerIIFE)("...", 62, 12345, "a|b|c".split("|"), 0, {}));
    ...
  }
}
```

- 每个 case 内还套一层 packer，即 **双层混淆**；模块源码 = 内层 packer 的返回值。
- 调用方式：`scriptLoader("lib/js/app/server/sakura.js")` → `eval` 到 window。没有 `define/import`，**靠全局符号名互相引用**（`Api.ColorThief`、`$.fn.sakura`、`Objs.*`）。
- 触发时机由主应用按需调用，例如 `Utils.getStyle(static+"lib/css/app/server/materialdesigniconsV7_4_47.css")` 动态插 `<link>`、`Utils.insertCss([...])` 动态插 `<style>`。
- 实测模块清单（按 switch 顺序）：

```
RTC/RecordRTC.js  compressor.js  draw.js  emoji.js  flv.js  highlight.js  hls.js
imgclip/hammer.js  imgclip/iscroll-zoom.js  imgclip/photoClip.js  lazysizes.js
live2d/LAppDefine.js  live2d/LAppLive2DManager.js  live2d/LAppModel.js
live2d/Live2DApp.js  live2d/PlatformManager.js  live2d/framework/Live2DFramework.js
live2d/lib/live2d.js  live2d/utils/MatrixStack.js  live2d/utils/ModelSettingJson.js
lyric.js  markdown.js  md5.js  pako.js  picMainColor.js  picMainColor_Ext.js
qrcode.js  sakura.js  snowstorm.js  spectrum.js  symbols.js  tempus-dominus.js
wordFilter.js
lib/js/web/server/backimg.js  bgsound.js  media.js
```

设计含义：**功能库一律外部化、按需装载**，主包只保留 UI 与协议；雪、樱花、Live2D、二维码、颜色提取都是"可插拔氛围件"。

### 2.3 渲染范式：字符串模板 + jQuery

统计（messages.app.js，2,335,267 字符，压缩后单行）：

| API | 次数 | 用途 |
|---|---|---|
| `.innerHTML` | 237 | 列表/消息/面板整体替换 |
| `$\(...).append(...)` | 333 | 追加节点 |
| `appendChild` | 76 | 少量原生插入（canvas、输入框、iframe） |
| `createElement` | 79 | 基本只用于 canvas / video / 临时节点 |
| `requestAnimationFrame` | 15 | 樱花、自定义缓动、进度 |
| `setTimeout` | 289 | 编排多段动画 |

典型模板（面板头）：

```js
Mod.template(12, "update", "更新日志", contentHtml, buttonsHtml)
// => '<div class="contentItemBgicon mdi-update mainBg_color commonColor textOverflowEllipsis">
//       <span class="contentItemBgiconText">更新日志</span></div>
//     <div class="contentItemContent">' + content + '</div>
//     <div class="contentItemBtn">' + buttons + '</div>'
```

结论：**没有虚拟 DOM、没有组件状态**；更新靠"重算一段 HTML 再 innerHTML"，动画靠 jQuery `.animate()` 与内联 `style.transition` 混用。优点是包体极小、改版极快；代价是可维护性（2.3MB 单行）。

---

## 3. 主题系统（最值得抄的部分）

### 3.1 `theme` 是"资源前缀"，不是 class

```js
theme = Cookie("theme");
theme = (2 == theme || void 0 === theme
          ? 17 < (theme = date.getHours()) || theme < 6      // 自动：17:00–06:00 深色
          : 3 == theme ? window.matchMedia("(prefers-color-scheme: dark)").matches
                       : 1 == theme) ? "" : "theme/";
```

- `theme === ""` → 深色（纯黑）；`theme === "theme/"` → 浅色。
- cookie 取值语义（由上面的三元推出）：**`1` 强制深色、`0` 强制浅色、`2`/未设置 按时间（17:00–06:00 深色）、`3` 跟随系统**。
- 用法是路径拼接：`images/cursor/` + theme + `2.cur`；以及就地三元：`background:#"+(theme?"fff":"202020")`。
- 颜色常量也随之切换：`Constant.color = { green: theme?"36c05d":"46ff7a", red: theme?"dc3c3c":"ff3333" }`。

**可复用点**：把"主题"降级为一个字符串前缀 + 一个布尔，所有资源与色值就地分支，避免两套 CSS 漂移。

### 3.2 每个房间一个强调色

```js
Cookie("roomcolor") || "255,255,255"   // 形如 "R,G,B"，随房间切换
```

注入到面板（`Mod.template(13)`）：

```html
<div id="noticeHolder" class="panelHolderItem" style="display:none;z-index:1;">
  <style type="text/css">
    #noticeHolder .mainColor{color:#ffc48f;}
    #noticeHolder .mainBg_color{background-color:#ffc48f;}
    #noticeHolder .mainBg_color2{background-color:rgba(255,196,143,.5);}
  </style>
  ...
</div>
```

- 面板内的按钮统一挂 `mainBg_color commonColor` / `mainColor` 两个语义类，于是**换房间 = 换一个 hex 变量**。
- 侧栏（`panelStyle` 为真）时额外生成半透明的 `mainBg_color2`。

### 3.3 派生色：两个启发式算法

```js
function darkOrLight(e, t){                       // e: "r,g,b" 或 "rrggbb"
  return t ? (e = e.split(","), 382 < +e[0] + +e[1] + +e[2])
           : 382 < parseInt(e.substr(0,2),16) + parseInt(e.substr(2,2),16) + parseInt(e.substr(4,2),16);
}

getThemeColor(e, t, i, o) // e: 1=底色 0=前景色；t: "r,g,b"；i: 是否原样 rgb；o: 覆盖色
  e ? (theme ? (i ? "rgb("+t+")" : "#"+t) : "#"+(o?o[0]:"202020"))
    : (theme ? "rgba(" + (darkOrLight(t,i) ? "0,0,0" : "255,255,255") + ",0.75)"
             : "rgb(" + Utils.getDLColor(0, hex2rgb(t), 400) + ")")
```

```js
getDLColor(e, t, i){                       // e: 1=压暗 0=提亮；i: 目标 RGB 总和(即 tone)
  i = colorProtection ? (i || (e ? 425 : 340)) : (e ? 665 : 100);
  a = r + g + b;
  e ? (i < a && (a = ceil((a-i)/3), 三通道同时减 a))
    : (a < i && (a = ceil((i-a)/3), 三通道同时加 a，超 255 则削顶));
  return "r,g,b";
}
```

- 这就是"任意房间色都能得到可读前景色"的原因：**总和不达阈值就整体平移**，不做 HSV 转换，开销极低。
- `colorProtection`（无障碍开关）把阈值从 665/100 收紧到 425/340。

### 3.4 三档"材质"

| 开关 | 效果 | 代码 |
|---|---|---|
| `panelOpacity`（默认开） | 面板半透明 `rgba(...,.8)` | `background:rgba(32,32,32,.8)` |
| `glassmorphism` + `panelOpacity` | 真·毛玻璃 | `backdrop-filter:blur(12px)` |
| `darkThemeClassical` | 深色主题下的"经典"气泡：透明底 + 1px 描边 | `border:1px solid rgba(255,255,255,0.2)` |

---

## 4. 设计令牌（可直接抄成 CSS 变量）

### 4.1 颜色

```
# 画布 / 层级（深色）
#000000   页面底              #101010  侧栏/抽屉
#202020   面板                #2a2a2a  #303030  悬浮块
#404040   次层                #505050  按压
#656565   次级文字(≈40%)      #808080  #868686  #909090
#ffffff   主文字(75–90%)

# 浅色
#ffffff   纸面                #f1f3f4  #f0f0f0  #f8f8f2  #e0e0e0  #c8c8c8

# 语义
#36c05d / #46ff7a  在线/成功   #dc3c3c / #ff3333  错误/离线
#4EBBF9  男性标识           #FF0070  女性标识
#50648a #718ec5  纸张页链接   #9e2e2e 错误文本
#6769de #cd7f32 #ffc48f #d686ff #ffaf5d  徽章/等级/礼物
```

**透明度阶梯**（全站仅 9 档）：`.1 .2 .3 .5 .7 .75 .8 .9`，其中 `.7` 与 `.5` 出现最多（105 / 124 次）。文字默认 `rgba(255,255,255,.75)`，次级 `.65`，图标 `.7`。

### 4.2 字体

```css
font-family:'PingFang SC','Microsoft YaHei',Consolas,Helvetica,Tahoma,Arial,
            STXihei,'微软雅黑',SimSun,Heiti,'黑体',sans-serif;
font-size:14px; font-weight:400; -webkit-font-smoothing:antialiased;
```

- 可选字体通过 `@font-face` 注入（`fontExt` cookie）：`oppoSans` / `Noto Sans SC` / `Roboto` / `Monaco`。
- 字号阶梯（出现次数）：**12(173) · 14(83) · 16(53) · 24(53) · 13(51) · 15(33) · 20(32) · 48(31) · 18(30) · 56 · 50 · 32 · 28 · 22**
  - 12px = 时间戳、密排信息、移动端消息
  - 14px = 正文（消息、输入框、按钮）
  - 16px = 标题/字段
  - 24 / 32 / 48 / 56 = 展示级（空态 24px，卡片标题 32px，加载页 64px）
- 字距：菜单 `letter-spacing:6px`（18.2px / 29px 两行）、其余 `0.2px` / `1px`。
- 图标字体：`font-family:md`（materialdesignicons V7.4.47），尺寸 20/24/26/28/48/200px；旋转用 `mdi-spin`，长转用 `animation:… 20s linear infinite`（加载齿轮）。

### 4.3 间距与尺寸（4 的倍数 + 12 基数）

```
4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 76 · 96 · 100
出现频率：padding 12(110) ≫ 24(76) ≫ 8(25) > 6(18)
```

关键结构尺寸：

| 元素 | 值 |
|---|---|
| 消息行高 | 64px（头像 64×64）、行高 20px、气泡内边 22px、气泡左距 12px、最小宽 44px |
| 侧栏 | 275px 宽，`#101010`，行高 56px，左内边 16 / 右 56 |
| 输入区 | 64px 高，`left:64px`，`padding:22px 0 22px 36px`，14px |
| 面板头/脚 | 各 40px，图标 26px，标题 16px，左距 24px |
| 登录纸张 | 608px 宽，内边 24px，四角花 287×287，标题 32px / 47px 行高 |
| 加载页 | 左右 48px，底部 76px，标题 64px/85px，副题 25px/37px，进度条 10px |

### 4.4 圆角

```
默认 0（直角） 2 4 5 8 10 12 22 38 50% 100%
叶片角：12px 1px（樱花瓣）、12px 0 12px 0（按键 L/R）
胶囊左圆：38px 0 0 38px（迷你系统消息）
右圆：0 12px 12px 0
```

### 4.5 阴影（三级纸片 + 描边文字）

```css
/* 静止 */ box-shadow:0 0 1px rgba(0,0,0,.12), 0 1px 1px rgba(0,0,0,.24);
/* 悬停 */ box-shadow:0 0 4px rgba(0,0,0,.12), 0 4px 4px rgba(0,0,0,.24);
/* 按下 */ box-shadow:0 0 .5px rgba(0,0,0,.12), 0 .5px .5px rgba(0,0,0,.24);
/* 媒体 */ box-shadow:0 0 2px rgba(0,0,0,.12), 0 2px 2px rgba(0,0,0,.24);
/* 描边字 */ text-shadow:1px 0 #000,-1px 0 #000,0 1px #000,0 -1px #000;
/* 名字 */ text-shadow:0 1px 2px rgba(0,0,0,.3);
```

### 4.6 模糊 / 背板

```css
filter:blur(6px)  filter:blur(10px)  filter:blur(12px)   /* 壁纸档位 */
filter:blur(10px) / blur(20px)                            /* 图片对话框背景 */
backdrop-filter:blur(12px)                                /* 玻璃面板 */
```

### 4.7 光标（品牌细节，强烈建议复刻概念）

```
images/cursor/0.cur        默认/文本（箭头）
images/cursor/theme/1.cur  auto（浅色主题）
images/cursor/theme/2.cur  pointer
images/cursor/theme/5.cur  move（可拖拽面板头）
images/cursor/3.cur        文本（textarea）
body{cursor:url(images/cursor/0.cur),none}   /* 外壳连兜底都去掉 */
```

### 4.8 z-index 阶梯（暴力但有效）

```
1 · 2 · 3 · 90000（面板） · 999999 · 9999999 · 99999999 · 999999999 · 9999999999（遮罩）
```

### 4.9 滚动条与选区

```css
*::-webkit-scrollbar{width:0;height:0}                 /* 全隐藏 */
*{scrollbar-color:rgba(255,255,255,.2) transparent}    /* Firefox 细线 */
::selection{color:#fff;background:rgba(0,0,0,.5)}
```

---

## 5. 面板体系（布局引擎）

### 5.1 三段式骨架

```css
.panelHolderItem{position:absolute;inset:0;overflow:hidden}
.panelHolderItem .contentItemBgicon{height:40px;line-height:40px;font-family:md;font-size:26px;
  padding:0 64px 0 24px;box-shadow:0 0 1px rgba(0,0,0,.12),0 1px 1px rgba(0,0,0,.24);z-index:2}
.panelHolderItem .contentItemContent{position:absolute;top:40px;bottom:40px;overflow:hidden}
.panelHolderItem .contentItemBtn{position:absolute;bottom:0;height:40px;display:flex;background:#fff}
.panelHolderItem .contentItemBtn>button{width:0;flex-grow:1;padding:0 24px}
```

### 5.2 布局参数表 `panelParam`

```js
panelParam = {
  changesHolder:[1,1], uploadHelperHolder:[3,0], whoisConnectionHolder:[3,1],
  mapHolder:{ treeBox:[1,1], browserBox:[1,0], mapBox:[1,0] },
  mallHolder:{ myStore:[1,0], storePage:[1,0], itemDetailsBox:[1,0], … },
  postHolder:{ … }, helpHolder:{ boxArr:{ 0:[1,1], … } }, …
}
```

```js
function panelSize(e, t, i, o){        // e: 当前宽度；[0] 决定是否挤开主区
  return !panelStyle || 0 == (…)[0] ? e
       : 0 == e ? e
       : 1 == t ? e + 80 : e + 40;
}
```

- `[0]` 语义：`0` 不改变主区；`1` 让主区让出 **+80px**（双栏/侧栏）；`2`、`3` 让出 **+40px**（单栏）。`[1]` 另标记该面板是否为“叠层”而非“挤开”。
- `panelMod` 在打开面板时给内容区补 `padding-top/bottom = 40/scale`，避免头脚遮挡。

### 5.3 面板工厂（三种形态）

| case | 产物 | 关键样式 |
|---|---|---|
| 13 | 全屏页 | `panelHolderItem` + 作用域配色 `#id .mainColor/.mainBg_color` |
| 14 | 可拖拽滑入页 | `transition:transform 500ms; transform:translateX(-10%)`，头脚 `cursor:…5.cur move` |
| 12 | 卡片/弹出层 | 40px 头 + 内容 + 40px 白底按钮条 |

空态（case 7）：`font-size:200px` 图标 + 24px 文案 + `margin-top:24px`，居中。
加载态（case 11）：`<div class="mdi mdi-loading mdi-spin nowLoading">`。

---

## 6. 动画清单与参数

### 6.1 全局速度令牌

```js
[5000,3000,1000,500,250,200,168,100,50].forEach(e => {
  window["speed"+e] = e * speedRatio;                    // 毫秒
  window["speed"+e+"s"] = (e * speedRatio / 1000) + "s"; // CSS 用
});
speedRatio = calSpeedRatio(Cookie("speed"));             // 默认 0.5
// calSpeedRatio(e) = 0.5 * (e === undefined ? 1 : e === 0 ? (isFirefox?.02:0) : 1/e)
```

默认（`speedRatio=0.5`）实际值：

| 令牌 | 名义 | 实际 | 典型用途 |
|---|---|---|---|
| speed50 | 50ms | **25ms** | 微反馈 |
| speed100 | 100ms | **50ms** | 图标旋转/位移 |
| speed168 | 168ms | **84ms** | 批量消息错峰（`a*speed168`） |
| speed200 | 200ms | **100ms** | 选中态 |
| speed250 | 250ms | **125ms** | 抽屉、淡入淡出、Toast |
| speed500 | 500ms | **250ms** | 面板转场、气泡入场 |
| speed1000 | 1000ms | **500ms** | 加载页揭示、纸张入场 |
| speed3000 | 3000ms | **1500ms** | 长文本/大图过渡 |
| speed5000 | 5000ms | **2500ms** | 极慢场景 |

配合 `*{transition-timing-function:cubic-bezier(.19,1,.22,1) !important}`：这是一条"前 1/5 时间走完 80% 距离"的指数减速曲线（近似 easeOutExpo），所以 250ms 看起来像 120ms 的"稳"。

### 6.2 面板转场（6 种模式 + 3D 立方体）

`panelAnimate(50, open?, cb, panel, hidePanel)` 核心分支：

```js
// —— 模式 A：真 3D 立方体（Probe.panelAnimate3d）
document.body.style.perspective = (browserWidth + browserHeight) / 4 + "px";
panelHolder.css({ backfaceVisibility:"hidden", transformStyle:"preserve-3d" });
mainContainer.css("transformStyle","preserve-3d");

out.css("transform", "translateZ(" + browserWidth/2 + "px)");
in .css("transform", "translateY(" + (open?"":"-") + browserWidth/2 + "px) rotateX(" + (open?"-":"") + "90deg)");
panelHolder.css({ transition:"transform "+speed500s,
                  transform:"translateZ(-"+browserWidth/2+"px) rotateX("+(open?"":"-")+"90deg)" });
```

- 立方体半边长 = `browserWidth/2`，透视距离 = `(width+height)/4`，绕 X 轴 ±90°，时长 250ms。
- 面板必须 `backface-visibility:hidden`，父级 `preserve-3d`，否则会有背面穿透。

```js
// —— 模式 B：2D 位移（Probe.panelAnimateType 1–4）
p = 4 == type ? "scale(" + (open ? "1.1" : "0.9") + ")"
  : 3 == type ? "rotate(" + (open ? "-" : "") + "3deg)"
  : "translate" + (2 == type ? "Y" : "X") + "(" + (open ? "-" : "") + "10%)";
out.stop().fadeOut(speed500).css("transform", p);
```

- type 1：X 轴 10%；type 2：Y 轴 10%；type 3：±3° 旋转；type 4：0.9↔1.1 缩放；全部 250ms + 同一曲线。

```js
// —— 模式 C：抽屉（panelAnimate case 0）
functionHolder.css("left", 0);                 // 打开
functionHolder.css("left", Probe.functionHolderWidth);  // 关闭（275px）
functionHolderDarker.stop().fadeIn(speed250);  // 背后压暗
```

```js
// —— 模式 D：淡入上浮（case 2）
open ? o.css({opacity:1, transform:""}) : o.css({opacity:0, transform:"translateY(10%)"});
```

### 6.3 启动动画（initAnimate）—— 最"贵"的一段

结构（内联 style 字符串生成）：

```
#initshowBox (z-index 999999999, #000)
 ├ 75px 网格层    background-size:75px 75px；
 │                background-image: linear-gradient(top, transparent 74px, #575757 75px),
 │                                  linear-gradient(left, transparent 74px, #575757 75px)
 ├ SVG 斜切层     <polygon points="0 0, W 0, 0.4375W H, 0 H"> fill:#202020
 ├ 齿轮层         .mdi-cog 20s linear infinite，尺寸 = 0.667H，clip-path 多边形
 ├ 2px 横线/竖线  opacity:.8
 └ 文字框         Head 64px/85px bold  ·  Foot 25px/37px bold（右对齐）
```

揭示时序（一次性，全部 `speed1000s`＝500ms，配同一曲线）：

```js
initshowSqure.css("left", 0);                        // 斜切块从 -100% 滑入
initshowLineHorizon.css("width", "100%");            // 横线 0 → 100%
initshowLineVertical.css("height", "100%");          // 竖线 0 → 100%
initshowFontHeadFather.css("height", 85);            // 裁切式"上推"揭示 85px
initshowFontFootFather.css("height", 37);            // 裁切式"下推"揭示 37px
initshowSqureSmall.css({clipPath:"polygon(0 0, W 0, 0.4375W H, 0 H)"}).stop().fadeIn(2*speed1000);
```

- 关键技巧：标题不是 `translateY`，而是**父容器高度从 0 长到行高**，子元素绝对定位 → 得到"从下往上被裁出来"的电影感。
- 背景闪烁方块：外圈 100 格（每边 5 格，移动端 4 格），每格随机 20% 概率生成，方块 75px（移动端 40px），颜色 = 房间强调色，`animation: blink 3s cubic-bezier(.19,1,.22,1) infinite`：

```css
@keyframes initshowBgGridBlinkSqureFrame{
  0%{opacity:0} 20%,50%{opacity:.2} 70%,100%{opacity:0}
}
```

- 文字色不是固定白，而是 `rgb(getDLColor(theme, roomColor, theme?500:265))`——**启动页的标题颜色也跟着房间色走**。
- 关闭动画：进度条 `animate({width:"100%"}, speed1000)` 完成后，斜切块 `clip-path` 反向退出（polygon 全部负值）、四条线归零、网格 `fadeOut`，最后 `#roomListDarker` 淡出。

### 6.4 登录页"纸张"入场（i.html）

```js
// 纸张：transform:translateY(100px);opacity:0  →  归位
'<div class="gamePaper" style="transform:translateY(100px);opacity:0;">'
// 角色插画：从侧边滑入
'<img src="…genderSelectionFemale.png" style="height:100%;position:absolute;top:0;'
+ (side?"left:0;transform:translateX(-100px)":"right:0;transform:translateX(100px)")
+ ';transition:transform '+speed500s+',opacity '+speed500s+';opacity:0;">'
```

- 纸张 `608px` 白底，四角各一张 `287×287` 花卉 PNG，内缩 `24px`；标题 `32px/47px`，`opacity:.7`，`top:90.5px`（半像素对齐，避免 1px 缝）。
- 内容区 `padding-top:210px / padding-bottom:90.5px`，为角花留出安全区。
- 顶部还有一层"深阴影文字"：`class="fullBox deepTextShadow"`（四向 1px 描边）。
- 菜单项：两行 `18.2px / 29px`，`letter-spacing:6px`，悬停 `scale(1.1)` + 变色 `#1e110d`，下划线 `height:3px` 从 `width:0` 展开。

### 6.5 消息入场与合并

```js
// 单条入场（内联）
'transform:translateX(' + (pmFull?24:22) + 'px);opacity:0;'
+ 'transition:opacity '+speed500s+',transform '+speed500s+';'
// 渲染后清空 transform/opacity，触发 CSS transition
```

- 方向按“谁说的”分：**己方气泡 `translateX(+22px)`、他人气泡 `translateX(-22px)`**（`pmFull` 私聊面板里是 24px），落位时归 0，500ms（实际 250ms）。
- **同人连发合并**：与上一条 `data-id` 前 13 位相同 → 新气泡 `margin-top:5px`（`pmFull` 为 6px），上一条尾巴隐藏、上一气泡降到 `opacity:0 + translateY(10%)` 并去掉可交互类：

```js
t.style.marginTop = pmFull ? "6px" : "5px";
e.style.opacity = 0; e.style.transform = "translateY(10%)";
e.className += " whoisTouch2Important";
```

- 批量回放时按 `index * speed168` 错峰（84ms/条），形成"瀑布"。
- 气泡本身：`border:1px solid rgba(color,.4)`，靠尾巴一侧的 border 设为 transparent，再用 13×13 的 SVG polyline 画三角尾；浅色/经典模式额外用两个旋转 -45° 的细条 div 造"折角阴影"。
- 正文：`font-size:14px; line-height:20px; white-space:pre-wrap`；气泡 `padding:22px`、`min-height:64px`、`min-width:44px`、`margin-left:12px`。

### 6.6 Toast（`_alert`）

```js
'width:145px;height:145px;padding:12px;opacity:0;transform:scale(.9);'
+ 'transition:transform '+speed250s+';background:rgba(32,32,32,.8);color:rgba(255,255,255,.54);'
// → animate({opacity:1}, 250) → transform:"" → animate({width:432}, 250) → 4s → 收回到 145 → fadeOut
```

- 一个"方块 → 宽条 → 方块"的三段式，是全站最有辨识度的反馈动效；遮罩色随 `theme` 反相。

### 6.7 氛围件：樱花 / 雪 / 弹幕

樱花（`lib/js/app/server/sakura.js` + `sakura.css`）：

```js
// 每 300ms 生成一片
animation: "fall " + (Math.round(.007*h) + 5*Math.random()) + "s linear 0s 1, "
         + blow + " " + ((30<a?a:30)-20+rand(0,20)) + "s linear 0s infinite, "
         + sway + " " + rand(2,4) + "s linear 0s infinite";
width/height: rand(9,14); left: Math.random()*W-100; margin-top: -(20*rand+15);
z-index: 9999999999;  pointer-events:none;
```

```css
@keyframes fall{0%{opacity:.9;top:0}100%{opacity:.2;top:100%}}
@keyframes sway-3{0%{transform:rotate(25deg)}40%{rotate(74deg)}100%{rotate(37deg)}}  /* 共 9 档 */
.sakura{background:linear-gradient(120deg,rgba(255,183,197,.9),rgba(255,197,208,.9));
        border-radius:12px 1px;position:absolute;pointer-events:none}
```

- 三组动画同帧叠加：**下落（一次性）+ 横吹（长循环）+ 摇摆（短循环）**，用不整除的时长避免同步感。
- 雪（`snowstorm.js`）同构；弹幕单独一层 `#danmakuHolder`。

### 6.8 壁纸与"沉浸"控制

```js
// 壁纸类型（baseWallpaperArr 的 [3]）
9 → 纯色；1 → contain+repeat；2 → repeat；3 → 视频；默认 → cover/center/no-repeat
// 亮度：#screendarker 的 opacity = 值/10（0–1），按布局模式分别记忆
Objs.repertory.screendarker.css("opacity", Variable.darkerN = e/10);
// 模糊：#wallpaperBlur 的 opacity 有 500ms 过渡；blur 值 6/10/12px
```

- 壁纸取色：`picMainColor.js` = ColorThief + MMCQ 量化（`quantize(pixels, 9).palette()`），用于自动生成界面主色。

---

## 7. 现代栈复刻方案

### 方案 A（推荐）：React + CSS 变量 + Motion，保留"字符串模板"的心智

- **令牌层**：`tokens.css` 用 `@layer` + `--speed-ratio:.5` 派生 `--t-500: calc(500ms * var(--speed-ratio))`；`--ease:cubic-bezier(.19,1,.22,1)` 挂到 `:where(*)`。
- **面板层**：`<Panel header footer>` 组件 + `panelParam` 配置对象（`push: 0|40|80`），用 CSS `grid-template-columns` 做"挤开"而不是绝对定位。
- **转场层**：`<AnimatePresence mode="wait">` + Motion 的 `x:"-10%"` / `rotate:3` / `scale:.9`；3D 立方体用 Motion 的 `transformPerspective` + `rotateX`，或直接抄 CSS `preserve-3d`（更稳）。
- **消息层**：`@tanstack/virtual` 虚拟列表（iirose 是手动 `div:lt(n)` 裁剪，普通房间 50 / 纯聊天 100 条再乘移动端倍数），入场 `motion.li` + `layout` 做合并。
- **主题层**：`[data-theme="light"|"dark"]` + `color-mix(in oklab, var(--room) 40%, transparent)` 取代 `getDLColor`；房间色用 `style={{"--room":rgb}}`。
- 取舍：**开发效率最高、动效最可控**；包体 ~120KB gzip（vs 原站 2.3MB 未压缩 JS）；需要自己实现"挤开"布局与 3D 转场的浏览器前缀。

### 方案 B：WebGL/Canvas 氛围层 + DOM 文字层（"双引擎"）

- 用一个 `<canvas>` 或 WebGL 实例批次渲染：樱花（instanced quad，1万片）、雪、网格闪烁、斜切遮罩（SDF 多边形）。
- DOM 只负责文字与交互；`mix-blend-mode:screen` 或带 alpha 的 canvas 叠在壁纸上。
- 取舍：**氛围件性能与表现力上限最高**（可做风场、景深、花瓣受鼠标扰动），但文字抗锯齿、可访问性、SEO 全在 DOM 一侧，需要严格分层；调试成本高。

### 方案 C：CSS-first（View Transitions API + `@starting-style`）

- 面板转场用 `view-transition-name` + `::view-transition-old/new` 自定义 `animation-duration: var(--t-500)`，一次 `document.startViewTransition()` 完成"旧面板缩放淡出 / 新面板位移进入"。
- 入场用 `@starting-style{opacity:0;translate:0 10%}` 消除 JS 首帧。
- 3D 立方体仍用 `preserve-3d` + `perspective`（浏览器原生支持良好）。
- 取舍：**几乎零运行时**、渐进增强、可维护性最好；但 View Transitions 在旧版 Safari/Firefox 需降级，且无法做"跨路由共享元素"以外的复杂编排。

### 取舍对照

| 维度 | A React+Motion | B Canvas/WebGL | C CSS-first |
|---|---|---|---|
| 视觉还原度 | 95% | 100%（氛围件） | 90% |
| 首屏成本 | 中 | 高 | 极低 |
| 动画可控性 | 高 | 最高 | 中 |
| 可维护性 | 高 | 低 | 最高 |
| 适合场景 | 产品化复刻 | 展示型/艺术向 | 内容站/轻交互 |

**建议**：以 A 为骨架，把 6.7 的氛围件按 B 单独做一个 `<AmbientLayer/>`（可开关），C 作为降级路径。

---

## 8. 可直接复用的资产

### 8.1 CSS 变量

```css
:root{
  --ease:cubic-bezier(.19,1,.22,1);
  --speed-ratio:.5;
  --t-50:calc(50ms*var(--speed-ratio));   --t-100:calc(100ms*var(--speed-ratio));
  --t-168:calc(168ms*var(--speed-ratio)); --t-250:calc(250ms*var(--speed-ratio));
  --t-500:calc(500ms*var(--speed-ratio)); --t-1000:calc(1000ms*var(--speed-ratio));

  --bg:#000; --surface:#101010; --panel:#202020; --raised:#303030;
  --line:rgba(255,255,255,.1);
  --text:rgba(255,255,255,.75); --text-dim:rgba(255,255,255,.5); --text-ghost:rgba(255,255,255,.2);
  --shadow-1:0 0 1px rgba(0,0,0,.12),0 1px 1px rgba(0,0,0,.24);
  --shadow-2:0 0 4px rgba(0,0,0,.12),0 4px 4px rgba(0,0,0,.24);
  --shadow-0:0 0 .5px rgba(0,0,0,.12),0 .5px .5px rgba(0,0,0,.24);
  --radius-leaf:12px 1px;
  --outline-text:1px 0 #000,-1px 0 #000,0 1px #000,0 -1px #000;
}
```

### 8.2 十条"手感规则"

1. 底色永远纯黑，内容永远"浮"在 1px 阴影上。
2. 文字用 75% 白而不是纯白；次级 50%；禁用 20%。
3. 一个产品一条缓动曲线，且写进 `*` 的 `!important`。
4. 主转场 250ms，微反馈 100ms，氛围 1.5–3s。
5. 面板 = 40 / auto / 40 的三段式；图标 26px，标题 16px。
6. 直角为主；圆角只用于胶囊与叶形不对称角。
7. 图片上的文字用四向 1px 描边，不用半透明底。
8. 每个"场景"（房间/用户）有一个强调色，所有前景色由它推导，而不是硬编码。
9. 加载不是转圈，而是"揭幕"：网格、斜切、裁切文字。
10. 所有可点元素都有 hover(0.7) / active(0.1) 两档透明度，且用自定义光标。

---

## 9. 证据索引

| 结论 | 证据位置 |
|---|---|
| 全局缓动 | `messages.html` 内联 CSS：`*{transition-timing-function:cubic-bezier(.19,1,.22,1) !important}` |
| 速度令牌 | `messages.app.js` @33765：`[5e3,3e3,1e3,500,250,200,168,100,50].forEach(...)` |
| speedRatio | `shell.js` @29502：`calSpeedRatio=function(e){return .5*(...)}` |
| 面板工厂 | `messages.app.js` @463315 `template:function` case 12/13/14 |
| 布局参数 | @36495 `panelParam={...}`；@34104 `panelSize` |
| 3D 转场 | @2305671 `document.body.style.perspective=(browserWidth+browserHeight)/4+"px"` |
| 启动动画 | @120866 `InitStorage.nowLoadingFunc`（含 @keyframes 字符串） |
| 登录纸张 | `app.js`（i.html 解包）@36903 `case 2:return'<div class="fullBox" style="background:#fff;">…paperFlower…` |
| 消息模板 | `messages.app.js` @454064 `pmMsg:function` |
| 主题判定 | @506503 `theme=Cookie("theme")…` |
| 派生色 | @238344 `getThemeColor`；@335819 `getDLColor`；@49813 `darkOrLight` |
| 樱花 | `lib/js/app/server/sakura.js` + `sakura.css` |
| 取色 | `lib/js/app/server/picMainColor.js`（ColorThief/MMCQ） |
| Toast | @41732 `_alert` |

## 10. 限制与未解

- 无浏览器：**未做像素级截图比对**，字号/间距以源码为准；实际渲染受 `Graphics.boxSuitScreen`（整块 `transform:scale`）影响。
- `messages.html` 内联 CSS 只是"主样式"，另有 13 个外部 CSS（`gameHolder.css`、`pmFull.css`、`pmWindow.css`、`userProfileOld*.css`、`spectrum*.css`、`tempus-dominus.css`、`highlight.css` 等）按需注入，未逐一展开。
- 移动端分支（`isMobile`、`device` 0–10）与桌面差异较大，本文以桌面为主。
- `initAnimate` 为可选启动皮肤，默认是无动画的 `#initshowBoxContent` 版本（进度条 `animate({width:"100%"}, 1000)`）。
