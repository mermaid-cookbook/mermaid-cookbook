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
];
