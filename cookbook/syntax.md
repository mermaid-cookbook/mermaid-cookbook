<!-- 本文件由 scripts/gen.mjs 生成 —— 别手改,改 data/ 里的 JSON -->
# Syntax cheat sheet

The most common construct for each family. The full list lives in the mermaid docs.

## Flow & structure / 流程与结构

### `graph`

**基本流程**

```mermaid
flowchart TD
  A[开始] --> B{判断}
  B -->|是| C[做]
  B -->|否| D[停]
```

**子图(分组)**

```mermaid
flowchart TD
  subgraph 服务
    a[接口] --> b[实现]
  end
  c[调用方] --> a
```

**连线样式**

```mermaid
flowchart LR
  a[正常] --> b[下一步]
  a -.-> c[异步]
  a ==> d[重点]
```

**形状**

```mermaid
flowchart LR
  a[方框] --> b(圆角)
  b --> c{菱形}
  c --> d[(数据库)]
  d --> e[[子程序]]
```

Docs: https://mermaid.js.org/syntax/flowchart.html

### `sequenceDiagram`

**基本消息**

```mermaid
sequenceDiagram
  participant U as 用户
  participant S as 服务
  U->>S: 请求
  S-->>U: 响应
```

**分支**

```mermaid
sequenceDiagram
  A->>B: 请求
  alt 成功
    B-->>A: 结果
  else 失败
    B-->>A: 错误
  end
```

**循环与可选**

```mermaid
sequenceDiagram
  loop 每分钟
    A->>B: 心跳
  end
  opt 有缓存
    A->>B: 读缓存
  end
```

Docs: https://mermaid.js.org/syntax/sequenceDiagram.html

### `stateDiagram`

**基本状态机**

```mermaid
stateDiagram-v2
  [*] --> 待处理
  待处理 --> 进行中 : 开始
  进行中 --> 已完成 : 结束
  已完成 --> [*]
```

**组合态**

```mermaid
stateDiagram-v2
  state 进行中 {
    [*] --> 执行
    执行 --> [*]
  }
  待处理 --> 进行中
```

Docs: https://mermaid.js.org/syntax/stateDiagram.html

### `C4Context`

**系统上下文**

```mermaid
C4Context
  Person(user, "用户")
  System(sys, "系统", "做什么的")
  Rel(user, sys, "使用", "HTTPS")
```

**容器视图**

```mermaid
C4Container
  System_Boundary(s, "系统") {
    Container(web, "Web", "Next.js")
    ContainerDb(db, "库", "Postgres")
  }
  Rel(web, db, "读写", "SQL")
```

Docs: https://mermaid.js.org/syntax/c4.html

## Time & rhythm / 时间与节奏

### `gantt`

**一段排期**

```mermaid
gantt
  title 计划
  dateFormat YYYY-MM-DD
  section A
  任务一 :done, t1, 2026-01-01, 5d
  任务二 :active, t2, after t1, 3d
```

Docs: https://mermaid.js.org/syntax/gantt.html

### `timeline`

**时间线**

```mermaid
timeline
  title 历程
  2024-01 : 开始
  2025-01 : 上线
```

Docs: https://mermaid.js.org/syntax/timeline.html

### `journey`

**用户旅程**

```mermaid
journey
  title 体验
  section 首次
    看到广告: 4: 用户
    注册: 2: 用户
```

Docs: https://mermaid.js.org/syntax/userJourney.html

## Data & comparison / 数据与比较

### `pie`

**占比**

```mermaid
pie title 来源
  "搜索" : 40
  "直访" : 35
  "社交" : 25
```

Docs: https://mermaid.js.org/syntax/pie.html

### `xychart`

**柱 + 线**

```mermaid
xychart-beta
  title "趋势"
  x-axis [一,二,三]
  y-axis "数量" 0 --> 100
  bar [30, 50, 70]
  line [20, 40, 65]
```

Docs: https://mermaid.js.org/syntax/xyChart.html

### `quadrantChart`

**四象限**

```mermaid
quadrantChart
  title 取舍
  x-axis 低 --> 高
  y-axis 低 --> 高
  quadrant-1 重点做
  A: [0.8, 0.7]
```

Docs: https://mermaid.js.org/syntax/quadrantChart.html

## Relation & dependency / 关系与依赖

### `erDiagram`

**两张表**

```mermaid
erDiagram
  USER ||--o{ ORDER : places
  USER {
    uuid id PK
    string email
  }
```

Docs: https://mermaid.js.org/syntax/entityRelationshipDiagram.html

### `classDiagram`

**类与关系**

```mermaid
classDiagram
  class A {
    +int x
  }
  class B
  A <|-- B
```

Docs: https://mermaid.js.org/syntax/classDiagram.html

### `requirementDiagram`

**需求与测试**

```mermaid
requirementDiagram
  requirement req_x {
    id: 1
    text: 系统应当……
    risk: high
    verifymethod: test
  }
  element test_x {
    type: simulation
  }
  test_x - satisfies -> req_x
```

Docs: https://mermaid.js.org/syntax/requirementDiagram.html

### `sankey`

**流量**

```mermaid
sankey-beta
  来源,注册,60
  注册,付费,20
  注册,流失,40
```

Docs: https://mermaid.js.org/syntax/sankey.html

### `gitGraph`

**分支与合并**

```mermaid
gitGraph
  commit id: "init"
  branch feature
  commit
  checkout main
  merge feature id: "合并"
```

Docs: https://mermaid.js.org/syntax/gitgraph.html

## Thinking & framing / 思考与表达

### `mindmap`

**导图**

```mermaid
mindmap
  root((主题))
    分支一
      要点
    分支二
```

Docs: https://mermaid.js.org/syntax/mindmap.html
