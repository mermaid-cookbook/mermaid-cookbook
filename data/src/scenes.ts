// 场景索引:「我要讲清 X」→ 该用哪种图。
//
// 这是图库的第二条线。第一条线按图种分(这是哪些图),这条线按需求分(我该用哪张)。
// 用户找图的方式通常是后者 —— 他带着一个要讲清楚的东西来,不是带着一个图种名来。
import type { SceneSpec } from './types.js';

export const SCENES: SceneSpec[] = [
  {
    id: 'api-request-flow',
    title: { en: 'How one request travels', zh: '一次请求怎么走完' },
    want: {
      en: 'Show what happens between the client and the data, in order, with the actors named.',
      zh: '讲清楚从客户端到数据之间按顺序发生了什么,参与的组件要标出来。',
    },
    diagrams: ['sequence', 'flowchart-v2'],
    examples: ['seq-http-request', 'seq-oauth-authorization-code',
    'seq-grpc-stream',
    'flow-api-gateway-routing'],
  },
  {
    id: 'auth-and-login',
    title: { en: 'Authentication and sessions', zh: '认证与会话' },
    want: {
      en: 'The login flow, the token lifecycle, and what happens on a bad credential.',
      zh: '登录流程、令牌的生命周期,以及凭据不对时会发生什么。',
    },
    diagrams: ['sequence', 'stateDiagram', 'flowchart-v2'],
    examples: ['flow-login-auth', 'state-session', 'seq-oauth-authorization-code',
    'seq-token-refresh',
    'flow-password-reset'],
  },
  {
    id: 'order-lifecycle',
    title: { en: 'Order lifecycle', zh: '订单的生命周期' },
    want: {
      en: 'Every state an order can be in and what moves it — for support and for code.',
      zh: '订单能处在哪些状态、什么让它迁移 —— 客服和代码都要看。',
    },
    diagrams: ['stateDiagram', 'flowchart-v2'],
    examples: ['state-order-lifecycle', 'flow-order-payment',
    'flow-elk-state-machine',
    'eventmodeling-order',],
  },
  {
    id: 'database-schema',
    title: { en: 'Database schema', zh: '数据库表结构' },
    want: {
      en: 'Tables, keys and the relationships between them, next to the migration.',
      zh: '表、主键、表之间的关系,放在迁移文件旁边。',
    },
    diagrams: ['er', 'classDiagram'],
    examples: ['er-commerce', 'er-multitenant', 'er-orders-inventory',
    'er-event-store',
    'er-content-platform'],
  },
  {
    id: 'system-architecture',
    title: { en: 'System architecture', zh: '系统架构' },
    want: {
      en: 'What the system is made of, at the level your reader can hold in their head.',
      zh: '系统由什么组成 —— 在你的读者能装进脑子的那个粒度上。',
    },
    diagrams: ['c4', 'architecture', 'flowchart-v2'],
    examples: ['c4-context', 'c4-container', 'c4-deployment', 'arch-service-groups',
    'c4-component',
    'c4-dynamic',
    'arch-cloud-and-onprem',
    'arch-event-driven',],
  },
  {
    id: 'ci-cd',
    title: { en: 'CI/CD and releases', zh: 'CI/CD 与发布' },
    want: {
      en: 'What the pipeline does, where it can fail, and when it ships.',
      zh: '流水线做了什么、会在哪儿挂、什么时候发布。',
    },
    diagrams: ['flowchart-v2', 'stateDiagram', 'gantt'],
    examples: ['flow-cicd-pipeline', 'state-ci-pipeline', 'gantt-release-plan',
    'flow-feature-flag-rollout'],
  },
  {
    id: 'incident-and-oncall',
    title: { en: 'Incidents and on-call', zh: '事故与值班' },
    want: {
      en: 'What happened, in order, and who did what — the shape of a postmortem.',
      zh: '按顺序发生了什么、谁做了什么 —— 复盘的形状。',
    },
    diagrams: ['timeline', 'swimlane', 'stateDiagram'],
    examples: ['timeline-incident', 'swimlane-incident', 'state-ticket-lifecycle',
    'seq-payment-webhook',
    'gantt-security-hardening',
    'swimlane-support-escalation',],
  },
  {
    id: 'root-cause',
    title: { en: 'Root cause analysis', zh: '根因分析' },
    want: {
      en: 'One effect, many candidate causes, grouped by kind.',
      zh: '一个结果,一堆候选原因,按类别分好。',
    },
    diagrams: ['ishikawa', 'flowchart-v2'],
    examples: ['ishikawa-latency',
    'ishikawa-failed-release',
    'ishikawa-customer-churn',],
  },
  {
    id: 'roadmap-and-planning',
    title: { en: 'Roadmap and planning', zh: '路线图与计划' },
    want: {
      en: 'What is planned, in what order, with the dependencies and the deadline.',
      zh: '计划做什么、什么顺序、依赖与截止时间是什么。',
    },
    diagrams: ['gantt', 'quadrantChart', 'timeline'],
    examples: ['gantt-release-plan', 'gantt-migration-phases', 'quadrant-roadmap-priorities', 'timeline-release-history',
    'timeline-deprecation',],
  },
  {
    id: 'process-and-approvals',
    title: { en: 'Cross-team process', zh: '跨团队流程' },
    want: {
      en: 'One process, split by who owns each step, with the handoffs visible.',
      zh: '一条流程,按负责人分段,交接处看得见。',
    },
    diagrams: ['swimlane', 'flowchart-v2', 'usecase'],
    examples: ['swimlane-expense-approval', 'flow-order-payment',
    'swimlane-release'],
  },
  {
    id: 'funnel-and-conversion',
    title: { en: 'Funnel and conversion', zh: '漏斗与转化' },
    want: {
      en: 'How many people entered, and where they stopped.',
      zh: '多少人进来,在哪一步停了。',
    },
    diagrams: ['sankey', 'journey', 'xychart'],
    examples: ['sankey-signup-funnel', 'journey-signup', 'xy-signup-funnel'],
  },
  {
    id: 'user-experience',
    title: { en: 'User experience', zh: '用户体验' },
    want: {
      en: 'How the experience felt at each step, not just what happened.',
      zh: '每一步的体验感受,不只是发生了什么。',
    },
    diagrams: ['journey', 'sankey'],
    examples: ['journey-signup', 'journey-support', 'sankey-signup-funnel',
    'journey-refund',
    'journey-first-week',],
  },
  {
    id: 'metrics-and-trends',
    title: { en: 'Metrics and trends', zh: '指标与趋势' },
    want: {
      en: 'A number over time, and how it compares to a plan or to another series.',
      zh: '一个随时间变化的数字,以及它跟计划或另一条系列的关系。',
    },
    diagrams: ['xychart', 'radar'],
    examples: ['xy-latency-trend', 'xy-budget-vs-actual', 'radar-build-profile',
    'xy-deploy-frequency',
    'xy-error-budget'],
  },
  {
    id: 'breakdown-and-share',
    title: { en: 'Breakdown and share', zh: '构成与占比' },
    want: {
      en: 'How one whole splits into parts — when there are only a few parts.',
      zh: '一个整体分成几份 —— 类别不多的时候。',
    },
    diagrams: ['pie', 'treemap'],
    examples: ['pie-traffic-sources', 'pie-error-budget', 'treemap-repo-size',
    'pie-revenue-split'],
  },
  {
    id: 'prioritisation',
    title: { en: 'Prioritisation and trade-offs', zh: '取舍与优先级' },
    want: {
      en: 'Things on two axes, and which quadrant to act on.',
      zh: '两轴上的东西,以及该在哪个象限下手。',
    },
    diagrams: ['quadrantChart', 'pie'],
    examples: ['quadrant-roadmap-priorities', 'quadrant-channel-matrix',
    'quadrant-risk-review'],
  },
  {
    id: 'profiles-and-scoring',
    title: { en: 'Profiles and scoring', zh: '画像与评分' },
    want: {
      en: 'One shape over several axes — strengths and gaps at a glance.',
      zh: '一条轮廓铺在若干轴上 —— 强项与短板一眼看到。',
    },
    diagrams: ['radar', 'venn'],
    examples: ['radar-team-skills', 'venn-feature-criteria',
    'radar-product-areas'],
  },
  {
    id: 'protocol-and-formats',
    title: { en: 'Protocols and wire formats', zh: '协议与线上格式' },
    want: {
      en: 'The exact layout of a message, field by field.',
      zh: '一条报文的精确布局,一个字段一个字段。',
    },
    diagrams: ['packet'],
    examples: ['packet-tcp-header', 'packet-custom-binary',
    'packet-udp-header',
    'block-event-pipeline',
    'packet-ipv4-header',],
  },
  {
    id: 'grammar-and-syntax',
    title: { en: 'Language grammar', zh: '语言的文法' },
    want: {
      en: 'A grammar as a picture, so nobody has to read the spec.',
      zh: '把文法画出来,谁都不用去读规范。',
    },
    diagrams: ['railroadEbnf', 'railroadAbnf', 'railroadPeg', 'railroad'],
    examples: ['railroad-ebnf-json', 'railroad-abnf-url', 'railroad-peg-config', 'railroad-ir-expression',
    'railroad-ebnf-env',
    'railroad-abnf-smtp',
    'railroad-peg-css',
    'railroad-ir-log-level',
    'railroad-ebnf-csv',
    'railroad-abnf-semver',
    'railroad-peg-http-range',],
  },
  {
    id: 'requirements-traceability',
    title: { en: 'Requirements and traceability', zh: '需求与追溯' },
    want: {
      en: 'Which requirement a test covers, and which risk a requirement addresses.',
      zh: '哪个测试覆盖哪个需求,哪个需求缓解了哪个风险。',
    },
    diagrams: ['requirement', 'usecase'],
    examples: ['req-traceability', 'req-risk-trace', 'usecase-checkout',
    'req-compliance'],
  },
  {
    id: 'product-scope',
    title: { en: 'Product scope', zh: '产品范围' },
    want: {
      en: 'Who the users are and what they are trying to do.',
      zh: '用户是谁,以及他们想做什么。',
    },
    diagrams: ['usecase', 'mindmap'],
    examples: ['usecase-checkout', 'usecase-admin', 'mindmap-learning-topic',
    'usecase-billing',
    'usecase-content-publishing',
    'venn-platform-team',],
  },
  {
    id: 'code-and-structure',
    title: { en: 'Code structure', zh: '代码结构' },
    want: {
      en: 'How the code or the types are organised.',
      zh: '代码或者类型是怎么组织的。',
    },
    diagrams: ['treeView', 'classDiagram', 'pie'],
    examples: ['treeview-project', 'class-plugin-system', 'pie-language-breakdown',
    'treemap-dependency-weight',
    'class-pricing-engine',
    'flow-elk-module-graph',
    'treemap-test-files',
    'treeview-service-tree',],
  },
  {
    id: 'distributed-systems',
    title: { en: 'Distributed systems', zh: '分布式系统' },
    want: {
      en: 'What happens across services, including the failure modes.',
      zh: '跨服务发生了什么,包括那些失败模式。',
    },
    diagrams: ['sequence', 'flowchart-v2'],
    examples: ['seq-queue-async', 'seq-saga-compensation', 'seq-db-transaction', 'flow-retry-backoff',
    'seq-payment-webhook'],
  },
  {
    id: 'data-pipelines',
    title: { en: 'Data pipelines and ETL', zh: '数据流水线与 ETL' },
    want: {
      en: 'Where the data comes from, what happens to it, and what to do when it is bad.',
      zh: '数据从哪来、被怎么处理、坏了该怎么办。',
    },
    diagrams: ['flowchart-v2', 'sankey', 'c4'],
    examples: ['flow-etl-pipeline', 'sankey-energy-flow', 'c4-deployment',
    'flow-cdn-invalidation'],
  },
  {
    id: 'git-and-versioning',
    title: { en: 'Git and branching', zh: 'Git 与分支策略' },
    want: {
      en: 'How the branches move, and when they merge.',
      zh: '分支怎么走,什么时候合。',
    },
    diagrams: ['gitGraph'],
    examples: ['git-branch-strategy', 'git-release-branch',
    'git-hotfix'],
  },
  {
    id: 'boards-and-workflow',
    title: { en: 'Boards and workflow', zh: '看板与工作流' },
    want: {
      en: 'Work items and where they sit.',
      zh: '工作项,以及它们在哪儿。',
    },
    diagrams: ['kanban', 'gantt'],
    examples: ['kanban-board', 'kanban-triage', 'gantt-onboarding'],
  },
  {
    id: 'strategy-and-decisions',
    title: { en: 'Strategy and decisions', zh: '战略与决策' },
    want: {
      en: 'Where things sit in a landscape, and which context you are in.',
      zh: '东西在格局里的位置,以及你处在哪种情境里。',
    },
    diagrams: ['wardley', 'cynefin', 'mindmap'],
    examples: ['wardley-build-vs-buy', 'cynefin-incident', 'mindmap-oncall-checklist',
    'wardley-team-topography',
    'cynefin-product-decisions',
    'wardley-build-or-buy-payments',
    'cynefin-incident-vs-strategy',],
  },
  {
    id: 'ai-and-agents',
    title: { en: 'AI and agents', zh: 'AI 与 agent' },
    want: {
      en: 'How an agent works, which tools it calls, and what it decides.',
      zh: 'agent 怎么工作、调了哪些工具、做了什么判断。',
    },
    diagrams: ['agentflow', 'eventmodeling', 'flowchart-v2'],
    examples: ['agentflow-review', 'eventmodeling-cart',
    'agentflow-research',],
  },
  {
    id: 'systems-and-hardware',
    title: { en: 'Systems and hardware', zh: '系统与硬件' },
    want: {
      en: 'The parts, in the order a signal or a request moves through them.',
      zh: '各个部件,以及信号或请求按什么顺序经过它们。',
    },
    diagrams: ['block', 'c4'],
    examples: ['block-signal-chain', 'block-layered-system', 'c4-container',
    'block-sensor-pipeline',],
  },
];

export const SCENE_BY_ID = new Map(SCENES.map((s) => [s.id, s]));

export function sceneOf(id: string): SceneSpec | undefined {
  return SCENE_BY_ID.get(id);
}

/** 某个场景名下的样例 id(已按场景表里的顺序) */
export function sceneExampleIds(scene: SceneSpec): string[] {
  return scene.examples;
}
