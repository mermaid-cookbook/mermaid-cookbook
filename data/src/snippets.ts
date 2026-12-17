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
  label: { en: string; zh: string };
  code: string;
}

export const SNIPPETS: Record<string, Snippet[]> = {
  'flowchart-v2': [
    { label: { en: 'Basic flow', zh: '基本流程' }, code: 'flowchart TD\n  A[Start] --> B{Decide}\n  B -->|yes| C[Do it]\n  B -->|no| D[Stop]' },
    { label: { en: 'Subgraphs (groups)', zh: '子图(分组)' }, code: 'flowchart TD\n  subgraph service\n    a[API] --> b[impl]\n  end\n  c[caller] --> a' },
    { label: { en: 'Edge styles', zh: '连线样式' }, code: 'flowchart LR\n  a[normal] --> b[next]\n  a -.-> c[async]\n  a ==> d[important]' },
    { label: { en: 'Shapes', zh: '形状' }, code: 'flowchart LR\n  a[box] --> b(rounded)\n  b --> c{diamond}\n  c --> d[(database)]\n  d --> e[[subroutine]]' },
  ],
  sequence: [
    { label: { en: 'Basic messages', zh: '基本消息' }, code: 'sequenceDiagram\n  participant U as User\n  participant S as Service\n  U->>S: request\n  S-->>U: response' },
    { label: { en: 'Branching', zh: '分支' }, code: 'sequenceDiagram\n  A->>B: request\n  alt ok\n    B-->>A: result\n  else failed\n    B-->>A: error\n  end' },
    { label: { en: 'Loop and optional', zh: '循环与可选' }, code: 'sequenceDiagram\n  loop every minute\n    A->>B: ping\n  end\n  opt cached\n    A->>B: read cache\n  end' },
  ],
  stateDiagram: [
    { label: { en: 'Basic state machine', zh: '基本状态机' }, code: 'stateDiagram-v2\n  [*] --> Pending\n  Pending --> Active : start\n  Active --> Done : finish\n  Done --> [*]' },
    { label: { en: 'Composite states', zh: '组合态' }, code: 'stateDiagram-v2\n  state Running {\n    [*] --> Working\n    Working --> [*]\n  }\n  Pending --> Running' },
  ],
  er: [
    { label: { en: 'Two tables', zh: '两张表' }, code: 'erDiagram\n  USER ||--o{ ORDER : places\n  USER {\n    uuid id PK\n    string email\n  }' },
  ],
  gantt: [
    { label: { en: 'A slice of the plan', zh: '一段排期' }, code: 'gantt\n  title Plan\n  dateFormat YYYY-MM-DD\n  section A\n  Task one :done, t1, 2026-01-01, 5d\n  Task two :active, t2, after t1, 3d' },
  ],
  c4: [
    { label: { en: 'System context', zh: '系统上下文' }, code: 'C4Context\n  Person(user, "User")\n  System(sys, "System", "What it does")\n  Rel(user, sys, "Uses", "HTTPS")' },
    { label: { en: 'Container view', zh: '容器视图' }, code: 'C4Container\n  System_Boundary(s, "System") {\n    Container(web, "Web", "Next.js")\n    ContainerDb(db, "DB", "Postgres")\n  }\n  Rel(web, db, "Reads", "SQL")' },
  ],
  xychart: [
    { label: { en: 'Bars and lines', zh: '柱 + 线' }, code: 'xychart-beta\n  title "Trend"\n  x-axis [Jan,Feb,Mar]\n  y-axis "Count" 0 --> 100\n  bar [30, 50, 70]\n  line [20, 40, 65]' },
  ],
  pie: [
    { label: { en: 'Share', zh: '占比' }, code: 'pie title Sources\n  "Search" : 40\n  "Direct" : 35\n  "Social" : 25' },
  ],
  quadrantChart: [
    { label: { en: 'Quadrants', zh: '四象限' }, code: 'quadrantChart\n  title Trade-off\n  x-axis Low --> High\n  y-axis Low --> High\n  quadrant-1 Do it\n  A: [0.8, 0.7]' },
  ],
  sankey: [
    { label: { en: 'Flow', zh: '流量' }, code: 'sankey-beta\n  Source,Signup,60\n  Signup,Paid,20\n  Signup,Churn,40' },
  ],
  mindmap: [
    { label: { en: 'Mind map', zh: '导图' }, code: 'mindmap\n  root((Topic))\n    Branch one\n      Detail\n    Branch two' },
  ],
  classDiagram: [
    { label: { en: 'Classes and relations', zh: '类与关系' }, code: 'classDiagram\n  class A {\n    +int x\n  }\n  class B\n  A <|-- B' },
  ],
  gitGraph: [
    { label: { en: 'Branches and merges', zh: '分支与合并' }, code: 'gitGraph\n  commit id: "init"\n  branch feature\n  commit\n  checkout main\n  merge feature id: "merge"' },
  ],
  timeline: [
    { label: { en: 'Timeline', zh: '时间线' }, code: 'timeline\n  title History\n  2024-01 : Started\n  2025-01 : Shipped' },
  ],
  journey: [
    { label: { en: 'User journey', zh: '用户旅程' }, code: 'journey\n  title 体验\n  section 首次\n    看到广告: 4: 用户\n    注册: 2: 用户' },
  ],
  requirement: [
    { label: { en: 'Requirements and tests', zh: '需求与测试' }, code: 'requirementDiagram\n  requirement req_x {\n    id: 1\n    text: 系统应当……\n    risk: high\n    verifymethod: test\n  }\n  element test_x {\n    type: simulation\n  }\n  test_x - satisfies -> req_x' },
  ],
};
