// 编辑器里的「语法速查」与官方文档链接。
//
// 速查只给高频的几族 —— 每族几行最常用的写法,点「插入」直接进编辑器。
// 其余的图种给官方文档链接就够了。

export const DOCS: Record<string, string> = {
  'flowchart-v2': 'https://mermaid.js.org/syntax/flowchart.html',
  'flowchart-elk': 'https://mermaid.js.org/syntax/flowchart.html',
  sequence: 'https://mermaid.js.org/syntax/sequenceDiagram.html',
  classDiagram: 'https://mermaid.js.org/syntax/classDiagram.html',
  stateDiagram: 'https://mermaid.js.org/syntax/stateDiagram.html',
  er: 'https://mermaid.js.org/syntax/entityRelationshipDiagram.html',
  gantt: 'https://mermaid.js.org/syntax/gantt.html',
  pie: 'https://mermaid.js.org/syntax/pie.html',
  quadrantChart: 'https://mermaid.js.org/syntax/quadrantChart.html',
  xychart: 'https://mermaid.js.org/syntax/xyChart.html',
  requirement: 'https://mermaid.js.org/syntax/requirementDiagram.html',
  gitGraph: 'https://mermaid.js.org/syntax/gitgraph.html',
  c4: 'https://mermaid.js.org/syntax/c4.html',
  mindmap: 'https://mermaid.js.org/syntax/mindmap.html',
  timeline: 'https://mermaid.js.org/syntax/timeline.html',
  journey: 'https://mermaid.js.org/syntax/userJourney.html',
  sankey: 'https://mermaid.js.org/syntax/sankey.html',
  packet: 'https://mermaid.js.org/syntax/packet.html',
  block: 'https://mermaid.js.org/syntax/block.html',
  radar: 'https://mermaid.js.org/syntax/radar.html',
  treemap: 'https://mermaid.js.org/syntax/treemap.html',
  treeView: 'https://mermaid.js.org/syntax/treeView.html',
  architecture: 'https://mermaid.js.org/syntax/architecture.html',
  eventmodeling: 'https://mermaid.js.org/syntax/eventmodeling.html',
  ishikawa: 'https://mermaid.js.org/syntax/ishikawa.html',
  venn: 'https://mermaid.js.org/syntax/venn.html',
  usecase: 'https://mermaid.js.org/syntax/usecase.html',
  wardley: 'https://mermaid.js.org/syntax/wardley.html',
  cynefin: 'https://mermaid.js.org/syntax/cynefin.html',
  railroad: 'https://mermaid.js.org/syntax/railroad.html',
  railroadEbnf: 'https://mermaid.js.org/syntax/railroad.html',
  railroadAbnf: 'https://mermaid.js.org/syntax/railroad.html',
  railroadPeg: 'https://mermaid.js.org/syntax/railroad.html',
  kanban: 'https://mermaid.js.org/syntax/kanban.html',
  swimlane: 'https://mermaid.js.org/syntax/swimlanes.html',
  agentflow: 'https://mermaid.js.org/syntax/agentflow.html',
};

export interface Snippet {
  label: string;
  code: string;
}

export const SNIPPETS: Record<string, Snippet[]> = {
  'flowchart-v2': [
    { label: '基本流程', code: 'flowchart TD\n  A[开始] --> B{判断}\n  B -->|是| C[做]\n  B -->|否| D[停]' },
    { label: '子图(分组)', code: 'flowchart TD\n  subgraph 服务\n    a[接口] --> b[实现]\n  end\n  c[调用方] --> a' },
    { label: '连线样式', code: 'flowchart LR\n  a[正常] --> b[下一步]\n  a -.-> c[异步]\n  a ==> d[重点]' },
    { label: '形状', code: 'flowchart LR\n  a[方框] --> b(圆角)\n  b --> c{菱形}\n  c --> d[(数据库)]\n  d --> e[[子程序]]' },
  ],
  sequence: [
    { label: '基本消息', code: 'sequenceDiagram\n  participant U as 用户\n  participant S as 服务\n  U->>S: 请求\n  S-->>U: 响应' },
    { label: '分支', code: 'sequenceDiagram\n  A->>B: 请求\n  alt 成功\n    B-->>A: 结果\n  else 失败\n    B-->>A: 错误\n  end' },
    { label: '循环与可选', code: 'sequenceDiagram\n  loop 每分钟\n    A->>B: 心跳\n  end\n  opt 有缓存\n    A->>B: 读缓存\n  end' },
  ],
  stateDiagram: [
    { label: '基本状态机', code: 'stateDiagram-v2\n  [*] --> 待处理\n  待处理 --> 进行中 : 开始\n  进行中 --> 已完成 : 结束\n  已完成 --> [*]' },
    { label: '组合态', code: 'stateDiagram-v2\n  state 进行中 {\n    [*] --> 执行\n    执行 --> [*]\n  }\n  待处理 --> 进行中' },
  ],
  er: [
    { label: '两张表', code: 'erDiagram\n  USER ||--o{ ORDER : places\n  USER {\n    uuid id PK\n    string email\n  }' },
  ],
  gantt: [
    { label: '一段排期', code: 'gantt\n  title 计划\n  dateFormat YYYY-MM-DD\n  section A\n  任务一 :done, t1, 2026-01-01, 5d\n  任务二 :active, t2, after t1, 3d' },
  ],
  c4: [
    { label: '系统上下文', code: 'C4Context\n  Person(user, "用户")\n  System(sys, "系统", "做什么的")\n  Rel(user, sys, "使用", "HTTPS")' },
    { label: '容器视图', code: 'C4Container\n  System_Boundary(s, "系统") {\n    Container(web, "Web", "Next.js")\n    ContainerDb(db, "库", "Postgres")\n  }\n  Rel(web, db, "读写", "SQL")' },
  ],
  xychart: [
    { label: '柱 + 线', code: 'xychart-beta\n  title "趋势"\n  x-axis [一,二,三]\n  y-axis "数量" 0 --> 100\n  bar [30, 50, 70]\n  line [20, 40, 65]' },
  ],
  pie: [
    { label: '占比', code: 'pie title 来源\n  "搜索" : 40\n  "直访" : 35\n  "社交" : 25' },
  ],
  quadrantChart: [
    { label: '四象限', code: 'quadrantChart\n  title 取舍\n  x-axis 低 --> 高\n  y-axis 低 --> 高\n  quadrant-1 重点做\n  A: [0.8, 0.7]' },
  ],
  sankey: [
    { label: '流量', code: 'sankey-beta\n  来源,注册,60\n  注册,付费,20\n  注册,流失,40' },
  ],
  mindmap: [
    { label: '导图', code: 'mindmap\n  root((主题))\n    分支一\n      要点\n    分支二' },
  ],
  classDiagram: [
    { label: '类与关系', code: 'classDiagram\n  class A {\n    +int x\n  }\n  class B\n  A <|-- B' },
  ],
  gitGraph: [
    { label: '分支与合并', code: 'gitGraph\n  commit id: "init"\n  branch feature\n  commit\n  checkout main\n  merge feature id: "合并"' },
  ],
  timeline: [
    { label: '时间线', code: 'timeline\n  title 历程\n  2024-01 : 开始\n  2025-01 : 上线' },
  ],
  journey: [
    { label: '用户旅程', code: 'journey\n  title 体验\n  section 首次\n    看到广告: 4: 用户\n    注册: 2: 用户' },
  ],
  requirement: [
    { label: '需求与测试', code: 'requirementDiagram\n  requirement req_x {\n    id: 1\n    text: 系统应当……\n    risk: high\n    verifymethod: test\n  }\n  element test_x {\n    type: simulation\n  }\n  test_x - satisfies -> req_x' },
  ],
};
