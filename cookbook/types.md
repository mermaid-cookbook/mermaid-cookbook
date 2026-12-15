<!-- 本文件由 scripts/gen.mjs 生成 —— 别手改,改 data/ 里的 JSON -->
# The 37 diagram types

Every diagram type mermaid v12 registers — what it answers, and where x-cmd/draw goes further.

## Flow & structure / 流程与结构

How things move, who calls whom, and what states exist.

事情怎么流转、谁调用谁、有哪些状态。

### `graph` — Flowchart

流程图

**Who does what, in what order, with what branch. The default answer when a process has decisions in it.**

谁做什么、什么顺序、哪里分叉。流程里有岔路时的默认选择。

#### Examples

##### CI/CD pipeline with a quality gate · 带质量门的 CI/CD 流水线

The pipeline everyone has: build, test, gate, deploy — and what happens when the gate fails.

人人都有的那条流水线:构建、测试、卡口、发布 —— 以及卡口不过会怎样。

```mermaid
flowchart LR
  commit["Push to main"] --> build["Build & unit test"]
  build --> lint{"Lint & type check"}
  lint -->|pass| integ["Integration tests"]
  lint -->|fail| fix["Open issue on author"]
  integ --> gate{"Coverage & security gate"}
  gate -->|pass| deploy["Deploy to staging"]
  gate -->|fail| fix
  deploy --> smoke["Smoke test in staging"]
  smoke --> prod{"Manual approval"}
  prod -->|yes| release["Release to production"]
  prod -->|no| rollback["Rollback"]
  rollback --> build
```

##### Login and session handling · 登录与会话处理

What happens after the user hits "sign in" — including the paths most diagrams forget.

用户点下「登录」之后发生什么 —— 包括大多数图会忘掉的那些分支。

```mermaid
flowchart TD
  start([User submits credentials]) --> lookup{"User exists?"}
  lookup -->|no| fail([Reject and log attempt])
  lookup -->|yes| check{"Password matches?"}
  check -->|no| lockout{"Attempts over limit?"}
  lockout -->|yes| lock([Lock account, alert owner])
  lockout -->|no| fail
  check -->|yes| mfa{"MFA required?"}
  mfa -->|yes| code[Verify one-time code]
  code -->|bad| fail
  mfa -->|no| token[Issue session token]
  code -->|good| token
  token --> audit[Write audit log] --> done([Signed in])
```

##### Order and payment, with a subgraph per service · 订单与支付:每个服务一个子图

How subgraphs read: each box is a service boundary, and the arrows cross between them.

子图怎么读:每个框是一个服务边界,箭头跨过去就是在跨服务。

```mermaid
flowchart TD
  subgraph client[Client]
    cart[Cart] --> pay[Checkout]
  end
  subgraph api[Order service]
    create[Create order] --> reserve[Reserve stock]
  end
  subgraph ext[External]
    ps[Payment provider]
    ship[Carrier]
  end
  pay --> create
  reserve -->|stock ok| charge[Charge card]
  reserve -->|out of stock| cancel[Cancel order]
  charge --> ps
  ps -->|paid| ship
  ps -->|declined| cancel
```

##### Retry, backoff and circuit breaker · 重试、退避与熔断

The pattern behind every flaky integration — and the part where a naive retry makes things worse.

每一次不稳定的对接背后都是这个模式 —— 以及天真重试会让情况更糟的那一段。

```mermaid
flowchart LR
  invoke[Call downstream] --> ok{"Succeeded?"}
  ok -->|yes| done([Return result])
  ok -->|no| breaker{"Circuit open?"}
  breaker -->|yes| fast[Fail fast]
  breaker -->|no| count{"Retry count < limit?"}
  count -->|no| done2(["Give up & alert"])
  count -->|yes| wait[Wait: backoff with jitter]
  wait --> invoke
  ok -.->|errors climbing| trip[Trip breaker]
  trip -.-> breaker
```

##### Nightly ETL with a data quality gate · 带数据质量门的每夜 ETL

A data pipeline, drawn so that the "what if the data is bad" branch is as visible as the happy path.

一条数据流水线,画得让「数据坏了怎么办」那条分支和主干一样显眼。

```mermaid
flowchart TD
  extract[Extract from source DB] --> transform[Transform & dedupe]
  transform --> load[Load into warehouse]
  load --> check{"Row count within 5% of yesterday?"}
  check -->|yes| publish[Publish dashboard]
  check -->|no| quarantine[Quarantine batch]
  quarantine --> page[Page the on-call]
  page -.-> back[Re-run from raw snapshot]
  back --> transform
```

#### x-cmd/draw — same source

Same source, different engine: draw places clusters by hand-tuned rules, gives each edge its own port so two lines don't merge into one, routes orthogonally around crossings, and keeps the source in the URL.

同一份源码,不同的引擎:draw 按簇摆位、给每条边分配自己的端口让两根线不并成一根、正交绕开交叉,并且源码就写在 URL 里。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/flowchart.html

### `flowchart-elk` — Flowchart (ELK layout)

流程图(ELK 布局)

**Same flowchart, laid out by the ELK engine — worth trying on dense graphs where dagre produces long detours.**

同一张流程图,换 ELK 引擎排版 —— 图很密、dagre 绕远路时值得一试。

#### Examples

##### The same pipeline, laid out by ELK · 同一条流水线,换 ELK 排版

Identical source, different layout engine. Compare the two renders side by side to see what the layout choice buys.

源码一模一样,只换了排版引擎。把两张渲染图并排看,就知道布局引擎的选择值在哪。

```mermaid
flowchart-elk TD
  a[Ingest] --> b[Normalise]
  b --> c[Enrich]
  c --> d[Validate]
  d --> e[Store]
  e --> f[Serve]
  b -.->|bad row| q[Dead letter]
  c -.->|unknown key| q
  d -.->|schema drift| q
```

#### x-cmd/draw — not in draw yet

draw has no ELK. It has its own cluster-aware placement, which solves a different problem: not dense graphs, but grouped ones.

draw 没有 ELK。它有自己的簇感知摆位,解决的是另一个问题:不是图密,而是图分了几组。

Docs: https://mermaid.js.org/syntax/flowchart.html

### `sequenceDiagram` — Sequence diagram

时序图

**One conversation over time: who asks whom, and in which order. The clearest way to show a protocol or an API call sequence.**

一段时间里的一段对话:谁先问谁、顺序如何。讲协议或接口调用顺序最清楚的一张图。

#### Examples

##### OAuth 2.0 authorization code flow · OAuth 2.0 授权码流程

The flow everyone implements and nobody draws. Six parties, one redirect, two tokens.

人人都实现、却没人画的那条流程。六个角色,一次跳转,两个令牌。

```mermaid
sequenceDiagram
  autonumber
  participant U as User
  participant B as Browser
  participant A as App
  participant I as IdP
  participant R as Resource API

  U->>B: Open protected page
  B->>A: GET /dashboard
  A-->>B: 302 to IdP with challenge
  B->>I: GET /authorize?client_id&redirect_uri&state
  I-->>B: Login form
  U->>I: Username + password
  I-->>B: 302 to redirect_uri with code & state
  B->>A: GET /callback?code&state
  A->>I: POST /token (code + client_secret)
  I-->>A: access_token + refresh_token
  A-->>B: Set session cookie
  B->>A: GET /dashboard
  A->>R: GET /me (Bearer token)
  R-->>A: User profile
  A-->>B: Render dashboard
```

##### One HTTP request, end to end · 一次 HTTP 请求的完整链路

What actually happens between "GET /users/42" and the bytes on screen — including the parts outside your code.

从「GET /users/42」到屏幕上的字节之间到底发生了什么 —— 包括你代码之外的那部分。

```mermaid
sequenceDiagram
  participant C as Client
  participant E as Edge/CDN
  participant W as Web server
  participant A as App server
  participant D as Database

  C->>E: GET /users/42
  E->>E: Cache lookup (miss)
  E->>W: Forward
  W->>W: TLS terminate, auth check
  W->>A: POST /internal/users/42
  A->>D: SELECT * FROM users WHERE id=42
  D-->>A: row
  A-->>W: JSON
  W-->>E: 200 OK, Cache-Control: max-age=60
  E-->>C: 200 OK, body
  Note over E,C: Total: 180ms — 140ms of it was the database
```

##### A database transaction with row locking · 带行锁的数据库事务

Two writers, one row, and what the second one has to wait for. The clearest way to explain a deadlock.

两个写者、一行数据,以及第二个要等多久。解释死锁最清楚的方式。

```mermaid
sequenceDiagram
  participant A as Tx A
  participant B as Tx B
  participant DB as Postgres

  A->>DB: BEGIN
  B->>DB: BEGIN
  A->>DB: SELECT ... FOR UPDATE (order 1)
  DB-->>A: row locked
  A->>DB: UPDATE orders SET status='paid'
  B->>DB: SELECT ... FOR UPDATE (order 1)
  Note over B,DB: Blocks — waiting on A's lock
  A->>DB: COMMIT
  DB-->>B: lock released
  B->>DB: SELECT ... FOR UPDATE (order 1)
  DB-->>B: row locked
  B->>DB: UPDATE orders SET status='shipped'
  B->>DB: COMMIT
```

##### Queue-based async processing · 基于队列的异步处理

What the producer does not wait for, and what happens when the consumer fails.

生产方没有等待的那部分,以及消费者失败时会发生什么。

```mermaid
sequenceDiagram
  participant P as Producer
  participant Q as Kafka topic
  participant C1 as Consumer group A
  participant C2 as Consumer group B
  participant S as Side effect

  P->>Q: publish order.created (key=orderId)
  Note over P: Producer returns immediately
  par Both groups get the message
    Q->>C1: order.created
    C1->>S: send confirmation email
  and
    Q->>C2: order.created
    C2->>S: update fulfilment queue
  end
  C1-->>Q: commit offset
  C2-->>Q: commit offset
```

##### Saga: a distributed transaction with compensation · Saga:带补偿的分布式事务

Three services, one business operation, and the undo path when the last step fails.

三个服务、一个业务动作,以及最后一步失败时的回滚路径。

```mermaid
sequenceDiagram
  participant O as Order service
  participant I as Inventory service
  participant P as Payment service

  O->>I: reserve(items)
  I-->>O: reserved
  O->>P: charge(card, amount)
  alt payment succeeds
    P-->>O: charged
    O-->>O: order confirmed
  else payment fails
    P-->>O: declined
    O->>I: release(items)
    I-->>O: released
    O-->>O: order cancelled
  end
```

#### x-cmd/draw — same source

Same source, but be honest about the trade: draw drops what it cannot draw faithfully (Note, activate, autonumber, link) rather than fake it. What you gain is branch boxes, a URL, and PNG.

同一份源码,但代价要说清楚:draw 会丢掉它画不准的部分(Note、activate、autonumber、link),而不是画个不像的。换来的是分支框、一个 URL,和 PNG。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/sequenceDiagram.html

### `stateDiagram` — State diagram

状态图

**The life cycle of one thing: what states it can be in and what moves it between them. For anything with "pending / active / closed" — orders, tickets, accounts.**

一个东西的生命周期:它能处在哪些状态、什么让它在状态之间迁移。凡是有「待处理 / 进行中 / 已关闭」的东西 —— 订单、工单、账号。

#### Examples

##### Order lifecycle · 订单生命周期

Every state an order can be in, and what moves it. The picture to paste into a ticket when someone asks "where is my order".

订单能处在哪些状态、什么让它迁移。有人问「我订单到哪了」时,贴这张图。

```mermaid
stateDiagram-v2
  [*] --> Created
  Created --> Paid: payment captured
  Created --> Cancelled: timeout
  Paid --> Packed: warehouse picks
  Packed --> Shipped: carrier collected
  Shipped --> Delivered: proof of delivery
  Delivered --> Refunded: return approved
  Paid --> Refunded: cancellation
  Cancelled --> [*]
  Refunded --> [*]
  Delivered --> [*]
```

##### Support ticket lifecycle · 工单生命周期

A ticket with escalation, reassignment and a "waiting on customer" state that is easy to forget.

一张带升级、转派,以及一个容易忘掉的「等客户回复」状态的工单。

```mermaid
stateDiagram-v2
  [*] --> New
  New --> Triaged: first response
  Triaged --> InProgress: assigned to agent
  InProgress --> WaitingOnCustomer: needs info
  WaitingOnCustomer --> InProgress: customer replies
  InProgress --> Escalated: SLA at risk
  Escalated --> InProgress: senior agent takes over
  InProgress --> Resolved: fix confirmed
  Resolved --> Closed: customer confirms
  Resolved --> InProgress: reopened
  Closed --> [*]
```

##### CI pipeline states · CI 流水线状态

Where a build can be — including flaky, which is the state nobody models but everybody has.

一次构建能处在哪些状态 —— 包括 flaky,那个谁都不建模、却人人都有的状态。

```mermaid
stateDiagram-v2
  [*] --> Queued
  Queued --> Running: runner picked up
  Running --> Succeeded: all checks green
  Running --> Failed: a check failed
  Running --> Flaky: retried and passed
  Flaky --> Quarantined: flake detected
  Quarantined --> Running: re-run requested
  Failed --> Running: re-run requested
  Succeeded --> [*]
  Quarantined --> [*]
```

##### Session and token states · 会话与令牌状态

Access token, refresh token, and the window where a user is neither signed in nor signed out.

访问令牌、刷新令牌,以及用户既没登录也没登出的那段时间。

```mermaid
stateDiagram-v2
  [*] --> Anonymous
  Anonymous --> Authenticating: submit credentials
  Authenticating --> Authenticated: token issued
  Authenticating --> Anonymous: invalid
  Authenticated --> Refreshing: access token expired
  Refreshing --> Authenticated: new tokens
  Refreshing --> Anonymous: refresh token rejected
  Authenticated --> Anonymous: sign out
  Authenticated --> [*]
```

#### x-cmd/draw — same source

Same source. draw keeps composite states and turns <<fork>>/<<join>> into plain decisions — a fair trade for a URL you can put in a ticket.

同一份源码。draw 保留组合态,把 <<fork>>/<<join>> 当普通判定 —— 换来的是一个能贴进工单的 URL。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/stateDiagram.html

### `C4Context` — C4 diagram

C4 图

**Software architecture at four zoom levels: system context → containers → components → deployment. Built for documentation people actually read.**

四个缩放级别的软件架构:系统上下文 → 容器 → 组件 → 部署。为真的会被人读的文档而设计。

#### Examples

##### System context: who uses this and what it talks to · 系统上下文:谁在用、它跟谁说话

The zoom level to start at: one box for your system, boxes for everything around it.

该从哪个缩放级别开始:你的系统一个框,周围的每个东西一个框。

```mermaid
C4Context
  title System Context for E-commerce

  Person(customer, "Customer", "Browses the catalogue and places orders")
  Person(operator, "Support agent", "Handles refunds and complaints")
  System(shop, "E-commerce platform", "Takes orders and takes payment")
  System_Ext(payment, "Payment provider", "Authorises cards")
  System_Ext(email, "Email provider", "Delivers order confirmations")

  Rel(customer, shop, "Buys from", "HTTPS")
  Rel(operator, shop, "Manages orders in", "HTTPS")
  Rel(shop, payment, "Charges the card", "HTTPS")
  Rel(shop, email, "Sends confirmations", "HTTPS")
```

##### Container view: the deployable pieces · 容器视图:可部署的那几块

Zoom in one level: which processes and stores make up the system, and what talks to what.

往里缩一级:系统由哪些进程和存储组成,它们之间怎么通信。

```mermaid
C4Container
  title Container view for E-commerce

  Person(customer, "Customer")

  System_Boundary(shop, "E-commerce platform") {
    Container(web, "Web app", "Next.js", "Serves the storefront")
    Container(api, "API", "Go", "Orders, catalogue, checkout")
    Container(worker, "Fulfilment worker", "Go", "Consumes order events")
    ContainerDb(db, "Database", "Postgres", "Orders, products, users")
    ContainerDb(cache, "Cache", "Redis", "Sessions and hot catalogue pages")
  }

  System_Ext(payment, "Payment provider")
  System_Ext(email, "Email provider")

  Rel(customer, web, "Browses", "HTTPS")
  Rel(web, api, "Calls", "HTTPS")
  Rel(api, db, "Reads and writes", "SQL")
  Rel(api, cache, "Reads and writes", "Redis protocol")
  Rel(api, payment, "Charges the card", "HTTPS")
  Rel(api, email, "Sends confirmations", "HTTPS")
  Rel(api, worker, "Publishes order events", "Kafka")
```

##### Deployment view: what runs where · 部署视图:什么跑在哪里

Which nodes, which regions, which data stores — the picture for an on-call handover.

哪些节点、哪些区域、哪些存储 —— 值班交接时的那张图。

```mermaid
C4Deployment
  title Deployment view for E-commerce

  Person(customer, "Customer", "In an office")

  System_Boundary(cloud, "Cloud") {
    Deployment_Node(frontend, "Frontend CDN", "Global") {
      Container(web, "Web app", "Next.js", "Static + edge rendered")
    }
    Deployment_Node(compute, "App cluster", "us-east-1") {
      Container(api, "API", "Go", "3 replicas")
      Container(worker, "Fulfilment worker", "Go", "2 replicas")
    }
    Deployment_Node(data, "Data stores", "us-east-1") {
      ContainerDb(db, "Primary Postgres", "Postgres", "Multi-AZ")
      ContainerDb(replica, "Read replica", "Postgres", "Serves reports")
    }
  }

  Rel(customer, web, "Browses", "HTTPS")
  Rel(web, api, "Calls", "HTTPS")
  Rel(api, db, "Reads and writes", "SQL")
  Rel(api, replica, "Reads reports", "SQL")
```

#### x-cmd/draw — same source

Same source. draw has its own C4 endpoint with n=/e=/b= — group the boxes, and the source lands in a URL.

同一份源码。draw 另有自己的 C4 端点(n=/e=/b=)—— 盒子可以分组,源码落在 URL 里。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/c4.html

### `architecture` — Architecture diagram (beta)

架构图(beta)

**Service architecture with icons and edges between groups. Mermaid's newest diagram type, still marked beta.**

带图标、带分组连线的服务架构图。mermaid 最新加的图种,还标着 beta。

#### Examples

##### Services in groups, with icons · 分组的服务架构,带图标

The architecture diagram type mermaid added most recently: groups, service icons, and edges between them.

mermaid 最新加的架构图类型:分组、服务图标,以及组间的连线。

```mermaid
architecture-beta
  group api(cloud)[Edge & API]

  service web(server)[Web app] in api
  service gateway(server)[API gateway] in api
  service auth(server)[Auth service] in api
  service db(database)[Postgres] in api
  service cache(disk)[Redis] in api

  group workers(cloud)[Async workers]

  service mail(server)[Mailer] in workers
  service bill(server)[Billing] in workers

  web:R --> L:gateway
  gateway:R --> L:auth
  gateway:B --> T:db
  gateway:B --> L:cache
  gateway:R --> L:mail
  gateway:R --> L:bill
```

#### x-cmd/draw — different syntax

draw does not read mermaid architecture source. Describe the same system with n=/e=/b= and get clusters, real cloud icons, and edges that route around each other.

draw 不读 mermaid 的 architecture 源码 —— 同一个系统要用 n=/e=/b= 描述,换来的是分组、真的云厂商图标,以及互相绕开的连线。

Endpoint: `/draw/arch2`

Docs: https://mermaid.js.org/syntax/architecture.html

### `block` — Block diagram

块图

**A grid of blocks with ports — like a system block diagram or a signal chain. Shows how parts stack and where signals enter and leave.**

带端口的方块阵列 —— 像系统框图或信号链。讲各部分怎么拼起来、信号从哪进从哪出。

#### Examples

##### Audio signal chain · 音频信号链

Blocks in a row with the signal flowing left to right — a system block diagram.

一排方块,信号从左流到右 —— 就是系统框图。

```mermaid
block-beta
  columns 1
  mic(("Microphone")) --> preamp["Pre-amp"] --> filter["Low-pass filter"] --> adc["ADC 24-bit"] --> dsp["DSP"] --> usb[("USB out")]
```

##### Layered system, one column per layer · 分层系统,一层一列

When the layers are the point: columns give each layer its own column, so the vertical flow is obvious.

当「分层」本身就是要讲的事:每层一列,纵向的调用关系一眼就清楚。

```mermaid
block-beta
  columns 1
  ui["Web UI"] --> rest["REST handlers"] --> orders["Order service"] --> pg[("Postgres")]
  mobile["Mobile app"] --> graphql["GraphQL resolver"] --> billing["Billing service"] --> redis[("Redis")]
```

#### x-cmd/draw — same source

Same source (note the -beta spelling — draw matches the keyword, not the diagram id). One caveat found while writing the examples: draw's block translator does not read mermaid's nested block form (block:ID … end), and it expects every block to be declared exactly once, with the arrows inline.

同一份源码(注意 -beta 的写法 —— draw 认的是关键字,不是图种 id)。写例子时发现一处限制:draw 的方块图翻译器不吃 mermaid 的嵌套块写法(block:ID … end),而且要求每个格子只声明一次、箭头写在同一行。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/block.html

### `packet` — Packet diagram

数据包图

**The bit layout of a protocol message: field names, widths, and order. For documenting wire formats.**

协议报文的位布局:字段名、位宽、顺序。用来写清楚线上格式。

#### Examples

##### TCP header, bit by bit · TCP 头部,逐比特

The classic use: a wire format, field by field, with the bit ranges.

经典用法:线上格式,一个字段一个字段,标着比特区间。

```mermaid
packet-beta
  title "TCP Header"
  0-15: "Source Port"
  16-31: "Destination Port"
  32-63: "Sequence Number"
  64-95: "Acknowledgment Number"
  96-99: "Data Offset"
  100-105: "Reserved"
  106: "URG"
  107: "ACK"
  108: "PSH"
  109: "RST"
  110: "SYN"
  111: "FIN"
  112-127: "Window"
  128-143: "Checksum"
  144-159: "Urgent Pointer"
  160-191: "(Options and Padding)"
  192-255: "Data (variable length)"
```

##### A custom binary message · 自定义二进制报文

Your own protocol: magic bytes, version, length, then a typed payload.

你自己的协议:魔数、版本、长度,然后是带类型的载荷。

```mermaid
packet-beta
  title "OrderCreated v1"
  0-7: "Magic (0xF0)"
  8-11: "Version (1)"
  12-27: "Length"
  28-43: "Timestamp (ms)"
  44-59: "Order ID"
  60-75: "Customer ID"
  76-83: "Currency code"
  84-115: "Amount (minor units)"
  116-131: "Flags"
```

#### x-cmd/draw — same source

Same source, URL-carried.

同一份源码,装在 URL 里。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/packet.html

### `usecase` — Use case diagram

用例图

**Actors and the things they want to do. The classic requirements picture, still the fastest way to scope a product.**

参与者与他想做的事。经典的求视图,框定产品范围最快的办法。

#### Examples

##### Checkout use cases · 下单用例

Actors, the system boundary, and what each actor wants from it.

参与者、系统边界,以及每个参与者想从系统里得到什么。

```mermaid
usecase-beta
  direction LR
  actor Customer("Customer")
  actor Support("Support agent")

  systemBoundary "Storefront"
    Browse("Browse catalogue")
    Checkout("Checkout")
    Track("Track delivery")
    Cancel("Cancel order")
  end

  Customer --> Browse
  Customer --> Checkout
  Customer --> Track
  Customer --> Cancel
  Support --> Track
  Support --> Cancel
  Checkout ..> : include Browse
```

##### Admin console use cases · 管理后台用例

A second system boundary in the same picture — comparing what customers and staff can do.

同一张图里两个系统边界 —— 对比客户和员工各自能做什么。

```mermaid
usecase-beta
  direction TB
  actor Admin("Admin")
  actor Auditor("Auditor")

  systemBoundary "Admin console"
    ManageUsers("Manage users")
    ManageCatalog("Manage catalogue")
    ViewReports("View reports")
    ExportData("Export data")
  end

  systemBoundary "Public site"
    Signup("Sign up")
    Login("Sign in")
  end

  Admin --> ManageUsers
  Admin --> ManageCatalog
  Admin --> ViewReports
  Auditor --> ViewReports
  Auditor --> ExportData
```

#### x-cmd/draw — different syntax

draw has a native use-case engine: system boundary, actor placement, and case clustering — written with n=/e=, not mermaid source.

draw 有原生的用例引擎:系统边界、参与者摆位、用例成组 —— 用 n=/e= 写,不是 mermaid 源码。

Endpoint: `/draw/uc`

Docs: https://mermaid.js.org/syntax/usecase.html

### `swimlane` — Swimlane diagram

泳道图

**A process split into lanes by owner — who does what, across the whole flow. Cross-functional handoffs made visible.**

按负责人分成泳道的流程:整条流程里谁做哪一段。跨部门交接一眼看得见。

#### Examples

##### Expense approval across three teams · 跨三个团队的报销审批

Who does what across a whole process. The handoffs between teams are the whole point.

整条流程里谁做哪一段。团队之间的交接就是重点。

```mermaid
swimlane-beta LR
  subgraph Employee
    Submit[Submit expense]
  end
  subgraph Manager
    Review[Review report]
    Approve[Approve]
    Reject[Reject with reason]
  end
  subgraph Finance
    Verify[Verify receipt & policy]
    Pay[Schedule payment]
  end
  Submit --> Review
  Review -->|missing receipt| Reject
  Review -->|ok| Approve
  Approve --> Verify
  Verify -->|over limit| Approve
  Verify -->|ok| Pay
```

##### Incident response · 事故响应

A time-critical process split by role — the diagram that belongs in an on-call runbook.

按角色分开的时间敏感流程 —— 这张图该放进值班手册。

```mermaid
swimlane-beta TB
  subgraph OnCall
    Detect[Alert fires]
    Triage[Triage & assign]
  end
  subgraph IncidentCommander
    Lead[Coordinate response]
    Decide[Decide: roll back or fix forward]
  end
  subgraph Engineer
    Fix[Implement the fix]
    Verify[Verify in staging]
  end
  subgraph Comms
    Notify[Update status page]
    Review[Write incident review]
  end
  Detect --> Triage
  Triage --> Lead
  Lead --> Decide
  Decide -->|roll back| Fix
  Decide -->|fix forward| Fix
  Fix --> Verify
  Verify --> Lead
  Lead --> Notify
  Lead --> Review
```

#### x-cmd/draw — different syntax

draw does not read mermaid swimlane source. Describe the same lanes as clusters with n=/e=/b=, and the routing engine keeps a line inside its lane instead of crossing the whole diagram.

draw 不读 mermaid 的 swimlane 源码。同样的泳道用 n=/e=/b= 的簇来描述,布线引擎会让线尽量待在自己那条道里,而不是横穿整张图。

Endpoint: `/draw/arch2`

Docs: https://mermaid.js.org/syntax/swimlanes.html

### `agentflow` — Agent flow

Agent 流程

**A multi-agent workflow: which agent hands work to which, with tools attached.**

多 agent 的协作流程:哪个 agent 把活交给哪个,各自挂了哪些工具。

#### Examples

##### A review agent and the tools it uses · 一个代码评审 agent 与它用的工具

Mermaid's newest diagram type: agents, the tools they call, and the decisions they make.

mermaid 最新的图种:agent、它调的工具,以及它做的判断。

```mermaid
agentflow TB
  flow reviewer["Review Agent"]
    changes["Gather changed files"]@{ shape: input }
    analyse["Analyse the diff"]@{ shape: task }
    lint["run_linter"]@{ shape: tool }
    tests["run_tests"]@{ shape: tool }
    ok["Looks good?"]@{ shape: decision }
    comment["Post review comment"]@{ shape: action }

    changes --> analyse
    analyse --> lint
    analyse --> tests
    lint --> ok
    tests --> ok
    ok -->|yes| comment
    ok -->|no| comment
  end
```

#### x-cmd/draw — different syntax

draw has no agent-flow grammar. The same hand-offs become clusters, and cluster routing draws them cleanly.

draw 没有 agent-flow 这套语法。同样的交接写成簇,簇布线能把它们画清楚。

Endpoint: `/draw/arch2`

Docs: https://mermaid.js.org/syntax/agentflow.html

### `eventmodeling` — Event modeling

事件建模

**Domain events flowing through a system: swimlanes of commands, events and read models.**

领域事件在系统里的流动:命令、事件、读模型各自成道。

#### Examples

##### Event modeling: cart to order · 事件建模:从购物车到订单

Commands, events and read models as separate lanes — the vocabulary of event-driven design.

命令、事件、读模型各占一格 —— 事件驱动设计的那套词。

```mermaid
eventmodeling
  tf 01 ui CartUI
  tf 02 cmd AddItem { description: string }
  tf 03 evt ItemAdded { description: string }
  tf 04 cmd PlaceOrder { shippingAddress: string }
  tf 05 evt OrderPlaced { orderId: string }
  tf 06 rmo CartView { items: Item }
  tf 07 rmo OrderList { orders: Order }
```

#### x-cmd/draw — different syntax

draw has no event-modeling grammar. The same lanes become clusters — a manual translation, not a syntax the two share.

draw 没有 event-modeling 语法。同样的泳道写成簇 —— 是手工翻译,不是两边共用的语法。

Endpoint: `/draw/arch2`

Docs: https://mermaid.js.org/syntax/eventmodeling.html

### `kanban` — Kanban diagram

看板图

**Work items moving across columns on a board. A picture of a backlog that is actually alive.**

工作项在看板上跨列移动。一张还活着的待办清单。

#### Examples

##### A sprint board · 一块迭代看板

Work items across columns. Useful in a README when you want to show the shape of the work, not the numbers.

工作项跨列分布。想在工作看板 README 里展示工作的形状、而不是数字的时候用它。

```mermaid
kanban
  Todo[To do]
    task1[Split the parser]
    task2[Write the migration]
  Doing[In progress]
    task3[Wire the CLI]
  Review[In review]
    task4[Document the flags]
  Done[Done]
    task5[Ship v0.1]
```

##### A support triage board · 一块支持分诊看板

Incoming issues sorted by urgency rather than by type — the board most support teams actually run.

按紧急度而不是按类型排的来件 —— 大多数支持团队真正在跑的那块板。

```mermaid
kanban
  New[New]
    issue1[Login fails on Safari]
    issue2[Export drops rows]
  NeedsInfo[Needs info]
    issue3[Which account?]
  Fixing[Fixing]
    issue4[Safari cookie bug]
  Shipped[Shipped]
```

#### x-cmd/draw — same source

Same board; draw adds the URL-carried, embeddable form.

同一块看板;draw 多的是「装在 URL 里、可内嵌」这个形态。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/kanban.html

## Time & rhythm / 时间与节奏

Schedules, roadmaps, and how a person feels along the way.

排期、路线图,以及人在过程中感受。

### `gantt` — Gantt chart

甘特图

**Work on a timeline: what starts when, what depends on what, where the deadline is. The plan everyone asks for.**

把工作摊在时间轴上:什么时候开始、谁依赖谁、什么时候到期。大家最想要的那张计划图。

#### Examples

##### Release plan with dependencies · 带依赖的发布计划

Work laid on a calendar, with the tasks that block other tasks written as dependencies.

把工作摊在日历上,并且把「谁卡着谁」写成依赖。

```mermaid
gantt
  title Release 2.4
  dateFormat YYYY-MM-DD
  section Design
  Spec approved        :done,    spec,    2026-01-06, 2026-01-17
  Visual design        :active,  design,  2026-01-20, 2026-02-14
  section Build
  API implementation   :          api,     after design, 20d
  UI implementation   :          ui,      after design, 15d
  section Release
  Beta                 :          beta,    after api, 10d
  Public launch       :milestone, launch, after beta, 0d
```

##### New hire onboarding · 新人入职计划

A plan whose audience is a person, not a team — the shape is the message.

一份给「人」看的计划,而不是给团队看的 —— 形状本身就是信息。

```mermaid
gantt
  title Onboarding — first 30 days
  dateFormat YYYY-MM-DD
  section Before day one
  Paperwork           :done, paperwork, 2026-01-05, 2026-01-09
  Laptop & access     :done, equip,     2026-01-12, 2026-01-12
  section Week one
  Team introductions  :active, intro,   2026-01-13, 2026-01-15
  Dev environment     :          env,    2026-01-14, 2026-01-16
  First small change  :          change, after env, 5d
  section Later
  On-call shadowing   :          oncall, 2026-01-26, 2026-01-30
```

##### A phased migration · 分阶段的迁移

How a migration is cut over in slices, with the cutover itself as a milestone.

一次迁移怎么分片切过去,切换本身是一个里程碑。

```mermaid
gantt
  title Postgres → Aurora migration
  dateFormat YYYY-MM-DD
  section Prepare
  Audit queries        :done,  audit,   2026-01-06, 2026-01-10
  Provision cluster   :done,  prov,    2026-01-13, 2026-01-15
  section Backfill
  Read-only replica    :active, replica, after prov, 7d
  Backfill history     :        backfill, after replica, 14d
  section Cut over
  Freeze writes       :milestone, freeze, after backfill, 0d
  Dual write           :        dual,   after freeze, 3d
  Switch reads         :milestone, switch, after dual, 0d
  Decommission old    :        cleanup, after switch, 7d
```

#### x-cmd/draw — same source

Same source; draw renders a gantt as a URL, so a plan can be embedded in a README and kept current by changing the URL.

同一份源码;draw 把甘特图渲染成一个 URL —— 计划可以直接内嵌进 README,改参数就能更新。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/gantt.html

### `timeline` — Timeline

时间线

**A sequence of dated events, on one axis. History, release notes, incident write-ups.**

一条轴上按时间排开的事件。历史、发版记录、事故复盘。

#### Examples

##### Release history · 发版历史

One axis, dated events. The shape of a product's life at a glance.

一根轴,带日期的事件。一个产品的生命线一眼看到头。

```mermaid
timeline
  title The road to 1.0
  2023-03 : First commit : CLI only
  2023-09 : Public beta : 40 users
  2024-02 : Plugin system
  2024-08 : Team workspace
  2025-01 : 1.0 released
  2025-09 : Self-hosted edition
  2026-04 : Mermaid edition
```

##### Incident timeline · 事故时间线

The format every postmortem uses: when it started, when you noticed, when it ended.

每份复盘都在用的格式:什么时候开始、什么时候发现、什么时候结束。

```mermaid
timeline
  title Checkout latency incident, 14 March 2026
  0912 : Deploy of pricing service v2.4
  0931 : p99 latency alert fires
  0938 : On-call acknowledges
  0952 : Bad config found in the release
  1004 : Rollback complete
  1015 : Latency back to normal
  1040 : Customer complaints stop
  1400 : Incident closed
```

#### x-cmd/draw — same source

Same axis; draw adds URL sharing and PNG for slides.

同一条轴;draw 多了 URL 分享和给幻灯片用的 PNG。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/timeline.html

### `journey` — User journey

用户旅程

**A path through a product with a satisfaction score at each step. Shows where the experience dips.**

用户走完一条路径,每一步打个满意度分。看得出体验在哪儿塌下去。

#### Examples

##### Signup journey, with the dip · 注册旅程,以及那个低谷

Satisfaction per step. The dip is the point — it says exactly where to fix the product.

每一步的满意度。那个塌下去的地方就是重点 —— 它直接指出该改哪儿。

```mermaid
journey
  title Signing up for the product
  section Land
    See an ad: 5: Visitor
    Click the link: 4: Visitor
  section Sign up
    Open the form: 3: Visitor
    Type email and password: 2: Visitor
    Verify email: 1: Visitor
    Confirm the code: 2: Visitor
  section First run
    Create the first project: 4: User
    Invite a teammate: 5: User
```

##### Getting help from support · 找客服求助

The support experience as the customer sees it — the handover is usually where the score drops.

客户眼里的客服体验 —— 分数掉下来通常就掉在转接那一步。

```mermaid
journey
  title Getting a refund
  section Contact
    Find the help page: 4: Customer
    Write the message: 3: Customer
  section Wait
    Wait for the first reply: 1: Customer
    Get an automated reply: 2: Customer
    Get a human reply: 4: Customer
  section Resolve
    Provide the order number: 2: Customer
    Agent confirms the refund: 5: Customer
    Money arrives: 5: Customer
```

#### x-cmd/draw — same source

Same chart; draw adds URL sharing.

同一张图;draw 多了 URL 分享。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/userJourney.html

## Data & comparison / 数据与比较

Numbers: share, trend, score, priority.

数字:占比、趋势、评分、优先级。

### `pie` — Pie chart

饼图

**One whole split into parts. Use it when there are few categories and the share is the point.**

一个整体分成几份。类别不多、而且重点在占比的时候用它。

#### Examples

##### Where the traffic comes from · 流量来自哪里

One whole, split into a handful of parts. The classic case where a pie is the right answer.

一个整体分成几份。饼图最该用的那种场景。

```mermaid
pie title Where the traffic comes from
  "Search" : 4200
  "Direct" : 3100
  "Social" : 1500
  "Referral" : 900
  "Newsletter" : 400
```

##### An error budget, spent · 错误预算花掉了多少

Budget, spent, and what is left — the shape of an SRE conversation.

预算、花掉多少、还剩多少 —— SRE 谈话的形状。

```mermaid
pie title Error budget for March
  "Spent on incidents" : 62
  "Spent on deploys" : 18
  "Still available" : 20
```

##### Codebase by language · 代码库的语言构成

The picture that settles the "which language is this repo in" question.

一张图终结「这个仓库到底是什么语言」的问题。

```mermaid
pie title Lines of code by language
  "TypeScript" : 48210
  "Go" : 23120
  "Shell" : 6180
  "SQL" : 3940
  "Other" : 2110
```

#### x-cmd/draw — same source

Same pie; draw folds anything past eight slices into "Other", and keeps the numbers in the URL so they can be edited later.

同一个饼;draw 超过八类会并进「其他」,而且数字留在 URL 里,回头能改。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/pie.html

### `xychart` — XY chart

XY 图

**Numbers over time or over a category: bars, lines, and areas on a shared axis.**

随时间或随类目变化的数字:柱、线、面积共用一根轴。

#### Examples

##### Latency over a day · 一天的延迟曲线

A number that moves over time. Bars and lines on one axis so you can see both level and trend.

一个随时间变化的数字。柱与线共用一根轴,量级和趋势一起看。

```mermaid
xychart-beta
    title "p99 latency by hour (ms)"
    x-axis [00, 02, 04, 06, 08, 10, 12, 14, 16, 18, 20, 22]
    y-axis "Milliseconds" 0 --> 900
    line [120, 110, 105, 140, 320, 780, 840, 610, 480, 390, 260, 180]
    bar [40, 38, 36, 45, 120, 300, 340, 240, 190, 150, 90, 60]
```

##### Signups per week · 每周注册数

A trend you would otherwise put in a spreadsheet and paste as an image.

一条本来要放进表格、再截图贴出来的趋势线。

```mermaid
xychart-beta
    title "New signups per week"
    x-axis [W1, W2, W3, W4, W5, W6, W7, W8]
    y-axis "Signups" 0 --> 900
    bar [120, 180, 240, 310, 420, 380, 610, 720]
```

##### Budget vs actual · 预算对实际

Two series on one axis: the gap between them is the whole message.

一根轴上两条系列 —— 它们之间的差就是全部信息。

```mermaid
xychart-beta
    title "Cloud spend — budget vs actual (k$)"
    x-axis [Jan, Feb, Mar, Apr, May, Jun]
    y-axis "Thousands" 0 --> 160
    bar [90, 95, 100, 110, 120, 130]
    line [88, 101, 97, 128, 116, 149]
```

#### x-cmd/draw — same source

Same source (use the -beta spelling — draw matches the keyword). draw maps it to its bar/line family, which adds axis labels, units and value readouts.

同一份源码(用 -beta 的写法 —— draw 认的是关键字)。draw 把它落到自己的柱/线家族里,于是多了轴标签、单位与数值读数。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/xyChart.html

### `radar-beta` — Radar chart

雷达图

**One shape over several axes — a profile. Good for "where are the strengths and the gaps".**

一条轮廓铺在若干轴上 —— 一张画像。适合讲「强在哪、弱在哪」。

#### Examples

##### Two teams, five axes · 两个团队,五根轴

A profile rather than a ranking. Overlap means "these two teams are alike".

是画像不是排名。两条轮廓重叠意味着「这两个团队差不多」。

```mermaid
radar-beta
  title Team skills
  axis speed["Speed"], stability["Stability"], ecosystem["Ecosystem"], docs["Docs"], dx["DX"]
  curve platform{8, 9, 7, 6, 8}
  curve product{6, 5, 8, 9, 7}
  max 10
  min 0
```

##### A build, profiled · 一次构建的画像

One shape over several axes — where this build is strong and where it is thin.

一条轮廓铺在若干轴上 —— 这次构建强在哪、薄在哪。

```mermaid
radar-beta
  title Build quality
  axis tests["Test coverage"], speed["Build speed"], deps["Dependency health"], docs["Docs"], rel["Release cadence"]
  curve main{9, 6, 7, 8, 8}
  curve next{5, 9, 6, 4, 6}
  max 10
  min 0
```

#### x-cmd/draw — same source

Same polygon; draw adds multi-series overlays and value labels. Its mermaid translator keeps only the first curve, so a two-team radar shows one team on both sides.

同样的多边形;draw 能叠多条系列并标出数值。但它的 mermaid 翻译只留第一条 curve —— 两个团队的雷达图在 draw 那边只剩一个。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/radar.html

### `quadrantChart` — Quadrant chart

四象限图

**Two axes, four quadrants, items placed in them. For prioritising: impact vs effort, price vs value.**

两根轴、四个象限,东西落在里面。做取舍用:影响力对成本、价格对价值。

#### Examples

##### What to build next · 下一步先做什么

Impact against effort. The quadrant labels do the arguing for you.

影响力对成本。象限里的那几句话替你把架吵完了。

```mermaid
quadrantChart
    title Roadmap candidates
    x-axis Low impact --> High impact
    y-axis High effort --> Low effort
    quadrant-1 Do now
    quadrant-2 Plan it
    quadrant-3 Skip
    quadrant-4 Cheap wins
    Vector search: [0.82, 0.22]
    Offline mode: [0.55, 0.35]
    Redesign settings: [0.24, 0.78]
    Export to PDF: [0.30, 0.62]
    Dark mode: [0.35, 0.88]
    Legacy API v1: [0.12, 0.15]
```

##### Marketing channels: reach vs conversion · 渠道:触达对转化

A positioning problem: which channels deserve more budget.

一个定位问题:哪些渠道值得加预算。

```mermaid
quadrantChart
    title Channels — reach vs conversion
    x-axis Low reach --> High reach
    y-axis Low conversion --> High conversion
    quadrant-1 Scale it
    quadrant-2 Nurture
    quadrant-3 Cut
    quadrant-4 Test more
    Blog SEO: [0.62, 0.71]
    Newsletter: [0.38, 0.84]
    Paid search: [0.78, 0.44]
    Podcasts: [0.31, 0.29]
    Product referrals: [0.18, 0.91]
```

#### x-cmd/draw — same source

Same quadrants; draw lets you colour points and label each one.

同样的象限;draw 能给每个点配色和加标签。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/quadrantChart.html

### `treemap` — Treemap

矩形树图

**Nested rectangles sized by value. Hierarchy and magnitude in one picture.**

大小按数值排的嵌套矩形。一张图里同时看层级与量级。

#### Examples

##### Repository size by directory · 按目录分的仓库体积

Hierarchy and magnitude in one picture — where the bulk of the code actually lives.

层级与量级在一张图里 —— 代码到底长在哪儿。

```mermaid
treemap-beta
"src"
    "render": 420
    "parse": 260
    "client": 180
    "core": 90
"test"
    "unit": 140
    "e2e": 95
"docs": 40
```

#### x-cmd/draw — not in draw yet

draw has no treemap diagram and does not read mermaid treemap source. You can still get a treemap out of draw via the ECharts overlay — but that means writing an ECharts option, not mermaid.

draw 没有 treemap 图种,也不读 mermaid 的 treemap 源码。要在 draw 里画 treemap,只能走 ECharts 覆盖层 —— 那要写 ECharts option,不是 mermaid。

Docs: https://mermaid.js.org/syntax/treemap.html

### `venn-beta` — Venn diagram

韦恩图

**Overlapping sets and what falls in each overlap.**

集合交叠,以及每一块交集里是什么。

#### Examples

##### What makes a feature worth shipping · 一个功能凭什么该做

Three overlapping criteria and the small region where all three meet.

三条交叠的标准,以及三者同时成立的那一小块。

```mermaid
venn-beta
  title What makes a good feature
  set Desirable
  set Feasible
  set Viable
  union Desirable,Feasible["Buildable"]
  union Feasible,Viable["Sustainable"]
  union Desirable,Viable["Marketable"]
  union Desirable,Feasible,Viable["Ship it"]
```

#### x-cmd/draw — not in draw yet

draw has no Venn diagram yet — a real gap for anyone mapping overlapping scopes.

draw 还没有韦恩图 —— 对要画交叠范围的人来说,这是个真缺口。

Docs: https://mermaid.js.org/syntax/venn.html

### `ishikawa` — Fishbone diagram

鱼骨图

**Root cause analysis: branches of causes leading to one effect.**

根因分析:原因分叉指向一个结果。

#### Examples

##### Why is checkout slow? · 结账为什么慢

Root cause analysis: categories of causes branching into one effect.

根因分析:原因分门别类,全都指向同一个结果。

```mermaid
ishikawa-beta
    Slow checkout
    Code
        N+1 queries in the order summary
        Bundle grew to 1.8 MB
    Data
        Cart table missing an index
        Product catalogue not cached
    Infra
        Database instance undersized
        Connection pool exhausted
    Third party
        Payment provider slow to respond
```

#### x-cmd/draw — not in draw yet

draw has no fishbone renderer yet.

draw 还没有鱼骨图渲染器。

Docs: https://mermaid.js.org/syntax/ishikawa.html

## Relation & dependency / 关系与依赖

Tables, classes, requirements, flows between things.

表、类、需求,以及事物之间的流向。

### `erDiagram` — ER diagram

ER 图

**Tables and how they relate: one-to-many, many-to-many, and which key holds the link. The truth of a database.**

表与表之间的关系:一对多、多对多、靠哪把键连着。数据库的真相。

#### Examples

##### A commerce schema · 一套电商的表结构

Tables, keys, and the relationships between them. The picture that goes next to the schema.

表、主键,以及表之间的关系。放在 schema 旁边的那张图。

```mermaid
erDiagram
  CUSTOMER ||--o{ ORDER : places
  ORDER ||--|{ LINE_ITEM : contains
  PRODUCT ||--o{ LINE_ITEM : "appears in"
  CUSTOMER ||--o{ PAYMENT : makes
  ORDER ||--o| SHIPMENT : "shipped as"

  CUSTOMER {
    uuid id PK
    string email
    string name
    timestamptz created_at
  }
  ORDER {
    uuid id PK
    uuid customer_id FK
    string status
    numeric total
    timestamptz placed_at
  }
  LINE_ITEM {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    int quantity
    numeric unit_price
  }
  PRODUCT {
    uuid id PK
    string sku
    string title
    numeric price
  }
  PAYMENT {
    uuid id PK
    uuid order_id FK
    string provider_ref
    numeric amount
  }
  SHIPMENT {
    uuid id PK
    uuid order_id FK
    string carrier
    string tracking_no
  }
```

##### Multi-tenant schema · 多租户的表结构

Tenants on the row, and every table that hangs off a tenant. The picture that keeps a shared-database design honest.

租户在同一张表里,以及每一张挂在租户下的表。让共享库设计保持诚实的那张图。

```mermaid
erDiagram
  TENANT ||--o{ PROJECT : owns
  TENANT ||--o{ USER : employs
  PROJECT ||--o{ TASK : contains
  PROJECT ||--o{ API_KEY : issues
  USER ||--o{ COMMENT : writes
  TASK ||--o{ COMMENT : discussed in
  TENANT ||--o{ AUDIT_LOG : records

  TENANT {
    uuid id PK
    string slug
    string plan
    timestamptz created_at
  }
  PROJECT {
    uuid id PK
    uuid tenant_id FK
    string name
  }
  USER {
    uuid id PK
    uuid tenant_id FK
    string email
    string role
  }
  TASK {
    uuid id PK
    uuid project_id FK
    string title
    string state
  }
  API_KEY {
    uuid id PK
    uuid project_id FK
    string prefix
    string hash
  }
  COMMENT {
    uuid id PK
    uuid task_id FK
    uuid user_id FK
    string body
  }
  AUDIT_LOG {
    uuid id PK
    uuid tenant_id FK
    string action
    jsonb payload
  }
```

##### Orders, inventory and payment · 订单、库存与支付

Three concerns, one transaction. Where the foreign keys live tells you where the coupling is.

三块关注点,一个事务。外键落在哪儿,耦合就在哪儿。

```mermaid
erDiagram
  WAREHOUSE ||--o{ STOCK : holds
  PRODUCT ||--o{ STOCK : stocked as
  ORDER ||--|{ ORDER_LINE : contains
  PRODUCT ||--o{ ORDER_LINE : "ordered as"
  ORDER ||--o| PAYMENT : "settled by"
  ORDER ||--o{ RESERVATION : reserves
  STOCK ||--o{ RESERVATION : "reserved in"

  WAREHOUSE {
    uuid id PK
    string code
    string region
  }
  STOCK {
    uuid id PK
    uuid warehouse_id FK
    uuid product_id FK
    int on_hand
    int reserved
  }
  PRODUCT {
    uuid id PK
    string sku
    numeric unit_cost
  }
  ORDER {
    uuid id PK
    string number
    string status
  }
  ORDER_LINE {
    uuid id PK
    uuid order_id FK
    uuid product_id FK
    int quantity
  }
  PAYMENT {
    uuid id PK
    uuid order_id FK
    string state
    numeric amount
  }
  RESERVATION {
    uuid id PK
    uuid order_id FK
    uuid stock_id FK
    int quantity
  }
```

#### x-cmd/draw — same source

Same source. draw's ERD engine routes relationships by foreign key instead of guessing, and it no longer runs a line around the whole canvas to reach one table.

同一份源码。draw 的 ERD 引擎按外键关系布线,不再靠猜;也不会为了一张表绕整张画布一圈。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/entityRelationshipDiagram.html

### `classDiagram` — Class diagram

类图

**Types, their members, and how they inherit, compose and depend on each other.**

类型、成员,以及它们之间的继承、组合与依赖。

#### Examples

##### An order domain model · 订单的领域模型

Types, their members, and how they compose. The model you argue about in design review.

类型、成员,以及它们怎么组合。设计评审里争论的那张图。

```mermaid
classDiagram
  class Order {
    +UUID id
    +OrderStatus status
    +Money total
    +addLine(item) void
    +confirm() void
    +cancel() void
  }
  class OrderLine {
    +UUID productId
    +int quantity
    +Money unitPrice
  }
  class Customer {
    +UUID id
    +String email
    +String name
  }
  class Money {
    +int minorUnits
    +String currency
    +add(other) Money
  }
  class OrderStatus {
    <<enumeration>>
    DRAFT
    PLACED
    PAID
    SHIPPED
    CANCELLED
  }
  class Payment {
    +String providerRef
    +PaymentState state
  }

  Order "1" *-- "1..*" OrderLine
  Order "1" *-- "1" Money
  Order "1" --> "1" OrderStatus
  Order "0..1" o-- "0..1" Payment
  Customer "1" --> "0..*" Order
```

##### A plugin system · 一套插件系统

Inheritance and interfaces in one picture — the extension point and the contract it must honour.

继承与接口在一张图里 —— 扩展点,以及它必须遵守的契约。

```mermaid
classDiagram
  class Plugin {
    <<interface>>
    +name() string
    +activate() void
    +deactivate() void
  }
  class PluginHost {
    +register(plugin) void
    +activateAll() void
    -plugins() List~Plugin~
  }
  class AuthPlugin {
    +name() string
    +activate() void
    +onRequest(req) Response
  }
  class MetricsPlugin {
    +name() string
    +activate() void
    +record(metric) void
  }
  class PluginError {
    +String message
    +retryable
  }

  PluginHost o-- "*" Plugin
  Plugin <|.. AuthPlugin
  Plugin <|.. MetricsPlugin
  Plugin ..> PluginError
```

#### x-cmd/draw — same source

Same relations; draw separates members into compartments and avoids the edge collisions a dense class graph produces.

同样的关系;draw 把成员分区,并避开稠密类图常见的连线碰撞。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/classDiagram.html

### `requirementDiagram` — Requirement diagram

需求图

**Requirements, and which risk they mitigate, which goal they verify, which test covers them. Traceability in one picture.**

需求,以及它缓解了哪个风险、验证了哪个目标、被哪个测试覆盖。一张图看清追溯关系。

#### Examples

##### Requirement traceability · 需求追溯

Which requirement a test covers, and which risk it addresses. The picture for a compliance review.

哪个测试覆盖了哪个需求、它缓解了哪个风险。合规评审要的那张图。

```mermaid
requirementDiagram
  requirement req_login {
    id: 1
    text: The system shall authenticate a returning user.
    risk: medium
    verifymethod: test
  }
  requirement req_lockout {
    id: 2
    text: The system shall lock an account after repeated failures.
    risk: high
    verifymethod: test
  }
  requirement req_audit {
    id: 3
    text: The system shall record every authentication attempt.
    risk: low
    verifymethod: inspection
  }

  element test_login {
    type: simulation
  }
  element test_lockout {
    type: simulation
  }
  element design_audit {
    type: document
  }

  test_login - satisfies -> req_login
  test_lockout - satisfies -> req_lockout
  design_audit - satisfies -> req_audit
  req_lockout - verifies -> req_login
```

##### Risks a requirement mitigates · 需求缓解了哪些风险

The other direction of the same graph: from a risk back to what addresses it.

同一张图的另一个方向:从风险回溯到是什么在应对它。

```mermaid
requirementDiagram
  requirement req_ratelimit {
    id: 10
    text: The API shall rate limit by client.
    risk: high
    verifymethod: test
  }
  requirement req_backoff {
    id: 11
    text: Clients shall retry with exponential backoff.
    risk: medium
    verifymethod: test
  }
  requirement req_circuit {
    id: 12
    text: The service shall shed load when the circuit is open.
    risk: high
    verifymethod: test
  }

  element risk_provider {
    type: concern
  }
  element risk_cost {
    type: concern
  }

  req_ratelimit - refines -> risk_provider
  req_backoff - refines -> risk_provider
  req_circuit - refines -> risk_cost
```

#### x-cmd/draw — same source

Same relations; draw adds URL sharing.

同样的关系;draw 多了 URL 分享。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/requirementDiagram.html

### `sankey` — Sankey diagram

桑基图

**Volume flowing between things, and where it leaks. Where users drop out, where energy goes.**

事物之间流动的量,以及它在哪里漏掉。用户在哪一步流失、能量去哪了。

#### Examples

##### Signup funnel · 注册漏斗

Volume flowing between stages, and where it leaks. The shape of the funnel is the message.

量在各阶段之间流动,以及在哪里漏掉。漏斗的形状就是信息。

```mermaid
sankey-beta
  Ads,Visited site,1200
  Search,Visited site,900
  Newsletter,Visited site,300
  Visited site,Signup,620
  Visited site,Bounced,1780
  Signup,Activated,410
  Signup,Never returned,210
  Activated,Paid,120
  Activated,Free tier,290
```

##### Where the energy goes · 能量去哪了

The same shape for physical quantities — throughput, budget, heat. Always ask: what is the unit?

同样的形状用在物理量上 —— 吞吐量、预算、热量。总要问一句:单位是什么?

```mermaid
sankey-beta
  Solar,PV array,1000
  Solar,Inverter losses,60
  Inverter,Home,300
  Inverter,Grid export,540
  Grid import,Home,200
  Home,Heating,380
  Home,Hot water,220
  Home,Devices,140
  Home,Standby losses,120
```

#### x-cmd/draw — same source

Same ribbons (use the -beta spelling — draw matches the keyword). draw can annotate a flow to explain what it is.

同样的色带(用 -beta 的写法 —— draw 认的是关键字)。draw 能在某条流上加标注来解释它。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/sankey.html

### `gitGraph` — Git graph

Git 分支图

**Branches, merges and commits over time. The branch strategy of a repository, drawn.**

分支、合并与提交随时间的变化。把一个仓库的分支策略画出来。

#### Examples

##### Trunk-based with a short-lived feature branch · 主干开发 + 短生命周期特性分支

The branch strategy of a repository, drawn. The picture to put in the contributing guide.

一个仓库的分支策略,画出来。该放进贡献指南的那张图。

```mermaid
gitGraph
  commit id: "initial commit"
  branch develop
  commit id: "add parser"
  checkout main
  commit id: "hotfix release notes"
  merge develop id: "merge develop into main"
  branch feature/login
  commit id: "login screen"
  commit id: "wire the API"
  checkout main
  merge feature/login id: "merge feature"
  checkout develop
  commit id: "docs"
```

##### Release branches cut from main · 从主干切出的发布分支

How a release line is maintained alongside trunk. Useful when you support several versions.

发布线怎么跟主干并行维护。维护多个版本时用得上。

```mermaid
gitGraph
  commit id: "v2.3.0"
  branch release/2.3
  commit id: "backport fix"
  checkout main
  commit id: "v2.4.0"
  branch release/2.4
  commit id: "fix for 2.4"
  checkout main
  merge release/2.4 id: "release 2.4"
  commit id: "v2.5.0"
  merge release/2.3 id: "release 2.3"
```

#### x-cmd/draw — same source

Same branches; draw renders it as a URL you can drop into a contributing guide.

同样的分支;draw 渲染成一个 URL,可以直接放进贡献指南。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/gitgraph.html

### `info` — Info diagram

信息图

**A plain information panel — mermaid's simplest type, used for a legend or a note inside a diagram.**

一块纯信息面板 —— mermaid 最简单的类型,常用来做图例或图里的说明。

#### Examples

##### The info panel · 信息面板

Mermaid's simplest type: a panel that states the version of mermaid doing the drawing.

mermaid 最简单的类型:一块说明「正在画图的是哪个版本的 mermaid」的面板。

```mermaid
info
showInfo
```

#### x-cmd/draw — not in draw yet

draw has no info block; a legend is drawn with the annotation layer instead.

draw 没有信息块;图例是用标注层画的。

### `treeView-beta` — Tree view

树视图

**A tree of nodes with expandable branches — file trees, org charts, taxonomies.**

一棵可展开的节点树 —— 文件树、组织架构、分类体系。

#### Examples

##### A project tree · 一棵项目目录树

File trees, org charts, taxonomies — a nested structure with no edges to cross.

文件树、组织架构、分类体系 —— 嵌套结构,没有连线要交叉。

```mermaid
treeView-beta
├── src/
│   ├── client/
│   │   ├── editor.ts
│   │   └── gallery.ts
│   ├── data/
│   │   ├── diagrams.ts
│   │   └── examples/
│   └── routes/
│       ├── landing.ts
│       └── editor.ts
├── public/
│   └── mermaid/
├── docs/
├── package.json
└── README.md
```

#### x-cmd/draw — different syntax

draw's mindmap engine draws a tree in several radial layouts, which covers most tree-view needs — but it takes its own syntax, not mermaid source.

draw 的导图引擎有几种径向排版,树视图的大部分需求它都能覆盖 —— 但要用它自己的语法,不是 mermaid 源码。

Endpoint: `/draw/mindmap`

Docs: https://mermaid.js.org/syntax/treeView.html

### `railroad-beta` — Railroad diagram

铁路图

**Grammar as a picture: sequences, choices and optional parts. For documenting a syntax.**

把语法画出来:顺序、选择、可选部分。用来写语法说明。

#### Examples

##### An expression grammar · 一套表达式文法

Mermaid's own intermediate representation, where every construct is written out. Full control over the shape.

mermaid 自己的中间表示,每个构造都写出来。形状完全可控。

```mermaid
railroad-beta
title Expression Grammar

expression = sequence(
    nonterminal("term"),
    zeroOrMore(sequence(
        choice(terminal("+"), terminal("-")),
        nonterminal("term")
    ))
) ;
term = sequence(
    nonterminal("factor"),
    zeroOrMore(sequence(
        choice(terminal("*"), terminal("/")),
        nonterminal("factor")
    ))
) ;
factor = choice(
    nonterminal("number"),
    sequence(terminal("("), nonterminal("expression"), terminal(")"))
) ;
number = oneOrMore(nonterminal("digit")) ;
digit = choice(terminal("0"), terminal("1"), terminal("2"), terminal("3"), terminal("4"), terminal("5"), terminal("6"), terminal("7"), terminal("8"), terminal("9")) ;
```

#### x-cmd/draw — not in draw yet

draw has no railroad renderer. A grammar diagram is a real gap.

draw 没有铁路图渲染器。语法图是个真缺口。

Docs: https://mermaid.js.org/syntax/railroad.html

### `railroad-ebnf-beta` — Railroad diagram (EBNF)

铁路图(EBNF)

**Railroad diagram generated from an EBNF grammar.**

由 EBNF 文法生成的铁路图。

#### Examples

##### A JSON grammar in EBNF · 用 EBNF 写的 JSON 文法

The classic use: document a language's syntax so a reader can see it without reading the spec.

经典用法:把一门语言的语法写清楚,读者不看规范也能懂。

```mermaid
railroad-ebnf-beta
title "JSON value"

json = value ;
value = object | array | string | number | "true" | "false" | "null" ;
object = "{" member "}" ;
member = string ":" value ;
array = "[" value "]" ;
string = quoted ;
quoted = '"' { char } '"' ;
char = letter | digit | space ;
letter = "a" | "b" | "c" ;
digit = "0" | "1" | "2" ;
number = int ;
int = digit ;
```

#### x-cmd/draw — not in draw yet

Not in draw yet.

draw 还没有。

Docs: https://mermaid.js.org/syntax/railroad.html

### `railroad-abnf-beta` — Railroad diagram (ABNF)

铁路图(ABNF)

**Railroad diagram generated from an ABNF grammar.**

由 ABNF 文法生成的铁路图。

#### Examples

##### A URL grammar in ABNF · 用 ABNF 写的 URL 文法

The RFC notation variant. Same picture, different grammar on the left.

RFC 那一套记法。同一张图,左边换一种文法。

```mermaid
railroad-abnf-beta
title "URL"

url = scheme "://" host path ;
scheme = ALPHA *( ALPHA / DIGIT / "+" / "-" / "." ) ;
host = label *( "." label ) ;
label = 1*( ALPHA / DIGIT / "-" ) ;
path = *( "/" segment ) ;
segment = 1*( pchar ) ;
pchar = ALPHA / DIGIT / "-" / "." / "_" / "~" ;
```

#### x-cmd/draw — not in draw yet

Not in draw yet.

draw 还没有。

Docs: https://mermaid.js.org/syntax/railroad.html

### `railroad-peg-beta` — Railroad diagram (PEG)

铁路图(PEG)

**Railroad diagram generated from a PEG grammar.**

由 PEG 文法生成的铁路图。

#### Examples

##### A config grammar in PEG · 用 PEG 写的配置文法

Parsing Expression Grammar: ordered choice, repetition, and lookahead — the notation parsers are actually written in.

PEG:有序选择、重复与前瞻 —— 解析器真正在写的那种记法。

```mermaid
railroad-peg-beta
title "Config file"

Config <- Entries ;
Entries <- Entry* ;
Entry <- Key "=" Value NEWLINE ;
Key <- Identifier ;
Value <- String / Number / Boolean ;
Identifier <- Letter ( Letter / Digit )* ;
Letter <- "a" / "b" / "c" / "z" / "_" ;
Digit <- "0" / "1" / "2" / "3" / "9" ;
String <- '"' char* '"' ;
Number <- "-"? Digits ("." Digits)? ;
Digits <- Digit+ ;
Boolean <- "true" / "false" ;
```

#### x-cmd/draw — not in draw yet

Not in draw yet.

draw 还没有。

Docs: https://mermaid.js.org/syntax/railroad.html

## Thinking & framing / 思考与表达

Maps, strategic landscape, decision frameworks.

知识结构、战略格局、决策框架。

### `mindmap` — Mindmap

思维导图

**One idea branching into everything related to it. Brainstorms, study notes, structure discovery.**

一个想法分叉出所有相关的东西。头脑风暴、学习笔记、梳理结构。

#### Examples

##### A topic broken down · 把一个主题拆开

One idea branching into everything you know about it. Notes, brainstorms, syllabus maps.

一个想法分叉出你关于它知道的一切。笔记、头脑风暴、课程提纲。

```mermaid
mindmap
  root((Distributed systems))
    Consistency
      Strong
      Eventual
      Read-your-writes
    Consensus
      Paxos
      Raft
      Byzantine
    Partition tolerance
      CAP
      Quorum
    Failure modes
      Crash
      Byzantine
      Slow
```

##### An on-call checklist · 一份值班清单

A checklist as a tree — the shape you actually want when you are panicking at 3am.

清单画成一棵树 —— 凌晨三点手忙脚乱时,你真正想要的就是这个形状。

```mermaid
mindmap
  root((Alert fired))
    Triage
      Is it still firing?
      Who is affected?
      Is it a known issue?
    Mitigate
      Roll back
      Scale up
      Enable feature flag
    Communicate
      Update status page
      Notify the team
    Follow up
      Write the review
      Add a test
      Open a ticket
```

#### x-cmd/draw — same source

Same source; draw's mindmap has radial, tree and capsule layouts, and node styling a plain mermaid mindmap cannot do.

同一份源码;draw 的导图有径向、树形、胶囊几种排版,节点样式也是 mermaid 导图做不到的。

Endpoint: `/draw/mermaid`

Docs: https://mermaid.js.org/syntax/mindmap.html

### `wardley` — Wardley map

沃德利地图

**Strategic landscape: evolution on one axis, control on the other, you marked on the map. Where to build vs where to buy.**

战略格局:一根轴是演进,一根轴是控制,你在图上标出自己。自建还是采购,一看便知。

#### Examples

##### Build or buy, mapped · 自建还是采购,画在图上

Evolution on one axis, control on the other. Where you sit says what you should do.

一根轴是演进,一根轴是控制。你在图上的位置决定了该做什么。

```mermaid
wardley-beta
title Where we should build

anchor Our product [0.86, 0.55]
component Search [0.72, 0.42]
component Recommender [0.62, 0.38]
component Billing [0.80, 0.72]
component Vector store [0.45, 0.80]
component Auth [0.38, 0.62]

Our product -> Search
Our product -> Recommender
Our product -> Billing
Recommender -> Vector store
Our product -> Auth

evolve Vector store 0.91
evolve Auth 0.74
evolve Billing 0.31

note "Billing is a commodity — buy it" [0.62, 0.85]
```

#### x-cmd/draw — not in draw yet

draw has no Wardley map renderer yet.

draw 还没有沃德利地图渲染器。

Docs: https://mermaid.js.org/syntax/wardley.html

### `cynefin` — Cynefin framework

Cynefin 框架

**Decide by context: complicated, complex, chaotic, obvious. A decision framework, not a process.**

按情境决策:繁杂、复杂、混乱、清晰。是一个决策框架,不是流程。

#### Examples

##### Which kind of problem is this? · 这是哪一类问题

A decision framework, not a process: known causes get a fix, unclear causes get an experiment.

是一个决策框架,不是流程:原因明确的套用做法,原因不明的先做实验。

```mermaid
cynefin-beta
  title Incident response

  complex
    "Investigate root cause"
    "Run a chaos experiment"

  complicated
    "Analyse performance data"
    "Ask the domain expert"

  clear
    "Restart the service"
    "Apply the known fix"

  chaotic
    "Page the on-call immediately"

  confusion
    "Unknown failure mode — stop and think"
```

#### x-cmd/draw — not in draw yet

draw has no Cynefin renderer yet.

draw 还没有 Cynefin 渲染器。

Docs: https://mermaid.js.org/syntax/cynefin.html
