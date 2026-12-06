# sampler

一个 brief，四个旋钮位置，一张对比图。你只选，不改。

## 用法

```bash
# 1. 改 template.html 里的内容（文案、块），或直接换 brief
# 2. 调 presets 里的四个变体
# 3. 渲染
msedge --headless=new --window-size=1440,900 --screenshot=v1.png "file:///.../template.html?v=1"
```

然后打开 `sheet.html`（2×2 并排），把图给用户，得到 `1/2/3/4` 或 `"2 的间距 + 4 的密度"`。

## 旋钮必须真的拉开

v0 的四个变体差异太小（密度 1↔4 只差 padding），视觉上几乎一样，选不出东西。下一版把 delta 拉到能一句话描述：

| 旋钮 | 1 | 5 |
|---|---|---|
| density | 行高 64px，字 16 | 行高 32px，字 13 |
| contrast | ink-1 用 .6 | 纯白 + 发丝线 .2 |
| ornament | 无线、无强调色 | 材质 + 胶囊填充 + 强调边 |
| motion | 无动画 | 入场 + hover 位移 |

## 判决怎么写

用户说"2"就够了。我负责把它翻译成 `delta`，写进 `log/verdicts.jsonl`：

```json
{"ts":"...","scope":"sample","chosen":"v2","rejected":["v1","v3","v4"],"why":"留白","delta":{"density":-2,"ornament":-1}}
```
