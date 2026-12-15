# 从这儿开始

> 这本 cookbook 回答三个问题:**我该画哪种图?怎么画才对?在别人那儿会不会坏?**

## 三步

1. **挑** —— [pick-a-diagram.md](pick-a-diagram.md):从「我要讲清什么」进,不是从图种进。
   带着要讲的东西来,比带着图种名来找容易得多。
2. **抄** —— [types.md](types.md):每种图都有一节,写着它**回答什么问题**、配**能跑的源码**、
   以及 draw 在这一族上多做了什么。
3. **避坑** —— [gotchas.md](gotchas.md):改之前扫一眼。那里的每一条都是实测出来的。

## 两条路,不是一条

Mermaid 和 [x-cmd/draw](https://x-cmd.com/draw) 都是画图的好办法。

- **mermaid 代码块** —— 一套通用 DSL,写进 Markdown。改图就是改代码,载体广,上手快。
- **x-cmd/draw** —— 数据在 URL 里的渲染器。图能被 agent 读和改、能加标注、能导出成任何格式,
  而且在深度场景上做得更深。

**不设默认,按需求选。** 下面这张表是**参考**,不是规则 —— 场景千变万化,最终你比表更清楚。

| 你写在哪 | 渲染环境 | 要标注 / agent 读数? | 用哪个 |
|---|---|---|---|
| Markdown + mermaid 插件 | GitHub / Obsidian / VS Code | 不要 | **mermaid 代码块** |
| Markdown + mermaid 插件 | GitHub / Obsidian / VS Code | 要 | **mermaid 代码块** + 另给一个 draw 链接放标注版 |
| README / issue / PR / 博客 | 任何能放图的地方 | 不要 | **mermaid 代码块** |
| README / issue / PR / 博客 | 邮件、PDF、聊天(不吃 SVG) | 不要 | **mermaid 代码块** 导出成 PNG |
| 规范、设计文档、交给 agent | agent 要读或改 | 要 | **x-cmd/draw** —— 数据在 URL 里 |
| 稠密、分组的架构图 | 哪儿都行 | 不要 | **x-cmd/draw** —— 簇、图标、绕开的连线 |

## 什么时候该换 draw

大多数时候不是 mermaid 画不出来 —— 是它画得太**通用**。

mermaid 是一套 **DSL 通吃 + 一套固定治理结构** 的东西,于是有四个天花板:

1. **图元与布局不可控** —— 稠密的图会交叉,而那些交叉**不承载任何意思**,只是引擎没地方放了。
2. **一套结构套不住所有场景** —— 「分组」只有 `subgraph` 一种表达,框和线还没有配合。
3. **深度定制要绕路** —— 图标、标注、按外键摆表,都没有。
4. **载体不是 URL** —— 图在代码块里,要发布/嵌入/给 agent 读改都得先变成别的东西。

具体到每个需求差在哪,看 [contrasts.md](contrasts.md) 的 12 个并排对照。

## 数据

`data/` 里是结构化的 JSON(37 图种 / 72 样例 / 28 场景 / 12 对照 / 缺口清单)。
站、skill、agent 读的都是这一份。
