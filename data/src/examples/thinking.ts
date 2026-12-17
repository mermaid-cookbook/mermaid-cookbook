// 思考与表达这一族的样例。
import type { Example } from '../types.js';

export const THINKING_EXAMPLES: Example[] = [
  // ── 思维导图 ──────────────────────────────────────────────────────────────
  {
    id: 'mindmap-learning-topic',
    diagram: 'mindmap',
    title: { en: 'A topic broken down', zh: '把一个主题拆开' },
    intent: {
      en: 'One idea branching into everything you know about it. Notes, brainstorms, syllabus maps.',
      zh: '一个想法分叉出你关于它知道的一切。笔记、头脑风暴、课程提纲。',
    },
    tags: ['notes', 'learning', 'structure'],
    src: `mindmap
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
      Slow`,
  },
  {
    id: 'mindmap-oncall-checklist',
    diagram: 'mindmap',
    title: { en: 'An on-call checklist', zh: '一份值班清单' },
    intent: {
      en: 'A checklist as a tree — the shape you actually want when you are panicking at 3am.',
      zh: '清单画成一棵树 —— 凌晨三点手忙脚乱时,你真正想要的就是这个形状。',
    },
    tags: ['oncall', 'checklist', 'process'],
    src: `mindmap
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
      Open a ticket`,
  },

  // ── 沃德利地图 ────────────────────────────────────────────────────────────
  {
    id: 'wardley-build-vs-buy',
    diagram: 'wardley',
    title: { en: 'Build or buy, mapped', zh: '自建还是采购,画在图上' },
    intent: {
      en: 'Evolution on one axis, control on the other. Where you sit says what you should do.',
      zh: '一根轴是演进,一根轴是控制。你在图上的位置决定了该做什么。',
    },
    tags: ['strategy', 'decision', 'landscape'],
    src: `wardley-beta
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

note "Billing is a commodity — buy it" [0.62, 0.85]`,
  },

  // ── Cynefin ──────────────────────────────────────────────────────────────
  {
    id: 'cynefin-incident',
    diagram: 'cynefin',
    title: { en: 'Which kind of problem is this?', zh: '这是哪一类问题' },
    intent: {
      en: 'A decision framework, not a process: known causes get a fix, unclear causes get an experiment.',
      zh: '是一个决策框架,不是流程:原因明确的套用做法,原因不明的先做实验。',
    },
    tags: ['decision', 'framework', 'incident'],
    src: `cynefin-beta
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
    "Unknown failure mode — stop and think"`,
  },

  // ── 更多思考类 ─────────────────────────────────────────────────────────
  {
    id: 'mindmap-reading-list',
    diagram: 'mindmap',
    title: { en: 'A reading list as a tree', zh: '一份读书清单,画成树' },
    intent: {
      en: 'A body of work organised by what you want from it, not by when you read it.',
      zh: '一堆书按「你想从它得到什么」组织,而不是按读的顺序。',
    },
    tags: ['notes', 'learning', 'structure'],
    src: `mindmap
  root((Reading list))
    Foundations
      Distributed systems
      Type theory
    Practice
      Refactoring
      Testing
    Craft
      Writing clearly
      Reviewing well`,
  },
  {
    id: 'wardley-team-topography',
    diagram: 'wardley',
    title: { en: 'Where our team sits on the map', zh: '我们团队在图上的位置' },
    intent: {
      en: 'Evolution against control, with you marked. The argument starts here.',
      zh: '演进对控制,把自己标上去。争论从这儿开始。',
    },
    tags: ['strategy', 'team', 'landscape'],
    src: `wardley-beta
title Where our team sits

anchor Our team [0.78, 0.58]
component Product [0.88, 0.42]
component Platform [0.62, 0.30]
component Payments [0.55, 0.72]
component Search [0.86, 0.70]
component Infrastructure [0.35, 0.45]

Our team -> Product
Our team -> Platform
Our team -> Payments
Our team -> Search
Platform -> Infrastructure

evolve Platform 0.88
evolve Infrastructure 0.30
evolve Payments 0.35

note "We own the parts that are evolving fast" [0.45, 0.62]`,
  },
  {
    id: 'cynefin-product-decisions',
    diagram: 'cynefin',
    title: { en: 'Which kind of problem is this?', zh: '这是哪一类问题' },
    intent: {
      en: 'Before you pick a process, work out which context you are in.',
      zh: '在挑方法之前,先弄清楚你处在哪种情境里。',
    },
    tags: ['decision', 'framework', 'product'],
    src: `cynefin-beta
  title Choosing a method

  complex
    "Run experiments"
    "Empathise with users"

  complicated
    "Analyse the data"
    "Apply the known best practice"

  clear
    "Follow the runbook"
    "Apply the same fix"

  chaotic
    "Act, then stabilise"

  confusion
    "Not a problem yet — figure out what it is"`,
  },

  {
    id: 'wardley-build-or-buy-payments',
    diagram: 'wardley',
    title: { en: 'Build or buy, from the buying side', zh: '自建还是采购,站在采购这一侧' },
    intent: {
      en: 'The same question as the main example, but from the buying side.',
      zh: '跟主例子同一个问题,但站在采购这一侧。',
    },
    tags: ['strategy', 'decision', 'landscape'],
    src: `wardley-beta
title Build or buy

anchor Payments [0.72, 0.46]
component Stripe [0.88, 0.28]
component Ledger [0.55, 0.22]
component Reconciliation [0.40, 0.55]
component Fraud [0.62, 0.72]

Payments -> Stripe
Payments -> Ledger
Payments -> Reconciliation
Payments -> Fraud

evolve Stripe 0.90
evolve Ledger 0.30
evolve Fraud 0.55

note "We build what we need to own" [0.36, 0.78]`,
  },
  {
    id: 'cynefin-incident-vs-strategy',
    diagram: 'cynefin',
    title: { en: 'Incident or strategy?', zh: '这是事故还是战略问题' },
    intent: {
      en: 'The same framework applied to a different question.',
      zh: '同一个框架,换个问题。',
    },
    tags: ['decision', 'framework', 'strategy'],
    src: `cynefin-beta
  title Which room are we in

  complex
    "Run a small bet"
    "Watch what customers do"

  complicated
    "Analyse the funnel"
    "Ask the domain expert"

  clear
    "Ship the fix"

  chaotic
    "Stabilise first, then decide"

  confusion
    "We do not know what kind of problem this is yet"`,
  },
];
