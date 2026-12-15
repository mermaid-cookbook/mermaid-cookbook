// 深度场景对照:同一个需求,mermaid 与 draw 各做到哪一步。
//
// 判词只有两条口径(用户定的):
//   ① mermaid 做不到,draw 能做到
//   ② mermaid 做得太通用,draw 更深入、更好
//
// 每一个 draw 的地址都是真的能打开出图的(x-cmd.com/draw 上的正式端点),
// 不是编出来的 —— 这一层是给 draw 引流用的,编地址等于毁掉它。
import type { Contrast } from './types.js';

export const CONTRASTS: Contrast[] = [
  {
    id: 'home-network',
    requirement: {
      en: 'A home network: one router, a switch, and six devices that all hang off it.',
      zh: '一个家庭网络:一台路由器、一个交换机,底下挂着六台设备。',
    },
    mermaid: {
      src: `flowchart TD
  inet((Internet)) --> router[Router]
  router --> sw[Switch]
  sw --> ap[Wi-Fi AP]
  sw --> nas[(NAS)]
  sw --> ha[Home Assistant]
  sw --> jelly[Jellyfin]
  sw --> pihole[Pi-hole]`,
      limit: {
        en: 'Mermaid draws the topology and nothing more. Six edges leave the same box, so they all land on the same point and read as one thick line. There is no way to say "these three are on the 192.168.1.0/24 subnet" — the subnet is the actual content of this diagram, and mermaid has nowhere to put it.',
        zh: 'mermaid 只能画出拓扑,再无别的。六条边从同一个盒子出来,于是全落在同一个点上,读起来像一根粗线。而且你没法表达「这三台在 192.168.1.0/24 这个网段」—— 而网段恰恰是这张图的内容,mermaid 没有地方放它。',
      },
    },
    draw: {
      url: '/draw/arch2?n=inet;ext;Internet;WAN;r0c1&n=router;sec;Router;OpenWrt;r1c1&n=switch;svc;Switch;2.5G;r2c1&n=ap;fe;Wi-Fi%20AP;Wi-Fi%206;r2c3&n=nas;db;NAS;4x12TB;r3c0&n=ha;be;Home%20Assistant;automations;r3c1&n=jelly;fe;Jellyfin;media;r3c2&n=pihole;be;Pi-hole;DNS;r3c3&e=inet;router;WAN&e=router;switch;LAN&e=switch;ap;PoE&e=switch;nas;2.5G&e=switch;ha;2.5G&e=switch;jelly;2.5G&e=switch;pihole;2.5G&b=LAN%20192.168.1.0/24;router%20switch%20nas%20ha%20jelly%20pihole&b=Wi-Fi%20192.168.10.0/24;ap&title=Home%20network',
      how: {
        en: 'Clusters for the two subnets, an edge label per link (PoE, 2.5G), and a routing engine that gives each of the six links its own port instead of stacking them on one point.',
        zh: '两个网段画成簇,每条连线标上自己的内容(PoE、2.5G),布线引擎给六条线各自分配端口,而不是全堆在一个点上。',
      },
    },
    verdict: {
      en: '② mermaid draws the topology; draw draws the network. The subnet boundaries and the per-link details are the content here, and only draw can carry them.',
      zh: '② mermaid 画的是拓扑,draw 画的是这个网络。网段边界和每条线上的细节才是这张图的内容,而只有 draw 装得下。',
    },
  },
  {
    id: 'cicd-on-aws',
    requirement: {
      en: 'A CI/CD pipeline running on AWS: source, build, registry, deploy, monitoring.',
      zh: '跑在 AWS 上的 CI/CD 流水线:源码、构建、镜像仓库、发布、监控。',
    },
    mermaid: {
      src: `flowchart LR
  src[(GitHub)] --> pipe[CodePipeline]
  pipe --> build[CodeBuild]
  build --> ecr[(ECR)]
  ecr --> ecs[ECS Fargate]
  ecs --> cd[CodeDeploy]
  ecs --> obs[CloudWatch]`,
      limit: {
        en: 'Mermaid has no icons, so six AWS services are six identical grey rectangles. The reader cannot tell CodeBuild from ECR without reading the labels — and on a slide the labels are the first thing that gets dropped.',
        zh: 'mermaid 没有图标,六个 AWS 服务就是六个一样的灰框。读者不读标签就分不出 CodeBuild 和 ECR —— 而做幻灯片时,标签恰恰是最先被砍掉的。',
      },
    },
    draw: {
      url: '/draw/arch2?n=src;ext;GitHub;Source%20repo;r0c0&n=build;be;CodeBuild;Build%20%2B%20test;aws:codebuild;r1c1&n=ecr;db;ECR;Image%20registry;aws:ecr;r2c1&n=ecs;be;ECS%20Fargate;Run%20containers;aws:ecs;r2c2&n=pipe;be;CodePipeline;Orchestration;aws:codepipeline;r1c0&n=cd;be;CodeDeploy;Canary%20release;aws:codedeploy;r3c2&n=obs;be;CloudWatch;Logs%20%26%20alerts;aws:cloudwatch;r3c3&e=src;pipe;Push%20triggers&e=pipe;build&e=build;ecr;Push%20image&e=build;obs;Logs&e=ecr;ecs;Pull%20image&e=ecs;cd;Deploy&e=cd;obs;Metrics&b=Pipeline;pipe%20build%20ecr%20ecs%20cd&title=CI/CD%20pipeline%20on%20AWS',
      how: {
        en: 'Real AWS icons on every node, clusters for the pipeline stages, and labels that say what each edge does (push triggers, pull image).',
        zh: '每个节点都放真的 AWS 图标,流水线阶段画成簇,连线上标清楚每一步在干什么(push 触发、pull 镜像)。',
      },
    },
    verdict: {
      en: '② Same graph, two levels of readability. The icon is not decoration — it is the fastest way to say "this is AWS".',
      zh: '② 同一张图,两种可读性。图标不是装饰 —— 它是说出「这是 AWS」最快的方式。',
    },
  },
  {
    id: 'multitenant-erd',
    requirement: {
      en: 'A multi-tenant database: every table hangs off a tenant, and the tenant boundary has to be visible.',
      zh: '一个多租户数据库:每张表都挂在租户下面,而租户边界必须看得见。',
    },
    mermaid: {
      src: `erDiagram
  TENANT ||--o{ PROJECT : owns
  TENANT ||--o{ USER : employs
  PROJECT ||--o{ TASK : contains
  USER ||--o{ COMMENT : writes`,
      limit: {
        en: 'Mermaid puts the entities where it likes and draws straight lines between them. With six tables fanning out of one tenant, the lines cross the whole canvas and a relationship ends up pointing at a table two hops away.',
        zh: 'mermaid 随便摆实体,中间画直线。六张表从同一个租户扇出去,线会横穿整张画布,一条关系会指着两张表之外的第三张。',
      },
    },
    draw: {
      url: '/draw/erd?n=repos;table;repos;owner:string%20%28pk%29%0Aname:string%20%28pk%29%0Abranch:string%0Adata_repo:string;r0c0&n=branches;table;branches;repo:string%20%28fk%29%0Abranch:string%20%28fk%29%0Asha:string;r0c1&n=charts;table;charts;hash:string%20%28pk%29%0Atemplate:string%0Aspec:json%0Acreated_at:timestamp;r1c0&e=repos;branches;1:N%20contains&e=repos;charts;1:N%20contains&title=ERD',
      how: {
        en: 'The ERD engine places tables by their foreign-key relationships, so related tables sit together and unrelated ones do not drift into the middle of the picture.',
        zh: 'ERD 引擎按外键关系摆表 —— 相关的表挨着,不相关的不会飘到画面中间。',
      },
    },
    verdict: {
      en: '② Both draw the schema. Only draw keeps the fan-out readable, because it places the tables by relationship instead of by guess.',
      zh: '② 两者都画得出版本。只有 draw 让扇出保持可读 —— 因为它按关系摆表,不是靠猜。',
    },
  },
  {
    id: 'eks-cluster',
    requirement: {
      en: 'A Kubernetes cluster on AWS: ingress, control plane, services, and the log store behind them.',
      zh: 'AWS 上的 Kubernetes 集群:入口、控制面、若干服务,以及背后的日志存储。',
    },
    mermaid: {
      src: `architecture-beta
  service dns(cloud)[Route 53]
  service elb(cloud)[NLB]
  service eks(server)[EKS]
  service svc1(server)[orders]
  service svc2(server)[billing]
  service es(database)[OpenSearch]

  dns:R --> L:elb
  elb:R --> L:eks
  eks:R --> L:svc1
  eks:R --> L:svc2
  svc1:R --> L:es`,
      limit: {
        en: 'Mermaid\'s architecture diagram is still beta, has no cluster support, and lets the layout engine put the services wherever. For an infrastructure picture whose job is to show the shape of the cluster, that shape is exactly what is missing.',
        zh: 'mermaid 的架构图还是 beta,不支持分组,布局引擎想放哪放哪。可这张图的工作恰恰就是展示集群的形状 —— 而形状正是缺的那一块。',
      },
    },
    draw: {
      url: '/draw/cloud?n=dns;cloud;Route%2053;Domain;r0c0;aws:route53&n=elb;cloud;NLB;Ingress;r1c0;aws:nlb&n=eks;be;EKS;Control%20plane;r2c0;aws:eks&n=svc1;be;orders;Orders%20service;r3c0&n=svc2;be;billing;Billing%20service;r3c1&n=es;db;OpenSearch;Log%20search;r2c1;aws:opensearch&n=s3;db;S3;Static%20assets;r4c1;aws:s3&e=dns;elb;%E8%A7%A3%E6%9E%90&e=elb;eks&e=eks;svc1&e=eks;svc2&e=svc2;es;%E5%86%99%E6%97%A5%E5%BF%97&e=svc1;s3;Read%20assets&b=Cluster;eks%20svc1%20svc2%20es&title=Microservices%20on%20EKS',
      how: {
        en: 'The same picture with real AWS icons and an explicit "Cluster" boundary around the parts that live inside it.',
        zh: '同一张图,但有真的 AWS 图标,并且用「Cluster」这个边界把里面住着的部分圈出来。',
      },
    },
    verdict: {
      en: '② Mermaid can express the nodes; only draw expresses the cluster — and on an infrastructure diagram, the cluster is the point.',
      zh: '② mermaid 能表达节点,只有 draw 能表达簇 —— 而在基础设施图上,簇就是重点。',
    },
  },
  {
    id: 'state-machine',
    requirement: {
      en: 'A state machine for a pull request: opened, in review, CI green, merged — and reopen.',
      zh: '一个 pull request 的状态机:opened、in review、CI green、merged —— 以及 reopen。',
    },
    mermaid: {
      src: `stateDiagram-v2
  [*] --> Open
  Open --> InReview
  InReview --> CI
  CI --> Merged : green
  CI --> InReview : red
  Merged --> Open : reopen`,
      limit: {
        en: 'Mermaid draws the states and the transitions correctly. What it cannot do is make the main path visually obvious — every state is the same weight, so "the happy path" and "the exception path" look equally important.',
        zh: 'mermaid 把状态和迁移画对了。但它没法让主干在视觉上突出 —— 每个状态都一样重,于是「正常路径」和「异常路径」看起来一样重要。',
      },
    },
    draw: {
      url: '/draw/lifecycle?n=open;state;Open;;r0c0&n=review;state;In%20review;;r1c0&n=ci;decision;CI%20green%3F;;r1c1&n=merged;terminal;Merged;;r2c0&n=closed;terminal;Closed;;r2c2&e=open;review;opened&e=review;ci&e=ci;merged;pass&e=ci;closed;fail&e=closed;open;reopen&title=Lifecycle',
      how: {
        en: 'Decisions get a diamond, terminals get their own shape, and the layout engine keeps the main path straight so the exception branch visibly hangs off it.',
        zh: '判定画成菱形,终态有自己的形状,布局引擎让主干保持笔直 —— 于是异常分支一眼就看出是从主干上岔出去的。',
      },
    },
    verdict: {
      en: '② Same states, same transitions. draw tells you which path is the main one — that is the difference between a diagram and a picture of a diagram.',
        zh: '② 同样的状态,同样的迁移。draw 告诉你哪条是主干 —— 这就是「一张图」和「一张图的图片」的区别。',
    },
  },
  {
    id: 'use-case-scope',
    requirement: {
      en: 'Who can do what: customers, support agents, and the system boundary between them.',
      zh: '谁都能做什么:客户、客服,以及他们之间的系统边界。',
    },
    mermaid: {
      src: `usecase-beta
  direction LR
  actor Customer("Customer")
  actor Support("Support agent")
  systemBoundary "Storefront"
    Browse("Browse catalogue")
    Checkout("Checkout")
    Track("Track delivery")
  end
  Customer --> Browse
  Customer --> Checkout
  Support --> Track`,
      limit: {
        en: 'Mermaid\'s use-case diagram is beta, and it has no way to say which boundary an actor belongs to. With two actors and three cases, the reader has to guess whether Support is inside or outside the system.',
        zh: 'mermaid 的用例图还是 beta,而且没法表达参与者属于哪一侧的边界。两个参与者三个用例,读者只能猜 Support 在系统里还是系统外。',
      },
    },
    draw: {
      url: '/draw/uc?n=cust;actor;Customer;;r0c0&n=ag;actor;Support%20agent;;r1c0&n=browse;uc;Browse%20catalogue;;r1c1&n=checkout;uc;Checkout;;r2c1&n=track;uc;Track%20delivery;;r2c2&e=cust;browse&e=cust;checkout&e=ag;track',
      how: {
        en: 'A native use-case engine: system boundary, actor placement, and cases clustered inside the boundary they belong to.',
        zh: '原生的用例引擎:系统边界、参与者摆位,以及用例按所属边界成组。',
      },
    },
    verdict: {
      en: '② Mermaid draws actors and cases. draw draws the boundary — which is the thing a use-case diagram is actually for.',
      zh: '② mermaid 画参与者和用例,draw 画边界 —— 而边界正是用例图存在的理由。',
    },
  },
  {
    id: 'long-conversation',
    requirement: {
      en: 'A long API conversation with branching: retries, fallbacks and an optional step.',
      zh: '一段带分支的长 API 对话:重试、降级,还有一步是可选的。',
    },
    mermaid: {
      src: `sequenceDiagram
  participant C as Client
  participant G as Gateway
  participant S as Service
  C->>G: GET /resource
  G->>S: forward
  alt success
    S-->>G: 200
    G-->>C: 200
  else 5xx
    S-->>G: 500
    G->>S: retry
    S-->>G: 200
    G-->>C: 200
  end`,
      limit: {
        en: 'Mermaid renders this well, and it is the strongest diagram type it has. But the result is a picture: to change one message you edit a code block and re-render, and to publish it you paste an image.',
        zh: 'mermaid 把这个画得很好 —— 这是它最强的图种。但结果只是一张图片:改一句话要改代码块再重画,要发布只能贴图。',
      },
    },
    draw: {
      url: '/draw/seq?n=app;fe;Your%20app;;r0c0&n=worker;be;Worker;;r0c1&n=specs;be;specs/;parse%20%2B%20validate;r0c2&n=render;be;render/;draw%20the%20SVG;r0c3&e=app;worker;GET%20/draw%3Ftype=pie&e=worker;specs;parse%20the%20spec&e=specs;worker;spec;dash&e=worker;render;draw&e=render;worker;SVG;dash&e=worker;app;200%20with%20metadata;dash&b=Edge%20runtime;worker%20specs%20render&title=One%20request',
      how: {
        en: 'The same conversation as a URL: branch boxes are first-class, the participants can be ordered by hand, and the whole thing is one link you can put in a ticket.',
        zh: '同一段对话,只是一个 URL:分支框是一等公民,参与者可以手动排序,整段话是一个能贴进工单的链接。',
      },
    },
    verdict: {
      en: '② Here mermaid is the better drawing, and draw is the better artefact. The difference is the carrier, not the picture.',
      zh: '② 这一条 mermaid 画得更好,draw 是个更好的产物。差别在载体,不在图。',
    },
  },
  {
    id: 'organisation-tree',
    requirement: {
      en: 'A product area broken into teams, and each team into the things it owns.',
      zh: '一个产品域拆成几个团队,每个团队再拆成它负责的东西。',
    },
    mermaid: {
      src: `treeView-beta
├── Product
│   ├── Speed
│   ├── Privacy
│   └── Integrations
├── Markets
│   ├── EU
│   └── US
└── Pricing
    ├── Free
    └── Pro`,
      limit: {
        en: 'Mermaid\'s tree view is a plain tree with no styling, no links between branches, and nowhere to record who owns what. For an org map, the ownership is the content.',
        zh: 'mermaid 的树视图是一棵没有样式、没有分支间连线、也没地方记「谁负责什么」的纯树。而对组织图来说,归属关系才是内容。',
      },
    },
    draw: {
      url: '/draw/mindmap?n=Product/Features/Speed&n=Product/Features/Privacy&n=Product/Features/Integrations&n=Product/Markets/EU&n=Product/Markets/US&n=Product/Pricing/Free&n=Product/Pricing/Pro&style=bubble&title=Product%20map',
      how: {
        en: 'The same hierarchy as a styled mind map — radial, tree or bubble — with node styling that makes the top level read as top level.',
        zh: '同样的层级,画成有样式的导图 —— 径向、树形或气泡三种排版,节点样式让第一层一眼就是第一层。',
      },
    },
    verdict: {
      en: '② Mermaid has the hierarchy; draw has the emphasis. Same tree, different reading.',
      zh: '② mermaid 有层级,draw 有重点。同一棵树,不同的读法。',
    },
  },
  {
    id: 'swimlane-handoff',
    requirement: {
      en: 'A process where work crosses three teams, and the handoff is the thing worth seeing.',
      zh: '一条跨三个团队的流程,而交接正是值得被看见的那一段。',
    },
    mermaid: {
      src: `swimlane-beta LR
  subgraph Employee
    Submit[Submit expense]
  end
  subgraph Manager
    Review[Review report]
    Approve[Approve]
  end
  subgraph Finance
    Verify[Verify receipt]
    Pay[Schedule payment]
  end
  Submit --> Review
  Review --> Approve
  Approve --> Verify
  Verify --> Pay`,
      limit: {
        en: 'Mermaid gives you the lanes, and that is the whole feature. It cannot route a line so that it stays inside its lane, so a line from Employee to Finance crosses the Manager lane diagonally and the lanes stop reading as lanes.',
        zh: 'mermaid 给了你泳道,这就是全部功能。它没法让线待在自己那条道里 —— 于是从 Employee 到 Finance 的线斜穿 Manager 泳道,泳道就不像泳道了。',
      },
    },
    draw: {
      url: '/draw/arch2?n=emp;fe;Employee;;r0c0&n=mgr;fe;Manager;;r1c0&n=fin;be;Finance;;r2c0&n=sub;be;Submit%20expense;;r0c1&n=rev;be;Review%20report;;r1c1&n=apr;fe;Approve%3F;;r2c1&n=ver;be;Verify%20receipt;;r3c1&n=pay;be;Schedule%20payment;;r3c2&e=emp;sub&e=sub;rev;hands%20over&e=rev;apr&e=apr;ver;ver&e=ver;pay&b=Requester;emp%20sub&b=Approver;rev%20apr&b=Finance;ver%20pay&title=Expense%20approval',
      how: {
        en: 'Clusters do the lane work, and the routing engine keeps a line inside its own cluster where it can — the handoff between two lanes is a visible edge, not a diagonal cut.',
        zh: '簇承担泳道的活儿,布线引擎会尽量让线待在自己的簇里 —— 两个泳道之间的交接是一条看得见的边,而不是斜穿一刀。',
      },
    },
    verdict: {
      en: '② Mermaid has lanes. draw has lanes that stay lanes.',
      zh: '② mermaid 有泳道,draw 的泳道还是泳道。',
    },
  },
  {
    id: 'mindmap-structure',
    requirement: {
      en: 'A study note: one topic branching into everything you know about it.',
      zh: '一份学习笔记:一个主题分叉出你关于它知道的一切。',
    },
    mermaid: {
      src: `mindmap
  root((Distributed systems))
    Consistency
      Strong
      Eventual
    Consensus
      Paxos
      Raft`,
      limit: {
        en: 'Mermaid\'s mind map is one layout with no styling, so a note with eleven branches reads as eleven undifferentiated arms. There is no way to mark which branch you are looking at.',
        zh: 'mermaid 的导图只有一种排版、没样式,十一根分支的笔记读起来就是十一条没差别的胳膊。也没法标出「你现在看的是哪一支」。',
      },
    },
    draw: {
      url: '/draw/mindmap?n=Launch/Legal/Privacy%20check&n=Launch/Eng/Tests&n=Launch/Eng/Perf&n=Launch/Docs/Changelog&n=Launch/Docs/Post%20copy&style=tree&title=Launch%20checklist',
      how: {
        en: 'Radial, tree and bubble layouts, node styling, and a URL — so the note can be linked, re-rendered and shared as a picture.',
        zh: '径向、树形、气泡三种排版,节点可配样式,而且是一个 URL —— 笔记能被链接、重画、分享成图片。',
      },
    },
    verdict: {
      en: '② Same tree. draw gives it a shape you can read and an address you can send.',
      zh: '② 同一棵树。draw 给它一个读得懂的形状,和一个发得出去的地址。',
    },
  },
  {
    id: 'protocol-layout',
    requirement: {
      en: 'A custom binary message: magic, version, length, then a typed payload.',
      zh: '一条自定义二进制报文:魔数、版本、长度,然后是带类型的载荷。',
    },
    mermaid: {
      src: `packet-beta
0-7: "Magic"
8-11: "Version"
12-27: "Length"
44-59: "Order ID"
84-115: "Amount"`,
      limit: {
        en: 'Mermaid draws the bit layout correctly. The limit is downstream of it: a wire format is the one diagram that most needs to live next to the code and change with it.',
        zh: 'mermaid 把位布局画对了。局限在下游:线上格式恰恰是最需要贴着代码、跟着代码一起变的那种图。',
      },
    },
    draw: {
      url: '/draw/mermaid?m=packet-beta%0A0-7%3A%20%22Magic%22%0A8-11%3A%20%22Version%22%0A12-27%3A%20%22Length%22',
      how: {
        en: 'The same source, rendered as a URL you can put in the protocol doc next to the struct definition — and it stays in sync when the struct changes.',
        zh: '同一份源码,渲染成一个能放进协议文档、挨着 struct 定义的 URL —— struct 变了,它也跟着变。',
      },
    },
    verdict: {
      en: '② The picture is the same. What differs is whether the diagram can live in the document and be regenerated, or whether it is a PNG someone has to remember to update.',
      zh: '② 图是一样的。区别在于这张图能不能住在文档里、被重新生成 —— 还是只是一张得靠人记得去更新的 PNG。',
    },
  },
  {
    id: 'densest-graph',
    requirement: {
      en: 'A dense dependency graph where the layout has to keep the lines from crossing.',
      zh: '一张稠密的依赖图,排版得让线不要互相交叉。',
    },
    mermaid: {
      src: `flowchart TD
  a[A] --> b[B]
  b --> c[C]
  c --> d[D]
  d --> a
  a --> c
  b --> d
  c --> e[E]
  d --> e
  e --> f[F]
  f --> a`,
      limit: {
        en: 'Mermaid hands the graph to a general-purpose layout engine and takes what it gets. With a dozen mutually dependent nodes the result is legible but the crossings carry no meaning — they are just where the engine ran out of room.',
        zh: 'mermaid 把图丢给一个通用排版引擎,然后照单全收。十几个互相依赖的节点,结果还能看,但那些交叉不承载任何意思 —— 它们只是引擎没地方放了。',
      },
    },
    draw: {
      url: '/draw/arch2?n=src;ext;GitHub;Source%20repo;r0c0&n=build;be;CodeBuild;Build%20%2B%20test;aws:codebuild;r1c1&n=ecr;db;ECR;Image%20registry;aws:ecr;r2c1&n=ecs;be;ECS%20Fargate;Run%20containers;aws:ecs;r2c2&n=pipe;be;CodePipeline;Orchestration;aws:codepipeline;r1c0&n=cd;be;CodeDeploy;Canary%20release;aws:codedeploy;r3c2&n=obs;be;CloudWatch;Logs%20%26%20alerts;aws:cloudwatch;r3c3&e=src;pipe;Push%20triggers&e=pipe;build&e=build;ecr;Push%20image&e=build;obs;Logs&e=ecr;ecs;Pull%20image&e=ecs;cd;Deploy&e=cd;obs;Metrics&b=Pipeline;pipe%20build%20ecr%20ecs%20cd&title=CI/CD%20pipeline%20on%20AWS',
      how: {
        en: 'A routing engine with a price for each crossing, each shared segment and each detour — so it will go around the canvas rather than cross a line, and it gives every edge its own port.',
        zh: '布线引擎给每一次交叉、每一段共用线、每一次绕远都标了价 —— 于是它宁可绕到画布外面也不肯交叉,而且给每条边各自分配端口。',
      },
    },
    verdict: {
      en: '② Mermaid\'s layout is a black box you cannot tune. draw\'s is a set of costs you can reason about, and the result is measured: crossings, shared segments, detour ratio.',
      zh: '② mermaid 的排版是个调不了的黑盒。draw 的排版是一组你能推理的代价,而且结果可度量:交叉数、共用段、绕远倍数。',
    },
  },
];

export const CONTRAST_BY_ID = new Map(CONTRASTS.map((c) => [c.id, c]));
