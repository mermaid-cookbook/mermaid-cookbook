---
name: x-cmd-mermaid
description: Mermaid 编辑器、案例库与 draw 对照。Use when a diagram has to be written or chosen — pick the diagram type, get a working Mermaid example, or decide between a Mermaid code block and x-cmd/draw.
---

# x-cmd/mermaid —— 画图的两条路,以及怎么选

## 核心想法

Mermaid 和 x-cmd/draw **都是画图的好办法,不是对手**。

- **mermaid 代码块**:一套通用 DSL,写进 Markdown。改图就是改代码,载体广,上手快。
- **x-cmd/draw**:数据在 URL 里的渲染器。图能被 agent 读和改、能加标注、能导出成任何格式,
  而且在「深度场景」上做得更深(簇、图标、端口分配、绕开的连线)。

**不设默认,按需求选。** 判定表是参考,不是硬规则。

## 什么时候用哪个

| 你写在哪 | 渲染环境 | 要标注 / agent 读数? | 用哪个 |
|---|---|---|---|
| Markdown + mermaid 插件 | GitHub / Obsidian / VS Code | 不要 | **mermaid 代码块** |
| Markdown + mermaid 插件 | GitHub / Obsidian / VS Code | 要 | **mermaid 代码块** + 另给一个 draw 链接放标注版 |
| README / issue / PR / 博客 | 任何能放图的地方 | 不要 | **mermaid 代码块** |
| README / issue / PR / 博客 | 邮件、PDF、聊天(不吃 SVG) | 不要 | **mermaid 代码块** 导出成 PNG |
| 规范、设计文档、交给 agent | agent 要读或改 | 要 | **x-cmd/draw** —— 数据在 URL 里 |
| 稠密、分组的架构图 | 哪儿都行 | 不要 | **x-cmd/draw** —— 簇、图标、绕开的连线 |

## 拿一个能跑的样例

不确定用哪种图,或者不确定语法 —— 去案例库,那里有 72 个跑得通的样例:

```
https://x-cmd.com/mermaid/gallery                 全部
https://x-cmd.com/mermaid/gallery/flowchart-v2    按图种
https://x-cmd.com/mermaid/gallery/scene/ci-cd     按「我要讲清什么」
```

**按需求找比按图种找好用。** 用户带着一件要讲清楚的事来,不是带着一个图种名来。
场景页把「我要讲清一次请求的流转」直接映射到 sequence + flowchart。

图种与用途的完整对应在 `/mermaid/docs`。

## 同一份源码,两个引擎

编辑器在同一页摆两个引擎的结果 —— 左边原生 mermaid,右边 draw:

```
https://x-cmd.com/mermaid/editor?code=<urlencoded source>
```

源码写在 `?code=` 里,纯文本 —— agent 读得懂,也能直接改。改完把 URL 换掉就行。
也认 mermaid.live 的 `#pako:` 链接,粘进来能接着改。

同一份源码交给 draw:

```
https://x-cmd.com/draw/mermaid?m=<urlencoded source>
```

## 深度场景对照

想弄清「同一个需求,mermaid 和 draw 各做到哪一步」,这里有 12 个并排案例:
家庭网络、CI/CD(AWS)、多租户 ERD、EKS 集群、状态机、用例图、长对话、组织架构、
泳道交接、思维导图、协议布局、稠密依赖图。

```
https://x-cmd.com/mermaid/gallery/contrast
```

判词只有两条:**mermaid 做不到,draw 能做到**;**mermaid 做得太通用,draw 更深**。

## 边界与坑

- draw 认**关键字**,不认图种 id:`sankey-beta` / `xychart-beta` / `radar-beta` /
  `block-beta` / `packet-beta`。mermaid 两种拼法都收,draw 只收 `-beta` 那种。
- 流程图里 `end` 和 `call` 是保留字,不能当节点 id。
- GitHub 会忽略 `%%{init:…}%%`(主题不生效)、剥掉 `click` 与 tooltip,
  代码围栏必须是小写的 `mermaid`。
- mermaid 报文里的**行号常常是错的** —— 「Parse error on line N」是解析器卡住的位置,不是你写错的那一行。
- mermaid v12 的默认排版引擎换成了 ELK(12.0.0 起),为 v11 写的图升级后会重新排版。
- 12 种图还是 beta(architecture、usecase、treeView、treemap、venn、ishikawa、wardley、
  cynefin、railroad\*、swimlane、agentflow、eventmodeling、info),语法可能不升大版本就改。

## 给 agent 的契约

```
https://x-cmd.com/mermaid/llms.txt        参数契约(图种、端点、坑)
https://x-cmd.com/mermaid/examples.json   整个案例库的 JSON
```

## 交付

- **Markdown / 网页**:`![alt](渲染URL)` 或 `<img>`;SVG 不吃的地方加 `format=png&scale=2`。
- **draw 的链接**:数据在 URL 里,agent 可以直接读参数改参数重生成。
- **重要文档**:托管服务不可用时图会裂 —— 建议把渲染好的 SVG 存进仓库,或用 CLI 在 CI 里生成。
- **隐私**:托管 URL 视同公开,不放密码、令牌、个人敏感信息,也不放未授权公开的内部架构。

## 参考

| 需要 | 读取 |
|---|---|
| 完整认知与实测结论 | [docs/cognition.md](docs/cognition.md) |
| 图种与用途、语法速查、选型表 | https://x-cmd.com/mermaid/docs |
| draw 缺什么 | https://x-cmd.com/mermaid/gaps |
