# IIROSE 桌面端调查报告

调查时间：2026-12-06 20:24–20:40（Asia/Shanghai）
调查者：research subagent "desktop-app"
工作目录：<user>\AppData\Local\Temp\iirose-research
机器上的实例：D:\Program Files\IIROSE\IIROSE.exe（用户已安装）

原则：所有结论附 URL / 文件路径 / 行号 / 哈希证据；查不到的写"未找到"。

---

## 0. 结论速览

1. 用户下载的 IIROSE-x64.exe 就是官方 Windows 客户端 v0.1.3，Electron 壳。SHA512 与官方更新清单里的值逐字节一致（见 §1）。
2. 形态是网页套壳：electron-builder 打的 NSIS 安装包 + app.asar，主窗口只加载 https://iirose.com/#device=windows ；网页端零改动、没有注入任何 CSS，注入的 JS 也只是调用页面自有函数。
3. 壳能力：托盘（关闭到托盘）、单实例、F11/F12、下载目录接管、屏幕共享 + 系统声回环、自绘更新窗 + 自托管更新源、窗口尺寸记忆/最小尺寸/防拖出屏幕、UA 注入 IIROSE/<版本> 供网页识别、6 语言壳内 i18n、清缓存。
4. 官方客户端源码未开源：不存在官方仓库。GitHub 组织 iirose-tools 下的 iirose-desktop 是社区版（2020 年，TypeScript + mobx，v1.3.0），与官方 0.1.3 不是同一套代码（见 §6 对照表）。

---

## 1. 下载文件身份确认（证据链）

| 步骤 | 证据 |
| --- | --- |
| 下载中 | <user>\Downloads\未确认 263840.crdownload，20:23 时 100,026,692 字节，仍在增长 |
| 完成 | 20:24 由 Chrome 改名为 <user>\Downloads\IIROSE-x64.exe，110,341,738 字节 |
| 文件头 | 前 512 字节：4D 5A 90 00 03 00 00 00 ... "This program cannot be run in DOS mode"，即 MZ/PE；ASCII 串 "Nullsoft" 在文件偏移约 97,220 → NSIS 安装包 |
| 版本资源 | CompanyName=iirose.com，ProductName=IIROSE，FileDescription="APP For IIROSE"，FileVersion=0.1.3，LegalCopyright="Copyright (C) 2023. IIROSE. All Rights Reserved." |
| 哈希 | SHA256 = 627FE5113F0D2860478DF95EF107C28FE0EC2C2BB0BE9CFD68CC22B6C9B04948；SHA512(base64) = gZxmBtKWiGfFa1zg7hHlrNCmzVWgA4Th0B+oPMsUdD3dm85giWHNH5lpSJxQHzK+EffnZYNFdv2ur8Vap9WhPg== |
| 与官方清单比对 | https://iirose.com/work/lab/win/iirose/latest.yml 中 IIROSE-x64.exe 的 sha512 字段与本机算出的 base64 完全相同，size 110341738 也相同 → 官方产物，未被篡改 |
| 下载入口 | https://iirose.com/work/lab/win/iirose/app.php 返回 302，curl -L 后 http=200、url_effective=https://s.iirose.com/work/lab/win/iirose/file/0.1.3/IIROSE-x64.exe 。因响应没有 Content-Disposition 文件名，Chrome 才显示"未确认" |

签名：未验证。Get-AuthenticodeSignature 在本机因 PowerShell Security 模块类型数据加载失败而不可用（Security.types.ps1xml AuthorizationManager check failed），未能取得签名状态，故不声称"已签名"或"未签名"。

---

## 2. 官方更新清单与版本历史

https://iirose.com/work/lab/win/iirose/latest.yml（200，2257 字节）原文要点：

    version: 0.1.3
    files:
      - url: https://s.iirose.com/work/lab/win/iirose/file/0.1.3/IIROSE.exe        size: 303924629
      - url: https://s.iirose.com/work/lab/win/iirose/file/0.1.3/IIROSE-ia32.exe   size: 92286290
      - url: https://s.iirose.com/work/lab/win/iirose/file/0.1.3/IIROSE-x64.exe    size: 110341738
      - url: https://s.iirose.com/work/lab/win/iirose/file/0.1.3/IIROSE-arm64.exe  size: 102555302
    releaseDate: '2026-07-10T04:52:01.840Z'
    releaseNotes: |
      Windows 客户端用户 您好!
      因当前版本bug , 导致无法升级 , 请按照以下步骤操作
      1.请记住以下操作步骤 , 或拍照截图 , 然后点下方 [ 稍后安装 ]
      2.到 侧栏菜单 导航 > 下载APP > Windows 客户端 > 直接下载 > 直接下载
      3.下载完成后 , 关闭窗口 , 在您关闭窗口的时候 , 会弹出更新程序安装 , 请直接点 [ 否 ] ( 因为即便更新也会失败 )
      4.然后用您刚才下载的安装包更新
      ⚠️注意 : 请不要卸载 , 卸载重装会导致数据丢失 , 下载之后覆盖安装 , 数据不会丢失
      -------------------------------------
      IIROSE 桌面版 v0.1.3 更新内容
      • 新增 屏幕共享 / 系统声音共享
      • 升级 应用内核到 Chromium 151
      • 优化 自动更新：HTTPS 更新源、显示更新日志、显示下载进度与速度
      • 新增 窗口最小尺寸限制，避免窗口被缩得过小
      • 修复 窗口被拖出屏幕后丢失、退出全屏后窗口消失的问题
      • 新增 记忆窗口大小与位置，下次打开自动恢复（全屏尺寸不计入）
      • 完善 Linux 系统托盘菜单
      —— 感谢使用 IIROSE，如有问题欢迎在站内反馈。

版本历史：

- 线上只能确认 0.1.3。https://s.iirose.com/work/lab/win/iirose/file/0.1.2/IIROSE-x64.exe 返回 404；0.1.0 / 0.1.1 / 0.1.2 目录均无文件。
- Wayback CDX 查询 s.iirose.com/work/lab/win/iirose/latest.yml 返回空数组 → 没有历史快照。
- 因此 0.1.3 之前的版本号、发布时间与更新日志：未找到。可推断的只有 releaseNotes 里提到旧版本存在"更新失败"bug。
- 本机安装的 IIROSE.exe 版本资源同为 0.1.3，文件写入时间 2026-07-10 12:51:42，与 releaseDate 吻合。

---

## 3. 安装形态（Electron + electron-builder）

D:\Program Files\IIROSE（节选）：

    IIROSE.exe              237,901,824
    LICENSES.chromium.html   20,326,147
    resources.pak            10,933,033
    icudtl.dat               10,876,560
    v8_context_snapshot.bin     740,440
    ffmpeg.dll                3,073,408
    libEGL.dll / libGLESv2.dll / d3dcompiler_47.dll / dxcompiler.dll / dxil.dll / vulkan-1.dll / vk_swiftshader.dll
    Uninstall IIROSE.exe        201,030
    locales\

D:\Program Files\IIROSE\resources：

    app.asar        7,762,097
    app-update.yml         98
    elevate.exe       107,520
    extraResources\icon.png  225,940

app.asar 解包后仅 3 个源文件（另有 node_modules）：

    package.json        432 字节
    src\main.js      66,435 字节 / 957 行
    src\preload.js    1,943 字节 / 75 行

package.json 全文：

    {
      "name": "IIROSE", "productName": "IIROSE", "version": "0.1.3",
      "description": "APP For IIROSE", "homepage": "https://iirose.com",
      "main": "src/main.js", "desktopName": "iirose.desktop",
      "author": "iirose.com", "license": "MIT",
      "dependencies": {
        "electron-localshortcut": "^3.2.1", "electron-log": "^5.3.3",
        "electron-store": "^8.2.0", "electron-updater": "^6.8.9", "rimraf": "^6.0.1"
      }
    }

- 内核：IIROSE.exe 内可提取字符串 Chrome/151.0.7900.0（出现 2 次），与 releaseNotes 的 "Chromium 151" 一致；具体 Electron 主版本号未在二进制中直接暴露，未确认。
- 无 .git、无 TS 源码、无构建脚本 / webpack 配置 → 分发的是构建产物。
- 状态持久化：%APPDATA%\IIROSE\config.json 当前为
      {"windowSize": "{\"x\":470,\"y\":113,\"width\":810,\"height\":487}"}
  证明 electron-store 正常写入（配合 main.js:71-75、253-260、939-953）。

---

## 4. 壳加载什么、注入了什么

### 4.1 加载 URL

    main.js:405
    win.loadURL((isDev?'https://lab.iirose.com/#device=':'https://iirose.com/#device=')+(deviceNum==7?'windows':(deviceNum==6?'mac':'linux')))

    main.js:69
    let deviceNum=process.platform === 'win32'?7:(process.platform === 'darwin'?6:11);

- 生产环境固定打开 https://iirose.com/#device=windows（mac 为 #device=mac，linux 为 #device=linux）；开发环境走 https://lab.iirose.com。
- 启动即全屏是网页层实现，非 BrowserWindow 全屏：

      main.js:406
      runJs('document.documentElement.requestFullscreen();inFullScreen=1;',true);

- 窗口本身有边框、可缩放（main.js:289-306：show:false、width/height/x/y、minWidth 600、minHeight 400、devTools:true、fullscreenable:true、resizable:true；frame:false、titleBarStyle:'hidden'、transparent:true 三行均被注释）。
- webPreferences（main.js:308-318）：preload=src\preload.js、webSecurity:false、allowRunningInsecureContent:true、spellcheck:false、experimentalFeatures:true；nodeIntegration / contextIsolation 被注释，即渲染进程无 Node，靠 contextBridge。
- 启动开关（main.js:412-416）：autoplay-policy=no-user-gesture-required、ignore-certificate-errors、disable-pinch、disable-touch-adjustment。
- 所有窗口菜单清空：main.js:455-457，app.on('browser-window-created', ... webContents.setMenu(null))。

### 4.2 注入的 JS / CSS

- CSS：无。main.js 全文 grep insertCSS / injectCSS 均为 0 处。视觉与主题全部沿用网页自身（壳只读页面 theme 决定选择器明暗，main.js:119-122）。
- JS：全部是 executeJavaScript 回调页面已有对象，且统一在 frames[0] 里：

| 位置 | 注入内容 | 用途 |
| --- | --- | --- |
| main.js:395 | frames[0]._alert(frames[0].languageArr[36][18][1][1]...) | 下载完成提示（带路径与大小） |
| main.js:398 | frames[0]._alert(... + languageArr[7][235]) | 下载失败提示 |
| main.js:696 | frames[0]._alert(languageArr[36][18][1][0]...) + Objs.setupHolder.Variable.setDownloadPath | 下载目录变更回写页面 |
| main.js:847 | localStorage.setItem('device',n); frames[0].Utils.service.saveStatus=function(){}; location._reload() | 清数据后重置设备号并重载 |
| main.js:869 / 881-882 / 893 / 936 | frames[0].Utils.AppUtils.trayMenuBtnClick(i) / trayMenuUpdate() | 托盘菜单 ↔ 网页状态同步 |
| main.js:121 / 900 | executeJavaScript 读 frames[0].theme / languageType | 选择器明暗、壳内多语言 |

### 4.3 preload 暴露的 API（网页侧调用面）

preload.js:6-61 用 contextBridge 暴露 window.Main，共 14 个方法：

    getDownloadPath() setDownloadPath() fullScreen() simpleFullScreen()
    openDownloadPath() openConsole() clearCache() clearWebviewData()
    defaultWindowSize() openUrl(url) getTray() setTray(val)
    setTrayMenu(witch,val) exit()

网页侧确有调用（证据在 messages.app.js 内联代码，偏移为文件内字符位置）：

- isPcApp 判定与调用：isPcApp=parent.isPcApp ... isPcApp&&(Main=parent.Main)（偏移 495,558）
- 设置面板功能菜单：case"f":Main.fullScreen(); case"o":Main.openDownloadPath(); case"w":Main.defaultWindowSize(); case"e":Main.exit()（偏移 253,865）
- 托盘联动：isPcApp?Probe.app.tray&&null!==t&&Main.setTrayMenu(1,!!e)（偏移 362,017）；Main.setTray(parent.isTrayOn=...)（偏移 1,610,483）
- 下载目录：isPcApp?Main.getDownloadPath()||"mdi-folder-cog":null（偏移 1,609,583）；"Main.setDownloadPath();"（偏移 1,610,456）
- 清缓存：5==device&&Main.clearCache||isPcApp?Main.clearCache()（偏移 254,760）；5==device||isPcApp?Main.clearWebviewData()（偏移 253,091）
- 外链：isPcApp?function(e){...Main.openUrl(e)}（偏移 500,564）

### 4.4 网页如何认出桌面端（UA）

    messages.app.js 偏移 2,325,127
    var t=navigator.userAgent.match(/IIROSE\/(\d+)\.(\d+)\.(\d+)/);
    t&&window.Main&&Main.setTray&&Main.getTray&&(1e6*+t[1]+1e3*+t[2]+ +t[3]<6 ? ... Main.setTray(!1) : ...)

即网页按 UA 里的 IIROSE/0.1.3 解析版本，并对 <0.0.6 的旧版做 appTrayFix（强制关托盘）。Electron 默认 UA 会附加 appName/appVersion，因此 UA 为 IIROSE/0.1.3；main.js 全文无 setUserAgent（grep 0 处），说明壳没有额外改写 UA。主页 index.html（本目录 home.html）打包串里同时出现 IIROSE 与 userAgentLowerCase 标识符，可佐证"UA 判定"路径。

---

## 5. 与网页版的差异清单（壳提供、网页没有的能力）

| # | 能力 | 实现位置 | 说明 |
| --- | --- | --- | --- |
| 1 | 系统托盘 | main.js:905-938（createTray）、402-404 | Tray 图标取 resources\extraResources\icon.png；左键切换显示/隐藏并 setSkipTaskbar |
| 2 | 关闭到托盘 | main.js:325-333 | tray 开启时 close 被 preventDefault 改为 hide；退出按钮走 ipc 'exit' 关托盘再关窗（823-828） |
| 3 | 托盘菜单 | main.js:879-888（Win/mac）、866-876（Linux） | 3 项：媒体加载(L24) / 睡眠模式(L25) / 退出(L26)；点击回灌网页 Utils.AppUtils.trayMenuBtnClick，状态由网页调 Main.setTrayMenu 回写；Linux 用 AppIndicator 兼容写法 |
| 4 | 单实例 | main.js:31-46 | requestSingleInstanceLock，第二次启动聚焦已有窗口并 requestFullscreen |
| 5 | 快捷键 | main.js:425-439 | F11 切换全屏；F12 与 Ctrl+Shift+I 开关 DevTools（localShortcut，仅窗口内生效）。globalShortcut 只有工具函数（653-663），业务上未注册全局热键 |
| 6 | 下载接管 | main.js:369-401 | will-download 直接把文件写进用户设定目录，不弹保存框；未设目录则首个下载后记住该目录；完成/失败用页面语言包 _alert |
| 7 | 屏幕/系统声共享 | main.js:88-195、322-323 | session.setDisplayMediaRequestHandler(handler,{useSystemPicker:true})；仅允 *.iirose.com 源；自建缩略图选择器（data: URL 窗口，780x580）；audioRequested 时给 loopback 系统声；异常回退主屏 |
| 8 | 自动更新 | main.js:482-651、resources\app-update.yml | electron-updater generic 源 https://iirose.com/work/lab/win/iirose；autoDownload=true、disableDifferentialDownload=true；自绘置顶更新窗（版本/更新日志/进度条/速度/立即安装·稍后安装/失败提示）；启动检查一次（442-447） |
| 9 | 窗口约束与记忆 | main.js:196-271、286-288、344-351、939-953 | 最小 600x400；拖动实时夹进虚拟桌面；不可见则夹回；退全屏恢复记忆尺寸；electron-store 存 windowSize |
| 10 | 安全放宽 | main.js:310-311、413-415 | webSecurity:false、allowRunningInsecureContent、ignore-certificate-errors —— 网页可跨域取资源，代价是壳内安全边界变弱 |
| 11 | 清缓存/清数据 | main.js:740-744、830-852 | clearCache：session.clearCache + reload；clearWebviewData：clearStorageData + 重置 device + reload |
| 12 | 外链外开 | main.js:765-767 | shell.openExternal；无协议补 https://iirose.com/ |
| 13 | 壳内 i18n | main.js:76-87 | SHELL_LANG 6 套（日/英/繁/简/韩/法），随网页 languageType（0..5）切换；托盘与更新窗重建 |
| 14 | 无透明/弹幕 | main.js:304-306 | 社区版 README 的"透明模式 / 弹幕模式"在官方 0.1.3 中不存在（transparent、frame:false 全被注释） |

与网页版对照，壳没有做的事：不改页面 DOM、不注入 CSS、不拦截请求、不做代理、不注册自定义协议、不启用 nodeIntegration、不加右键菜单（社区版用的 electron-context-menu 在官方里没有）。

---

## 6. 官方 / 社区仓库调查

### 6.1 GitHub 组织 iirose-tools（api.github.com/orgs/iirose-tools/repos 实查 2026-12-06）

| 仓库 | 描述 | stars | 最后 push | 状态 |
| --- | --- | --- | --- | --- |
| iirose-desktop | 蔷薇花园（IIROSE）桌面版 | 20 | 2020-07-13 | 未归档 |
| electron-iirose | 已停止维护，请移步 iirose-desktop | 6 | 2024-08-24 | archived |
| iirose-lyrics | Lyrics plugin for IIROSE | 0 | 2020-10-10 | 未归档 |
| iirose-csslist | 蔷薇花园第三方CSS列表 | 3 | 2023-02-12 | 未归档 |
| iirose-lib-php | PHP 通信库 | 1 | 2023-01-28 | archived |
| suika | 将停止更新，移步 YakumoRan | 2 | 2023-01-28 | archived |

iirose-desktop 元数据：created 2020-04-18，default_branch=master，license 字段为空（GitHub 未识别到 LICENSE 文件），forks=1。

发布时间线（/releases）：

| tag | 发布时间 | 资产 |
| --- | --- | --- |
| v1.0.0 | 2020-04-18 04:52 | iirose-desktop-1.0.0-win.exe 93.7MB（dl=12）+ blockmap + latest.yml |
| v1.0.1 | 2020-04-18 22:07 | 1.0.1-win.exe 93.7MB（dl=5） |
| v1.1.0 | 2020-04-19 06:17 | 1.1.0-win.exe 93.7MB（dl=20） |
| v1.2.0 | 2020-04-22 03:06 | 1.2.0-win.exe 93.7MB（dl=14） |
| v1.3.0 | 2020-04-30 04:32 | 1.3.0-win.exe 93.7MB（dl=699），作者 github-actions[bot] |

release notes（v1.3.0，atom feed 原文）：新增"弹幕模式下禁用鼠标滚动"、"将 加号/发送 按钮固定在输入框右边"、"置顶模式时始终保持在任务栏和其他全屏软件上方"；修复"移动功能时常失效"、"弹幕模式失效"、"沉浸模式下渐变阴影部分无法拖拽"。

tags 另有 v0.1.0（无 release）。README 首行即写明"蔷薇花园 IIROSE 桌面版（非官方）"，并描述"透明模式""弹幕模式""任务栏托盘图标右键"。

### 6.2 官方 0.1.3 与社区 iirose-desktop 不是同一代码库

| 维度 | 官方 0.1.3（app.asar/package.json） | 社区 iirose-desktop 1.3.0（raw package.json） |
| --- | --- | --- |
| name/version | IIROSE / 0.1.3 | iirose-desktop / 1.3.0 |
| author | iirose.com | Flower-Q |
| main | src/main.js（纯 JS，957 行） | build/main/index.js（TypeScript 编译产物） |
| 构建 | 无（只有打包产物） | tsc + webpack + electron-builder 22 + standard-version |
| 运行时/框架 | electron-localshortcut/store/updater/log | electron ^8.2.3 + mobx 5 + mobx-state-tree 3 + electron-context-menu |
| 更新时间 | 2026-07-10 | 2020-04-30 |
| 更新源 | 自托管 https://iirose.com/work/lab/win/iirose | GitHub Releases |

结论：两者仅共享"Electron 加载 iirose.com"这一思路，代码不共享。官方 0.1.3 的注释大量带 "AI Opus 4.8 <模块> START [2026/07/xx]" 标记（如 main.js:26、88、196、322、344、482、602、624、789、865、878、928、940），是 2026 年重写的新壳。

### 6.3 GitHub 组织 iirose-plugins（api 实查，8 个仓库）

| 仓库 | 描述 | stars | push |
| --- | --- | --- | --- |
| adapter-iirose | IIROSE-蔷薇花园适配器 | 16 | 2026-11-28 |
| iirose-plugins | IIROSE Plugins for Koishi | 0 | 2026-10-24 |
| iirose-plugins-docs | Docs for iirose plugins | 0 | 2026-10-25 |
| koishi-plugin-iirose-maze | （无描述） | 0 | 2025-06-24 |
| iirose-cut | （无描述） | 0 | 2025-07-20 |
| iirose-self-cut | （无描述） | 0 | 2025-07-20 |
| iirose-wiki | 为 iirose wiki 网站内容的备份（fork） | 2 | 2021-10-17 |
| .github | 组织资料 | 0 | 2025-11-08 |

全部是 Koishi 机器人插件 / 文档 / 小工具，不是桌面客户端，也不含客户端源码。

---

## 7. 官方仓库到底存在吗？客户端源码开源吗？

- 不存在官方客户端仓库。api.github.com/users/iirose 返回一个 2013-12-02 创建的账号（name=Ruby，public_repos=0，followers=0）；api.github.com/orgs/iirose 返回 404。没有官方组织。
- 官方只分发二进制：NSIS 安装包 + app.asar。asar 解包后只有 main.js、preload.js、package.json 与 node_modules，没有构建配置、没有 TS/源工程、没有 .git，因此"可读"但"不可重建"。
- app.asar/package.json 声明 "license": "MIT"，但没有任何公开仓库或 LICENSE 随源码发布 → 事实上的闭源分发（仅打包产物可读）。
- 社区版 iirose-desktop 的 package.json 也写 MIT，但 GitHub API license 为空、仓库根未识别 LICENSE → 授权状态仅存在于字段声明层面。
- 因此：IIROSE 客户端源码未开源；"官方仓库"不存在。这与官方站点一致——iirose.com 的下载入口是 https://iirose.com/work/lab/win/iirose/app.php（302 直链到 exe），页面上没有任何 GitHub/源码链接。

---

## 8. 未找到 / 局限

1. 代码签名未验证（PowerShell Security 模块加载失败：Security.types.ps1xml AuthorizationManager check failed）。
2. 0.1.3 之前的桌面端版本与更新日志未找到（旧版本目录 404；Wayback 无 latest.yml 快照）。
3. 未能确认 Electron 主版本号（只从 exe 字符串确认 Chromium 151.0.7900.0）。
4. 官网没有 HTML 版"版本列表/下载页"，app.php 只是 302 直链，故无法给出官网版本列表证据。
5. 网页侧 isPcApp 的赋值原文在打包代码中未定位（只找到 isPcApp=parent.isPcApp 的读取与 UA 正则），故"UA 含 IIROSE/<版本>"是由页面正则 + Electron UA 规则推断，非直接抓包。
6. 未运行客户端做动态验证（本报告全部基于静态文件与 HTTP 证据）。

---

## 附：复现命令

    # 1) 校验安装包身份
    (Get-FileHash '<user>\Downloads\IIROSE-x64.exe' -Algorithm SHA256).Hash
    # 期望 627FE5113F0D2860478DF95EF107C28FE0EC2C2BB0BE9CFD68CC22B6C9B04948

    # 2) 官方清单
    curl.exe -s "https://iirose.com/work/lab/win/iirose/latest.yml"

    # 3) 下载入口（302 -> exe）
    curl.exe -sSI "https://iirose.com/work/lab/win/iirose/app.php"

    # 4) 安装目录
    Get-Item 'D:\Program Files\IIROSE\IIROSE.exe' | Select-Object Length,LastWriteTime
    (Get-Item 'D:\Program Files\IIROSE\IIROSE.exe').VersionInfo
