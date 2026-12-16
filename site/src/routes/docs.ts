// 文档页:语法速查、mermaid ↔ draw 对照、选型判定表、以及 v12 的坑。
import docsView from '../views/docs.html';
import { fill } from '../fill.js';
import { SITE_CSS, MERMAID_PRELOAD, siteScript, siteFooter, siteHeader } from '../site.js';
import { esc, L } from '../i18n.js';
import { link, pageSlots, urlPath, type PageCtx } from '../page.js';
import { CONTRASTS, DIAGRAMS, DOCS, GAPS, GAP_COUNTS, GROUPS, MANUALS, SNIPPETS, SKINS } from '../data.js';
import { htmlResponse } from '../http.js';





export function docsPage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const t = (en: string, zh: string) => esc(l.raw(en, zh));

  // ── 选型判定表 ────────────────────────────────────────────────────────────
  const decision = `<table class="doc-table">
<thead><tr>
  <th>${t('You are writing in…', '你写在哪')}</th>
  <th>${t('The renderer…', '渲染环境')}</th>
  <th>${t('Needs annotation / agent-readable data?', '要标注 / 要 agent 读数?')}</th>
  <th>${t('Reach for', '用哪个')}</th>
</tr></thead>
<tbody>
<tr><td>${t('Markdown with a mermaid plugin', 'Markdown 且有 mermaid 插件')}</td>
    <td>${t('GitHub, Obsidian, VS Code', 'GitHub、Obsidian、VS Code')}</td>
    <td>${t('No', '不要')}</td>
    <td><b>${t('mermaid code block', 'mermaid 代码块')}</b></td></tr>
<tr><td>${t('Markdown with a mermaid plugin', 'Markdown 且有 mermaid 插件')}</td>
    <td>${t('GitHub, Obsidian, VS Code', 'GitHub、Obsidian、VS Code')}</td>
    <td>${t('Yes', '要')}</td>
    <td><b>${t('mermaid code block', 'mermaid 代码块')}</b> ${t('plus a draw link for the annotated version', '再加上一个 draw 链接放标注版')}</td></tr>
<tr><td>${t('README, issue, PR, blog', 'README、issue、PR、博客')}</td>
    <td>${t('Anywhere images work', '任何能放图的地方')}</td>
    <td>${t('No', '不要')}</td>
    <td><b>${t('mermaid code block', 'mermaid 代码块')}</b></td></tr>
<tr><td>${t('README, issue, PR, blog', 'README、issue、PR、博客')}</td>
    <td>${t('Email, PDF, chat — no SVG', '邮件、PDF、聊天 —— 不吃 SVG')}</td>
    <td>${t('No', '不要')}</td>
    <td><b>${t('mermaid code block', 'mermaid 代码块')}</b> ${t('exported to PNG', '导出成 PNG')}</td></tr>
<tr><td>${t('A spec, a design doc, an agent', '规范、设计文档、交给 agent')}</td>
    <td>${t('Something an agent has to read or rewrite', '需要 agent 读或改')}</td>
    <td>${t('Yes', '要')}</td>
    <td><b>${t('x-cmd/draw', 'x-cmd/draw')}</b> ${t('— the data is in the URL', '—— 数据在 URL 里')}</td></tr>
<tr><td>${t('A dense, grouped architecture', '稠密、分组的架构图')}</td>
    <td>${t('Anywhere', '哪儿都行')}</td>
    <td>${t('No', '不要')}</td>
    <td><b>${t('x-cmd/draw', 'x-cmd/draw')}</b> ${t('— clusters, icons, routed edges', '—— 分组、图标、绕开的连线')}</td></tr>
</tbody>
</table>
<p class="doc-note">${t(
  'This table is a reference, not a rule. Pick by the requirement; the two are partners, not rivals.',
  '这张表是参考,不是硬规则。按需求来选 —— 两者是伙伴,不是对手。',
)}</p>`;

  // ── mermaid ↔ draw 对照 ────────────────────────────────────────────────────
  const mapping = `<table class="doc-table">
<thead><tr>
  <th>${t('mermaid', 'mermaid')}</th>
  <th>${t('draw', 'draw')}</th>
  <th>${t('Same source?', '同一份源码?')}</th>
</tr></thead>
<tbody>
${DIAGRAMS.filter((d) => d.draw).map((d) => {
  const via = d.draw!.via;
  const same =
    via === 'source'
      ? t('Yes', '是')
      : via === 'manual'
        ? t('No — different parameter syntax', '否 —— 参数写法不同')
        : t('No — draw has no such diagram', '否 —— draw 没有这一类');
  const endpoint = via === 'none' ? '—' : d.draw!.endpoint;
  return `<tr><td><a href="${link(ctx, `/gallery/${d.id}`)}">${esc(l.raw(d.title.en, d.title.zh))}</a> <code>${esc(d.keywords[0])}</code></td>` +
    `<td>${endpoint === '—' ? '—' : `<code>${esc(endpoint)}</code>`}</td><td>${same}</td></tr>`;
}).join('')}
</tbody></table>
<p class="doc-note">${t(
  `${GAP_COUNTS.source} of ${GAP_COUNTS.total} diagram types draw can render from the same mermaid source. ${GAP_COUNTS.manual} need draw's own parameter syntax, and ${GAP_COUNTS.none} draw does not have yet.`,
  `${GAP_COUNTS.total} 种图里,draw 能直接吃同一份源码的有 ${GAP_COUNTS.source} 种,${GAP_COUNTS.manual} 种要换成 draw 自己的写法,还有 ${GAP_COUNTS.none} 种 draw 还没有。`,
)} <a href="${link(ctx, '/gaps')}">${t('Full gap list', '完整缺口清单')}</a></p>`;

  // ── 语法速查 ──────────────────────────────────────────────────────────────
  const syntax = GROUPS.map((g) => {
    const items = DIAGRAMS.filter((d) => d.group === g.id);
    const rows = items.map((d) => {
      const snips = SNIPPETS[d.id];
      const docLink = DOCS[d.id] ? `<a href="${DOCS[d.id]}" target="_blank" rel="noopener">${t('docs', '文档')}</a>` : '';
      const code = snips?.length
        ? `<pre class="code">${esc(snips[0].code)}</pre>`
        : `<p class="doc-note">${t('No cheat sheet here — see the official docs.', '这一族没有速查 —— 看官方文档。')}</p>`;
      return `<details class="doc-snip">
  <summary><span class="doc-snip-name">${esc(l.raw(d.title.en, d.title.zh))}</span> <code>${esc(d.keywords[0])}</code></summary>
  <p class="doc-purpose">${esc(l.raw(d.purpose.en, d.purpose.zh))}</p>
  ${code}
  <p class="doc-links">${docLink} <a href="${link(ctx, `/gallery/${d.id}`)}">${t('examples', '样例')}</a></p>
</details>`;
    }).join('');
    return `<section class="doc-sec">
  <h2>${esc(l.raw(g.title.en, g.title.zh))}</h2>
  <p class="doc-note">${esc(l.raw(g.desc.en, g.desc.zh))}</p>
  ${rows}
</section>`;
  }).join('');

  // ── v12 的坑 ──────────────────────────────────────────────────────────────
  const gotchas = `<ul class="doc-list">
<li><b>${t('Reserved words in flowcharts', '流程图里的保留字')}</b> — ${t(
    '`end` and `call` cannot be used as node ids. `call[Call downstream]` parses, but `wait --> call` does not.',
    '`end` 和 `call` 不能当节点 id。`call[Call downstream]` 能解析,但 `wait --> call` 不行。',
  )}</li>
<li><b>${t('draw matches the keyword, not the diagram', 'draw 认的是关键字,不是图种')}</b> — ${t(
    'draw expects `sankey-beta`, `xychart-beta`, `radar-beta`, `block-beta`, `packet-beta`. Mermaid accepts both spellings; draw only the -beta one.',
    'draw 认 `sankey-beta`、`xychart-beta`、`radar-beta`、`block-beta`、`packet-beta`。mermaid 两种拼法都收,draw 只收 -beta 那种。',
  )}</li>
<li><b>${t('GitHub drops a few things', 'GitHub 会丢掉一些东西')}</b> — ${t(
    '`%%{init:…}%%` is ignored (so your theme does not apply), `click` and tooltip handlers are stripped, and the fence must be lowercase `mermaid`.',
    '`%%{init:…}%%` 会被忽略(所以主题不生效),`click` 与 tooltip 会被剥掉,代码围栏必须是小写的 `mermaid`。',
  )}</li>
<li><b>${t('Em dash is not an arrow', '破折号不是箭头')}</b> — ${t(
    '`—>` does nothing. Mermaid only understands `-->`, `-.->`, `--x`, `--o`.',
    '`—>` 什么也不是。mermaid 只认 `-->`、`-.->`、`--x`、`--o`。',
  )}</li>
<li><b>${t('The line number in the error may be wrong', '报错里的行号可能是错的')}</b> — ${t(
    'The "Parse error on line N" in the message is where the parser choked, which is often not the line you broke. Its structured hash.loc.first_line is the accurate one — that is what the editor here reads.',
    'mermaid 报文里那句「Parse error on line N」是解析器卡住的位置,往往不是你写错的那一行。它结构化的 hash.loc.first_line 才是准的 —— 本站的编辑器读的是那个。',
  )}</li>
<li><b>${t('v12 changed the layout engine', 'v12 换了排版引擎')}</b> — ${t(
    'Since 12.0.0, ELK is the default layout for flowcharts, state, class, ER and requirement diagrams, so diagrams written for v11 re-layout when you upgrade.',
    '从 12.0.0 起,流程图、状态图、类图、ER 图、需求图的默认排版换成了 ELK —— 为 v11 写的图升级后会重新排版。',
  )}</li>
<li><b>${t('Beta diagram types', 'beta 图种')}</b> — ${t(
    'architecture, usecase, treeView, treemap, venn, ishikawa, wardley, cynefin, railroad*, swimlane, agentflow, eventmodeling and info are still beta. Their syntax may change without a major version.',
    'architecture、usecase、treeView、treemap、venn、ishikawa、wardley、cynefin、railroad*、swimlane、agentflow、eventmodeling、info 还都是 beta,语法可能在不升大版本的情况下就改。',
  )}</li>
</ul>`;

  // ── URL 契约 ──────────────────────────────────────────────────────────────
  const urls = `<table class="doc-table">
<thead><tr><th>${t('URL', 'URL')}</th><th>${t('What it gives you', '给你什么')}</th></tr></thead>
<tbody>
<tr><td><code>/editor?code=&lt;source&gt;</code></td><td>${t(
    'The editor, preloaded. Plain text, so an agent can read and write it. This is the canonical form on this site.',
    '预填好源码的编辑器。纯文本,agent 能直接读和改。这是本站的正式形态。',
  )}</td></tr>
<tr><td><code>/editor?e=&lt;example id&gt;</code></td><td>${t('The editor, preloaded with an example from the gallery.', '预填案例库例子的编辑器。')}</td></tr>
<tr><td><code>x-cmd.com/draw/mermaid?m=&lt;source&gt;</code></td><td>${t(
    'The same source rendered by draw. SVG; add format=png for a bitmap.',
    '同一份源码,draw 渲染的结果。SVG;加 format=png 出位图。',
  )}</td></tr>
<tr><td><code>/data/examples.json</code></td><td>${t('The whole example library as JSON.', '整个案例库的 JSON。')}</td></tr>
<tr><td><code>/llms.txt</code></td><td>${t('The contract, written for an agent.', '给 agent 看的契约。')}</td></tr>
</tbody></table>`;


  // ── 实测出来的结论 ────────────────────────────────────────────────────────
  const measured = `<section class="doc-sec">
  <h2>${t('What we measured', '我们测出来的')}</h2>
  <p class="doc-note">${t(
    'Not reasoned into existence: all 37 diagram types, 72 working examples and 12 deep cases were run through both engines, and the difference was written down. Full write-up in the repo (docs/cognition.md).',
    '不是想出来的:37 种图、72 个样例、12 个深度场景,逐个在两个引擎上跑过一遍,差在哪都记下来了。完整版在仓里(docs/cognition.md)。',
  )}</p>
  <table class="doc-table">
    <thead><tr>
      <th>${t('Of the 37 mermaid types…', '37 种图里')}</th>
      <th>${t('Count', '数量')}</th>
      <th>${t('Which', '哪些')}</th>
    </tr></thead>
    <tbody>
      <tr><td>${t('draw renders the same source', 'draw 能吃同一份源码')}</td><td>${GAP_COUNTS.source}</td>
          <td>${DIAGRAMS.filter((d) => d.draw?.via === 'source').map((d) => esc(d.keywords[0])).join(', ')}</td></tr>
      <tr><td>${t('draw needs its own syntax', 'draw 要换成自己的写法')}</td><td>${GAP_COUNTS.manual}</td>
          <td>${MANUALS.map((r) => esc(r.diagram.keywords[0])).join(', ')}</td></tr>
      <tr><td>${t('draw does not have it yet', 'draw 还没有')}</td><td>${GAP_COUNTS.none}</td>
          <td>${GAPS.map((r) => esc(r.diagram.keywords[0])).join(', ')}</td></tr>
    </tbody>
  </table>
  <p class="doc-note">${t(
    `Of the ${CONTRASTS.length} deep cases, the verdict is almost always the second kind: mermaid can draw it, but draws it so generically that the requirement gets sanded away — the subnet boundary, the icon, the ownership, the main path. What genuinely belongs to draw is what only draw can express: cluster boundaries, real cloud icons, port allocation, the annotation layer.`,
    `${CONTRASTS.length} 个深度场景里,判词几乎总是第二条:mermaid 画得出来,但画得太通用,需求里的关键信息(网段边界、真实图标、归属关系、主干路径)被磨平了。真正只属于 draw 的,是 draw 才有的表达:簇边界、云厂商图标、端口分配、标注层。`,
  )}</p>
</section>`;

  const body = `
<section class="doc-sec">
  <h2>${t('Which one should I use?', '该用哪个?')}</h2>
  <p class="doc-note">${t(
    'Mermaid and x-cmd/draw are both good ways to make a diagram. They are not competitors; they cover different ground. Mermaid is a general DSL you type into Markdown. draw is a renderer whose data lives in the URL, so the diagram can be read and rewritten by an agent, annotated, and exported in any format.',
    'mermaid 和 x-cmd/draw 都是画图的好办法,它们不是对手,只是覆盖的地方不同。mermaid 是一套写进 Markdown 的通用 DSL;draw 是一个「数据在 URL 里」的渲染器 —— 所以图能被 agent 读和改、能加标注、能导出成任何格式。',
  )}</p>
  ${decision}
</section>

<section class="doc-sec">
  <h2>${t('mermaid ↔ draw', 'mermaid ↔ draw')}</h2>
  ${mapping}
</section>

${measured}


<section class="doc-sec">
  <h2>${t('Syntax cheat sheet', '语法速查')}</h2>
  ${syntax}
</section>

<section class="doc-sec">
  <h2>${t('Things that bite', '容易踩的坑')}</h2>
  ${gotchas}
</section>

<section class="doc-sec">
  <h2>${t('URLs', 'URL')}</h2>
  ${urls}
</section>`;

  return fill(docsView, {
    ...pageSlots(ctx),
    pageTitle: l.raw('Mermaid docs · X-CMD', 'Mermaid 文档 · X-CMD'),
    pageDesc: esc(l.raw(
      'Syntax, the mermaid ↔ draw mapping, and how to choose between them.',
      '语法、mermaid ↔ draw 的对照,以及两者怎么选。',
    )),
    heading: esc(l.raw('Mermaid docs', 'Mermaid 文档')),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${docsCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('docs', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    body,
  });
}

export function docsHandler(ctx: PageCtx): Response {
  return htmlResponse(docsPage(ctx));
}

const docsCss = `
.docs-page{padding-bottom:64px}
.doc-sec{margin:44px 0}
.doc-sec h2{font-size:19px;font-weight:600;margin:0 0 10px;letter-spacing:-.01em}
.doc-table{width:100%;border-collapse:collapse;font-size:13.5px;margin:14px 0}
.doc-table th{text-align:left;font-size:11.5px;color:var(--faint);font-weight:500;padding:8px 10px;border-bottom:1px solid var(--line)}
.doc-table td{padding:10px;border-bottom:1px solid var(--line);vertical-align:top}
.doc-table code{font-family:var(--mono);font-size:11.5px;color:var(--accent)}
.doc-note{font-size:13px;color:var(--muted);margin:6px 0}
.doc-list{padding-left:20px;display:grid;gap:10px;font-size:13.5px;color:var(--muted)}
.doc-list code{font-family:var(--mono);font-size:12px;background:var(--panel-2);padding:1px 5px;border-radius:5px;color:var(--ink)}
.doc-snip{border:1px solid var(--line);border-radius:10px;padding:10px 14px;margin-bottom:8px;background:var(--panel)}
.doc-snip summary{cursor:pointer;font-size:14px}
.doc-snip summary code{font-family:var(--mono);font-size:11.5px;color:var(--faint);margin-left:6px}
.doc-snip-name{font-weight:600}
.doc-purpose{font-size:13px;color:var(--muted);margin:10px 0}
.doc-snip .code{margin:8px 0}
.doc-links{font-size:12.5px;margin:6px 0 0;display:flex;gap:12px}
`;
