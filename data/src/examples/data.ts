// 数据与比较这一族的样例。
import type { Example } from '../types.js';

export const DATA_EXAMPLES: Example[] = [
  // ── 饼图 ─────────────────────────────────────────────────────────────────
  {
    id: 'pie-traffic-sources',
    diagram: 'pie',
    title: { en: 'Where the traffic comes from', zh: '流量来自哪里' },
    intent: {
      en: 'One whole, split into a handful of parts. The classic case where a pie is the right answer.',
      zh: '一个整体分成几份。饼图最该用的那种场景。',
    },
    tags: ['traffic', 'marketing', 'share'],
    src: `pie title Where the traffic comes from
  "Search" : 4200
  "Direct" : 3100
  "Social" : 1500
  "Referral" : 900
  "Newsletter" : 400`,
  },
  {
    id: 'pie-error-budget',
    diagram: 'pie',
    title: { en: 'An error budget, spent', zh: '错误预算花掉了多少' },
    intent: {
      en: 'Budget, spent, and what is left — the shape of an SRE conversation.',
      zh: '预算、花掉多少、还剩多少 —— SRE 谈话的形状。',
    },
    tags: ['sre', 'reliability', 'share'],
    src: `pie title Error budget for March
  "Spent on incidents" : 62
  "Spent on deploys" : 18
  "Still available" : 20`,
  },
  {
    id: 'pie-language-breakdown',
    diagram: 'pie',
    title: { en: 'Codebase by language', zh: '代码库的语言构成' },
    intent: {
      en: 'The picture that settles the "which language is this repo in" question.',
      zh: '一张图终结「这个仓库到底是什么语言」的问题。',
    },
    tags: ['code', 'audit', 'share'],
    src: `pie title Lines of code by language
  "TypeScript" : 48210
  "Go" : 23120
  "Shell" : 6180
  "SQL" : 3940
  "Other" : 2110`,
  },

  // ── XY 图 ────────────────────────────────────────────────────────────────
  {
    id: 'xy-latency-trend',
    diagram: 'xychart',
    title: { en: 'Latency over a day', zh: '一天的延迟曲线' },
    intent: {
      en: 'A number that moves over time. Bars and lines on one axis so you can see both level and trend.',
      zh: '一个随时间变化的数字。柱与线共用一根轴,量级和趋势一起看。',
    },
    tags: ['metrics', 'sre', 'time'],
    src: `xychart-beta
    title "p99 latency by hour (ms)"
    x-axis [00, 02, 04, 06, 08, 10, 12, 14, 16, 18, 20, 22]
    y-axis "Milliseconds" 0 --> 900
    line [120, 110, 105, 140, 320, 780, 840, 610, 480, 390, 260, 180]
    bar [40, 38, 36, 45, 120, 300, 340, 240, 190, 150, 90, 60]`,
  },
  {
    id: 'xy-signup-funnel',
    diagram: 'xychart',
    title: { en: 'Signups per week', zh: '每周注册数' },
    intent: {
      en: 'A trend you would otherwise put in a spreadsheet and paste as an image.',
      zh: '一条本来要放进表格、再截图贴出来的趋势线。',
    },
    tags: ['growth', 'product', 'time'],
    src: `xychart-beta
    title "New signups per week"
    x-axis [W1, W2, W3, W4, W5, W6, W7, W8]
    y-axis "Signups" 0 --> 900
    bar [120, 180, 240, 310, 420, 380, 610, 720]`,
  },
  {
    id: 'xy-budget-vs-actual',
    diagram: 'xychart',
    title: { en: 'Budget vs actual', zh: '预算对实际' },
    intent: {
      en: 'Two series on one axis: the gap between them is the whole message.',
      zh: '一根轴上两条系列 —— 它们之间的差就是全部信息。',
    },
    tags: ['finance', 'planning', 'comparison'],
    src: `xychart-beta
    title "Cloud spend — budget vs actual (k$)"
    x-axis [Jan, Feb, Mar, Apr, May, Jun]
    y-axis "Thousands" 0 --> 160
    bar [90, 95, 100, 110, 120, 130]
    line [88, 101, 97, 128, 116, 149]`,
  },

  // ── 雷达图 ────────────────────────────────────────────────────────────────
  {
    id: 'radar-team-skills',
    diagram: 'radar',
    title: { en: 'Two teams, five axes', zh: '两个团队,五根轴' },
    intent: {
      en: 'A profile rather than a ranking. Overlap means "these two teams are alike".',
      zh: '是画像不是排名。两条轮廓重叠意味着「这两个团队差不多」。',
    },
    tags: ['team', 'comparison', 'profile'],
    src: `radar-beta
  title Team skills
  axis speed["Speed"], stability["Stability"], ecosystem["Ecosystem"], docs["Docs"], dx["DX"]
  curve platform{8, 9, 7, 6, 8}
  curve product{6, 5, 8, 9, 7}
  max 10
  min 0`,
  },
  {
    id: 'radar-build-profile',
    diagram: 'radar',
    title: { en: 'A build, profiled', zh: '一次构建的画像' },
    intent: {
      en: 'One shape over several axes — where this build is strong and where it is thin.',
      zh: '一条轮廓铺在若干轴上 —— 这次构建强在哪、薄在哪。',
    },
    tags: ['ci-cd', 'metrics', 'profile'],
    src: `radar-beta
  title Build quality
  axis tests["Test coverage"], speed["Build speed"], deps["Dependency health"], docs["Docs"], rel["Release cadence"]
  curve main{9, 6, 7, 8, 8}
  curve next{5, 9, 6, 4, 6}
  max 10
  min 0`,
  },

  // ── 四象限 ────────────────────────────────────────────────────────────────
  {
    id: 'quadrant-roadmap-priorities',
    diagram: 'quadrantChart',
    title: { en: 'What to build next', zh: '下一步先做什么' },
    intent: {
      en: 'Impact against effort. The quadrant labels do the arguing for you.',
      zh: '影响力对成本。象限里的那几句话替你把架吵完了。',
    },
    tags: ['roadmap', 'prioritisation', 'planning'],
    src: `quadrantChart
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
    Legacy API v1: [0.12, 0.15]`,
  },
  {
    id: 'quadrant-channel-matrix',
    diagram: 'quadrantChart',
    title: { en: 'Marketing channels: reach vs conversion', zh: '渠道:触达对转化' },
    intent: {
      en: 'A positioning problem: which channels deserve more budget.',
      zh: '一个定位问题:哪些渠道值得加预算。',
    },
    tags: ['marketing', 'channels', 'prioritisation'],
    src: `quadrantChart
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
    Product referrals: [0.18, 0.91]`,
  },

  // ── 矩形树图 ──────────────────────────────────────────────────────────────
  {
    id: 'treemap-repo-size',
    diagram: 'treemap',
    title: { en: 'Repository size by directory', zh: '按目录分的仓库体积' },
    intent: {
      en: 'Hierarchy and magnitude in one picture — where the bulk of the code actually lives.',
      zh: '层级与量级在一张图里 —— 代码到底长在哪儿。',
    },
    tags: ['code', 'audit', 'hierarchy'],
    src: `treemap-beta
"src"
    "render": 420
    "parse": 260
    "client": 180
    "core": 90
"test"
    "unit": 140
    "e2e": 95
"docs": 40`,
  },

  // ── 韦恩图 ────────────────────────────────────────────────────────────────
  {
    id: 'venn-feature-criteria',
    diagram: 'venn',
    title: { en: 'What makes a feature worth shipping', zh: '一个功能凭什么该做' },
    intent: {
      en: 'Three overlapping criteria and the small region where all three meet.',
      zh: '三条交叠的标准,以及三者同时成立的那一小块。',
    },
    tags: ['product', 'decision', 'prioritisation'],
    src: `venn-beta
  title What makes a good feature
  set Desirable
  set Feasible
  set Viable
  union Desirable,Feasible["Buildable"]
  union Feasible,Viable["Sustainable"]
  union Desirable,Viable["Marketable"]
  union Desirable,Feasible,Viable["Ship it"]`,
  },

  // ── 鱼骨图 ────────────────────────────────────────────────────────────────
  {
    id: 'ishikawa-latency',
    diagram: 'ishikawa',
    title: { en: 'Why is checkout slow?', zh: '结账为什么慢' },
    intent: {
      en: 'Root cause analysis: categories of causes branching into one effect.',
      zh: '根因分析:原因分门别类,全都指向同一个结果。',
    },
    tags: ['incident', 'analysis', 'rootcause'],
    src: `ishikawa-beta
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
        Payment provider slow to respond`,
  },

  // ── 更多数据图 ─────────────────────────────────────────────────────────
  {
    id: 'pie-support-tickets',
    diagram: 'pie',
    title: { en: 'What the tickets are about', zh: '工单都在问什么' },
    intent: {
      en: 'The quickest read on where support time actually goes.',
      zh: '支持的时间到底花在哪儿,一眼看出来。',
    },
    tags: ['support', 'product', 'share'],
    src: `pie title Open tickets by topic
  "How do I…" : 412
  "It broke" : 233
  "Feature request" : 168
  "Refund" : 96
  "Other" : 54`,
  },
  {
    id: 'pie-revenue-split',
    diagram: 'pie',
    title: { en: 'Where the revenue comes from', zh: '收入从哪来' },
    intent: {
      en: 'One whole, split by who pays. The slide everyone asks for.',
      zh: '一个整体,按谁付的钱分开。所有人都要的那张幻灯片。',
    },
    tags: ['finance', 'revenue', 'share'],
    src: `pie title Revenue by segment
  "Enterprise" : 4200000
  "Mid-market" : 2600000
  "Self-serve" : 900000
  "Services" : 480000`,
  },
  {
    id: 'xy-deploy-frequency',
    diagram: 'xychart',
    title: { en: 'Deployments per week', zh: '每周发布次数' },
    intent: {
      en: 'A number over time, where the trend is the whole point.',
      zh: '随时间变化的数,趋势本身就是重点。',
    },
    tags: ['delivery', 'metrics', 'time'],
    src: `xychart-beta
    title "Deploys per week"
    x-axis [W1, W2, W3, W4, W5, W6, W7, W8, W9, W10, W11, W12]
    y-axis "Deploys" 0 --> 60
    bar [8, 12, 9, 15, 18, 14, 22, 26, 21, 30, 34, 38]
    line [8, 12, 9, 15, 18, 14, 22, 26, 21, 30, 34, 38]`,
  },
  {
    id: 'xy-error-budget',
    diagram: 'xychart',
    title: { en: 'Error budget, quarter by quarter', zh: '错误预算,一个季度一个季度' },
    intent: {
      en: 'Two series on one axis: what you spent, and what you had.',
      zh: '一根轴上两条系列:花掉的,以及本来有的。',
    },
    tags: ['sre', 'reliability', 'budget'],
    src: `xychart-beta
    title "Error budget"
    x-axis [Q1, Q2, Q3, Q4]
    y-axis "Percent" 0 --> 100
    bar [42, 61, 28, 55]
    line [100, 100, 100, 100]`,
  },
  {
    id: 'radar-product-areas',
    diagram: 'radar',
    title: { en: 'How four product areas score', zh: '四个产品方向的评分' },
    intent: {
      en: 'Four shapes on one frame — the gaps between them are the conversation.',
      zh: '一个框里四条轮廓 —— 它们之间的差距就是要谈的事。',
    },
    tags: ['product', 'comparison', 'profile'],
    src: `radar-beta
  title Product area scores
  axis reach["Reach"], quality["Quality"], speed["Speed"], cost["Cost"], retention["Retention"]
  curve search["Search"]{72, 68, 55, 40, 61}
  curve billing["Billing"]{45, 88, 74, 62, 85}
  curve mobile["Mobile"]{66, 52, 48, 78, 44}
  curve platform["Platform"]{38, 74, 92, 55, 70}
  max 100
  min 0`,
  },
  {
    id: 'quadrant-risk-review',
    diagram: 'quadrantChart',
    title: { en: 'Risks worth a week of work', zh: '值得花一周处理的风险' },
    intent: {
      en: 'Impact against likelihood — the quadrant labels are the decision.',
      zh: '影响对可能性 —— 象限里那几句话就是决定。',
    },
    tags: ['risk', 'review', 'prioritisation'],
    src: `quadrantChart
    title Risk review
    x-axis Low impact --> High impact
    y-axis Unlikely --> Likely
    quadrant-1 Plan for it
    quadrant-2 Deal with it now
    quadrant-3 Accept
    quadrant-4 Watch it
    Data loss on deploy: [0.92, 0.55]
    Slow CI: [0.35, 0.78]
    Dependency outage: [0.70, 0.30]
    Flaky test: [0.22, 0.66]`,
  },
  {
    id: 'treemap-dependency-weight',
    diagram: 'treemap',
    title: { en: 'Where the dependency weight sits', zh: '依赖的重量压在哪' },
    intent: {
      en: 'Hierarchy and magnitude together — which package is worth unpicking.',
      zh: '层级与量级放在一起 —— 哪个包值得先拆。',
    },
    tags: ['code', 'dependencies', 'hierarchy'],
    src: `treemap-beta
"node_modules"
    "aws-sdk": 480
    "lodash": 210
    "typescript": 190
    "rxjs": 140
    "date-fns": 70
"src"
    "core": 320
    "ui": 260
    "api": 180`,
  },
  {
    id: 'venn-team-overlap',
    diagram: 'venn',
    title: { en: 'Where the skills overlap', zh: '技能重叠在哪' },
    intent: {
      en: 'Sets of people, and the part that belongs to two teams at once.',
      zh: '人的集合,以及同时属于两个团队的那一块。',
    },
    tags: ['team', 'skills', 'hiring'],
    src: `venn-beta
  title Who can do what
  set Backend
  set Frontend
  set Infra
  union Backend,Frontend["Full stack"]
  union Backend,Infra["Platform"]
  union Frontend,Infra["SRE"]
  union Backend,Frontend,Infra["All three"]`,
  },
  {
    id: 'ishikawa-failed-release',
    diagram: 'ishikawa',
    title: { en: 'Why did the release fail?', zh: '发布为什么挂了' },
    intent: {
      en: 'One bad outcome, grouped candidate causes.',
      zh: '一个坏结果,按类别分开的候选原因。',
    },
    tags: ['incident', 'analysis', 'release'],
    src: `ishikawa-beta
    Release failed
    Code
        Unreviewed migration
        Flaky test retried into a pass
    Process
        No canary window
        Rollback plan not rehearsed
    Environment
        Staging differs from production
        Certificate expired`,
  },

  {
    id: 'treemap-test-files',
    diagram: 'treemap',
    title: { en: 'Where the slow tests are', zh: '慢测试在哪儿' },
    intent: {
      en: 'Runtime by directory — the picture that decides which suite to fix first.',
      zh: '按目录分的耗时 —— 决定先修哪个测试套件的那张图。',
    },
    tags: ['testing', 'performance', 'hierarchy'],
    src: `treemap-beta
"tests"
    "e2e": 420
    "integration": 260
    "unit": 90
"src"
    "core": 310
    "ui": 240
    "api": 150`,
  },
  {
    id: 'venn-platform-team',
    diagram: 'venn',
    title: { en: 'What the platform team owns', zh: '平台团队负责什么' },
    intent: {
      en: 'Three responsibilities, and the parts of the job that belong to two of them.',
      zh: '三样职责,以及其中两样都沾的那部分。',
    },
    tags: ['team', 'skills', 'ownership'],
    src: `venn-beta
  title Platform team scope
  set Infrastructure
  set Tooling
  set On-call
  union Infrastructure,Tooling["Build vs run"]
  union Tooling,On-call["Automate the boring parts"]
  union Infrastructure,On-call["Keep it up"]
  union Infrastructure,Tooling,On-call["Everything else"]`,
  },
  {
    id: 'ishikawa-customer-churn',
    diagram: 'ishikawa',
    title: { en: 'Why customers churn', zh: '客户为什么流失' },
    intent: {
      en: 'One outcome, grouped candidate causes — the shape of a churn review.',
      zh: '一个结果,分组的候选原因 —— 流失复盘的形状。',
    },
    tags: ['product', 'analysis', 'churn'],
    src: `ishikawa-beta
    Churn
    Product
        Missing integrations
        No self-serve trial
    Pricing
        Too many tiers
        Annual only for small teams
    Onboarding
        No templates
        First value takes a week
    Support
        Slow first reply`,
  },
];
