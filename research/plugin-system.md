# IIROSE（蔷薇花园）插件体系梳理

> 研究时间：2026-12-06。方式：抓文档站（VitePress SSG，HTML 里就是全文）、抓 GitHub raw 源码、抓 iirose.com 线上页面并用 Dean Edwards packer 还原、抓 npm tarball。
> 每条结论后附证据；标「推断」的是旁证不足、只能推出来的部分。

## 0. 三句话结论

1. **官方内建的「插件」= 页面内 JS 脚本注入**：客户端设置里有两个入口——「引用 JS 脚本文件链接」（https 链接，一行一个）和「粘贴 JS 代码」；客户端把脚本注入房间应用 `messages.html` 的文档上下文，脚本直接读写页面全局（`socket`/`uid`/`Utils`/`Objs`…）。**不是 iframe 沙箱，也不需要油猴**（油猴只是等价调试手段）。
2. **`iirose-plugins` 组织做的是另一条线**：`adapter-iirose` 是 **Koishi 机器人适配器**，用 Node 进程走**自定义 WebSocket 协议**（wss://m1.iirose.com:8778，gzip + 0x01 前缀）冒充客户端登录房间；这里的「插件」是 Koishi 插件（npm 包），跑在 Node 里，跟浏览器页面无关。
3. 两条线共用同一套**报文协议**（`"`/`<`/`>` 三级分隔、`{m,mc,i}` 公屏、`&1` 媒体帧、`m__4` 点播卡片），所以文档可以互抄。

## 1. 插件是什么形态

### 1.1 形态一（官方内建）：`extJs` 脚本注入，跑在 `messages.html` 文档里

**页面结构**（证据：`https://iirose.com/` 源码）：顶层只有一个 iframe——

```html
<iframe id="mainFrame" style="background:#000;position:absolute;" scrolling="no" frameborder="0" ...>
```

顶层脚本（解包后 41,327 字节，见 `iirose_unpacked.js`）设置它的 src：`mainFrame.src="i.html"` / `mainFrame.src="messages.html"`。真正的房间应用是 **`https://iirose.com/messages.html`**（1,554,142 字节），它加载：

```
lib/js/app/server/scriptLoader.js   ← 运行时脚本加载器（1,172,602 字节，packed）
lib/js/jquery.js
```

**官方字符串表原文**（`messages.html` 内嵌字典，逐字照抄；客户端把 CSS 混淆成 dU）：

```
["您引用了以下外部 dU 样式","您引用了以下外部 JS 脚本"]
["点我清除外部 dU","点我清除外部 JS"]
["清除自定义 dU 样式","清除自定义 JS 脚本"]
["请输入引用的 dU 样式文件链接 , 多个链接换行分隔","请输入引用的 JS 脚本文件链接 , 多个链接换行分隔"]
["请输入 dU 代码 . . .","请输入 JS 代码 . . ."]
"代码违规 , 含有禁止内容"
["自定义 dU 代码 * 字节","自定义 JS 代码 * 字节"]
```

同一字符串表里还有键名 `extJs`、`extCss`、`extJsCode`、`extCssCode`、`selectConsoleExt`。

**结论**：官方插件通道 = ①外链 JS（多行分隔，落 `localStorage['extJs']`）＋②内联 JS 代码（落 `extJsCode`，有字节数显示与「含有禁止内容」审查）；CSS 同理（`extCss` / `extCssCode`）。

**三方独立印证**：

- `iirose-scripts@1.3.0` 的 script-manager（npm 包 `package/dist/iirose-script-manager_0.0.1.js`）直接读写这个键：

```js
const STORAGE_KEY = 'extJs';
function readScripts() {
  const raw = localStorage.getItem(STORAGE_KEY) || '';
  return raw.split(/\s+/).map((item) => item.trim()).filter(Boolean);
}
function saveScripts(scripts) {
  localStorage.setItem(STORAGE_KEY, scripts.map((item) => item.trim()).filter(Boolean).join(' '));
}
```

- `yeqiqiye/music-plugin` 的 `docs/iirose.md`：「1. 打开 IIROSE → 设置里找到「引用 JS 脚本文件链接」那个对话框；2. 粘下面任意一行（有多个脚本就一行一个）：`https://cdn.jsdelivr.net.cn/gh/yeqiqiye/music-plugin@v3.2.0/iirose/music-iirose.js`；3. 刷新页面（F5）」
- `jingming295/IIROSE-MEDIA-WEB` 的 readme 给了等价入口（终端）：「1. 打开左侧侧栏，选择「工具」>「终端」 2. 在终端中输入 `js` 回车，在框内输入以下地址并点击确定」。`messages.html` 字符串表里确有 `终端` 面板：`onclick="functionBtnDo(21);"`、图标 `mdi-powershell`。

**运行上下文（关键）**：

- 脚本跑在 `messages.html` 这个**同源 iframe 文档**里，不是独立沙箱；`window.parent` 可达，能直接改页面 DOM 与页面全局函数。
- 证据（IIROSE-MEDIA-WEB `AGENTS.md`）：「入口：`src/main.ts`，**运行在 `messages.html` iframe 上下文**（`#mainContainer` 在 iframe 内，顶层文档只有 `#mainFrame`）；油猴调试 `@match https://iirose.com/messages.html` + `@require file://` 指向本地 `dist/bundle.js`。」
- 但注入层级不保证：`music-iirose.js` 的 `locateApp()` 同时兼容「脚本在顶层」和「脚本在 iframe 里」（见 4.1）。
- **有 CSP**：站点 https，注入 `http://localhost` 的 `<script src>` 会被混合内容拦；自动化注入用 `frame.evaluate(src => new Function(src)())`——`inject.md` 原文：「`frame.evaluate(code)` 直接执行代码不经过 script 标签，天然绕过 CSP」。
- 所以：**不是油猴插件、不是 iframe 沙箱、不需要自定义协议客户端**；是「宿主的 URL 加载器 + 页面内裸执行」。

### 1.2 形态二：Koishi 适配器（进程外 BOT）

`adapter-iirose` = npm `koishi-plugin-adapter-iirose`（最新 0.15.3，2026-11-28 发布，共 212 个版本，创建于 2023-06-30，16 star）。它是 Koishi 4.x 平台适配器（`peerDependencies: koishi ^4.18.8`），Node ≥ 20 起 WebSocket：

- 选服：并行探测 `m1/m2/m8/m9/m` → `wss://{前缀}.iirose.com:8778`，取最快，超时重试；
- 压缩：报文 > 256 字节先 gzip，前置 1 字节 `0x01`；收包看首字节 `0x01` 决定是否 gunzip；
- `socket.binaryType = 'arraybuffer'`；
- 登录包带用户名/密码/uid/房间号（`lr` = 上次房间，用于正常下线）。

源码结构（`koishi-plugin-adapter-iirose/src/`）：`bot/`(bot、event、type)、`config.ts`、`decoder/`、`encoder/`、`utils/`、`index.ts`（Koishi `apply(ctx, config)`；`inject.required = ['http','logger','i18n']`，`optional = ['assets']`；`reusable = true`，`filter = false`）。

### 1.3 形态三：桌面壳（不是插件机制）

`iirose-tools/iirose-desktop`（20 star）：Electron 套网页版 + 透明窗 + 弹幕；其前身 `electron-iirose`（6 star）已停维护。插件仍走页面内 `extJs`。

### 1.4 「adapter-iirose 是什么」

**IIROSE 的 Koishi 平台适配器**，不是浏览器插件、也不是协议中间件。它让 Koishi 机器人以普通用户身份进房间收发消息，从而「Koishi 生态的插件都自动支持 IIROSE」。文档站 90% 内容就是它的使用/开发/协议文档。

## 2. 插件 API 全貌

### 2.1 页面内（extJs）插件能碰到的全局对象

摘自 `IIROSE-MEDIA-WEB/src/iirose_func/Global.ts` 的 `declare global { interface Window { ... } }`（生产环境验证过的类型面）：

| 全局 | 类型/签名 | 用途 |
|---|---|---|
| `uid` | `string`（13 位 hex） | 账号唯一标识，跨登录稳定，可作分区键 |
| `myself` | `string` | 当前昵称（可改，不能当键） |
| `socket` | `{ readyState: number; send?: (cmd: string) => void }` | **房间 WebSocket**，发报文全靠它 |
| `_alert` | `(msg: string) => void` | 站内提示条 |
| `shareMedia` | `(...args: unknown[]) => unknown` | 页面「分享媒体/点播」入口（可被包装） |
| `shareMediaCurrentTime` / `shareMediaDuration` | `unknown` | 播放进度 / 时长 |
| `mediaShareRoom` / `mediaRoom` | `boolean` / `unknown` | 是否媒体分享房 |
| `showImg` | `(url: string, t?: boolean) => void` | 弹图 |
| `functionBtnDo` | `(id: number) => void` | 侧栏功能分发（`21`=终端，`82`=设置） |
| `Utils.sync` | `(mode: 0\|1\|2\|3\|4, args: (number\|string)[], cb: (a: string\|null) => void) => void` | 唤起站内输入框 |
| `Utils.buildSelect2` | `(el, opts2D, cb, noClear, showIcon, htmlTop, multi, htmlBottom, onBlank) => void` | 站内选择框（`[[0,"选项1","HTML"], ...]`） |
| `Utils.imgReady.set` | `(img: HTMLImageElement, t?: string) => void` | 图片就绪占位 |
| `Utils.service.getUserCard` | `(uid: string, type: number) => void` | 弹用户卡 |
| `Utils.service.moveinputDo` | `(e: string, t: undefined) => void` | 移动端输入 |
| `Utils.service.isShareMediaPlaying?()` | `() => unknown` | 是否正在播放 |
| `Objs.repertory.albumShow / albumShowHolder / albumShowHolderAnimate` | jQuery 对象 | 歌单/专辑面板 |
| `Objs.mapHolder.Assets.userJson` | `string` | 资源表 |
| `Objs.emptyMediaPlayer.switch` | `(off: boolean) => unknown` | 空播放器开关 |
| `Constant.Others.transform` | `string` | 站点常量 |
| `Probe.gestureMouseEvent` | `boolean` | 手势状态 |
| `theme` | 假值=深色，`"theme/"`=浅色 | 主题（`hostIsDark(){ return !window.theme }`） |
| `Info.room.identity` | `unknown` | 房间身份 |
| `rank` / `roomnFull` | `unknown` | 排行榜/房间满员状态 |

### 2.2 DOM 锚点（全是硬编码，改版即坏）

| 选择器 | 说明 | 证据 |
|---|---|---|
| `#mainFrame` | 顶层唯一 iframe | `iirose.com` 源码 / `locateApp()` |
| `#mainContainer` | 房间应用根容器 | `AGENTS.md` |
| `#shareMediaObj` / `#shareMediaObjAudio` | 播放器（`HTMLAudioElement`） | `iirose-lyrics/src/core/view.ts` |
| `div.msgholderBox` | 聊天消息流容器 | `SKILL.md` 点播验证节 |
| `#syncHolder` / `#syncHolderOutside` / `#syncAlertHolder` | 弹窗层（遮罩会挡点击） | `SKILL.md` 坑 6/7 |
| `.functionButton` | 左侧功能栏按钮 | `SKILL.md` 主题节 |
| `#setupHolder .commonBox` | 设置面板单选项 | 同上 |

### 2.3 发消息 / 发媒体：报文就是 API

公屏（`IIROSE-MEDIA-WEB/src/iirose_func/Socket/index.ts` 原文）：

```ts
declare const socket: WebSocket | undefined;

export class Socket {
  public send(data: string) {
    if (!window.WebSocket) return;
    if (socket) socket.send(data);
  }
  public sendMessage(data: string) {
    if (!window.WebSocket) return;
    if (socket) {
      socket.send(JSON.stringify({ m: data, mc: "008000", i: String(Date.now()) }));
    }
  }
}
```

字段：`m` 正文、`mc` 气泡色、`i` 消息 ID（`Date.now()` 尾 5 位 + 随机 7 位即可，见 `msgId()`）。**带 `g` 就变私聊**（`buildFrames` 注释：「不能带 g，带 g 会变成私聊，只有自己看得到」）。

媒体点播两帧（`music-iirose.js` 的 `buildFrames`，原文节选）：

```js
var media =
  '&1' +
  JSON.stringify({
    s: String(info.streamUrl).slice(4),   // https://x → s://x
    d: Math.round((Number(song.durationMs) || 0) / 1000),
    c: cover.slice(4),
    n: song.title,
    r: artist,
    b: mark,     // @0 网易 / @2 QQ / =0 B站音频 / =1 通用视频 / !3 B站视频
    o: link.slice(4),
    l: lyrics ? String(lyrics) : null,   // 整段 LRC，客户端歌词面板按它滚
  });

var card = 'm__4' + cardMark + '>' + cardFields.join('>'); // m__4<来源>>标题>歌手>封面>颜色>码率
var payload = { m: card, mc: color, i: msgId() };
return [media, JSON.stringify(payload)];
```

其它已核实报文（文档站 `/iirose/dev/*`）：私聊 `{"g":uid,"m":...,"mc":...,"i":...}`；广播 `~{"t":...,"c":...,"v":0}`（需绑手机号）；撤回 `v0#<msgId>` / 私聊 `v0*<uid>#<msgId>`；点赞 `+*<uid> 备注`；点踩 `+!<uid> 备注`；关注 `+#0<uid>`；取关 `+#1<uid>`；打分 `+_*<uid> 77`；切房 `m<roomId>`；用户列表 `r2`；查资料 `+-<用户名>`；粉丝列表 `+^<uid>`；大包 `%` 开头、三级分隔。

### 2.4 网络拦截（无官方 hook，全靠 monkey patch）

`music-iirose.js` L5476–5539 的真实现：

```js
function observeRoom(app) {
  if (!app || !app.socket || app.socket.__mkObserved) return;
  var orig = app.socket.onmessage;
  app.socket.onmessage = function (ev) {
    try { var raw = ev && ev.data; /* 解析 &1 / m__4 / 公屏帧 */ } catch (e) {}
    return orig && orig.apply(this, arguments);
  };
  if (!app.socket.__mkSendHooked && typeof app.socket.send === 'function') {
    var origSend = app.socket.send;
    app.socket.send = function (frame) {
      try { var s = String(frame == null ? '' : frame); /* 观察出站 */ } catch (e) {}
      return origSend.apply(this, arguments);
    };
    app.socket.__mkSendHooked = true;
  }
  app.socket.__mkObserved = true;
}
```

注意：包的是 `onmessage` **属性**（宿站自己用 `onmessage`，不是 `addEventListener`），所以必须链式调用原函数。

### 2.5 UI 面板 API

官方**没有**面板容器 API；插件自建 DOM、自写样式。可复用的只有宿站小部件：

- 提示条：`window._alert(msg)`；
- 输入框：`Utils.sync(mode, args, cb)`；
- 选择框：`Utils.buildSelect2(...)`；
- 图片：`showImg(url)`；
- 主题：只读 `window.theme`，别写。

实际做法：music-iirose 用 `position:fixed` + 悬浮球 + `Alt+T`；MEDIA-WEB 用挂输入框上方的胶囊 `[data-imw-panel-dock]` + `Alt+S` + 双指下滑，容器 `position:fixed`（**`offsetParent` 恒为 null**，判显隐看类名 `ShowIIROSE_MEDIA_CONTAINER`）。

### 2.6 生命周期（最弱的一环，官方没有钩子）

1. 脚本加载即执行；此时 `socket`/`uid` 可能还没有 → 轮询等待（`locateApp()` 返回 null 就重试）；
2. 掉线重连会换 `socket` 对象 → 定时补挂 hook（music-iirose：`setInterval(..., 3000)` 调幂等的 `observeRoom(locateApp())`）；
3. 同一 URL 可能被贴两遍 → 自己做 `window.__XXX_LOADS__` 计数 + 版本号 + `supersedePrevious()` 去重；
4. 站内弹窗（用户协议/隐私政策）最先弹，全屏遮罩挡交互。

### 2.7 Koishi 侧 API（adapter-iirose 暴露的）

拿 bot（文档原文）：

```ts
const bot = (Object.values(ctx.bots) as Bot[]).find(b => b.selfId === botId || b.user?.id === botId);
if (!bot || bot.status !== Universal.Status.ONLINE) {
  ctx.logger.error(`机器人离线或未找到。`);
  return;
}
```

Bot 方法：`sendMessage(channelId, content, guildId?, options?)`、`sendPrivateMessage(userId, content, guildId?, options?)`、`getSelf`、`getUser`、`getGuildMember`、`getGuildMemberList`、`getGuild`、`getGuildList`、`getChannel`、`getChannelList`、`getMessage`、`getMessageKeys`、`deleteMessage`、`kickGuildMember(guildId,userId,permanent?)`、`muteGuildMember(guildId,userId,durationMs,reason?)`。频道 ID 形态：`public:<房间ID>` / `private:<用户ID>`。

`bot.internal`：`moveRoom(id | {roomId,roomPassword})`、`joinRoom({roomId,roomPassword})`、`getRoomId()`、`kick({username})`、`setMaxUser({maxMember})`、`getRoomMaxUsers()`、`setRoomMaxUsers(...)`、`getRoomStateFile()`。

事件（`ctx.on(...)`，共 25 个）：

| 分组 | 事件 |
|---|---|
| Koishi 通用 | `before-send`、`send`、`message`、`message-deleted`、`guild-member-added`、`guild-member-removed` |
| 房间/用户 | `iirose/guild-member-refresh`、`iirose/guild-member-switchRoom`、`iirose/room-state`、`iirose/selfMove` |
| 权限 | `iirose/media-whitelist-list`、`iirose/media-whitelist-event`、`iirose/room-restriction`、`iirose/mute-list`、`iirose/mute-event`、`iirose/blacklist-list`、`iirose/blacklist-event` |
| 媒体 | `iirose/music-play` |
| 信箱 | `iirose/mailbox`、`iirose/roomNotice`、`iirose/follower`、`iirose/like`、`iirose/dislike`、`iirose/payment` |
| 经济 | `iirose/stock-update`、`iirose/bank-update` |

配置项（`adapter/config.html`）：`usename`、`uid`、`password`、`roomId`、`roomPassword`、`botStatus`（`n`=无状态，`0` 会话中 … `f` 请撩我）、`color`（**仅 RGB 生效，A 通道无效**）、`signature`、`keepAliveEnable`、`timeout`（1000–20000，默认 5000）、`maxRetries`（1–100，默认 5）、`onlyHangUp`、`deleteMessageDelay`（0–10000，默认 1500）、`oldRoomId`、`debugMode`、`fullDebugMode`。

## 3. 仓库清单

### 3.1 github.com/iirose-plugins（官方，Koishi 线）

| 仓库 | 作用 | 语言 | ★ |
|---|---|---|---|
| `koishi-plugin-adapter-iirose`（旧名 `adapter-iirose` 会跳转） | IIROSE 的 Koishi 适配器；npm 0.15.3 | TypeScript | 16 |
| `iirose-plugins` | monorepo：`packages/{iirose-cut, iirose-follow, iirose-self-cut, iirose-stock-monitor, iirose-subscribe, iirose-webui, iirose-welcome, word-core-iirose-event-trigger}` | TypeScript | 0 |
| `iirose-cut` | `koishi-plugin-iirose-cut` 0.0.9：自动切掉退房用户点的歌 | TypeScript | 0 |
| `iirose-self-cut` | `koishi-plugin-iirose-self-cut` 0.0.2：切除媒体 | TypeScript | 0 |
| `koishi-plugin-iirose-maze` | 迷宫/游戏类插件（npm 上未找到发布包） | TypeScript | 0 |
| `iirose-plugins-docs` | 文档站源码（VitePress 1.6.4） | Markdown/TS | 0 |
| `iirose-wiki` | 旧 wiki 备份（`功能.md`、`赌博研究.md`…） | Markdown | 2 |

子包 npm 名：`koishi-plugin-iirose-webui`（1.1.1，「IIROSE 聊天室 Koishi-Webui」）。`iirose-stock-monitor` 仓库 **404**（文档仍链它）。

### 3.2 github.com/iirose-tools（社区工具线）

| 仓库 | 作用 | 语言 | ★ |
|---|---|---|---|
| `iirose-desktop` | 非官方 Electron 桌面版（透明窗/弹幕） | JS/Electron | 20 |
| `electron-iirose` | 上一代桌面版，已停维护 | JS | 6 |
| `iirose-csslist` | 第三方 CSS 列表，同步到 `c.imoe.xyz`；同目录 CSS 访问时编译合并，`imports.list` 一行一个引用 | CSS | 3 |
| `iirose-lyrics` | 页面内歌词插件：包装 `shareMedia` + DOM 叠歌词 | TypeScript | 0 |
| `iirose-lib-php` | PHP 通信库 | PHP | 1 |
| `suika` | 早期 Node BOT（README：将停更，移步 `iirose-tools/YakumoRan`——该仓库现 404） | TypeScript | 2 |

### 3.3 其它关键仓库（社区，页面内插件）

| 仓库 | 作用 | 技术 | ★ |
|---|---|---|---|
| `jingming295/IIROSE-MEDIA-WEB` | 一站式媒体点播（网易云/B站/电台、收藏、歌词）；**Preact + TS + Vite，单文件 UMD `dist/bundle.js`**；仓库含 `AGENTS.md`、`design.md`、`.opencode/skills/iirose-plugin-verify/SKILL.md`（真站验证 SOP，坑最真实） | TypeScript | 14 |
| `yeqiqiye/music-plugin` | 点歌台；`iirose/music-iirose.js`（239 KB 单文件，无构建） | JS | 0 |
| `iirose-scripts`（npm，非 GitHub 公开仓库） | 脚本合集：`iirose-script-manager_0.0.1.js`（管理器，读写 `extJs`）、`iiroseemoji-categories_1.4.0.js`（表情分类+市场）、`iirose-qq-menu_1.0.0.js`（菜单美化） | JS，无构建 | — |

## 4. 最小可运行示例

### 4.1 页面内插件（extJs / 终端 `js`）

下面是我按**已核实 API** 拼的最小插件，每段标了出处；存成 `demo.js` 丢 CDN、贴链接即可跑：

```js
(function () {
  'use strict';
  // ① 找握着 socket 和 uid 的那个 window —— 照抄 music-iirose.js locateApp()
  function locateApp() {
    try { if (window.socket && window.uid) return window; } catch (e) {}
    var frames = [];
    try { var main = document.getElementById('mainFrame'); if (main) frames.push(main); } catch (e) {}
    try { frames = frames.concat([].slice.call(document.querySelectorAll('iframe'))); } catch (e) {}
    for (var i = 0; i < frames.length; i++) {
      try { var w = frames[i].contentWindow; if (w && w.socket && w.uid) return w; } catch (e) {}
    }
    return null;
  }

  // ② 消息 ID —— 照抄 music-iirose.js msgId()
  function msgId() {
    return String(Date.now()).slice(-5) + String(Math.random()).slice(-7);
  }

  // ③ 挂 hook + 发一条公屏：hook 同 observeRoom()，报文同 MEDIA-WEB Socket.sendMessage
  function boot(app) {
    if (app.__demoHooked) return;
    app.__demoHooked = true;
    var orig = app.socket.onmessage;
    app.socket.onmessage = function (ev) {
      try {
        var raw = ev && ev.data;
        if (typeof raw === 'string' && raw.indexOf('%') === 0) console.info('[demo] 登录大包', raw.length);
      } catch (e) {}
      return orig && orig.apply(this, arguments);
    };
    app.socket.send(JSON.stringify({ m: 'demo 插件已加载', mc: '00a1d6', i: msgId() }));
  }

  // ④ 等 socket 就绪；重连会换对象，所以定时补挂（music-iirose 也是 3s 轮询）
  setInterval(function () { var app = locateApp(); if (app) boot(app); }, 3000);
  var app0 = locateApp(); if (app0) boot(app0);

  // ⑤ UI：自己建 DOM（无官方面板 API），样式照 iirose-lyrics view.ts 的写法
  var btn = document.createElement('div');
  btn.textContent = 'demo';
  btn.style.cssText = 'position:fixed;right:16px;bottom:96px;z-index:999999;' +
    'padding:8px 12px;border-radius:12px;background:rgba(0,161,214,.85);color:#fff;' +
    'font-size:13px;cursor:pointer;';
  btn.onclick = function () {
    var app = locateApp();
    if (!app) { if (window._alert) window._alert('还没进房间'); return; }
    app.socket.send(JSON.stringify({ m: 'Hello from demo.js', mc: '00a1d6', i: msgId() }));
  };
  document.body.appendChild(btn);
})();
```

真实存在、可直接抄的更短样例（`iirose-tools/iirose-lyrics/src/userscript/index.ts` 全文 364 字节）：

```ts
import gmxhr from 'gmxhr';
import { getLyric } from '../core/get-lyric';
import { wrapFunction } from '../core/utils/wrap-function';
import { LyricView } from '../core/view';

const view = new LyricView();

shareMedia = wrapFunction(shareMedia, async e => {
  const lyric = await getLyric(gmxhr, e);
  if (lyric) {
    view.loadLyric(lyric);
  }
});

view.init();
```

（`shareMedia = ...` 直接给**页面全局变量**赋值——「没有沙箱」最直接的证据。）

### 4.2 Koishi 插件（adapter-iirose 之上）

```ts
import { Context } from 'koishi';

export const name = 'iirose-hello';
export const inject = ['bots'];

export function apply(ctx: Context) {
  ctx.on('message', async (session) => {
    if (session.content.trim() !== 'hello') return;
    await session.send('hi from koishi');
  });
}
```

（事件名取自 `adapter/events.html`；要往别的房间发用 2.7 的 `bot.sendMessage('public:<roomId>', ...)`。）

## 5. 分发方式

| 路线 | 分发 | 细节 |
|---|---|---|
| 页面内插件 | **URL 列表**：设置 →「引用 JS 脚本文件链接」，一行一个 https → 落 `localStorage['extJs']`（空格分隔）→ F5 生效 | 也可「粘贴 JS 代码」（`extJsCode`，有字节数与违规审查）；也可 工具→终端 → 输入 `js` → 填 URL。社区实际托管在 jsDelivr：`https://cdn.jsdelivr.net.cn/gh/<user>/<repo>@<tag>/<file>.js`（fastly/gcore 两个镜像） |
| 页面内插件（管理器） | `iirose-scripts` 的 script-manager 自带可视化面板（增删、校验只能 http(s)、一次一个） | 本质仍是改 `extJs` |
| Koishi 插件 | npm + Koishi 插件市场（`yarn add koishi-plugin-xxx` / 控制台市场搜） | `koishi-plugin-adapter-iirose` 走 npm，212 个版本 |
| 桌面壳 | GitHub Releases 安装包 | 非插件分发 |

**没有**官方插件商店：页面内靠「贴链接」，BOT 侧靠 npm。

## 6. 已知坑 / 限制 / 版本兼容

### 6.1 协议层（Koishi 线）

- **gzip 阈值**：> 256 字节必须先 gzip 再前置 `0x01`；收包首字节 `0x01` 才解压。错了整条链不通。
- **登录错误码**（`%*"<code>`）：`0` 名字被占用（别处已登录）/ `1` 用户名不存在 / `2` 密码错 / `4` 今日登录次数达上限（换网络）/ `5` 房间密码错 / `x` 被封禁 / `n0` 房间无法进入 / `6` 房间不存在。
- **每日限额**：「当日请求次数已达上限，请于24小时后重试」——当前 IP 的机器人每日「切房 + 登录」次数超限；频繁重启插件会触发。
- **切房是特殊登录**：发 `m<roomId>` 收到 `m` 后必须重新上线、登录包带旧房间（`lr`），否则「只上线不下线」（可原地上线＝隐式传送）。
- **关闭码**：`1000` 正常、`1001` 端点离开、`1002` 协议错、`1003` 数据类型不支持、`1006` 异常关闭、`1011` 服务器错误。
- **媒体要 assets 服务**：发图/视频/语音需 Koishi `assets`，未装报「assets 服务未安装」。
- `deleteMessageDelay` 不建议 < 1000 ms；`color` 只吃 RGB。

### 6.2 页面内插件

- **CSP / 混合内容**：https 站点，`http://` 脚本地址被拦；自动化注入要 `new Function(src)()` 而不是插 `<script>`。
- **改版即坏**：DOM id 全硬编码（`#shareMediaObj`、`div.msgholderBox`、`#syncHolder`…）。
- **同一链接贴两遍**会跑两份实例（`extJs` 是纯文本列表，无去重）。
- **首启双弹窗**：每次注入可能连弹「用户协议」→「隐私政策」（`#syncAlertHolder`），全屏遮罩挡交互，要循环点到没有为止。
- **弹窗残留遮罩**：`IIROSEUtils.sync` 往 `#syncHolder` 加的 `#syncHolderOutside` 关闭后不清理，会拦真实点击（报 subtree intercepts pointer events）；动手前 `document.getElementById('syncHolderOutside')?.remove(); document.getElementById('syncHolder').style.display='none'`。
- **深色主题**：`window.theme` 假值即深色；`document.cookie='theme=0'` **不可靠**（重载后仍是 `"theme/"`），要走 设置→主题→点头像框里的 `.mdi-radiobox-blank`；切完整页重载、注入的脚本消失、要重新注入。
- **点播房间限制**：只有「音乐分享/视频分享」属性的房间吃媒体帧；普通房间发出去没人播（面板说「已点播」，房间没动静）。
- **房间媒体可能每 ~20 秒自行重启**（本地播放器起不来时），别把「重新开始播放」归因给自己的报文。

### 6.3 调试期三个致命误判（`SKILL.md` 原文）

1. 「播放状态只能问 `Utils.service.isShareMediaPlaying()`；`window.isShareMediaPlaying` 在 `messages.html` 里**不存在**，写成 `!!window.isShareMediaPlaying?.()` 会**恒得 false**」。
2. 「抓报文用 frame 内 `window.socket.send` 包装，不要用 page 级 websocket 事件」——Playwright `page.on('websocket').framesent` 拿到的是 **permessage-deflate 压缩帧**，读不出 `m__4`/`&1`。
3. 「宿站控制台日志陷阱」：控制台里 `m__4@0>...`、`&1{...}` 是宿站自身日志，只能辅助看报文内容（`s:""` 或 `d:0` 即异常），**不能**单凭它判定「已发送」；公聊走 `Socket.sendMessage` 完全没有控制台日志，要以 `div.msgholderBox` DOM 为准。

### 6.4 版本兼容

- Koishi 侧：`koishi ^4.18.8`；README 徽章 `node >=20`，开发文档写 `Node.js >= 22.0.0`；`reusable = true`、`filter = false`。
- 协议侧：客户端「老版 `%*"` 登录包」不带房间状态，`iirose/room-state` 不触发（文档明说）。
- 页面侧：无版本号、无 API 契约，只能靠 DOM/报文实测；适配器 0.15.3 于 2026-11-28 发布，仍在活跃更新。

## 7. 证据清单（可复核）

| # | 证据 | 位置 |
|---|---|---|
| 1 | 官方「引用外部 JS 脚本」文案 + `extJs/extCss/extJsCode/extCssCode/selectConsoleExt` 键名 | `https://iirose.com/messages.html`（1,554,142 B 字符串表） |
| 2 | 运行时加载器 | `https://iirose.com/lib/js/app/server/scriptLoader.js`（1,172,602 B）；登录页版 `scriptLoaderLogin.js` |
| 3 | 顶层只有 `#mainFrame`，src 为 `i.html`/`messages.html` | `https://iirose.com/` 解包产物 `iirose_unpacked.js` |
| 4 | `extJs` 读写实现 | npm `iirose-scripts@1.3.0` → `package/dist/iirose-script-manager_0.0.1.js` |
| 5 | 页面全局声明 | `https://raw.githubusercontent.com/jingming295/IIROSE-MEDIA-WEB/main/src/iirose_func/Global.ts` |
| 6 | 发消息实现 | 同上 `src/iirose_func/Socket/index.ts` |
| 7 | 媒体两帧 + hook + locateApp | `https://raw.githubusercontent.com/yeqiqiye/music-plugin/main/iirose/music-iirose.js`（L4956–5539） |
| 8 | 真站验证 SOP（坑全集） | `IIROSE-MEDIA-WEB/.opencode/skills/iirose-plugin-verify/SKILL.md`、`scripts/inject.md` |
| 9 | Koishi API/事件/配置/错误码 | `https://iirose-plugins.github.io/iirose-plugins-docs/markdown/adapter/{apis,events,config,errorcodes}.html` |
| 10 | 协议（连接/登录/消息/事件/动作） | 同上 `/markdown/iirose/dev/{connection,login,after-login,messages,events,actions,media,financial,administration}.html` |
| 11 | npm 元数据 | `https://registry.npmjs.org/koishi-plugin-adapter-iirose`（0.15.3，212 版本）、`/iirose-scripts`（1.3.0） |

### 未找到 / 存疑

- `iirose-tools/YakumoRan`（suika README 指向它）：仓库 **404**。
- `iirose-plugins/iirose-stock-monitor`：仓库 **404**（文档仍链接）。
- `koishi-plugin-iirose-maze`：仓库在，npm **404**。
- 客户端**注入实现**（读 `extJs` 造 `<script>` 那几行）没直接看到：`messages.html` 与 `scriptLoader.js` 都做了二次混淆（字符串表 + token 替换），`extJs` 只出现在字符串表里。判定「客户端读 extJs 并注入」依据：字符串表 + 加载器存在 + script-manager 直接改该键且社区长期生效——**强旁证，非源码直读**。
- 官方「插件市场」：未找到。页面内是「贴链接」，BOT 侧是 npm/Koishi 市场。

---

附：同目录抓到的原始材料

- `iirose_home.html`、`iirose_unpacked.js`（顶层壳，解包 41,327 B）
- `messages.html.txt`（1.55 MB 客户端页面）
- `scriptLoader.js`、`scriptLoader.unpacked.js`（1.12 MB）、`scriptLoaderLogin.js`、`scriptLoaderLogin.unpacked.js`（87,168 B）
- `music-iirose.js`（239,105 B / 6,198 行）
- `iirose-scripts/`（npm 解压：script-manager / emoji-categories / qq-menu）
- `unpack.js`、`unpack2.js`、`unpack3.js`（解包脚本）