// 关系与依赖这一族的样例。
import type { Example } from '../types.js';

export const RELATION_EXAMPLES: Example[] = [
  // ── ER 图 ────────────────────────────────────────────────────────────────
  {
    id: 'er-commerce',
    diagram: 'er',
    title: { en: 'A commerce schema', zh: '一套电商的表结构' },
    intent: {
      en: 'Tables, keys, and the relationships between them. The picture that goes next to the schema.',
      zh: '表、主键,以及表之间的关系。放在 schema 旁边的那张图。',
    },
    tags: ['database', 'schema', 'backend'],
    src: `erDiagram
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
  }`,
  },
  {
    id: 'er-multitenant',
    diagram: 'er',
    title: { en: 'Multi-tenant schema', zh: '多租户的表结构' },
    intent: {
      en: 'Tenants on the row, and every table that hangs off a tenant. The picture that keeps a shared-database design honest.',
      zh: '租户在同一张表里,以及每一张挂在租户下的表。让共享库设计保持诚实的那张图。',
    },
    tags: ['database', 'saas', 'multitenant'],
    src: `erDiagram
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
  }`,
  },
  {
    id: 'er-orders-inventory',
    diagram: 'er',
    title: { en: 'Orders, inventory and payment', zh: '订单、库存与支付' },
    intent: {
      en: 'Three concerns, one transaction. Where the foreign keys live tells you where the coupling is.',
      zh: '三块关注点,一个事务。外键落在哪儿,耦合就在哪儿。',
    },
    tags: ['database', 'orders', 'transaction'],
    src: `erDiagram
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
  }`,
  },

  // ── 类图 ─────────────────────────────────────────────────────────────────
  {
    id: 'class-order-domain',
    diagram: 'classDiagram',
    title: { en: 'An order domain model', zh: '订单的领域模型' },
    intent: {
      en: 'Types, their members, and how they compose. The model you argue about in design review.',
      zh: '类型、成员,以及它们怎么组合。设计评审里争论的那张图。',
    },
    tags: ['design', 'domain', 'oop'],
    src: `classDiagram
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
  Customer "1" --> "0..*" Order`,
  },
  {
    id: 'class-plugin-system',
    diagram: 'classDiagram',
    title: { en: 'A plugin system', zh: '一套插件系统' },
    intent: {
      en: 'Inheritance and interfaces in one picture — the extension point and the contract it must honour.',
      zh: '继承与接口在一张图里 —— 扩展点,以及它必须遵守的契约。',
    },
    tags: ['design', 'api', 'extension'],
    src: `classDiagram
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
  Plugin ..> PluginError`,
  },

  // ── 需求图 ────────────────────────────────────────────────────────────────
  {
    id: 'req-traceability',
    diagram: 'requirement',
    title: { en: 'Requirement traceability', zh: '需求追溯' },
    intent: {
      en: 'Which requirement a test covers, and which risk it addresses. The picture for a compliance review.',
      zh: '哪个测试覆盖了哪个需求、它缓解了哪个风险。合规评审要的那张图。',
    },
    tags: ['requirements', 'testing', 'compliance'],
    src: `requirementDiagram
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
  req_lockout - verifies -> req_login`,
  },
  {
    id: 'req-risk-trace',
    diagram: 'requirement',
    title: { en: 'Risks a requirement mitigates', zh: '需求缓解了哪些风险' },
    intent: {
      en: 'The other direction of the same graph: from a risk back to what addresses it.',
      zh: '同一张图的另一个方向:从风险回溯到是什么在应对它。',
    },
    tags: ['requirements', 'risk', 'governance'],
    src: `requirementDiagram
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
  req_circuit - refines -> risk_cost`,
  },

  // ── 桑基图 ────────────────────────────────────────────────────────────────
  {
    id: 'sankey-signup-funnel',
    diagram: 'sankey',
    title: { en: 'Signup funnel', zh: '注册漏斗' },
    intent: {
      en: 'Volume flowing between stages, and where it leaks. The shape of the funnel is the message.',
      zh: '量在各阶段之间流动,以及在哪里漏掉。漏斗的形状就是信息。',
    },
    tags: ['funnel', 'growth', 'marketing'],
    src: `sankey-beta
  Ads,Visited site,1200
  Search,Visited site,900
  Newsletter,Visited site,300
  Visited site,Signup,620
  Visited site,Bounced,1780
  Signup,Activated,410
  Signup,Never returned,210
  Activated,Paid,120
  Activated,Free tier,290`,
  },
  {
    id: 'sankey-energy-flow',
    diagram: 'sankey',
    title: { en: 'Where the energy goes', zh: '能量去哪了' },
    intent: {
      en: 'The same shape for physical quantities — throughput, budget, heat. Always ask: what is the unit?',
      zh: '同样的形状用在物理量上 —— 吞吐量、预算、热量。总要问一句:单位是什么?',
    },
    tags: ['flow', 'energy', 'analysis'],
    src: `sankey-beta
  Solar,PV array,1000
  Solar,Inverter losses,60
  Inverter,Home,300
  Inverter,Grid export,540
  Grid import,Home,200
  Home,Heating,380
  Home,Hot water,220
  Home,Devices,140
  Home,Standby losses,120`,
  },

  // ── Git 图 ───────────────────────────────────────────────────────────────
  {
    id: 'git-branch-strategy',
    diagram: 'gitGraph',
    title: { en: 'Trunk-based with a short-lived feature branch', zh: '主干开发 + 短生命周期特性分支' },
    intent: {
      en: 'The branch strategy of a repository, drawn. The picture to put in the contributing guide.',
      zh: '一个仓库的分支策略,画出来。该放进贡献指南的那张图。',
    },
    tags: ['git', 'workflow', 'process'],
    src: `gitGraph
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
  commit id: "docs"`,
  },
  {
    id: 'git-release-branch',
    diagram: 'gitGraph',
    title: { en: 'Release branches cut from main', zh: '从主干切出的发布分支' },
    intent: {
      en: 'How a release line is maintained alongside trunk. Useful when you support several versions.',
      zh: '发布线怎么跟主干并行维护。维护多个版本时用得上。',
    },
    tags: ['git', 'release', 'versioning'],
    src: `gitGraph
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
  merge release/2.3 id: "release 2.3"`,
  },

  // ── 信息图 ───────────────────────────────────────────────────────────────
  {
    id: 'info-version',
    diagram: 'info',
    title: { en: 'The info panel', zh: '信息面板' },
    intent: {
      en: 'Mermaid\'s simplest type: a panel that states the version of mermaid doing the drawing.',
      zh: 'mermaid 最简单的类型:一块说明「正在画图的是哪个版本的 mermaid」的面板。',
    },
    tags: ['info', 'meta'],
    src: `info
showInfo`,
  },

  // ── 树视图 ───────────────────────────────────────────────────────────────
  {
    id: 'treeview-project',
    diagram: 'treeView',
    title: { en: 'A project tree', zh: '一棵项目目录树' },
    intent: {
      en: 'File trees, org charts, taxonomies — a nested structure with no edges to cross.',
      zh: '文件树、组织架构、分类体系 —— 嵌套结构,没有连线要交叉。',
    },
    tags: ['files', 'structure', 'hierarchy'],
    src: `treeView-beta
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
└── README.md`,
  },

  // ── 铁路图 ───────────────────────────────────────────────────────────────
  {
    id: 'railroad-ir-expression',
    diagram: 'railroad',
    title: { en: 'An expression grammar', zh: '一套表达式文法' },
    intent: {
      en: 'Mermaid\'s own intermediate representation, where every construct is written out. Full control over the shape.',
      zh: 'mermaid 自己的中间表示,每个构造都写出来。形状完全可控。',
    },
    tags: ['grammar', 'syntax', 'language'],
    src: `railroad-beta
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
digit = choice(terminal("0"), terminal("1"), terminal("2"), terminal("3"), terminal("4"), terminal("5"), terminal("6"), terminal("7"), terminal("8"), terminal("9")) ;`,
  },
  {
    id: 'railroad-ebnf-json',
    diagram: 'railroadEbnf',
    title: { en: 'A JSON grammar in EBNF', zh: '用 EBNF 写的 JSON 文法' },
    intent: {
      en: 'The classic use: document a language\'s syntax so a reader can see it without reading the spec.',
      zh: '经典用法:把一门语言的语法写清楚,读者不看规范也能懂。',
    },
    tags: ['grammar', 'json', 'syntax'],
    src: `railroad-ebnf-beta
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
int = digit ;`,
  },
  {
    id: 'railroad-abnf-url',
    diagram: 'railroadAbnf',
    title: { en: 'A URL grammar in ABNF', zh: '用 ABNF 写的 URL 文法' },
    intent: {
      en: 'The RFC notation variant. Same picture, different grammar on the left.',
      zh: 'RFC 那一套记法。同一张图,左边换一种文法。',
    },
    tags: ['grammar', 'url', 'rfc'],
    src: `railroad-abnf-beta
title "URL"

url = scheme "://" host path ;
scheme = ALPHA *( ALPHA / DIGIT / "+" / "-" / "." ) ;
host = label *( "." label ) ;
label = 1*( ALPHA / DIGIT / "-" ) ;
path = *( "/" segment ) ;
segment = 1*( pchar ) ;
pchar = ALPHA / DIGIT / "-" / "." / "_" / "~" ;`,
  },
  {
    id: 'railroad-peg-config',
    diagram: 'railroadPeg',
    title: { en: 'A config grammar in PEG', zh: '用 PEG 写的配置文法' },
    intent: {
      en: 'Parsing Expression Grammar: ordered choice, repetition, and lookahead — the notation parsers are actually written in.',
      zh: 'PEG:有序选择、重复与前瞻 —— 解析器真正在写的那种记法。',
    },
    tags: ['grammar', 'peg', 'parsing'],
    src: `railroad-peg-beta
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
Boolean <- "true" / "false" ;`,
  },

  // ── 更多关系图 ─────────────────────────────────────────────────────────
  {
    id: 'er-event-store',
    diagram: 'er',
    title: { en: 'An event store schema', zh: '事件存储的表结构' },
    intent: {
      en: 'Append-only data and the projections read from it.',
      zh: '只追加的数据,以及从它读出来的投影。',
    },
    tags: ['database', 'events', 'architecture'],
    src: `erDiagram
  STREAM ||--o{ EVENT : contains
  PROJECTION ||--o{ PROJECTED_EVENT : produces
  EVENT ||--o{ PROJECTED_EVENT : feeds

  STREAM {
    uuid id PK
    string type
    int version
  }
  EVENT {
    uuid id PK
    uuid stream_id FK
    string type
    jsonb payload
    timestamptz recorded_at
  }
  PROJECTION {
    uuid id PK
    string name
    string state
  }
  PROJECTED_EVENT {
    uuid id PK
    uuid projection_id FK
    uuid event_id FK
  }`,
  },
  {
    id: 'er-content-platform',
    diagram: 'er',
    title: { en: 'A publishing platform', zh: '一个内容平台' },
    intent: {
      en: 'The content model, with the many-to-many that every publishing site has.',
      zh: '内容模型,以及每个内容站都有的那个多对多。',
    },
    tags: ['database', 'content', 'schema'],
    src: `erDiagram
  AUTHOR ||--o{ ARTICLE : writes
  ARTICLE }o--o{ TAG : "tagged with"
  ARTICLE ||--o{ REVISION : has
  ARTICLE ||--o{ COMMENT : receives
  USER ||--o{ COMMENT : writes

  AUTHOR {
    uuid id PK
    string name
  }
  ARTICLE {
    uuid id PK
    uuid author_id FK
    string title
    string status
    timestamptz published_at
  }
  TAG {
    uuid id PK
    string name
  }
  REVISION {
    uuid id PK
    uuid article_id FK
    int version
    text body
  }
  COMMENT {
    uuid id PK
    uuid article_id FK
    uuid user_id FK
    text body
  }`,
  },
  {
    id: 'class-pricing-engine',
    diagram: 'classDiagram',
    title: { en: 'A pricing engine', zh: '一套定价引擎' },
    intent: {
      en: 'The strategy pattern in the wild: one interface, many rules.',
      zh: '现实里的策略模式:一个接口,很多条规则。',
    },
    tags: ['design', 'billing', 'strategy'],
    src: `classDiagram
  class Pricer {
    <<interface>>
    +price(Order) Money
  }
  class VolumePricer {
    +int freeUnits
    +price(Order) Money
  }
  class TierPricer {
    +Map tiers
    +price(Order) Money
  }
  class PricingContext {
    +Date at
    +String region
  }
  class Order {
    +int units
    +String sku
  }
  class Money {
    +int minorUnits
    +String currency
  }

  Pricer <|.. VolumePricer
  Pricer <|.. TierPricer
  VolumePricer ..> PricingContext
  TierPricer ..> PricingContext
  Pricer ..> Order
  Pricer ..> Money`,
  },
  {
    id: 'req-compliance',
    diagram: 'requirement',
    title: { en: 'Compliance requirements and their controls', zh: '合规需求与它的控制措施' },
    intent: {
      en: 'What the auditor asked for, and what satisfies it.',
      zh: '审计要的东西,以及拿什么去满足它。',
    },
    tags: ['compliance', 'requirements', 'audit'],
    src: `requirementDiagram
  requirement req_encrypt {
    id: 101
    text: Personal data at rest shall be encrypted.
    risk: high
    verifymethod: test
  }
  requirement req_retention {
    id: 102
    text: Logs shall be deleted after 90 days.
    risk: medium
    verifymethod: inspection
  }
  requirement req_audit {
    id: 103
    text: Every access shall be logged.
    risk: high
    verifymethod: test
  }

  element control_kms {
    type: service
  }
  element control_job {
    type: service
  }
  element control_log {
    type: service
  }

  control_kms - satisfies -> req_encrypt
  control_job - satisfies -> req_retention
  control_log - satisfies -> req_audit`,
  },
  {
    id: 'sankey-energy-home',
    diagram: 'sankey',
    title: { en: 'Where the energy goes in a house', zh: '家里的能量去哪了' },
    intent: {
      en: 'The same shape for physical quantities — always say the unit.',
      zh: '同样的形状用在物理量上 —— 记得说清单位。',
    },
    tags: ['energy', 'analysis', 'flow'],
    src: `sankey-beta
  Gas,Boiler,100
  Electricity,Heat pump,60
  Electricity,EV charger,40
  Boiler,Space heating,70
  Boiler,Hot water,25
  Heat pump,Space heating,45
  Space heating,Losses,25
  Hot water,Losses,20`,
  },
  {
    id: 'git-hotfix',
    diagram: 'gitGraph',
    title: { en: 'A hotfix on a release branch', zh: '在发布分支上打热修' },
    intent: {
      en: 'The branch dance when a fix cannot wait for the next release.',
      zh: '等不到下个版本时的分支操作。',
    },
    tags: ['git', 'release', 'hotfix'],
    src: `gitGraph
  commit id: "v2.3.0"
  branch release/2.3
  commit id: "hotfix: null deref"
  checkout main
  commit id: "unrelated work"
  merge release/2.3 id: "cherry-pick hotfix"`,
  },
  {
    id: 'treeview-service',
    diagram: 'treeView',
    title: { en: 'A service tree', zh: '一棵服务目录树' },
    intent: {
      en: 'What a service owns, as a tree — the shape of a catalogue.',
      zh: '一个服务拥有什么,画成树 —— 目录页的形状。',
    },
    tags: ['structure', 'catalogue', 'hierarchy'],
    src: `treeView-beta
├── platform/
│   ├── api-gateway/
│   ├── auth/
│   └── billing/
├── data/
│   ├── ingest/
│   ├── warehouse/
│   └── reporting/
└── apps/
    ├── web/
    └── mobile/`,
  },
  {
    id: 'railroad-ebnf-env',
    diagram: 'railroadEbnf',
    title: { en: 'A .env file grammar', zh: '一份 .env 文件的文法' },
    intent: {
      en: 'Syntax you can hand to someone who will not read the spec.',
      zh: '一份不用读规范就能看懂的语法。',
    },
    tags: ['grammar', 'config', 'syntax'],
    src: `railroad-ebnf-beta
title "Environment file"

env = { entry } ;
entry = key "=" value ;
key = name ;
name = ( letter | "_" ) { letter | digit | "_" | "-" } ;
value = quoted | bare ;
quoted = "'" { char } "'" ;
bare = { char } ;
char = letter | digit | "-" | "_" | "." ;
letter = "a" | "b" | "c" | "x" | "y" | "z" ;
digit = "0" | "1" | "2" | "9" ;`,
  },
  {
    id: 'railroad-abnf-smtp',
    diagram: 'railroadAbnf',
    title: { en: 'An SMTP reply grammar', zh: 'SMTP 应答的文法' },
    intent: {
      en: 'The replies of a protocol, as a picture.',
      zh: '一个协议的回包,画成图。',
    },
    tags: ['grammar', 'protocol', 'rfc'],
    src: `railroad-abnf-beta
title "SMTP reply"

reply = *( multiline ) final ;
multiline = code "-" text CRLF ;
final = code SP text CRLF ;
code = 2DIGIT ;
text = 1*CHAR ;`,
  },
  {
    id: 'railroad-peg-css',
    diagram: 'railroadPeg',
    title: { en: 'A CSS selector grammar', zh: 'CSS 选择器的文法' },
    intent: {
      en: 'Ordered choice and lookahead — the notation parsers are actually written in.',
      zh: '有序选择与前瞻 —— 解析器真正在写的那种记法。',
    },
    tags: ['grammar', 'css', 'parsing'],
    src: `railroad-peg-beta
title "CSS selector"

Selector <- Compound ( Combinator Compound )* ;
Combinator <- ">" / "+" / "~" / Space ;
Compound <- Simple ( Pseudo / Attribute )* ;
Simple <- "*" / Tag / "#" Identifier ;
Tag <- Identifier ;
Identifier <- Letter ( Letter / Digit / "-" / "_" )* ;
Letter <- "a" / "b" / "z" / "A" / "B" / "Z" ;
Digit <- "0" / "1" / "9" ;
Attribute <- "[" Identifier "]" ;
Pseudo <- ":" Identifier ;`,
  },

  {
    id: 'railroad-ir-log-level',
    diagram: 'railroad',
    title: { en: 'A log level expression', zh: '一个日志级别的表达式' },
    intent: {
      en: 'The intermediate representation mermaid uses internally, where every construct is written out.',
      zh: 'mermaid 自己的中间表示 —— 每个构造都写出来。',
    },
    tags: ['grammar', 'syntax', 'logging'],
    src: `railroad-beta
title "Log level"

level = choice(terminal("debug"), terminal("info"), terminal("warn"), terminal("error")) ;
prefix = optional(sequence(terminal("["), nonterminal("identifier"), terminal("]"))) ;
identifier = oneOrMore(choice(nonterminal("letter"), nonterminal("digit"), terminal("_"))) ;
letter = choice(terminal("a"), terminal("b"), terminal("c"), terminal("x"), terminal("y"), terminal("z")) ;
digit = choice(terminal("0"), terminal("1"), terminal("9")) ;`,
  },
  {
    id: 'railroad-ebnf-csv',
    diagram: 'railroadEbnf',
    title: { en: 'A CSV row grammar', zh: 'CSV 一行的文法' },
    intent: {
      en: 'A tiny format, drawn — enough to settle an argument about quoting.',
      zh: '把一个小格式画出来 —— 够用来把引号那场争论结束掉。',
    },
    tags: ['grammar', 'csv', 'config'],
    src: `railroad-ebnf-beta
title "CSV row"

row = { field } ;
field = quoted | plain ;
quoted = '"' { char | '""' } '"' ;
plain = { plainchar } ;
plainchar = letter | digit | "," ;
letter = "a" | "b" | "z" ;
digit = "0" | "1" | "9" ;`,
  },
  {
    id: 'railroad-abnf-semver',
    diagram: 'railroadAbnf',
    title: { en: 'A semver grammar', zh: 'semver 的文法' },
    intent: {
      en: 'The version string everyone parses — as a picture.',
      zh: '人人都在解析的那个版本号 —— 画成图。',
    },
    tags: ['grammar', 'version', 'rfc'],
    src: `railroad-abnf-beta
title "Semantic version"

version = major "." minor "." patch ;
major = 1*DIGIT ;
minor = 1*DIGIT ;
patch = 1*DIGIT ;
pre = "-" 1*( ALPHA / DIGIT ) ;
build = "+" 1*( ALPHA / DIGIT ) ;`,
  },
  {
    id: 'railroad-peg-http-range',
    diagram: 'railroadPeg',
    title: { en: 'An HTTP range header', zh: 'HTTP Range 头' },
    intent: {
      en: 'Ranges, offsets and suffixes — the header people get wrong once.',
      zh: '区间、偏移、后缀 —— 每个人都会错一次的那个头。',
    },
    tags: ['grammar', 'http', 'protocol'],
    src: `railroad-peg-beta
title "Byte range"

Range <- "bytes=" RangeSpec ( "," RangeSpec )* ;
RangeSpec <- ( First "-" Last / First "-" / "-" Suffix ) ;
First <- Digit+ ;
Last <- Digit+ ;
Suffix <- Digit+ ;
Digit <- "0" / "1" / "9" ;`,
  },
  {
    id: 'treeview-service-tree',
    diagram: 'treeView',
    title: { en: 'What a service owns', zh: '一个服务拥有什么' },
    intent: {
      en: 'A directory-shaped view of ownership — the shape a catalogue page wants.',
      zh: '归属关系的目录式视图 —— 目录页要的就是这个形状。',
    },
    tags: ['structure', 'catalogue', 'ownership'],
    src: `treeView-beta
├── api/
│   ├── http/
│   ├── grpc/
│   └── openapi.yaml
├── worker/
│   ├── queue/
│   └── cron/
├── web/
│   ├── app/
│   └── components/
└── deploy/
    ├── terraform/
    └── charts/`,
  },
];
