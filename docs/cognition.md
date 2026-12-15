# 认知:mermaid 与 x-cmd/draw 到底是什么关系

> **English** — see [cognition.en.md](cognition.en.md).

这份文档是 x-cmd/mermaid 这个站的**结论**,不是它的介绍。介绍看首页;结论看这里。

结论不是想出来的,是把 mermaid v12 的 37 种图、72 个能跑的样例、12 个深度场景,
逐个在 **mermaid 原生**和 **x-cmd/draw** 两个引擎上跑过一遍之后,落下来的。

---

## 一、定调:伙伴,不设默认

`edwinjhlee/ai#90` 已经把口径定死了:**不设默认,见机而选**。

- mermaid 代码块与 datalink 都是我们提供的 best practice,需求决定用哪个。
- 判定表是**参考**,不是硬规则 —— agent 有自己的判断空间。
- 两者不是对手。mermaid 的强项我们不打算复制,draw 的强项也不打算绕开。

这份文档要回答的是剩下那个问题:**同一个需求,两个引擎各做到哪一步?**

---

## 二、mermaid 强在哪(别绕开它)

- **改图就是改代码。** 图在 Markdown 里,评审走的是 diff,不是图片来回传。
- **载体广。** GitHub、Obsidian、Typora、VS Code、docsify —— 哪儿都能放。
- **生态熟。** 37 种图,每种都有大批现成的写法,LLM 也最熟它。
- **上手快。** `graph TD` 三个字就能出一张图。

在「载体是 Markdown、有 mermaid 插件、图不复杂」这个格子里,mermaid 就是最优解,没有之一。

---

## 三、mermaid 的天花板(实测出来的,不是推测)

mermaid 是一套 **DSL 通吃 + 一套固定治理结构** 的东西。这带来四个具体的天花板:

### 1. 图元与布局不可控

mermaid 把手上的图丢给一个通用排版引擎,然后照单全收。节点形状是固定的几种,
布局是引擎给的,用户没有可调的旋钮。

结果就是:稠密的图会交叉,而那些交叉**不承载任何意思** —— 它们只是引擎没地方放了。

### 2. 一套结构,套不住所有场景

「分组」这件事,mermaid 只有 flowchart 的 `subgraph` 一种表达,而且它画出来的框
跟连线没有配合 —— 线照样横穿别的组。

而真实的需求里,分组常常就是内容本身:网段、团队、流水线阶段、可用区。

### 3. 深度定制要绕路

要加图标?没有。要给每条边标内容?只能用 `-- text -->` 挤在连线上。
要标注?没有。要按外键关系摆表?没有。

### 4. 载体不是 URL

图在代码块里。要发布、要嵌入、要给 agent 读改,都得先把它变成别的东西。

---

## 四、draw 补的是这四样

| 补什么 | 具体是什么 |
|---|---|
| **深度场景图种** | 注册表按场景长出来:簇、图标、端口分配、正交布线、标注层 |
| **载体** | 数据在 URL 里 —— 一个链接就是一张图,能嵌、能分享、能进 CI |
| **agent 可读写** | agent 直接读 URL 改参数重生成,不用看图 |
| **渲染与导出** | SVG / PNG / 交互,同一套样式与缓存 |

关键不是「draw 比 mermaid 强」,而是:**draw 是按「场景深度」长出来的,mermaid 是按「语法完备」长出来的。**

---

## 五、案例库跑出来的两条结论

### 结论一:37 种图里,draw 接得住 20 种

| | 数量 | 图种 |
|---|---|---|
| **同一份源码直接画** | 20 | flowchart、sequence、stateDiagram、erDiagram、classDiagram、gantt、pie、quadrantChart、xychart、requirementDiagram、gitGraph、C4、mindmap、timeline、journey、sankey、packet、block、radar、kanban |
| **要换成 draw 的写法** | 6 | architecture → `/draw/arch2`、usecase → `/draw/uc`、swimlane → `/draw/arch2` + 簇、agentflow → `/draw/arch2`、eventmodeling → `/draw/arch2`、treeView → `/draw/mindmap` |
| **draw 还没有** | 11 | treemap、venn、ishikawa、info、wardley、cynefin、railroad ×4、flowchart-elk |

> 完整清单在站上:`/mermaid/gaps`。这一页是**工作清单**,不是「谁更强」的比较。

**其中 9 种,draw 明显更深**:flowchart、architecture、usecase、swimlane、agentflow、
eventmodeling、er、treeView、mindmap。

### 结论二:12 个深度场景,判词只有两种

站上 `/mermaid/gallery/contrast` 有 12 个并排对照,每个都是同一个需求、两个引擎各画一遍。
判词只有两条口径:

- **① mermaid 做不到,draw 能做到**
- **② mermaid 做得太通用,draw 更深入、更好**

实测下来,12 个里 **② 占绝大多数** —— 也就是说,大多数时候不是 mermaid 画不出来,
而是它画得太通用了:通用到把需求里的关键信息(网段、图标、归属、主干路径)全磨平了。

真正属于 ① 的,是 draw 独有的那些表达:簇边界、真实云厂商图标、端口分配、标注层。

---

## 六、顺手测出来的具体限制(写例子时踩出来的)

这些不是推测,是写这 72 个样例时一条条撞出来的。每一条都影响「同一份源码能不能直接喂给 draw」。

### mermaid 侧

| 限制 | 说明 |
|---|---|
| **`call` 是流程图的保留字** | `call[Call downstream]` 能解析,但 `wait --> call` 不行。跟 `end` 一样,不能当节点 id。 |
| **报错行号常常是错的** | mermaid 报文里那句「Parse error on line N」的 N 是错的 —— 那是解析器**卡住**的那一行,不是你**写错**的那一行。不过它结构化的 `hash.loc.first_line` 是准的,站上编辑器读的是那个。 |
| **v12 默认换成了 ELK** | 从 12.0.0 起,流程图/状态图/类图/ER/需求图的默认排版引擎换成了 ELK。为 v11 写的图升级后会重新排版。 |
| **GitHub 会丢东西** | `%%{init:…}%%` 被忽略(主题不生效)、`click` 与 tooltip 被剥掉、代码围栏必须小写 `mermaid`。 |
| **破折号不是箭头** | `—>` 什么也不是,只认 `-->`、`-.->`、`--x`、`--o`。 |
| **12 种图还是 beta** | architecture、usecase、treeView、treemap、venn、ishikawa、wardley、cynefin、railroad\*、swimlane、agentflow、eventmodeling、info。语法可能不升大版本就改。 |

### draw 侧

| 限制 | 说明 |
|---|---|
| **认关键字,不认图种 id** | draw 认 `sankey-beta`/`xychart-beta`/`radar-beta`/`block-beta`/`packet-beta`,不认 `sankey`/`xychart`/… —— 而 mermaid 两种都收。 |
| **方块图不吃嵌套块写法** | draw 的方块图翻译器不认 mermaid 的 `block:ID … end`,而且要求每个格子只声明一次、箭头写在同一行。 |
| **雷达图只留第一条 curve** | 两条 curve 的雷达图,在 draw 那边只剩一条。 |
| **时序图会丢掉一些花样** | `Note`、`activate`、`autonumber`、`link` 会被丢掉 —— 宁可画不准的部分不画,也不画个不像的。 |
| **状态图把 fork/join 当普通判定** | `<<fork>>`/`<<join>>` 变成判定节点。 |

**这五条都是「缺口」,不是「结论」** —— 它们是 draw 这一侧接下来要补的活。

---

## 七、判定表(参考,不是规则)

| 你写在哪 | 渲染环境 | 要标注 / agent 读数? | 用哪个 |
|---|---|---|---|
| Markdown + mermaid 插件 | GitHub / Obsidian / VS Code | 不要 | **mermaid 代码块** |
| Markdown + mermaid 插件 | GitHub / Obsidian / VS Code | 要 | **mermaid 代码块** + 另给一个 draw 链接放标注版 |
| README / issue / PR / 博客 | 任何能放图的地方 | 不要 | **mermaid 代码块** |
| README / issue / PR / 博客 | 邮件、PDF、聊天(不吃 SVG) | 不要 | **mermaid 代码块** 导出成 PNG |
| 规范、设计文档、交给 agent | agent 要读或改 | 要 | **x-cmd/draw** —— 数据在 URL 里 |
| 稠密、分组的架构图 | 哪儿都行 | 不要 | **x-cmd/draw** —— 簇、图标、绕开的连线 |

---

## 八、这个站在干什么

三件事,都是为「画图引流」服务的:

1. **编辑器** —— 同一份源码,原生 mermaid 与 draw 两个引擎并排对照。
   源码写在 URL 的 `?code=` 里(纯文本,agent 读得懂),也认 mermaid.live 的 `#pako:` 链接。
2. **案例库** —— 37 种图 × 72 个样例,按图种和按需求两条线组织。
3. **深度场景对照** —— 12 个并排案例,把「差在哪」写成判词。

站上每一个「draw 版本」的链接都指向 `x-cmd.com/draw` 的正式端点 —— 每一个都真的能打开出图
(`npm run check:links` 每次都验一遍)。

---

## 九、下一步

- **draw 侧**:补那 11 种缺图 —— treemap、venn、ishikawa 最容易(它们对应的是真实的业务场景)。
- **draw 侧**:修方块图的嵌套块翻译、雷达图的多 curve。
- **mermaid 侧**:把 `-beta` 那几族也认上,省得用户为了一处兼容改写法。
- **两边**:判定表再准一点 —— 现在是拍的,应该由「这 12 个案例跑下来」反推。
- **skill**:把这次的结论写进 `datalink-ac` 与 `x-cmd/draw` 的 SKILL.md ——
  现在两份 skill 的口径都还没收窄到「按需求选 + 给判定参考表」。
