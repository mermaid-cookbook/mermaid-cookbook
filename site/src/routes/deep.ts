// 深度场景对照页 + 缺口清单页。
//
// 对照页是本站最重要的一页:同一个需求,左边 mermaid 怎么画的、右边 draw 怎么画的,
// 底下写清楚差在哪。左边是浏览器里现画的 mermaid,右边是 x-cmd.com/draw 的正式产物。
import galleryView from '../views/gallery.html';
import { fill } from '../fill.js';
import { SITE_CSS, MERMAID_PRELOAD, siteScript, siteFooter, siteHeader } from '../site.js';
import { esc, L } from '../i18n.js';
import { link, pageSlots, urlPath, type PageCtx } from '../page.js';
import { CONTRASTS, GAP_COUNTS, GAP_ROWS, SKINS } from '../data.js';
import { htmlResponse } from '../http.js';



const DRAW_ORIGIN = 'https://x-cmd.com';

function contrastCard(ctx: PageCtx, c: (typeof CONTRASTS)[number], l: L): string {
  const mermaidBlock = c.mermaid.src
    ? `<pre class="code ex-src">${esc(c.mermaid.src)}</pre>`
    : `<p class="ex-none">${l.t('mermaid has no diagram of this kind.', 'mermaid 没有这一类图种。')}</p>`;

  return `<article class="cmp">
  <header class="cmp-head">
    <h3 class="cmp-req">${esc(l.raw(c.requirement.en, c.requirement.zh))}</h3>
  </header>
  <div class="cmp-grid">
    <section class="cmp-side cmp-mermaid">
      <div class="cmp-label">Mermaid</div>
      ${c.mermaid.src ? '<div class="ex-diagram"></div>' : ''}
      <details class="ex-details"><summary>${l.t('Source', '源码')}</summary>${mermaidBlock}</details>
      <p class="cmp-limit"><b>${l.t('How far it goes', '到哪一步')}</b> ${esc(l.raw(c.mermaid.limit.en, c.mermaid.limit.zh))}</p>
      ${c.mermaid.src ? `<p class="cmp-actions"><a class="tag" href="${link(ctx, '/editor')}?code=${encodeURIComponent(c.mermaid.src)}">${l.t('Edit it', '在编辑器里改')}</a></p>` : ''}
    </section>
    <section class="cmp-side cmp-draw">
      <div class="cmp-label">x-cmd / draw</div>
      <div class="cmp-drawimg"><img alt="draw 渲染的结果" src="${DRAW_ORIGIN}${esc(c.draw.url)}" loading="lazy"></div>
      <p class="cmp-limit"><b>${l.t('How draw does it', '怎么做到')}</b> ${esc(l.raw(c.draw.how.en, c.draw.how.zh))}</p>
      <p class="cmp-actions"><a class="tag draw" href="${DRAW_ORIGIN}${esc(c.draw.url)}" target="_blank" rel="noopener">${l.t('Open in draw', '在 draw 里打开')}</a></p>
    </section>
  </div>
  <p class="cmp-verdict">${esc(l.raw(c.verdict.en, c.verdict.zh))}</p>
</article>`;
}

export function contrastPage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const heading = l.raw('Deep cases: same need, two engines', '深度场景:同一个需求,两个引擎');
  const desc = l.raw(
    'Cases where mermaid\'s general DSL stops being enough, and where draw goes further. Every draw link opens a real diagram.',
    'mermaid 那套通用 DSL 不够用的地方,以及 draw 更进一步的地方。每一条 draw 链接点开都是真的图。',
  );

  return fill(galleryView, {
    ...pageSlots(ctx),
    pageTitle: esc(`${heading} · Mermaid`),
    pageDesc: esc(desc),
    heading: esc(heading),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${cmpCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('contrast', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    nav: '',
    filters: '',
    cards: CONTRASTS.map((c) => contrastCard(ctx, c, l)).join(''),
    emptyText: '',
  });
}

export function contrastHandler(ctx: PageCtx): Response {
  return htmlResponse(contrastPage(ctx));
}

// ── 缺口清单 ────────────────────────────────────────────────────────────────

export function gapsPage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const heading = l.raw('Where draw is missing', 'draw 缺什么');
  const desc = l.raw(
    'All 37 mermaid diagram types, and how x-cmd/draw handles each one. The "none" column is the work waiting to be done.',
    'mermaid 的 37 种图,x-cmd/draw 各接得住多少。写着「没有」的那一列,就是等着要做的活。',
  );

  const rows = GAP_ROWS.map((r) => {
    const via =
      r.via === 'source'
        ? `<span class="badge">${l.t('Same source', '同一份源码')}</span>`
        : r.via === 'manual'
          ? `<span class="badge">${l.t('Different syntax', '要换写法')}</span>`
          : `<span class="badge none">${l.t('Not in draw', '没有')}</span>`;
    const depth =
      r.depth === 'deeper'
        ? `<span class="badge draw">${l.t('Deeper', '更深')}</span>`
        : r.depth === 'same'
          ? `<span class="badge none">${l.t('About the same', '差不多')}</span>`
          : `<span class="badge none">—</span>`;
    const endpoint = r.via === 'none' ? '—' : (r.diagram.draw?.endpoint ?? '—');
    return `<tr>
  <td><a href="${link(ctx, `/gallery/${r.diagram.id}`)}">${esc(l.raw(r.diagram.title.en, r.diagram.title.zh))}</a><div class="gap-kw">${esc(r.diagram.keywords[0])}</div></td>
  <td>${via}</td>
  <td>${depth}</td>
  <td>${endpoint === '—' ? '—' : `<code>${esc(endpoint)}</code>`}</td>
  <td class="gap-note">${esc(l.raw(r.diagram.draw?.note.en ?? '', r.diagram.draw?.note.zh ?? ''))}</td>
</tr>`;
  }).join('');

  const summary = `<div class="gap-summary">
  <div class="stat"><div class="stat-n">${GAP_COUNTS.total}</div><div class="stat-l">${l.t('diagram types', '种图')}</div></div>
  <div class="stat"><div class="stat-n">${GAP_COUNTS.source}</div><div class="stat-l">${l.t('same source', '同一份源码直接画')}</div></div>
  <div class="stat"><div class="stat-n">${GAP_COUNTS.manual}</div><div class="stat-l">${l.t('need draw syntax', '要换成 draw 的写法')}</div></div>
  <div class="stat"><div class="stat-n">${GAP_COUNTS.none}</div><div class="stat-l">${l.t('missing', '还没有')}</div></div>
</div>`;

  const body = `<div class="gap-intro">
  <p>${l.raw(
    '这张表不是「谁更强」的比较,而是一张工作清单:哪些需求 mermaid 已经能接住、draw 要换写法、哪些 draw 还得从零做。',
    '这张表不是「谁更强」的比较,而是一张工作清单:哪些需求 mermaid 已经能接住、draw 要换写法、哪些 draw 还得从零做。',
  )}</p>
  ${summary}
</div>
<table class="gap-table">
  <thead><tr>
    <th>${l.t('mermaid type', 'mermaid 图种')}</th>
    <th>${l.t('How draw handles it', 'draw 怎么接')}</th>
    <th>${l.t('Depth', '深度')}</th>
    <th>${l.t('Endpoint', '端点')}</th>
    <th>${l.t('Notes', '说明')}</th>
  </tr></thead>
  <tbody>${rows}</tbody>
</table>`;

  return fill(galleryView, {
    ...pageSlots(ctx),
    pageTitle: esc(`${heading} · Mermaid`),
    pageDesc: esc(desc),
    heading: esc(heading),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${gapCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('docs', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    nav: '',
    filters: '',
    cards: body,
    emptyText: '',
  });
}

export function gapsHandler(ctx: PageCtx): Response {
  return htmlResponse(gapsPage(ctx));
}

const cmpCss = `
.cmp{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px;margin-bottom:20px}
.cmp-head{margin-bottom:14px}
.cmp-req{font-size:17px;font-weight:600;margin:0;line-height:1.4}
.cmp-grid{display:grid;grid-template-columns:1fr 1fr;gap:20px}
@media(max-width:860px){.cmp-grid{grid-template-columns:1fr}}
.cmp-side{display:flex;flex-direction:column;gap:10px;min-width:0}
.cmp-label{font-size:11px;letter-spacing:.06em;color:var(--faint);text-transform:uppercase}
.cmp-mermaid .ex-diagram{border:1px solid var(--line);border-radius:10px;padding:14px;min-height:120px;align-items:flex-start;overflow:auto}
.cmp-drawimg{border:1px solid var(--line);border-radius:10px;padding:14px;min-height:120px;display:flex;align-items:flex-start;overflow:auto;background:var(--panel-2)}
.cmp-drawimg img{max-width:100%;height:auto}
.cmp-limit{margin:0;font-size:13.5px;color:var(--muted)}
.cmp-limit b{color:var(--ink);margin-right:4px}
.cmp-actions{margin:0;display:flex;gap:8px}
.cmp-verdict{margin:16px 0 0;padding:12px 14px;border-left:3px solid var(--draw);background:var(--draw-soft);border-radius:0 8px 8px 0;font-size:14px;color:var(--ink)}
.ex-none{font-size:13px;color:var(--faint);margin:0}
`;

const gapCss = `
.gap-intro{margin-bottom:22px}
.gap-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;margin:16px 0 22px}
.stat{text-align:center}
.stat-n{font-size:26px;font-weight:600}
.stat-l{font-size:11.5px;color:var(--faint)}
.gap-table{width:100%;border-collapse:collapse;font-size:13.5px}
.gap-table th{text-align:left;font-size:11.5px;color:var(--faint);font-weight:500;padding:8px 10px;border-bottom:1px solid var(--line)}
.gap-table td{padding:10px;border-bottom:1px solid var(--line);vertical-align:top}
.gap-kw{font-family:var(--mono);font-size:11px;color:var(--faint)}
.gap-note{color:var(--muted);max-width:44ch}
.gap-table code{font-family:var(--mono);font-size:11.5px;color:var(--draw)}
`;
