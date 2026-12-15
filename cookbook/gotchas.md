# 会踩的坑

> 这里的每一条都是**实测**出来的 —— 写这 72 个样例时一条条撞出来的,不是抄文档。
> 大部分条目没写在任何官方文档里。

## mermaid 侧

### `end` 和 `call` 是流程图的保留字

不能当节点 id。

```mermaid
flowchart LR
  wait[Wait] --> call[Call]   %% ✅ 解析得了
```

```mermaid
flowchart LR
  wait --> call                %% ❌ 解析失败
```

`call[Call downstream]` 这种**声明**是好的,问题出在**引用**它的那条边。

### 报文里的行号是错的

mermaid 的报文写「Parse error on line N」,那个 N 是**解析器卡住的位置**,不是你写错的那一行。

```
flowchart TD
  A[Start] --> B{ok?      ← 真正的问题在这
  B --> C[Done]           ← 但它报 line 3
```

mermaid 结构化的 `error.hash.loc.first_line` 才是准的。工具要读它,别读报文里那句话。

### v12 默认换成了 ELK

从 12.0.0 起,流程图、状态图、类图、ER 图、需求图的默认排版引擎换成了 ELK。
为 v11 写的图升级后会**重新排版** —— 老图看着不一样了,不是画错了。

### GitHub 会丢东西

| 东西 | GitHub 上的结果 |
|---|---|
| `%%{init:{"theme":"forest"}}%%` | **被忽略** —— 主题、字体都不生效 |
| `click` 交互 | **被剥掉** —— 只有交互页面才有 |
| `fontSize` / `fontFamily` | **被剥掉** |
| 代码围栏 `mmd` | **不渲染** —— 必须是写 `mermaid` |
| `—>`(破折号箭头) | **什么也不是** —— 只认 `-->`、`-.->`、`--x`、`--o` |

### 12 种图还是 beta

architecture、usecase、treeView、treemap、venn、ishikawa、wardley、cynefin、railroad\*、
swimlane、agentflow、eventmodeling、info —— 语法可能在不升大版本的情况下就改。
拿它们做正经文档之前,先看一眼官方文档的当前版本。

### 时间线里不能有冒号

时间线的「时间点 : 事件」用冒号分隔,所以**时间点本身不能带冒号**。
`09:12 : Deploy` 会解析失败;写 `0912 : Deploy` 或把时刻放进事件文本里。

## draw 侧

这几条影响的是「同一份源码能不能直接喂给 draw」。

### 认关键字,不认图种 id

draw 认 `sankey-beta` / `xychart-beta` / `radar-beta` / `block-beta` / `packet-beta`,
**不认** `sankey` / `xychart` / `radar` / `block` / `packet` —— 而 mermaid 两种都收。

### 方块图不吃嵌套块写法

draw 的方块图翻译器不认 mermaid 的 `block:ID … end`;
而且要求**每个格子只声明一次、箭头写在同一行** —— 引用一个已声明的格子会报重复 id。

### 雷达图只留第一条 curve

两条 curve 的雷达图,在 draw 那边只剩一条。而且 curve 的 id 不能带空格
(`curve team a{…}` 不行,`curve teamA{…}` 行)。

### 时序图会丢掉一些花样

`Note`、`activate`、`autonumber`、`link` 会被丢掉 —— 宁可丢掉也不画个不像的。
需要这些效果就别用 draw 的时序图。

### 状态图把 fork/join 当普通判定

`<<fork>>` / `<<join>>` 变成判定节点,分叉汇合的语义丢了。

---

**这五条都是「缺口」,不是「结论」** —— 它们是 draw 这一侧接下来要补的活。
