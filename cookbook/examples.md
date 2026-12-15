<!-- 本文件由 scripts/gen.mjs 生成 —— 别手改,改 data/ 里的 JSON -->
# All examples

72 working examples across 37 diagram types. Every one of them parses under mermaid v12.4.1.

## Flow & structure / 流程与结构

### Flowchart · 流程图 (`graph`)

#### CI/CD pipeline with a quality gate · 带质量门的 CI/CD 流水线

The pipeline everyone has: build, test, gate, deploy — and what happens when the gate fails.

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

#### Login and session handling · 登录与会话处理

What happens after the user hits "sign in" — including the paths most diagrams forget.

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

#### Order and payment, with a subgraph per service · 订单与支付:每个服务一个子图

How subgraphs read: each box is a service boundary, and the arrows cross between them.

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

#### Retry, backoff and circuit breaker · 重试、退避与熔断

The pattern behind every flaky integration — and the part where a naive retry makes things worse.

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

#### Nightly ETL with a data quality gate · 带数据质量门的每夜 ETL

A data pipeline, drawn so that the "what if the data is bad" branch is as visible as the happy path.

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

### Flowchart (ELK layout) · 流程图(ELK 布局) (`flowchart-elk`)

#### The same pipeline, laid out by ELK · 同一条流水线,换 ELK 排版

Identical source, different layout engine. Compare the two renders side by side to see what the layout choice buys.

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

### Sequence diagram · 时序图 (`sequenceDiagram`)

#### OAuth 2.0 authorization code flow · OAuth 2.0 授权码流程

The flow everyone implements and nobody draws. Six parties, one redirect, two tokens.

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

#### One HTTP request, end to end · 一次 HTTP 请求的完整链路

What actually happens between "GET /users/42" and the bytes on screen — including the parts outside your code.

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

#### A database transaction with row locking · 带行锁的数据库事务

Two writers, one row, and what the second one has to wait for. The clearest way to explain a deadlock.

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

#### Queue-based async processing · 基于队列的异步处理

What the producer does not wait for, and what happens when the consumer fails.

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

#### Saga: a distributed transaction with compensation · Saga:带补偿的分布式事务

Three services, one business operation, and the undo path when the last step fails.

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

### State diagram · 状态图 (`stateDiagram`)

#### Order lifecycle · 订单生命周期

Every state an order can be in, and what moves it. The picture to paste into a ticket when someone asks "where is my order".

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

#### Support ticket lifecycle · 工单生命周期

A ticket with escalation, reassignment and a "waiting on customer" state that is easy to forget.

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

#### CI pipeline states · CI 流水线状态

Where a build can be — including flaky, which is the state nobody models but everybody has.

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

#### Session and token states · 会话与令牌状态

Access token, refresh token, and the window where a user is neither signed in nor signed out.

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

### C4 diagram · C4 图 (`C4Context`)

#### System context: who uses this and what it talks to · 系统上下文:谁在用、它跟谁说话

The zoom level to start at: one box for your system, boxes for everything around it.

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

#### Container view: the deployable pieces · 容器视图:可部署的那几块

Zoom in one level: which processes and stores make up the system, and what talks to what.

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

#### Deployment view: what runs where · 部署视图:什么跑在哪里

Which nodes, which regions, which data stores — the picture for an on-call handover.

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

### Architecture diagram (beta) · 架构图(beta) (`architecture`)

#### Services in groups, with icons · 分组的服务架构,带图标

The architecture diagram type mermaid added most recently: groups, service icons, and edges between them.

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

### Block diagram · 块图 (`block`)

#### Audio signal chain · 音频信号链

Blocks in a row with the signal flowing left to right — a system block diagram.

```mermaid
block-beta
  columns 1
  mic(("Microphone")) --> preamp["Pre-amp"] --> filter["Low-pass filter"] --> adc["ADC 24-bit"] --> dsp["DSP"] --> usb[("USB out")]
```

#### Layered system, one column per layer · 分层系统,一层一列

When the layers are the point: columns give each layer its own column, so the vertical flow is obvious.

```mermaid
block-beta
  columns 1
  ui["Web UI"] --> rest["REST handlers"] --> orders["Order service"] --> pg[("Postgres")]
  mobile["Mobile app"] --> graphql["GraphQL resolver"] --> billing["Billing service"] --> redis[("Redis")]
```

### Packet diagram · 数据包图 (`packet`)

#### TCP header, bit by bit · TCP 头部,逐比特

The classic use: a wire format, field by field, with the bit ranges.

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

#### A custom binary message · 自定义二进制报文

Your own protocol: magic bytes, version, length, then a typed payload.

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

### Use case diagram · 用例图 (`usecase`)

#### Checkout use cases · 下单用例

Actors, the system boundary, and what each actor wants from it.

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

#### Admin console use cases · 管理后台用例

A second system boundary in the same picture — comparing what customers and staff can do.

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

### Swimlane diagram · 泳道图 (`swimlane`)

#### Expense approval across three teams · 跨三个团队的报销审批

Who does what across a whole process. The handoffs between teams are the whole point.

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

#### Incident response · 事故响应

A time-critical process split by role — the diagram that belongs in an on-call runbook.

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

### Agent flow · Agent 流程 (`agentflow`)

#### A review agent and the tools it uses · 一个代码评审 agent 与它用的工具

Mermaid's newest diagram type: agents, the tools they call, and the decisions they make.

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

### Event modeling · 事件建模 (`eventmodeling`)

#### Event modeling: cart to order · 事件建模:从购物车到订单

Commands, events and read models as separate lanes — the vocabulary of event-driven design.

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

### Kanban diagram · 看板图 (`kanban`)

#### A sprint board · 一块迭代看板

Work items across columns. Useful in a README when you want to show the shape of the work, not the numbers.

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

#### A support triage board · 一块支持分诊看板

Incoming issues sorted by urgency rather than by type — the board most support teams actually run.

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

## Time & rhythm / 时间与节奏

### Gantt chart · 甘特图 (`gantt`)

#### Release plan with dependencies · 带依赖的发布计划

Work laid on a calendar, with the tasks that block other tasks written as dependencies.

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

#### New hire onboarding · 新人入职计划

A plan whose audience is a person, not a team — the shape is the message.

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

#### A phased migration · 分阶段的迁移

How a migration is cut over in slices, with the cutover itself as a milestone.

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

### Timeline · 时间线 (`timeline`)

#### Release history · 发版历史

One axis, dated events. The shape of a product's life at a glance.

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

#### Incident timeline · 事故时间线

The format every postmortem uses: when it started, when you noticed, when it ended.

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

### User journey · 用户旅程 (`journey`)

#### Signup journey, with the dip · 注册旅程,以及那个低谷

Satisfaction per step. The dip is the point — it says exactly where to fix the product.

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

#### Getting help from support · 找客服求助

The support experience as the customer sees it — the handover is usually where the score drops.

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

## Data & comparison / 数据与比较

### Pie chart · 饼图 (`pie`)

#### Where the traffic comes from · 流量来自哪里

One whole, split into a handful of parts. The classic case where a pie is the right answer.

```mermaid
pie title Where the traffic comes from
  "Search" : 4200
  "Direct" : 3100
  "Social" : 1500
  "Referral" : 900
  "Newsletter" : 400
```

#### An error budget, spent · 错误预算花掉了多少

Budget, spent, and what is left — the shape of an SRE conversation.

```mermaid
pie title Error budget for March
  "Spent on incidents" : 62
  "Spent on deploys" : 18
  "Still available" : 20
```

#### Codebase by language · 代码库的语言构成

The picture that settles the "which language is this repo in" question.

```mermaid
pie title Lines of code by language
  "TypeScript" : 48210
  "Go" : 23120
  "Shell" : 6180
  "SQL" : 3940
  "Other" : 2110
```

### XY chart · XY 图 (`xychart`)

#### Latency over a day · 一天的延迟曲线

A number that moves over time. Bars and lines on one axis so you can see both level and trend.

```mermaid
xychart-beta
    title "p99 latency by hour (ms)"
    x-axis [00, 02, 04, 06, 08, 10, 12, 14, 16, 18, 20, 22]
    y-axis "Milliseconds" 0 --> 900
    line [120, 110, 105, 140, 320, 780, 840, 610, 480, 390, 260, 180]
    bar [40, 38, 36, 45, 120, 300, 340, 240, 190, 150, 90, 60]
```

#### Signups per week · 每周注册数

A trend you would otherwise put in a spreadsheet and paste as an image.

```mermaid
xychart-beta
    title "New signups per week"
    x-axis [W1, W2, W3, W4, W5, W6, W7, W8]
    y-axis "Signups" 0 --> 900
    bar [120, 180, 240, 310, 420, 380, 610, 720]
```

#### Budget vs actual · 预算对实际

Two series on one axis: the gap between them is the whole message.

```mermaid
xychart-beta
    title "Cloud spend — budget vs actual (k$)"
    x-axis [Jan, Feb, Mar, Apr, May, Jun]
    y-axis "Thousands" 0 --> 160
    bar [90, 95, 100, 110, 120, 130]
    line [88, 101, 97, 128, 116, 149]
```

### Radar chart · 雷达图 (`radar-beta`)

#### Two teams, five axes · 两个团队,五根轴

A profile rather than a ranking. Overlap means "these two teams are alike".

```mermaid
radar-beta
  title Team skills
  axis speed["Speed"], stability["Stability"], ecosystem["Ecosystem"], docs["Docs"], dx["DX"]
  curve platform{8, 9, 7, 6, 8}
  curve product{6, 5, 8, 9, 7}
  max 10
  min 0
```

#### A build, profiled · 一次构建的画像

One shape over several axes — where this build is strong and where it is thin.

```mermaid
radar-beta
  title Build quality
  axis tests["Test coverage"], speed["Build speed"], deps["Dependency health"], docs["Docs"], rel["Release cadence"]
  curve main{9, 6, 7, 8, 8}
  curve next{5, 9, 6, 4, 6}
  max 10
  min 0
```

### Quadrant chart · 四象限图 (`quadrantChart`)

#### What to build next · 下一步先做什么

Impact against effort. The quadrant labels do the arguing for you.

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

#### Marketing channels: reach vs conversion · 渠道:触达对转化

A positioning problem: which channels deserve more budget.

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

### Treemap · 矩形树图 (`treemap`)

#### Repository size by directory · 按目录分的仓库体积

Hierarchy and magnitude in one picture — where the bulk of the code actually lives.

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

### Venn diagram · 韦恩图 (`venn-beta`)

#### What makes a feature worth shipping · 一个功能凭什么该做

Three overlapping criteria and the small region where all three meet.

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

### Fishbone diagram · 鱼骨图 (`ishikawa`)

#### Why is checkout slow? · 结账为什么慢

Root cause analysis: categories of causes branching into one effect.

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

## Relation & dependency / 关系与依赖

### ER diagram · ER 图 (`erDiagram`)

#### A commerce schema · 一套电商的表结构

Tables, keys, and the relationships between them. The picture that goes next to the schema.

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

#### Multi-tenant schema · 多租户的表结构

Tenants on the row, and every table that hangs off a tenant. The picture that keeps a shared-database design honest.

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

#### Orders, inventory and payment · 订单、库存与支付

Three concerns, one transaction. Where the foreign keys live tells you where the coupling is.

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

### Class diagram · 类图 (`classDiagram`)

#### An order domain model · 订单的领域模型

Types, their members, and how they compose. The model you argue about in design review.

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

#### A plugin system · 一套插件系统

Inheritance and interfaces in one picture — the extension point and the contract it must honour.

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

### Requirement diagram · 需求图 (`requirementDiagram`)

#### Requirement traceability · 需求追溯

Which requirement a test covers, and which risk it addresses. The picture for a compliance review.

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

#### Risks a requirement mitigates · 需求缓解了哪些风险

The other direction of the same graph: from a risk back to what addresses it.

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

### Sankey diagram · 桑基图 (`sankey`)

#### Signup funnel · 注册漏斗

Volume flowing between stages, and where it leaks. The shape of the funnel is the message.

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

#### Where the energy goes · 能量去哪了

The same shape for physical quantities — throughput, budget, heat. Always ask: what is the unit?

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

### Git graph · Git 分支图 (`gitGraph`)

#### Trunk-based with a short-lived feature branch · 主干开发 + 短生命周期特性分支

The branch strategy of a repository, drawn. The picture to put in the contributing guide.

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

#### Release branches cut from main · 从主干切出的发布分支

How a release line is maintained alongside trunk. Useful when you support several versions.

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

### Info diagram · 信息图 (`info`)

#### The info panel · 信息面板

Mermaid's simplest type: a panel that states the version of mermaid doing the drawing.

```mermaid
info
showInfo
```

### Tree view · 树视图 (`treeView-beta`)

#### A project tree · 一棵项目目录树

File trees, org charts, taxonomies — a nested structure with no edges to cross.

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

### Railroad diagram · 铁路图 (`railroad-beta`)

#### An expression grammar · 一套表达式文法

Mermaid's own intermediate representation, where every construct is written out. Full control over the shape.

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

### Railroad diagram (EBNF) · 铁路图(EBNF) (`railroad-ebnf-beta`)

#### A JSON grammar in EBNF · 用 EBNF 写的 JSON 文法

The classic use: document a language's syntax so a reader can see it without reading the spec.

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

### Railroad diagram (ABNF) · 铁路图(ABNF) (`railroad-abnf-beta`)

#### A URL grammar in ABNF · 用 ABNF 写的 URL 文法

The RFC notation variant. Same picture, different grammar on the left.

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

### Railroad diagram (PEG) · 铁路图(PEG) (`railroad-peg-beta`)

#### A config grammar in PEG · 用 PEG 写的配置文法

Parsing Expression Grammar: ordered choice, repetition, and lookahead — the notation parsers are actually written in.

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

## Thinking & framing / 思考与表达

### Mindmap · 思维导图 (`mindmap`)

#### A topic broken down · 把一个主题拆开

One idea branching into everything you know about it. Notes, brainstorms, syllabus maps.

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

#### An on-call checklist · 一份值班清单

A checklist as a tree — the shape you actually want when you are panicking at 3am.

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

### Wardley map · 沃德利地图 (`wardley`)

#### Build or buy, mapped · 自建还是采购,画在图上

Evolution on one axis, control on the other. Where you sit says what you should do.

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

### Cynefin framework · Cynefin 框架 (`cynefin`)

#### Which kind of problem is this? · 这是哪一类问题

A decision framework, not a process: known causes get a fix, unclear causes get an experiment.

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
