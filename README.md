# The Mermaid Cookbook

> **English** — see [README.en.md](README.en.md).

**mermaid 的做法手册。**

mermaid.js.org 给你**语法** —— `sequenceDiagram` 怎么写。这本给你**做法**:
我要讲清一件事,该画哪种图?怎么画才对?在 GitHub 上会不会坏?

**37 种图 · 72 个跑得通的样例 · 28 个「我要讲清 X」的入口 · 12 个深度场景对照**

| 从哪儿开始 | |
|---|---|
| 我不知道该画哪种图 | [cookbook/pick-a-diagram.md](cookbook/pick-a-diagram.md) —— 按需求找,不是按图种找 |
| 我知道要画什么,想看例子 | [cookbook/types.md](cookbook/types.md) —— 每种图的用途 + 能跑的源码 |
| 我要抄语法 | [cookbook/syntax.md](cookbook/syntax.md) |
| 我不想踩坑 | [cookbook/gotchas.md](cookbook/gotchas.md) —— 实测出来的,不是抄来的 |
| mermaid 画不动这个需求 | [cookbook/contrasts.md](cookbook/contrasts.md) —— 12 个并排对照 |
| 我想知道 draw 差什么 | [cookbook/gaps.md](cookbook/gaps.md) —— 缺口清单 |

在线版:<https://mermaid-cookbook.github.io>

---

## 一、两条路,不是一条

Mermaid 和 [x-cmd/draw](https://x-cmd.com/draw) 都是画图的好办法,**不是对手**。

- **mermaid 代码块** —— 一套通用 DSL,写进 Markdown。改图就是改代码,载体广,上手快。
- **x-cmd/draw** —— 数据在 URL 里的渲染器。图能被 agent 读和改、能加标注、能导出成任何格式,
  而且在「深度场景」上做得更深:簇、真实云厂商图标、端口分配、正交绕开的连线。

**不设默认,按需求选。** 判定表在 [cookbook/pick-a-diagram.md](cookbook/pick-a-diagram.md)。

大多数时候不是 mermaid 画不出来 —— 是它画得太**通用**,把需求里的关键信息
(网段边界、图标、归属关系、主干路径)全磨平了。什么时候该换,书里都写了。

## 二、怎么用这本

1. **挑** —— 从 [pick-a-diagram](cookbook/pick-a-diagram.md) 进,按你要讲的东西找图种。
2. **抄** —— 从 [types](cookbook/types.md) 里拿一份能跑的源码改。
3. **避坑** —— 改之前扫一眼 [gotchas](cookbook/gotchas.md)。

数据在 [`data/`](data/)(JSON),站与 skill 共用同一份。

## 三、给 agent

```bash
curl -s https://mermaid-cookbook.github.io/llms.txt          # 契约
curl -s https://mermaid-cookbook.github.io/data/examples.json # 全部样例
```

或者装 skill:`[SKILL.md](SKILL.md)` 是一份可直接放进 skills 目录的版本。

## 四、这个仓的结构

```
data/          事实源(JSON)—— 37 图种 / 72 样例 / 28 场景 / 12 对照 / 缺口
cookbook/      书 —— 章节由 scripts/gen.mjs 从 data/ 生成
docs/          cognition —— 结论与实测过程(中英)
scripts/       gen.mjs 生成 · check.mjs 校验
```

`cookbook/*.md` 里带「本文件由 scripts/gen.mjs 生成」的几份是产物,别手改 —— 改 `data/`。

```bash
npm install
npm run check          # 每个样例都要能被 mermaid v12 解析;每个 draw 链接都要还活着
npm run gen            # 重新生成章节
```

## 五、许可

Apache-2.0。Mermaid 本身是 MIT。
