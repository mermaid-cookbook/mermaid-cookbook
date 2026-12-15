// 时间与节奏这一族的样例。
import type { Example } from '../types.js';

export const TIME_EXAMPLES: Example[] = [
  // ── 甘特图 ────────────────────────────────────────────────────────────────
  {
    id: 'gantt-release-plan',
    diagram: 'gantt',
    title: { en: 'Release plan with dependencies', zh: '带依赖的发布计划' },
    intent: {
      en: 'Work laid on a calendar, with the tasks that block other tasks written as dependencies.',
      zh: '把工作摊在日历上,并且把「谁卡着谁」写成依赖。',
    },
    tags: ['roadmap', 'planning', 'ci-cd'],
    src: `gantt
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
  Public launch       :milestone, launch, after beta, 0d`,
  },
  {
    id: 'gantt-onboarding',
    diagram: 'gantt',
    title: { en: 'New hire onboarding', zh: '新人入职计划' },
    intent: {
      en: 'A plan whose audience is a person, not a team — the shape is the message.',
      zh: '一份给「人」看的计划,而不是给团队看的 —— 形状本身就是信息。',
    },
    tags: ['onboarding', 'people', 'planning'],
    src: `gantt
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
  On-call shadowing   :          oncall, 2026-01-26, 2026-01-30`,
  },
  {
    id: 'gantt-migration-phases',
    diagram: 'gantt',
    title: { en: 'A phased migration', zh: '分阶段的迁移' },
    intent: {
      en: 'How a migration is cut over in slices, with the cutover itself as a milestone.',
      zh: '一次迁移怎么分片切过去,切换本身是一个里程碑。',
    },
    tags: ['migration', 'infra', 'planning'],
    src: `gantt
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
  Decommission old    :        cleanup, after switch, 7d`,
  },

  // ── 时间线 ────────────────────────────────────────────────────────────────
  {
    id: 'timeline-release-history',
    diagram: 'timeline',
    title: { en: 'Release history', zh: '发版历史' },
    intent: {
      en: 'One axis, dated events. The shape of a product\'s life at a glance.',
      zh: '一根轴,带日期的事件。一个产品的生命线一眼看到头。',
    },
    tags: ['history', 'changelog', 'product'],
    src: `timeline
  title The road to 1.0
  2023-03 : First commit : CLI only
  2023-09 : Public beta : 40 users
  2024-02 : Plugin system
  2024-08 : Team workspace
  2025-01 : 1.0 released
  2025-09 : Self-hosted edition
  2026-04 : Mermaid edition`,
  },
  {
    id: 'timeline-incident',
    diagram: 'timeline',
    title: { en: 'Incident timeline', zh: '事故时间线' },
    intent: {
      en: 'The format every postmortem uses: when it started, when you noticed, when it ended.',
      zh: '每份复盘都在用的格式:什么时候开始、什么时候发现、什么时候结束。',
    },
    tags: ['incident', 'postmortem', 'timeline'],
    src: `timeline
  title Checkout latency incident, 14 March 2026
  0912 : Deploy of pricing service v2.4
  0931 : p99 latency alert fires
  0938 : On-call acknowledges
  0952 : Bad config found in the release
  1004 : Rollback complete
  1015 : Latency back to normal
  1040 : Customer complaints stop
  1400 : Incident closed`,
  },

  // ── 用户旅程 ──────────────────────────────────────────────────────────────
  {
    id: 'journey-signup',
    diagram: 'journey',
    title: { en: 'Signup journey, with the dip', zh: '注册旅程,以及那个低谷' },
    intent: {
      en: 'Satisfaction per step. The dip is the point — it says exactly where to fix the product.',
      zh: '每一步的满意度。那个塌下去的地方就是重点 —— 它直接指出该改哪儿。',
    },
    tags: ['ux', 'onboarding', 'funnel'],
    src: `journey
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
    Invite a teammate: 5: User`,
  },
  {
    id: 'journey-support',
    diagram: 'journey',
    title: { en: 'Getting help from support', zh: '找客服求助' },
    intent: {
      en: 'The support experience as the customer sees it — the handover is usually where the score drops.',
      zh: '客户眼里的客服体验 —— 分数掉下来通常就掉在转接那一步。',
    },
    tags: ['support', 'ux', 'service'],
    src: `journey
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
    Money arrives: 5: Customer`,
  },
];
