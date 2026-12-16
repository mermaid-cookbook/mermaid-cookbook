// mermaid v12.4.1 的全部 37 个图种。
//
// id 与关键字都是**实测**出来的(mermaid.detectType 逐个试出来的),不是照文档抄的 ——
// v12 里 id ≠ 关键字的地方很多:flowchart-v2 ← graph|flowchart、c4 ← C4Context…C4Deployment、
// radar ← radar-beta、treeView/usecase/venn/wardley/cynefin/railroad 都必须带 -beta、
// railroad-ebnf- / -abnf- / -peg- 三个变体各有自己的首关键字。
//
// draw 那一列也是实测的(x-cmd/draw 的 TRANSLATORS 表 + 各 translator 的注释):
//   via = source —— 同一份源码直接喂 /draw/mermaid?m= 就出图
//   via = manual —— draw 有原生端点,但要换成它自己的参数写法(n=/e=/b=)
//   via = none   —— draw 里没有对应的东西(这是缺口,gaps.ts 从这里派生)
//
// depth 那一列只回答一个问题:同一个需求,draw 比 mermaid 深到什么程度。
//   deeper —— mermaid 做不到,或者做得太通用,而 draw 能做到 / 做得更深
//   same   —— 两者做得差不多,draw 多的是「URL 载体 + PNG + 标注」这一层
//   none   —— draw 没有对应图种(这是缺口)
import type { DiagramSpec, GroupSpec } from './types.js';

export const GROUPS: GroupSpec[] = [
  {
    id: 'data',
    title: { en: 'Data & comparison', zh: '数据与比较' },
    desc: {
      en: 'Numbers: share, trend, score, priority.',
      zh: '数字:占比、趋势、评分、优先级。',
    },
  },
  {
    id: 'relation',
    title: { en: 'Relation & dependency', zh: '关系与依赖' },
    desc: {
      en: 'Tables, classes, requirements, flows between things.',
      zh: '表、类、需求,以及事物之间的流向。',
    },
  },
  {
    id: 'flow',
    title: { en: 'Flow & structure', zh: '流程与结构' },
    desc: {
      en: 'How things move, who calls whom, and what states exist.',
      zh: '事情怎么流转、谁调用谁、有哪些状态。',
    },
  },
  {
    id: 'time',
    title: { en: 'Time & rhythm', zh: '时间与节奏' },
    desc: {
      en: 'Schedules, roadmaps, and how a person feels along the way.',
      zh: '排期、路线图,以及人在过程中感受。',
    },
  },
  {
    id: 'thinking',
    title: { en: 'Thinking & framing', zh: '思考与表达' },
    desc: {
      en: 'Maps, strategic landscape, decision frameworks.',
      zh: '知识结构、战略格局、决策框架。',
    },
  },
];

export const DIAGRAMS: DiagramSpec[] = [
  // ── 流程与结构 ────────────────────────────────────────────────────────────
  {
    id: 'flowchart-v2',
    keywords: ['graph', 'flowchart'],
    title: { en: 'Flowchart', zh: '流程图' },
    purpose: {
      en: 'Who does what, in what order, with what branch. The default answer when a process has decisions in it.',
      zh: '谁做什么、什么顺序、哪里分叉。流程里有岔路时的默认选择。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'deeper',
      note: {
        en: 'Same source, different engine: draw places clusters by hand-tuned rules, gives each edge its own port so two lines don\'t merge into one, routes orthogonally around crossings, and keeps the source in the URL.',
        zh: '同一份源码,不同的引擎:draw 按簇摆位、给每条边分配自己的端口让两根线不并成一根、正交绕开交叉,并且源码就写在 URL 里。',
      },
    },
  },
  {
    id: 'flowchart-elk',
    keywords: ['flowchart-elk'],
    title: { en: 'Flowchart (ELK layout)', zh: '流程图(ELK 布局)' },
    purpose: {
      en: 'Same flowchart, laid out by the ELK engine — worth trying on dense graphs where dagre produces long detours.',
      zh: '同一张流程图,换 ELK 引擎排版 —— 图很密、dagre 绕远路时值得一试。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no ELK. It has its own cluster-aware placement, which solves a different problem: not dense graphs, but grouped ones.',
        zh: 'draw 没有 ELK。它有自己的簇感知摆位,解决的是另一个问题:不是图密,而是图分了几组。',
      },
    },
  },
  {
    id: 'sequence',
    keywords: ['sequenceDiagram'],
    title: { en: 'Sequence diagram', zh: '时序图' },
    purpose: {
      en: 'One conversation over time: who asks whom, and in which order. The clearest way to show a protocol or an API call sequence.',
      zh: '一段时间里的一段对话:谁先问谁、顺序如何。讲协议或接口调用顺序最清楚的一张图。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same source, but be honest about the trade: draw drops what it cannot draw faithfully (Note, activate, autonumber, link) rather than fake it. What you gain is branch boxes, a URL, and PNG.',
        zh: '同一份源码,但代价要说清楚:draw 会丢掉它画不准的部分(Note、activate、autonumber、link),而不是画个不像的。换来的是分支框、一个 URL,和 PNG。',
      },
    },
  },
  {
    id: 'stateDiagram',
    keywords: ['stateDiagram', 'stateDiagram-v2'],
    title: { en: 'State diagram', zh: '状态图' },
    purpose: {
      en: 'The life cycle of one thing: what states it can be in and what moves it between them. For anything with "pending / active / closed" — orders, tickets, accounts.',
      zh: '一个东西的生命周期:它能处在哪些状态、什么让它在状态之间迁移。凡是有「待处理 / 进行中 / 已关闭」的东西 —— 订单、工单、账号。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same source. draw keeps composite states and turns <<fork>>/<<join>> into plain decisions — a fair trade for a URL you can put in a ticket.',
        zh: '同一份源码。draw 保留组合态,把 <<fork>>/<<join>> 当普通判定 —— 换来的是一个能贴进工单的 URL。',
      },
    },
  },
  {
    id: 'c4',
    keywords: ['C4Context', 'C4Container', 'C4Component', 'C4Dynamic', 'C4Deployment'],
    title: { en: 'C4 diagram', zh: 'C4 图' },
    purpose: {
      en: 'Software architecture at four zoom levels: system context → containers → components → deployment. Built for documentation people actually read.',
      zh: '四个缩放级别的软件架构:系统上下文 → 容器 → 组件 → 部署。为真的会被人读的文档而设计。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same source. draw has its own C4 endpoint with n=/e=/b= — group the boxes, and the source lands in a URL.',
        zh: '同一份源码。draw 另有自己的 C4 端点(n=/e=/b=)—— 盒子可以分组,源码落在 URL 里。',
      },
    },
  },
  {
    id: 'architecture',
    keywords: ['architecture', 'architecture-beta'],
    title: { en: 'Architecture diagram (beta)', zh: '架构图(beta)' },
    purpose: {
      en: 'Service architecture with icons and edges between groups. Mermaid\'s newest diagram type, still marked beta.',
      zh: '带图标、带分组连线的服务架构图。mermaid 最新加的图种,还标着 beta。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/arch2',
      via: 'manual',
      depth: 'deeper',
      note: {
        en: 'draw does not read mermaid architecture source. Describe the same system with n=/e=/b= and get clusters, real cloud icons, and edges that route around each other.',
        zh: 'draw 不读 mermaid 的 architecture 源码 —— 同一个系统要用 n=/e=/b= 描述,换来的是分组、真的云厂商图标,以及互相绕开的连线。',
      },
    },
  },
  {
    id: 'block',
    keywords: ['block', 'block-beta'],
    title: { en: 'Block diagram', zh: '块图' },
    purpose: {
      en: 'A grid of blocks with ports — like a system block diagram or a signal chain. Shows how parts stack and where signals enter and leave.',
      zh: '带端口的方块阵列 —— 像系统框图或信号链。讲各部分怎么拼起来、信号从哪进从哪出。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same source (note the -beta spelling — draw matches the keyword, not the diagram id). One caveat found while writing the examples: draw\'s block translator does not read mermaid\'s nested block form (block:ID … end), and it expects every block to be declared exactly once, with the arrows inline.',
        zh: '同一份源码(注意 -beta 的写法 —— draw 认的是关键字,不是图种 id)。写例子时发现一处限制:draw 的方块图翻译器不吃 mermaid 的嵌套块写法(block:ID … end),而且要求每个格子只声明一次、箭头写在同一行。',
      },
    },
  },
  {
    id: 'packet',
    keywords: ['packet', 'packet-beta'],
    title: { en: 'Packet diagram', zh: '数据包图' },
    purpose: {
      en: 'The bit layout of a protocol message: field names, widths, and order. For documenting wire formats.',
      zh: '协议报文的位布局:字段名、位宽、顺序。用来写清楚线上格式。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same source, URL-carried.',
        zh: '同一份源码,装在 URL 里。',
      },
    },
  },
  {
    id: 'usecase',
    keywords: ['usecase', 'usecase-beta'],
    title: { en: 'Use case diagram', zh: '用例图' },
    purpose: {
      en: 'Actors and the things they want to do. The classic requirements picture, still the fastest way to scope a product.',
      zh: '参与者与他想做的事。经典的求视图,框定产品范围最快的办法。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/uc',
      via: 'manual',
      depth: 'deeper',
      note: {
        en: 'draw has a native use-case engine: system boundary, actor placement, and case clustering — written with n=/e=, not mermaid source.',
        zh: 'draw 有原生的用例引擎:系统边界、参与者摆位、用例成组 —— 用 n=/e= 写,不是 mermaid 源码。',
      },
    },
  },
  {
    id: 'swimlane',
    keywords: ['swimlane', 'swimlane-beta'],
    title: { en: 'Swimlane diagram', zh: '泳道图' },
    purpose: {
      en: 'A process split into lanes by owner — who does what, across the whole flow. Cross-functional handoffs made visible.',
      zh: '按负责人分成泳道的流程:整条流程里谁做哪一段。跨部门交接一眼看得见。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/arch2',
      via: 'manual',
      depth: 'deeper',
      note: {
        en: 'draw does not read mermaid swimlane source. Describe the same lanes as clusters with n=/e=/b=, and the routing engine keeps a line inside its lane instead of crossing the whole diagram.',
        zh: 'draw 不读 mermaid 的 swimlane 源码。同样的泳道用 n=/e=/b= 的簇来描述,布线引擎会让线尽量待在自己那条道里,而不是横穿整张图。',
      },
    },
  },
  {
    id: 'agentflow',
    keywords: ['agentflow', 'agentflow-beta'],
    title: { en: 'Agent flow', zh: 'Agent 流程' },
    purpose: {
      en: 'A multi-agent workflow: which agent hands work to which, with tools attached.',
      zh: '多 agent 的协作流程:哪个 agent 把活交给哪个,各自挂了哪些工具。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/arch2',
      via: 'manual',
      depth: 'deeper',
      note: {
        en: 'draw has no agent-flow grammar. The same hand-offs become clusters, and cluster routing draws them cleanly.',
        zh: 'draw 没有 agent-flow 这套语法。同样的交接写成簇,簇布线能把它们画清楚。',
      },
    },
  },
  {
    id: 'eventmodeling',
    keywords: ['eventmodeling', 'eventmodeling-beta'],
    title: { en: 'Event modeling', zh: '事件建模' },
    purpose: {
      en: 'Domain events flowing through a system: swimlanes of commands, events and read models.',
      zh: '领域事件在系统里的流动:命令、事件、读模型各自成道。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/arch2',
      via: 'manual',
      depth: 'deeper',
      note: {
        en: 'draw has no event-modeling grammar. The same lanes become clusters — a manual translation, not a syntax the two share.',
        zh: 'draw 没有 event-modeling 语法。同样的泳道写成簇 —— 是手工翻译,不是两边共用的语法。',
      },
    },
  },
  {
    id: 'kanban',
    keywords: ['kanban'],
    title: { en: 'Kanban diagram', zh: '看板图' },
    purpose: {
      en: 'Work items moving across columns on a board. A picture of a backlog that is actually alive.',
      zh: '工作项在看板上跨列移动。一张还活着的待办清单。',
    },
    group: 'flow',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same board; draw adds the URL-carried, embeddable form.',
        zh: '同一块看板;draw 多的是「装在 URL 里、可内嵌」这个形态。',
      },
    },
  },

  // ── 时间与节奏 ────────────────────────────────────────────────────────────
  {
    id: 'gantt',
    keywords: ['gantt'],
    title: { en: 'Gantt chart', zh: '甘特图' },
    purpose: {
      en: 'Work on a timeline: what starts when, what depends on what, where the deadline is. The plan everyone asks for.',
      zh: '把工作摊在时间轴上:什么时候开始、谁依赖谁、什么时候到期。大家最想要的那张计划图。',
    },
    group: 'time',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same source; draw renders a gantt as a URL, so a plan can be embedded in a README and kept current by changing the URL.',
        zh: '同一份源码;draw 把甘特图渲染成一个 URL —— 计划可以直接内嵌进 README,改参数就能更新。',
      },
    },
  },
  {
    id: 'timeline',
    keywords: ['timeline'],
    title: { en: 'Timeline', zh: '时间线' },
    purpose: {
      en: 'A sequence of dated events, on one axis. History, release notes, incident write-ups.',
      zh: '一条轴上按时间排开的事件。历史、发版记录、事故复盘。',
    },
    group: 'time',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same axis; draw adds URL sharing and PNG for slides.',
        zh: '同一条轴;draw 多了 URL 分享和给幻灯片用的 PNG。',
      },
    },
  },
  {
    id: 'journey',
    keywords: ['journey'],
    title: { en: 'User journey', zh: '用户旅程' },
    purpose: {
      en: 'A path through a product with a satisfaction score at each step. Shows where the experience dips.',
      zh: '用户走完一条路径,每一步打个满意度分。看得出体验在哪儿塌下去。',
    },
    group: 'time',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same chart; draw adds URL sharing.',
        zh: '同一张图;draw 多了 URL 分享。',
      },
    },
  },

  // ── 数据与比较 ────────────────────────────────────────────────────────────
  {
    id: 'pie',
    keywords: ['pie'],
    title: { en: 'Pie chart', zh: '饼图' },
    purpose: {
      en: 'One whole split into parts. Use it when there are few categories and the share is the point.',
      zh: '一个整体分成几份。类别不多、而且重点在占比的时候用它。',
    },
    group: 'data',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same pie; draw folds anything past eight slices into "Other", and keeps the numbers in the URL so they can be edited later.',
        zh: '同一个饼;draw 超过八类会并进「其他」,而且数字留在 URL 里,回头能改。',
      },
    },
  },
  {
    id: 'xychart',
    keywords: ['xychart', 'xychart-beta'],
    title: { en: 'XY chart', zh: 'XY 图' },
    purpose: {
      en: 'Numbers over time or over a category: bars, lines, and areas on a shared axis.',
      zh: '随时间或随类目变化的数字:柱、线、面积共用一根轴。',
    },
    group: 'data',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same source (use the -beta spelling — draw matches the keyword). draw maps it to its bar/line family, which adds axis labels, units and value readouts.',
        zh: '同一份源码(用 -beta 的写法 —— draw 认的是关键字)。draw 把它落到自己的柱/线家族里,于是多了轴标签、单位与数值读数。',
      },
    },
  },
  {
    id: 'radar',
    keywords: ['radar-beta'],
    title: { en: 'Radar chart', zh: '雷达图' },
    purpose: {
      en: 'One shape over several axes — a profile. Good for "where are the strengths and the gaps".',
      zh: '一条轮廓铺在若干轴上 —— 一张画像。适合讲「强在哪、弱在哪」。',
    },
    group: 'data',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same polygon; draw adds multi-series overlays and value labels. Its mermaid translator keeps only the first curve, so a two-team radar shows one team on both sides.',
        zh: '同样的多边形;draw 能叠多条系列并标出数值。但它的 mermaid 翻译只留第一条 curve —— 两个团队的雷达图在 draw 那边只剩一个。',
      },
    },
  },
  {
    id: 'quadrantChart',
    keywords: ['quadrantChart'],
    title: { en: 'Quadrant chart', zh: '四象限图' },
    purpose: {
      en: 'Two axes, four quadrants, items placed in them. For prioritising: impact vs effort, price vs value.',
      zh: '两根轴、四个象限,东西落在里面。做取舍用:影响力对成本、价格对价值。',
    },
    group: 'data',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same quadrants; draw lets you colour points and label each one.',
        zh: '同样的象限;draw 能给每个点配色和加标签。',
      },
    },
  },
  {
    id: 'treemap',
    keywords: ['treemap', 'treemap-beta'],
    title: { en: 'Treemap', zh: '矩形树图' },
    purpose: {
      en: 'Nested rectangles sized by value. Hierarchy and magnitude in one picture.',
      zh: '大小按数值排的嵌套矩形。一张图里同时看层级与量级。',
    },
    group: 'data',
    draw: {
      endpoint: '/draw/echarts',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no treemap diagram and does not read mermaid treemap source. You can still get a treemap out of draw via the ECharts overlay — but that means writing an ECharts option, not mermaid.',
        zh: 'draw 没有 treemap 图种,也不读 mermaid 的 treemap 源码。要在 draw 里画 treemap,只能走 ECharts 覆盖层 —— 那要写 ECharts option,不是 mermaid。',
      },
    },
  },
  {
    id: 'venn',
    keywords: ['venn-beta'],
    title: { en: 'Venn diagram', zh: '韦恩图' },
    purpose: {
      en: 'Overlapping sets and what falls in each overlap.',
      zh: '集合交叠,以及每一块交集里是什么。',
    },
    group: 'data',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no Venn diagram yet — a real gap for anyone mapping overlapping scopes.',
        zh: 'draw 还没有韦恩图 —— 对要画交叠范围的人来说,这是个真缺口。',
      },
    },
  },
  {
    id: 'ishikawa',
    keywords: ['ishikawa', 'ishikawa-beta'],
    title: { en: 'Fishbone diagram', zh: '鱼骨图' },
    purpose: {
      en: 'Root cause analysis: branches of causes leading to one effect.',
      zh: '根因分析:原因分叉指向一个结果。',
    },
    group: 'data',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no fishbone renderer yet.',
        zh: 'draw 还没有鱼骨图渲染器。',
      },
    },
  },

  // ── 关系与依赖 ────────────────────────────────────────────────────────────
  {
    id: 'er',
    keywords: ['erDiagram'],
    title: { en: 'ER diagram', zh: 'ER 图' },
    purpose: {
      en: 'Tables and how they relate: one-to-many, many-to-many, and which key holds the link. The truth of a database.',
      zh: '表与表之间的关系:一对多、多对多、靠哪把键连着。数据库的真相。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'deeper',
      note: {
        en: 'Same source. draw\'s ERD engine routes relationships by foreign key instead of guessing, and it no longer runs a line around the whole canvas to reach one table.',
        zh: '同一份源码。draw 的 ERD 引擎按外键关系布线,不再靠猜;也不会为了一张表绕整张画布一圈。',
      },
    },
  },
  {
    id: 'classDiagram',
    keywords: ['classDiagram'],
    title: { en: 'Class diagram', zh: '类图' },
    purpose: {
      en: 'Types, their members, and how they inherit, compose and depend on each other.',
      zh: '类型、成员,以及它们之间的继承、组合与依赖。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same relations; draw separates members into compartments and avoids the edge collisions a dense class graph produces.',
        zh: '同样的关系;draw 把成员分区,并避开稠密类图常见的连线碰撞。',
      },
    },
  },
  {
    id: 'requirement',
    keywords: ['requirementDiagram'],
    title: { en: 'Requirement diagram', zh: '需求图' },
    purpose: {
      en: 'Requirements, and which risk they mitigate, which goal they verify, which test covers them. Traceability in one picture.',
      zh: '需求,以及它缓解了哪个风险、验证了哪个目标、被哪个测试覆盖。一张图看清追溯关系。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same relations; draw adds URL sharing.',
        zh: '同样的关系;draw 多了 URL 分享。',
      },
    },
  },
  {
    id: 'sankey',
    keywords: ['sankey', 'sankey-beta'],
    title: { en: 'Sankey diagram', zh: '桑基图' },
    purpose: {
      en: 'Volume flowing between things, and where it leaks. Where users drop out, where energy goes.',
      zh: '事物之间流动的量,以及它在哪里漏掉。用户在哪一步流失、能量去哪了。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same ribbons (use the -beta spelling — draw matches the keyword). draw can annotate a flow to explain what it is.',
        zh: '同样的色带(用 -beta 的写法 —— draw 认的是关键字)。draw 能在某条流上加标注来解释它。',
      },
    },
  },
  {
    id: 'gitGraph',
    keywords: ['gitGraph'],
    title: { en: 'Git graph', zh: 'Git 分支图' },
    purpose: {
      en: 'Branches, merges and commits over time. The branch strategy of a repository, drawn.',
      zh: '分支、合并与提交随时间的变化。把一个仓库的分支策略画出来。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'same',
      note: {
        en: 'Same branches; draw renders it as a URL you can drop into a contributing guide.',
        zh: '同样的分支;draw 渲染成一个 URL,可以直接放进贡献指南。',
      },
    },
  },
  {
    id: 'info',
    keywords: ['info'],
    title: { en: 'Info diagram', zh: '信息图' },
    purpose: {
      en: 'A plain information panel — mermaid\'s simplest type, used for a legend or a note inside a diagram.',
      zh: '一块纯信息面板 —— mermaid 最简单的类型,常用来做图例或图里的说明。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no info block; a legend is drawn with the annotation layer instead.',
        zh: 'draw 没有信息块;图例是用标注层画的。',
      },
    },
  },
  {
    id: 'treeView',
    keywords: ['treeView-beta'],
    title: { en: 'Tree view', zh: '树视图' },
    purpose: {
      en: 'A tree of nodes with expandable branches — file trees, org charts, taxonomies.',
      zh: '一棵可展开的节点树 —— 文件树、组织架构、分类体系。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mindmap',
      via: 'manual',
      depth: 'deeper',
      note: {
        en: 'draw\'s mindmap engine draws a tree in several radial layouts, which covers most tree-view needs — but it takes its own syntax, not mermaid source.',
        zh: 'draw 的导图引擎有几种径向排版,树视图的大部分需求它都能覆盖 —— 但要用它自己的语法,不是 mermaid 源码。',
      },
    },
  },
  {
    id: 'railroad',
    keywords: ['railroad-beta'],
    title: { en: 'Railroad diagram', zh: '铁路图' },
    purpose: {
      en: 'Grammar as a picture: sequences, choices and optional parts. For documenting a syntax.',
      zh: '把语法画出来:顺序、选择、可选部分。用来写语法说明。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no railroad renderer. A grammar diagram is a real gap.',
        zh: 'draw 没有铁路图渲染器。语法图是个真缺口。',
      },
    },
  },
  {
    id: 'railroadEbnf',
    keywords: ['railroad-ebnf-beta'],
    title: { en: 'Railroad diagram (EBNF)', zh: '铁路图(EBNF)' },
    purpose: {
      en: 'Railroad diagram generated from an EBNF grammar.',
      zh: '由 EBNF 文法生成的铁路图。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'Not in draw yet.',
        zh: 'draw 还没有。',
      },
    },
  },
  {
    id: 'railroadAbnf',
    keywords: ['railroad-abnf-beta'],
    title: { en: 'Railroad diagram (ABNF)', zh: '铁路图(ABNF)' },
    purpose: {
      en: 'Railroad diagram generated from an ABNF grammar.',
      zh: '由 ABNF 文法生成的铁路图。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'Not in draw yet.',
        zh: 'draw 还没有。',
      },
    },
  },
  {
    id: 'railroadPeg',
    keywords: ['railroad-peg-beta'],
    title: { en: 'Railroad diagram (PEG)', zh: '铁路图(PEG)' },
    purpose: {
      en: 'Railroad diagram generated from a PEG grammar.',
      zh: '由 PEG 文法生成的铁路图。',
    },
    group: 'relation',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'Not in draw yet.',
        zh: 'draw 还没有。',
      },
    },
  },

  // ── 思考与表达 ────────────────────────────────────────────────────────────
  {
    id: 'mindmap',
    keywords: ['mindmap'],
    title: { en: 'Mindmap', zh: '思维导图' },
    purpose: {
      en: 'One idea branching into everything related to it. Brainstorms, study notes, structure discovery.',
      zh: '一个想法分叉出所有相关的东西。头脑风暴、学习笔记、梳理结构。',
    },
    group: 'thinking',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'source',
      depth: 'deeper',
      note: {
        en: 'Same source; draw\'s mindmap has radial, tree and capsule layouts, and node styling a plain mermaid mindmap cannot do.',
        zh: '同一份源码;draw 的导图有径向、树形、胶囊几种排版,节点样式也是 mermaid 导图做不到的。',
      },
    },
  },
  {
    id: 'wardley',
    keywords: ['wardley', 'wardley-beta'],
    title: { en: 'Wardley map', zh: '沃德利地图' },
    purpose: {
      en: 'Strategic landscape: evolution on one axis, control on the other, you marked on the map. Where to build vs where to buy.',
      zh: '战略格局:一根轴是演进,一根轴是控制,你在图上标出自己。自建还是采购,一看便知。',
    },
    group: 'thinking',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no Wardley map renderer yet.',
        zh: 'draw 还没有沃德利地图渲染器。',
      },
    },
  },
  {
    id: 'cynefin',
    keywords: ['cynefin', 'cynefin-beta'],
    title: { en: 'Cynefin framework', zh: 'Cynefin 框架' },
    purpose: {
      en: 'Decide by context: complicated, complex, chaotic, obvious. A decision framework, not a process.',
      zh: '按情境决策:繁杂、复杂、混乱、清晰。是一个决策框架,不是流程。',
    },
    group: 'thinking',
    draw: {
      endpoint: '/draw/mermaid',
      via: 'none',
      depth: 'none',
      note: {
        en: 'draw has no Cynefin renderer yet.',
        zh: 'draw 还没有 Cynefin 渲染器。',
      },
    },
  },
];

export const DIAGRAM_BY_ID = new Map(DIAGRAMS.map((d) => [d.id, d]));

export function diagramOf(id: string): DiagramSpec | undefined {
  return DIAGRAM_BY_ID.get(id);
}
