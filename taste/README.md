# taste/ — 素材库、采样器、判决日志

`iirose-like` 是规则，规则只能防丑，不能生成新东西。这个目录是它的另一半：**可检索的零件 + 可对比的采样 + 可累积的判决**。

## 为什么不是另一份文档

规则（SKILL.md）回答"不要做什么"；素材库回答"这里有什么"。前者是护栏，后者是积木。只有护栏的 agent 会写出正确的平庸；有积木和采样器，才可能写出没见过的组合。

## 三层存储

```
atoms/    不可再分的量：色阶、字阶、阴影、时长、音高
parts/    一个零件 = 一个想法：面板、消息行、胶囊、玻璃条、Toast、空状态…
pages/    一整个组合：参考站点的一屏，或我们自己拼出来的页面
```

**atoms 用 token 表达，parts 用代码 + 截图表达，pages 用截图 + 出处表达。** 越往上越依赖判断，所以 pages 必须带判决。

## 每个零件必须有五样东西

| 字段 | 说明 |
|---|---|
| `source` | 出处：URL 或"本项目原创"，精确到选择器 |
| `facets` | 可机器比较的标签：density / radius / contrast / ornament / motion / material / roles |
| `shot` | 固定尺寸截图（640×360），同一背景，同一比例 |
| `code` | 能独立渲染的最小实现 |
| `verdict` | 你的判决：`like` / `meh` / `no`，可为空 |

没有截图的不入库；不能独立渲染的不入库；一个零件只承载一个想法。

## 积累的五条纪律

1. **事实与判断分开。** 色值、间距、时长是我量的；"好不好看"只由你填。任何文档不得把两者混在一句话里。
2. **只退役，不删除。** 零件过时标 `retired`，保留它的判决历史，否则偏好模型会失忆。
3. **判决只记二元 + 可选一句为什么。** 不接受"再高级一点"这类形容词入库；要变成旋钮增量（`density +1`）。
4. **先采样，后写码。** 任何新页面先生成 6–8 个同内容变体，你选一个，才允许写正式实现。
5. **局部优于整页。** 收参考时优先收零件（面板头、输入条、空状态、一次转场），整页只用来校准气质。

## 采样器

`sampler/` 读一个 brief + 一组旋钮，生成 N 个变体，渲染成一张并排大图。你看图，不看代码。选中的变体再被拆成 parts 入库。

旋钮（1–5，默认 3）：

```
density    稀疏 ←→ 密集
motion     安静 ←→ 活泼
contrast   灰 ←→ 锐
warmth     冷 ←→ 暖
ornament   素 ←→ 装饰
```

## 判决日志

`log/verdicts.jsonl`，一行一条：

```json
{"ts":"2026-12-06T23:10:00+08:00","scope":"sample","chosen":"v2","rejected":["v1","v3"],"why":"间距","delta":{"density":1,"ornament":-1}}
```

它有三个用途：给之后采样排序、给 SKILL 的规则校准、给你自己看"我到底喜欢什么"。

## 目录

```
taste/
  README.md
  index.json          所有 parts/pages 的清单与 facets
  atoms/              tokens.css（指向 ../assets）、motion.json、sound.json
  parts/              gallery.html（单文件渲染器）+ shots/
  pages/              参考屏的截图与出处
  sampler/            variants + 渲染脚本 + 并排图
  log/verdicts.jsonl
```
