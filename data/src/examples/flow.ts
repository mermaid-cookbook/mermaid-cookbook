// 流程与结构这一族的样例。
//
// 挑例子的规矩:场景要真、图要能直接用、每张都要能看出「这种图适合讲什么」。
// 写法上有一个硬约束:draw 的 /draw/mermaid 按**首关键字**分派,
// 而它认的是 -beta 那套拼写(sankey-beta / xychart-beta / radar-beta / block-beta / packet-beta),
// 所以这几族统一写 -beta —— mermaid v12 两种都收,draw 只收一种。
import type { Example } from '../types.js';

export const FLOW_EXAMPLES: Example[] = [
  // ── 流程图 ────────────────────────────────────────────────────────────────
  {
    id: 'flow-cicd-pipeline',
    diagram: 'flowchart-v2',
    title: { en: 'CI/CD pipeline with a quality gate', zh: '带质量门的 CI/CD 流水线' },
    intent: {
      en: 'The pipeline everyone has: build, test, gate, deploy — and what happens when the gate fails.',
      zh: '人人都有的那条流水线:构建、测试、卡口、发布 —— 以及卡口不过会怎样。',
    },
    tags: ['ci-cd', 'devops', 'decision'],
    src: `flowchart LR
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
  rollback --> build`,
  },
  {
    id: 'flow-login-auth',
    diagram: 'flowchart-v2',
    title: { en: 'Login and session handling', zh: '登录与会话处理' },
    intent: {
      en: 'What happens after the user hits "sign in" — including the paths most diagrams forget.',
      zh: '用户点下「登录」之后发生什么 —— 包括大多数图会忘掉的那些分支。',
    },
    tags: ['auth', 'security', 'decision'],
    src: `flowchart TD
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
  token --> audit[Write audit log] --> done([Signed in])`,
  },
  {
    id: 'flow-order-payment',
    diagram: 'flowchart-v2',
    title: { en: 'Order and payment, with a subgraph per service', zh: '订单与支付:每个服务一个子图' },
    intent: {
      en: 'How subgraphs read: each box is a service boundary, and the arrows cross between them.',
      zh: '子图怎么读:每个框是一个服务边界,箭头跨过去就是在跨服务。',
    },
    tags: ['order', 'microservice', 'subgraph'],
    src: `flowchart TD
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
  ps -->|declined| cancel`,
  },
  {
    id: 'flow-retry-backoff',
    diagram: 'flowchart-v2',
    title: { en: 'Retry, backoff and circuit breaker', zh: '重试、退避与熔断' },
    intent: {
      en: 'The pattern behind every flaky integration — and the part where a naive retry makes things worse.',
      zh: '每一次不稳定的对接背后都是这个模式 —— 以及天真重试会让情况更糟的那一段。',
    },
    tags: ['resilience', 'distributed', 'decision'],
    src: `flowchart LR
  invoke[Call downstream] --> ok{"Succeeded?"}
  ok -->|yes| done([Return result])
  ok -->|no| breaker{"Circuit open?"}
  breaker -->|yes| fast[Fail fast]
  breaker -->|no| count{"Retry count < limit?"}
  count -->|no| done2(["Give up & alert"])
  count -->|yes| wait[Wait: backoff with jitter]
  wait --> invoke
  ok -.->|errors climbing| trip[Trip breaker]
  trip -.-> breaker`,
  },
  {
    id: 'flow-etl-pipeline',
    diagram: 'flowchart-v2',
    title: { en: 'Nightly ETL with a data quality gate', zh: '带数据质量门的每夜 ETL' },
    intent: {
      en: 'A data pipeline, drawn so that the "what if the data is bad" branch is as visible as the happy path.',
      zh: '一条数据流水线,画得让「数据坏了怎么办」那条分支和主干一样显眼。',
    },
    tags: ['data', 'etl', 'decision'],
    src: `flowchart TD
  extract[Extract from source DB] --> transform[Transform & dedupe]
  transform --> load[Load into warehouse]
  load --> check{"Row count within 5% of yesterday?"}
  check -->|yes| publish[Publish dashboard]
  check -->|no| quarantine[Quarantine batch]
  quarantine --> page[Page the on-call]
  page -.-> back[Re-run from raw snapshot]
  back --> transform`,
  },
  {
    id: 'flow-elk-layout',
    diagram: 'flowchart-elk',
    title: { en: 'The same pipeline, laid out by ELK', zh: '同一条流水线,换 ELK 排版' },
    intent: {
      en: 'Identical source, different layout engine. Compare the two renders side by side to see what the layout choice buys.',
      zh: '源码一模一样,只换了排版引擎。把两张渲染图并排看,就知道布局引擎的选择值在哪。',
    },
    tags: ['layout', 'flowchart'],
    src: `flowchart-elk TD
  a[Ingest] --> b[Normalise]
  b --> c[Enrich]
  c --> d[Validate]
  d --> e[Store]
  e --> f[Serve]
  b -.->|bad row| q[Dead letter]
  c -.->|unknown key| q
  d -.->|schema drift| q`,
  },

  // ── 时序图 ────────────────────────────────────────────────────────────────
  {
    id: 'seq-oauth-authorization-code',
    diagram: 'sequence',
    title: { en: 'OAuth 2.0 authorization code flow', zh: 'OAuth 2.0 授权码流程' },
    intent: {
      en: 'The flow everyone implements and nobody draws. Six parties, one redirect, two tokens.',
      zh: '人人都实现、却没人画的那条流程。六个角色,一次跳转,两个令牌。',
    },
    tags: ['auth', 'oauth', 'api'],
    src: `sequenceDiagram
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
  A-->>B: Render dashboard`,
  },
  {
    id: 'seq-http-request',
    diagram: 'sequence',
    title: { en: 'One HTTP request, end to end', zh: '一次 HTTP 请求的完整链路' },
    intent: {
      en: 'What actually happens between "GET /users/42" and the bytes on screen — including the parts outside your code.',
      zh: '从「GET /users/42」到屏幕上的字节之间到底发生了什么 —— 包括你代码之外的那部分。',
    },
    tags: ['http', 'api', 'infra'],
    src: `sequenceDiagram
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
  Note over E,C: Total: 180ms — 140ms of it was the database`,
  },
  {
    id: 'seq-db-transaction',
    diagram: 'sequence',
    title: { en: 'A database transaction with row locking', zh: '带行锁的数据库事务' },
    intent: {
      en: 'Two writers, one row, and what the second one has to wait for. The clearest way to explain a deadlock.',
      zh: '两个写者、一行数据,以及第二个要等多久。解释死锁最清楚的方式。',
    },
    tags: ['database', 'concurrency', 'transaction'],
    src: `sequenceDiagram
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
  B->>DB: COMMIT`,
  },
  {
    id: 'seq-queue-async',
    diagram: 'sequence',
    title: { en: 'Queue-based async processing', zh: '基于队列的异步处理' },
    intent: {
      en: 'What the producer does not wait for, and what happens when the consumer fails.',
      zh: '生产方没有等待的那部分,以及消费者失败时会发生什么。',
    },
    tags: ['queue', 'async', 'kafka'],
    src: `sequenceDiagram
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
  C2-->>Q: commit offset`,
  },
  {
    id: 'seq-saga-compensation',
    diagram: 'sequence',
    title: { en: 'Saga: a distributed transaction with compensation', zh: 'Saga:带补偿的分布式事务' },
    intent: {
      en: 'Three services, one business operation, and the undo path when the last step fails.',
      zh: '三个服务、一个业务动作,以及最后一步失败时的回滚路径。',
    },
    tags: ['distributed', 'saga', 'transaction'],
    src: `sequenceDiagram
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
  end`,
  },

  // ── 状态图 ────────────────────────────────────────────────────────────────
  {
    id: 'state-order-lifecycle',
    diagram: 'stateDiagram',
    title: { en: 'Order lifecycle', zh: '订单生命周期' },
    intent: {
      en: 'Every state an order can be in, and what moves it. The picture to paste into a ticket when someone asks "where is my order".',
      zh: '订单能处在哪些状态、什么让它迁移。有人问「我订单到哪了」时,贴这张图。',
    },
    tags: ['order', 'state', 'lifecycle'],
    src: `stateDiagram-v2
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
  Delivered --> [*]`,
  },
  {
    id: 'state-ticket-lifecycle',
    diagram: 'stateDiagram',
    title: { en: 'Support ticket lifecycle', zh: '工单生命周期' },
    intent: {
      en: 'A ticket with escalation, reassignment and a "waiting on customer" state that is easy to forget.',
      zh: '一张带升级、转派,以及一个容易忘掉的「等客户回复」状态的工单。',
    },
    tags: ['support', 'state', 'workflow'],
    src: `stateDiagram-v2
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
  Closed --> [*]`,
  },
  {
    id: 'state-ci-pipeline',
    diagram: 'stateDiagram',
    title: { en: 'CI pipeline states', zh: 'CI 流水线状态' },
    intent: {
      en: 'Where a build can be — including flaky, which is the state nobody models but everybody has.',
      zh: '一次构建能处在哪些状态 —— 包括 flaky,那个谁都不建模、却人人都有的状态。',
    },
    tags: ['ci-cd', 'state', 'devops'],
    src: `stateDiagram-v2
  [*] --> Queued
  Queued --> Running: runner picked up
  Running --> Succeeded: all checks green
  Running --> Failed: a check failed
  Running --> Flaky: retried and passed
  Flaky --> Quarantined: flake detected
  Quarantined --> Running: re-run requested
  Failed --> Running: re-run requested
  Succeeded --> [*]
  Quarantined --> [*]`,
  },
  {
    id: 'state-session',
    diagram: 'stateDiagram',
    title: { en: 'Session and token states', zh: '会话与令牌状态' },
    intent: {
      en: 'Access token, refresh token, and the window where a user is neither signed in nor signed out.',
      zh: '访问令牌、刷新令牌,以及用户既没登录也没登出的那段时间。',
    },
    tags: ['auth', 'state', 'security'],
    src: `stateDiagram-v2
  [*] --> Anonymous
  Anonymous --> Authenticating: submit credentials
  Authenticating --> Authenticated: token issued
  Authenticating --> Anonymous: invalid
  Authenticated --> Refreshing: access token expired
  Refreshing --> Authenticated: new tokens
  Refreshing --> Anonymous: refresh token rejected
  Authenticated --> Anonymous: sign out
  Authenticated --> [*]`,
  },

  // ── C4 ───────────────────────────────────────────────────────────────────
  {
    id: 'c4-context',
    diagram: 'c4',
    title: { en: 'System context: who uses this and what it talks to', zh: '系统上下文:谁在用、它跟谁说话' },
    intent: {
      en: 'The zoom level to start at: one box for your system, boxes for everything around it.',
      zh: '该从哪个缩放级别开始:你的系统一个框,周围的每个东西一个框。',
    },
    tags: ['architecture', 'c4', 'overview'],
    src: `C4Context
  title System Context for E-commerce

  Person(customer, "Customer", "Browses the catalogue and places orders")
  Person(operator, "Support agent", "Handles refunds and complaints")
  System(shop, "E-commerce platform", "Takes orders and takes payment")
  System_Ext(payment, "Payment provider", "Authorises cards")
  System_Ext(email, "Email provider", "Delivers order confirmations")

  Rel(customer, shop, "Buys from", "HTTPS")
  Rel(operator, shop, "Manages orders in", "HTTPS")
  Rel(shop, payment, "Charges the card", "HTTPS")
  Rel(shop, email, "Sends confirmations", "HTTPS")`,
  },
  {
    id: 'c4-container',
    diagram: 'c4',
    title: { en: 'Container view: the deployable pieces', zh: '容器视图:可部署的那几块' },
    intent: {
      en: 'Zoom in one level: which processes and stores make up the system, and what talks to what.',
      zh: '往里缩一级:系统由哪些进程和存储组成,它们之间怎么通信。',
    },
    tags: ['architecture', 'c4', 'service'],
    src: `C4Container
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
  Rel(api, worker, "Publishes order events", "Kafka")`,
  },
  {
    id: 'c4-deployment',
    diagram: 'c4',
    title: { en: 'Deployment view: what runs where', zh: '部署视图:什么跑在哪里' },
    intent: {
      en: 'Which nodes, which regions, which data stores — the picture for an on-call handover.',
      zh: '哪些节点、哪些区域、哪些存储 —— 值班交接时的那张图。',
    },
    tags: ['architecture', 'c4', 'deployment'],
    src: `C4Deployment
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
  Rel(api, replica, "Reads reports", "SQL")`,
  },

  // ── 架构图(beta) ─────────────────────────────────────────────────────────
  {
    id: 'arch-service-groups',
    diagram: 'architecture',
    title: { en: 'Services in groups, with icons', zh: '分组的服务架构,带图标' },
    intent: {
      en: 'The architecture diagram type mermaid added most recently: groups, service icons, and edges between them.',
      zh: 'mermaid 最新加的架构图类型:分组、服务图标,以及组间的连线。',
    },
    tags: ['architecture', 'service', 'groups'],
    src: `architecture-beta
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
  gateway:R --> L:bill`,
  },

  // ── 块图 ─────────────────────────────────────────────────────────────────
  {
    id: 'block-signal-chain',
    diagram: 'block',
    title: { en: 'Audio signal chain', zh: '音频信号链' },
    intent: {
      en: 'Blocks in a row with the signal flowing left to right — a system block diagram.',
      zh: '一排方块,信号从左流到右 —— 就是系统框图。',
    },
    tags: ['signal', 'hardware', 'block'],
    src: `block-beta
  columns 1
  mic(("Microphone")) --> preamp["Pre-amp"] --> filter["Low-pass filter"] --> adc["ADC 24-bit"] --> dsp["DSP"] --> usb[("USB out")]`,
  },
  {
    id: 'block-layered-system',
    diagram: 'block',
    title: { en: 'Layered system, one column per layer', zh: '分层系统,一层一列' },
    intent: {
      en: 'When the layers are the point: columns give each layer its own column, so the vertical flow is obvious.',
      zh: '当「分层」本身就是要讲的事:每层一列,纵向的调用关系一眼就清楚。',
    },
    tags: ['architecture', 'layers', 'block'],
    src: `block-beta
  columns 1
  ui["Web UI"] --> rest["REST handlers"] --> orders["Order service"] --> pg[("Postgres")]
  mobile["Mobile app"] --> graphql["GraphQL resolver"] --> billing["Billing service"] --> redis[("Redis")]`,
  },

  // ── 数据包图 ─────────────────────────────────────────────────────────────
  {
    id: 'packet-tcp-header',
    diagram: 'packet',
    title: { en: 'TCP header, bit by bit', zh: 'TCP 头部,逐比特' },
    intent: {
      en: 'The classic use: a wire format, field by field, with the bit ranges.',
      zh: '经典用法:线上格式,一个字段一个字段,标着比特区间。',
    },
    tags: ['network', 'protocol', 'tcp'],
    src: `packet-beta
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
  192-255: "Data (variable length)"`,
  },
  {
    id: 'packet-custom-binary',
    diagram: 'packet',
    title: { en: 'A custom binary message', zh: '自定义二进制报文' },
    intent: {
      en: 'Your own protocol: magic bytes, version, length, then a typed payload.',
      zh: '你自己的协议:魔数、版本、长度,然后是带类型的载荷。',
    },
    tags: ['protocol', 'binary', 'network'],
    src: `packet-beta
  title "OrderCreated v1"
  0-7: "Magic (0xF0)"
  8-11: "Version (1)"
  12-27: "Length"
  28-43: "Timestamp (ms)"
  44-59: "Order ID"
  60-75: "Customer ID"
  76-83: "Currency code"
  84-115: "Amount (minor units)"
  116-131: "Flags"`,
  },

  // ── 用例图 ───────────────────────────────────────────────────────────────
  {
    id: 'usecase-checkout',
    diagram: 'usecase',
    title: { en: 'Checkout use cases', zh: '下单用例' },
    intent: {
      en: 'Actors, the system boundary, and what each actor wants from it.',
      zh: '参与者、系统边界,以及每个参与者想从系统里得到什么。',
    },
    tags: ['requirements', 'usecase', 'scope'],
    src: `usecase-beta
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
  Checkout ..> : include Browse`,
  },
  {
    id: 'usecase-admin',
    diagram: 'usecase',
    title: { en: 'Admin console use cases', zh: '管理后台用例' },
    intent: {
      en: 'A second system boundary in the same picture — comparing what customers and staff can do.',
      zh: '同一张图里两个系统边界 —— 对比客户和员工各自能做什么。',
    },
    tags: ['requirements', 'usecase', 'admin'],
    src: `usecase-beta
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
  Auditor --> ExportData`,
  },

  // ── 泳道图 ───────────────────────────────────────────────────────────────
  {
    id: 'swimlane-expense-approval',
    diagram: 'swimlane',
    title: { en: 'Expense approval across three teams', zh: '跨三个团队的报销审批' },
    intent: {
      en: 'Who does what across a whole process. The handoffs between teams are the whole point.',
      zh: '整条流程里谁做哪一段。团队之间的交接就是重点。',
    },
    tags: ['process', 'approval', 'swimlane'],
    src: `swimlane-beta LR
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
  Verify -->|ok| Pay`,
  },
  {
    id: 'swimlane-incident',
    diagram: 'swimlane',
    title: { en: 'Incident response', zh: '事故响应' },
    intent: {
      en: 'A time-critical process split by role — the diagram that belongs in an on-call runbook.',
      zh: '按角色分开的时间敏感流程 —— 这张图该放进值班手册。',
    },
    tags: ['incident', 'oncall', 'swimlane'],
    src: `swimlane-beta TB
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
  Lead --> Review`,
  },

  // ── Agent / 事件建模 ─────────────────────────────────────────────────────
  {
    id: 'agentflow-review',
    diagram: 'agentflow',
    title: { en: 'A review agent and the tools it uses', zh: '一个代码评审 agent 与它用的工具' },
    intent: {
      en: 'Mermaid\'s newest diagram type: agents, the tools they call, and the decisions they make.',
      zh: 'mermaid 最新的图种:agent、它调的工具,以及它做的判断。',
    },
    tags: ['agent', 'ai', 'workflow'],
    src: `agentflow TB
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
  end`,
  },
  {
    id: 'eventmodeling-cart',
    diagram: 'eventmodeling',
    title: { en: 'Event modeling: cart to order', zh: '事件建模:从购物车到订单' },
    intent: {
      en: 'Commands, events and read models as separate lanes — the vocabulary of event-driven design.',
      zh: '命令、事件、读模型各占一格 —— 事件驱动设计的那套词。',
    },
    tags: ['event', 'ddd', 'architecture'],
    src: `eventmodeling
  tf 01 ui CartUI
  tf 02 cmd AddItem { description: string }
  tf 03 evt ItemAdded { description: string }
  tf 04 cmd PlaceOrder { shippingAddress: string }
  tf 05 evt OrderPlaced { orderId: string }
  tf 06 rmo CartView { items: Item }
  tf 07 rmo OrderList { orders: Order }`,
  },

  // ── 看板 ─────────────────────────────────────────────────────────────────
  {
    id: 'kanban-board',
    diagram: 'kanban',
    title: { en: 'A sprint board', zh: '一块迭代看板' },
    intent: {
      en: 'Work items across columns. Useful in a README when you want to show the shape of the work, not the numbers.',
      zh: '工作项跨列分布。想在工作看板 README 里展示工作的形状、而不是数字的时候用它。',
    },
    tags: ['board', 'process', 'kanban'],
    src: `kanban
  Todo[To do]
    task1[Split the parser]
    task2[Write the migration]
  Doing[In progress]
    task3[Wire the CLI]
  Review[In review]
    task4[Document the flags]
  Done[Done]
    task5[Ship v0.1]`,
  },
  {
    id: 'kanban-triage',
    diagram: 'kanban',
    title: { en: 'A support triage board', zh: '一块支持分诊看板' },
    intent: {
      en: 'Incoming issues sorted by urgency rather than by type — the board most support teams actually run.',
      zh: '按紧急度而不是按类型排的来件 —— 大多数支持团队真正在跑的那块板。',
    },
    tags: ['support', 'board', 'triage'],
    src: `kanban
  New[New]
    issue1[Login fails on Safari]
    issue2[Export drops rows]
  NeedsInfo[Needs info]
    issue3[Which account?]
  Fixing[Fixing]
    issue4[Safari cookie bug]
  Shipped[Shipped]`,
  },

  // ── 更多流程图 ──────────────────────────────────────────────────────────
  {
    id: 'flow-feature-flag-rollout',
    diagram: 'flowchart-v2',
    title: { en: 'Rolling a feature out', zh: '功能灰度发布' },
    intent: {
      en: 'Who gets the new code, and when do you stop it.',
      zh: '新代码放给谁,以及什么时候停下来。',
    },
    tags: ['release', 'feature-flag', 'decision'],
    src: `flowchart TD
  deploy[Deploy behind a flag] --> pct{"Percentage?"}
  pct -->|1%| canary[Internal users]
  canary --> errs{"Error rate up?"}
  errs -->|yes| rollback[Turn the flag off]
  errs -->|no| bump[Raise to 10%]
  bump --> wait[Wait 24h]
  wait --> pct
  pct -->|100%| all[Enable for everyone]
  all --> watch[Watch for a week]
  watch --> cleanup[Remove the old path]`,
  },
  {
    id: 'flow-password-reset',
    diagram: 'flowchart-v2',
    title: { en: 'Password reset, without the footguns', zh: '密码重置,别踩坑' },
    intent: {
      en: 'The flow where a token leak becomes an account takeover if you skip a step.',
      zh: '一个步骤没做对,令牌泄漏就变成账号被接管。',
    },
    tags: ['auth', 'security', 'flow'],
    src: `flowchart TD
  forgot[User asks for a reset] --> email[Send a one-time link]
  email --> open[User clicks the link]
  open --> check{"Token valid and unused?"}
  check -->|no| fail[Show an error, do not say which part failed]
  check -->|yes| strength{"Passes the password policy?"}
  strength -->|no| retry[Ask for another password]
  strength -->|yes| set[Set the new password]
  set --> invalidate[Invalidate every other session]
  invalidate --> done[Tell the user it changed]`,
  },
  {
    id: 'flow-cdn-invalidation',
    diagram: 'flowchart-v2',
    title: { en: 'Cache invalidation', zh: '缓存失效' },
    intent: {
      en: 'The part of every deployment where the old copy is still being served.',
      zh: '每次发布里,旧的那份还在被发出去的那一段。',
    },
    tags: ['cdn', 'cache', 'infra'],
    src: `flowchart LR
  write[Write to storage] --> emit[Emit an invalidation event]
  emit --> purge[Purge the CDN edge]
  purge --> verify{"Old copy gone?"}
  verify -->|no| retry[Retry with backoff]
  retry --> verify
  verify -->|yes| done[Cache warm again]
  write -.-> stale[Until the purge lands, the edge still serves the old copy]`,
  },
  {
    id: 'flow-api-gateway-routing',
    diagram: 'flowchart-v2',
    title: { en: 'How an API gateway routes a request', zh: 'API 网关怎么路由一个请求' },
    intent: {
      en: 'Auth, rate limit, routing — in the order the gateway actually does them.',
      zh: '鉴权、限流、路由 —— 按网关真正的顺序。',
    },
    tags: ['api', 'gateway', 'infra'],
    src: `flowchart TD
  in[Request arrives] --> tls[TLS terminated]
  tls --> id[Identify the caller]
  id --> quota{"Within the rate limit?"}
  quota -->|no| throttled[429 with Retry-After]
  quota -->|yes| auth{"Token valid?"}
  auth -->|no| denied[401]
  auth -->|yes| route["Route by path or header"]
  route --> v1[Version 1 service]
  route --> v2[Version 2 service]
  v1 --> out[Response]
  v2 --> out`,
  },

  // ── 更多时序图 ──────────────────────────────────────────────────────────
  {
    id: 'seq-token-refresh',
    diagram: 'sequence',
    title: { en: 'Refreshing an access token', zh: '刷新访问令牌' },
    intent: {
      en: 'The dance that keeps a session alive without the user noticing.',
      zh: '让会话不断掉、用户又毫无察觉的那套动作。',
    },
    tags: ['auth', 'oauth', 'api'],
    src: `sequenceDiagram
  participant App as App
  participant API as API
  participant IdP as IdP

  App->>API: GET /data (access token)
  API-->>App: 401 token expired
  App->>IdP: POST /token (refresh token)
  IdP-->>App: new access token + new refresh token
  App->>API: GET /data (new access token)
  API-->>App: 200 OK`,
  },
  {
    id: 'seq-grpc-stream',
    diagram: 'sequence',
    title: { en: 'A streaming RPC', zh: '流式 RPC' },
    intent: {
      en: 'Why streaming looks different on the wire: one call, many messages.',
      zh: '流式在网络上为什么不一样:一次调用,多条消息。',
    },
    tags: ['grpc', 'streaming', 'api'],
    src: `sequenceDiagram
  participant C as Client
  participant S as Server
  C->>S: Subscribe (stream starts)
  S-->>C: Event 1
  S-->>C: Event 2
  S-->>C: Event 3
  C-->>S: Unsubscribe
  S-->>C: (stream closed)`,
  },
  {
    id: 'seq-migration-lock',
    diagram: 'sequence',
    title: { en: 'A schema migration that takes a lock', zh: '会拿锁的表结构迁移' },
    intent: {
      en: 'The two minutes where nobody can write, and how you keep them from noticing.',
      zh: '那两分钟没人能写,以及怎么让人察觉不到。',
    },
    tags: ['database', 'migration', 'maintenance'],
    src: `sequenceDiagram
  participant App as App
  participant DB as Postgres
  participant Replica as Read replica

  App->>DB: CREATE INDEX CONCURRENTLY
  Note over DB: takes no write lock, but waits
  DB-->>App: index ready
  App->>Replica: SELECT pg_reload_conf()
  Replica-->>App: new plan visible
  Note over App,Replica: writes never paused`,
  },
  {
    id: 'seq-payment-webhook',
    diagram: 'sequence',
    title: { en: 'A webhook that gets retried', zh: '会被重试的 webhook' },
    intent: {
      en: 'The same event arriving three times, and how to not charge three times.',
      zh: '同一个事件来三次,怎么不扣三次钱。',
    },
    tags: ['payments', 'webhook', 'idempotency'],
    src: `sequenceDiagram
  participant Pay as Payment provider
  participant API as Our API
  participant DB as Database

  Pay->>API: POST /webhook (event 42)
  API->>DB: INSERT processed_events (42)
  alt already processed
    DB-->>API: duplicate key
    API-->>Pay: 200 (ignored)
  else first time
    DB-->>API: inserted
    API-->>Pay: 200 (handled)
  end
  Pay->>API: POST /webhook (event 42, retry)
  API->>DB: INSERT processed_events (42)
  DB-->>API: duplicate key
  API-->>Pay: 200 (ignored)`,
  },

  // ── 更多状态图 ──────────────────────────────────────────────────────────
  {
    id: 'state-deployment',
    diagram: 'stateDiagram',
    title: { en: 'A deployment', zh: '一次部署' },
    intent: {
      en: 'Where a release is right now — including the half-finished states.',
      zh: '一个发布现在到哪了 —— 包括那些「一半」的状态。',
    },
    tags: ['deploy', 'ci-cd', 'state'],
    src: `stateDiagram-v2
  [*] --> Building
  Building --> Failed : build broke
  Building --> Testing : image pushed
  Failed --> Building : retry
  Testing --> Staged : passed
  Testing --> Failed : tests failed
  Staged --> Rolling
  Rolling --> Healthy
  Rolling --> RolledBack : error rate spiked
  Healthy --> [*]
  RolledBack --> Building : new attempt`,
  },
  {
    id: 'state-subscription',
    diagram: 'stateDiagram',
    title: { en: 'A subscription', zh: '一份订阅' },
    intent: {
      en: 'The commercial states — and the one that decides whether money arrives.',
      zh: '商业上的那些状态 —— 以及决定钱到不到账的那一个。',
    },
    tags: ['billing', 'state', 'product'],
    src: `stateDiagram-v2
  [*] --> Trialing
  Trialing --> Active : converted
  Trialing --> Cancelled : trial ended
  Active --> PastDue : payment failed
  PastDue --> Active : payment succeeded
  PastDue --> Cancelled : gave up
  Active --> Paused
  Paused --> Active : resumed
  Active --> Cancelled
  Cancelled --> [*]`,
  },
  {
    id: 'state-document-review',
    diagram: 'stateDiagram',
    title: { en: 'A document going through review', zh: '一份文档走评审' },
    intent: {
      en: 'Who has it, and what it is waiting for.',
      zh: '它在谁手上,在等什么。',
    },
    tags: ['review', 'workflow', 'state'],
    src: `stateDiagram-v2
  [*] --> Draft
  Draft --> Submitted : sent for review
  Submitted --> ChangesRequested : reviewer asked for edits
  ChangesRequested --> Draft : author reworked it
  Submitted --> Approved
  Approved --> Published
  Published --> Archived
  Archived --> [*]`,
  },

  // ── 更多 C4 ─────────────────────────────────────────────────────────────
  {
    id: 'c4-component',
    diagram: 'c4',
    title: { en: 'Component view: inside one container', zh: '组件视图:一个容器里面' },
    intent: {
      en: 'Zooming in one level further, into a single deployable unit.',
      zh: '再往里缩一级,进到一个可部署单元的内部。',
    },
    tags: ['architecture', 'c4', 'service'],
    src: `C4Component
  title Component view for the API service

  Person(dev, "Developer", "Uses the public API")
  System_Boundary(api, "API service") {
    Component(router, "Router", "Routes by path")
    Component(auth, "Auth", "Verifies tokens")
    Component(orders, "Orders", "Order lifecycle")
    Component(billing, "Billing", "Charges and invoices")
    Component(repo, "Repository", "Reads and writes")
  }
  System_Ext(mail, "Email provider")

  Rel(dev, router, "Calls", "HTTPS")
  Rel(router, auth, "Checks the token")
  Rel(router, orders, "Creates orders")
  Rel(orders, billing, "Triggers billing")
  Rel(auth, repo, "Reads users")
  Rel(orders, repo, "Reads and writes orders")
  Rel(billing, mail, "Sends invoices")`,
  },
  {
    id: 'c4-dynamic',
    diagram: 'c4',
    title: { en: 'Dynamic view: one scenario through the system', zh: '动态视图:一个场景穿过系统' },
    intent: {
      en: 'Numbered steps through a real interaction, not the static parts.',
      zh: '一个真实交互的编号步骤,而不是系统的静态组成。',
    },
    tags: ['architecture', 'c4', 'sequence'],
    src: `C4Dynamic
  title Dynamic view — placing an order

  Person(cust, "Customer", "Places the order")
  System(spa, "Storefront", "Web app")
  System(orders, "Order service", "Owns the order")
  System(pay, "Payment provider", "Charges the card")
  System(mail, "Email service", "Sends the receipt")

  Rel(cust, spa, "Submits the order", "HTTPS")
  Rel(spa, orders, "POST /orders", "HTTPS")
  Rel(orders, pay, "Charge the card", "HTTPS")
  Rel(pay, orders, "Charge result", "HTTPS")
  Rel(orders, mail, "Send the receipt", "HTTPS")`,
  },

  // ── 更多块图 / 数据包 / 用例 / 泳道 ─────────────────────────────────────
  {
    id: 'block-event-pipeline',
    diagram: 'block',
    title: { en: 'An event pipeline, stage by stage', zh: '一条事件流水线,一段一段' },
    intent: {
      en: 'The stages of a streaming job, in the order the data moves.',
      zh: '一个流式作业的各个阶段,按数据流动的顺序。',
    },
    tags: ['data', 'pipeline', 'block'],
    src: `block-beta
  columns 1
  src(("Source")) --> ingest["Ingest"] --> parse["Parse and validate"] --> enrich["Enrich"] --> sink(("Sink"))`,
  },
  {
    id: 'packet-udp-header',
    diagram: 'packet',
    title: { en: 'UDP header', zh: 'UDP 头部' },
    intent: {
      en: 'The smallest transport header there is — eight bytes, four fields.',
      zh: '最小的传输层头部 —— 八个字节,四个字段。',
    },
    tags: ['network', 'protocol', 'udp'],
    src: `packet-beta
  title "UDP Header"
  0-15: "Source Port"
  16-31: "Destination Port"
  32-47: "Length"
  48-63: "Checksum"`,
  },
  {
    id: 'usecase-billing',
    diagram: 'usecase',
    title: { en: 'Billing use cases', zh: '计费用的例' },
    intent: {
      en: 'The money side of the product, with the actor who does each part.',
      zh: '产品里跟钱有关的部分,以及每件事由谁来做。',
    },
    tags: ['billing', 'usecase', 'requirements'],
    src: `usecase-beta
  direction LR
  actor Customer("Customer")
  actor Finance("Finance agent")

  systemBoundary "Billing"
    ViewInvoices("View invoices")
    DownloadInvoice("Download PDF")
    Dispute("Dispute a charge")
    Refund("Issue a refund")
    Reconcile("Reconcile payments")
  end

  Customer --> ViewInvoices
  Customer --> DownloadInvoice
  Customer --> Dispute
  Finance --> Refund
  Finance --> Reconcile`,
  },
  {
    id: 'swimlane-release',
    diagram: 'swimlane',
    title: { en: 'A release across four teams', zh: '跨四个团队的发布' },
    intent: {
      en: 'Who owns which step of shipping — and where the release actually waits.',
      zh: '发布的每一步归谁 —— 以及它到底在哪儿等着。',
    },
    tags: ['release', 'process', 'swimlane'],
    src: `swimlane-beta LR
  subgraph Dev
    Code[Merge the change]
  end
  subgraph QA
    Test[Regression run]
  end
  subgraph SRE
    Deploy[Deploy to staging]
    Verify[Smoke test]
  end
  subgraph Product
    Announce[Release notes]
  end
  Code --> Test
  Test --> Deploy
  Deploy --> Verify
  Verify --> Announce`,
  },

  // ── 补齐薄的几类 ────────────────────────────────────────────────────────
  {
    id: 'flow-elk-module-graph',
    diagram: 'flowchart-elk',
    title: { en: 'A dense module graph', zh: '一张密的模块依赖图' },
    intent: {
      en: 'Where ELK earns its keep: a graph with many crossing edges that dagre lays out badly.',
      zh: 'ELK 什么时候值:边很多交叉、dagre 排得很糟的那种图。',
    },
    tags: ['dependencies', 'layout', 'code'],
    src: `flowchart-elk LR
  core[core] --> parser[parser]
  core --> http[http]
  core --> jobs[jobs]
  parser --> lexer[lexer]
  parser --> ast[ast]
  http --> auth[auth]
  http --> db[db]
  http --> render[render]
  jobs --> queue[queue]
  jobs --> metrics[metrics]
  auth --> db
  render --> ast
  render --> assets[assets]
  metrics --> db
  queue --> worker[worker]
  worker --> db`,
  },
  {
    id: 'flow-elk-state-machine',
    diagram: 'flowchart-elk',
    title: { en: 'A state machine laid out by ELK', zh: '用 ELK 排的状态机' },
    intent: {
      en: 'The same states and transitions, with the layout engine picking the placement.',
      zh: '同样的状态与迁移,位置交给排版引擎定。',
    },
    tags: ['state', 'layout'],
    src: `flowchart-elk TD
  draft[Draft] --> review[In review]
  review --> changes[Changes requested]
  changes --> draft
  review --> approved[Approved]
  approved --> published[Published]
  published --> archived[Archived]`,
  },
  {
    id: 'arch-cloud-and-onprem',
    diagram: 'architecture',
    title: { en: 'Cloud and on-premise side by side', zh: '云与本地并排' },
    intent: {
      en: 'A hybrid estate: what runs in the cloud, what stays in the data centre, and how they talk.',
      zh: '混合架构:哪些在云上、哪些留在机房,以及它们怎么说话。',
    },
    tags: ['architecture', 'hybrid', 'infra'],
    src: `architecture-beta
  group cloud(cloud)[Cloud]

  service cdn(cloud)[CDN] in cloud
  service api(server)[API gateway] in cloud
  service store(database)[Object storage] in cloud

  group onprem(server)[On-premise]

  service core(server)[Core services] in onprem
  service vault(server)[Secrets vault] in onprem
  service db(database)[Primary database] in onprem

  cdn:R --> L:api
  api:B --> T:store
  api:R --> L:core
  core:L --> R:vault
  core:B --> T:db`,
  },
  {
    id: 'arch-event-driven',
    diagram: 'architecture',
    title: { en: 'An event-driven estate', zh: '一套事件驱动的架构' },
    intent: {
      en: 'Who produces events, who consumes them, and where the contracts live.',
      zh: '谁生产事件、谁消费、契约放在哪。',
    },
    tags: ['architecture', 'events', 'async'],
    src: `architecture-beta
  group edge(cloud)[Edge]

  service web(server)[Web] in edge
  service api(server)[API] in edge

  group core(cloud)[Core]

  service bus(server)[Event bus] in core
  service orders(server)[Order service] in core
  service billing(server)[Billing service] in core
  service store(database)[Event store] in core

  web:R --> L:api
  api:B --> T:bus
  bus:R --> L:orders
  bus:B --> T:billing
  orders:B --> T:store`,
  },
  {
    id: 'block-sensor-pipeline',
    diagram: 'block',
    title: { en: 'A sensor pipeline', zh: '一条传感器流水线' },
    intent: {
      en: 'Blocks in a row with the signal moving left to right — the shape of an embedded pipeline.',
      zh: '一排方块,信号从左走到右 —— 嵌入式流水线的形状。',
    },
    tags: ['hardware', 'pipeline', 'block'],
    src: `block-beta
  columns 1
  sensor(("Sensor")) --> amp["Amplifier"] --> adc["ADC"] --> mcu["MCU"] --> radio[("Radio")]` ,
  },
  {
    id: 'packet-ipv4-header',
    diagram: 'packet',
    title: { en: 'IPv4 header', zh: 'IPv4 头部' },
    intent: {
      en: 'The other header everyone has seen in a textbook — field by field.',
      zh: '另一个教科书里人人见过的头部 —— 一个字段一个字段。',
    },
    tags: ['network', 'protocol', 'ip'],
    src: `packet-beta
  title "IPv4 Header"
  0-3: "Version / IHL"
  4-7: "DSCP / ECN"
  8-15: "Total Length"
  16-31: "Identification"
  32-47: "Flags / Fragment Offset"
  48-63: "TTL / Protocol"
  64-79: "Header Checksum"
  80-95: "Source Address"
  96-111: "Destination Address"`,
  },
  {
    id: 'usecase-content-publishing',
    diagram: 'usecase',
    title: { en: 'Publishing content', zh: '内容发布的用例' },
    intent: {
      en: 'The publishing flow, with the reader who only ever sees the published side.',
      zh: '发布流程,以及只看得到已发布那一面的读者。',
    },
    tags: ['usecase', 'content', 'requirements'],
    src: `usecase-beta
  direction LR
  actor Author("Author")
  actor Editor("Editor")
  actor Reader("Reader")

  systemBoundary "CMS"
    Write("Write a draft")
    Review("Review")
    Publish("Publish")
    Subscribe("Subscribe")
    Notify("Get notified")
  end

  Author --> Write
  Author --> Subscribe
  Editor --> Review
  Editor --> Publish
  Reader --> Subscribe
  Publish ..> : include Notify`,
  },
  {
    id: 'swimlane-support-escalation',
    diagram: 'swimlane',
    title: { en: 'Escalating a support ticket', zh: '工单升级' },
    intent: {
      en: 'A ticket walking up through support tiers, with the timeout that moves it.',
      zh: '一张工单在支持层级之间往上走,以及推动它上升的那个超时。',
    },
    tags: ['support', 'process', 'swimlane'],
    src: `swimlane-beta TB
  subgraph Tier1
    Triage[First response]
  end
  subgraph Tier2
    Investigate[Reproduce]
  end
  subgraph Engineering
    Fix[Ship the fix]
  end
  subgraph Manager
    Update[Update the customer]
  end
  Triage -->|not fixed in 2h| Investigate
  Investigate -->|not fixed in 4h| Fix
  Investigate -->|reproduced| Update
  Fix --> Update`,
  },
  {
    id: 'agentflow-research',
    diagram: 'agentflow',
    title: { en: 'A research agent', zh: '一个做调研的 agent' },
    intent: {
      en: 'An agent that searches, reads and writes up — the shape most agent tools have.',
      zh: '一个会搜、会读、会写总结的 agent —— 大多数 agent 工具都是这个形状。',
    },
    tags: ['agent', 'ai', 'workflow'],
    src: `agentflow TB
  flow researcher["Research agent"]
    question["Take the question"]@{ shape: input }
    search["web_search"]@{ shape: tool }
    read["fetch_page"]@{ shape: tool }
    notes["Keep notes"]@{ shape: task }
    enough["Enough sources?"]@{ shape: decision }
    write["Write the summary"]@{ shape: action }

    question --> search
    search --> read
    read --> notes
    notes --> enough
    enough --> search
    enough --> write
  end`,
  },
  {
    id: 'eventmodeling-order',
    diagram: 'eventmodeling',
    title: { en: 'Placing an order', zh: '下一个订单' },
    intent: {
      en: 'The commands and events of one order, in the order they happen.',
      zh: '一个订单的命令与事件,按发生的顺序。',
    },
    tags: ['event', 'ddd', 'order'],
    src: `eventmodeling
  tf 01 ui Cart
  tf 02 cmd PlaceOrder { orderId: string }
  tf 03 evt OrderPlaced { orderId: string }
  tf 04 cmd ReserveStock { sku: string }
  tf 05 evt StockReserved { orderId: string }
  tf 06 cmd ChargeCard { amount: number }
  tf 07 evt PaymentCaptured { orderId: string }
  tf 08 evt OrderConfirmed { orderId: string }
  tf 09 rmo OrderView { status: string }`,
  },
  {
    id: 'info-mermaid-version',
    diagram: 'info',
    title: { en: 'Which mermaid is drawing this', zh: '画这张图的是哪个 mermaid' },
    intent: {
      en: 'The one diagram type that exists to say something about the diagram itself.',
      zh: '唯一一种「为了说明图本身」而存在的图种。',
    },
    tags: ['info', 'meta'],
    src: `info
showInfo`,
  },
];
