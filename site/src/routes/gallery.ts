// 图库页:按图种、按场景两种入口。
//
// 卡片里的源码是一份(服务端 HTML 转义后放进 <pre>),客户端拿 textContent 去渲染 ——
// 既是给人看的源码,也是给机器读的源码。
import galleryView from '../views/gallery.html';
import { fill } from '../fill.js';
import { SITE_CSS, MERMAID_PRELOAD, siteScript, siteFooter, siteHeader } from '../site.js';
import { esc, L } from '../i18n.js';
import { link, pageSlots, urlPath, type PageCtx } from '../page.js';
import { htmlResponse } from '../http.js';
import { jsonLd } from '../jsonld.js';



import { DIAGRAMS, EXAMPLES, SCENES, SKINS, SNIPPETS } from '../data.js';
import { sideNav } from '../nav.js';
import type { Example } from '../data/types.js';

const DRAW_ORIGIN = 'https://x-cmd.com';

/** 一张样例卡 */
export function exampleCard(ctx: PageCtx, ex: Example, l: L): string {
  const spec = DIAGRAMS.find((d) => d.id === ex.diagram);
  const via = spec?.draw?.via ?? 'none';
  const drawLink =
    via === 'source'
      ? `<a class="tag draw" href="${DRAW_ORIGIN}/draw/mermaid?m=${encodeURIComponent(ex.src)}" target="_blank" rel="noopener">${l.t('draw version', 'draw 版本')}</a>`
      : via === 'manual'
        ? `<a class="tag" href="${DRAW_ORIGIN}${spec?.draw?.endpoint ?? '/draw'}">${l.t('draw draws it differently', 'draw 有自己的画法')}</a>`
        : `<a class="tag" href="${link(ctx, '/gaps')}">${l.t('not in draw yet', 'draw 还没有')}</a>`;

  return `<article class="ex" id="${esc(ex.id)}">
  <div class="ex-head">
    <h3 class="ex-title">${esc(l.raw(ex.title.en, ex.title.zh))}</h3>
    <span class="ex-kind">${esc(l.raw(spec?.title.en ?? ex.diagram, spec?.title.zh ?? ex.diagram))}</span>
  </div>
  <p class="ex-intent">${esc(l.raw(ex.intent.en, ex.intent.zh))}</p>
  <div class="ex-fig"><div class="ex-diagram"><span class="fig-loading">…</span></div></div>
  <details class="ex-details" open>
    <summary>${l.t('Source', '源码')}</summary>
    <pre class="code ex-src">${esc(ex.src)}</pre>
  </details>
  <div class="ex-actions">
    <a class="tag" href="${link(ctx, '/editor')}?e=${encodeURIComponent(ex.id)}">${l.t('Open in the editor', '在编辑器里打开')}</a>
    ${drawLink}
  </div>
</article>`;
}

/** 左侧导航:图种分组 + 场景 */

export interface GallerySel {
  kind?: string;
  scene?: string;
}

/** 路径上的选择:是图种还是场景 */
export function gallerySelOf(path: string): GallerySel {
  const p = path.replace(/^\/gallery\/?/, '').replace(/\/$/, '');
  if (!p) return {};
  if (p.startsWith('scene/')) {
    const id = p.slice(6);
    return SCENES.some((s) => s.id === id) ? { scene: id } : {};
  }
  return DIAGRAMS.some((d) => d.id === p) ? { kind: p } : {};
}

export function galleryPage(ctx: PageCtx, sel: GallerySel): string {
  const l = new L(ctx.lang);
  let shown: Example[] = [];
  let sub = '';
  let heading = l.raw('Example gallery', '案例库');
  let desc = l.raw(
    'Every diagram type mermaid has, with real examples — and what each one is for.',
    'mermaid 的每一种图,配真实的例子 —— 以及每一种是用来讲什么的。',
  );

  if (sel.scene) {
    const scene = SCENES.find((s) => s.id === sel.scene)!;
    shown = scene.examples.map((id) => EXAMPLES.find((e) => e.id === id)).filter((e): e is Example => !!e);
    heading = l.raw(scene.title.en, scene.title.zh);
    desc = l.raw(scene.want.en, scene.want.zh);
    sub = desc;
  } else if (sel.kind) {
    const spec = DIAGRAMS.find((d) => d.id === sel.kind)!;
    shown = EXAMPLES.filter((e) => e.diagram === sel.kind);
    heading = l.raw(spec.title.en, spec.title.zh);
    // 用途在下面的 lead 块里已经讲过一遍 —— 正文不重复,但 meta 要有
    desc = l.raw(spec.purpose.en, spec.purpose.zh);
    sub = '';
  } else {
    shown = EXAMPLES;
    sub = desc;
  }

  // 每个图种一个专门的页 —— 给 SEO:标题里带图种名,首屏说清「它是干什么的」
  const kind = sel.kind ? DIAGRAMS.find((d) => d.id === sel.kind) : undefined;
  const pageTitle = kind
    ? l.raw(
        `Mermaid ${kind.title.en} — ${shown.length} examples, syntax and when to use it`,
        `Mermaid ${kind.title.zh} —— ${shown.length} 个样例、语法与什么时候用`,
      )
    : `${heading} · ${l.raw('Mermaid Cookbook', 'Mermaid Cookbook')}`;

  // 图种页的首屏:用途、关键字、语法速查、什么时候别用
  const kindLead = kind
    ? `<section class="kind-lead">
  <p class="kind-purpose">${esc(l.raw(kind.purpose.en, kind.purpose.zh))}</p>
  <p class="kind-kw"><code>${esc(kind.keywords[0])}</code>${kind.keywords.length > 1 ? ` <code>${esc(kind.keywords[1])}</code>` : ''}</p>
  ${SNIPPETS[kind.id]?.length
      ? `<details class="kind-snips">
    <summary>${l.raw('Syntax', '语法')} · ${SNIPPETS[kind.id].length}</summary>
${SNIPPETS[kind.id].map((sn) => `    <div class="kind-snip"><div class="kind-snip-label">${esc(l.raw(sn.label.en, sn.label.zh))}</div><pre class="code">${esc(sn.code)}</pre></div>`).join('\n')}
  </details>`
      : ''}
  ${kind.draw
      ? `<p class="kind-draw"><b>${l.raw('x-cmd/draw', 'x-cmd/draw')}</b> — ${esc(l.raw(kind.draw.note.en, kind.draw.note.zh))}</p>`
      : ''}
  ${kind.docs ? `<p class="kind-docs"><a href="${esc(kind.docs)}" target="_blank" rel="noopener">${l.raw('Official Mermaid docs', 'Mermaid 官方文档')} ↗</a></p>` : ''}
</section>`
      : '';

  return fill(galleryView, {
    ...pageSlots(ctx),
    pageTitle: esc(pageTitle),
    pageDesc: esc(desc),
    pageSub: esc(sub),
    heading: esc(heading),
    pageDesc2: '',
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${galleryCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader(sel.scene || sel.kind ? 'gallery' : 'home', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    nav: sideNav(l, sel.kind ?? '', sel.scene ?? ''),
    navHead: l.raw('Categories', '分类'),
    lead: kindLead,
    jsonLd: jsonLd(ctx, { kind, examples: shown.length }),
    filters: '',
    cards: shown.map((e) => exampleCard(ctx, e, l)).join(''),
    emptyText: l.t('No example here yet.', '这一类还没有例子。'),
  });
}

export function galleryHandler(ctx: PageCtx, sub: string): Response {
  return htmlResponse(galleryPage(ctx, gallerySelOf(sub)));
}

const galleryCss = `
.gallery-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin:34px 0 18px}
.gallery-filters{display:flex;gap:8px}
.gallery-nav{display:flex;flex-wrap:wrap;gap:22px;padding:16px 0 22px;border-top:1px solid var(--line);border-bottom:1px solid var(--line);margin-bottom:26px}
.nav-group{min-width:150px}
.nav-group-title{font-size:12px;color:var(--faint);margin-bottom:8px;letter-spacing:.03em}
.nav-tags{display:flex;flex-wrap:wrap;gap:6px}
.tag-n{color:var(--faint);font-size:11px}
.gallery-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:20px}
.ex{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:16px 18px;display:flex;flex-direction:column;gap:10px}
.ex-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}
.ex-title{font-size:16px;font-weight:600;margin:0;line-height:1.35}
.ex-kind{font-size:11.5px;color:var(--faint);white-space:nowrap}
.ex-intent{font-size:13.5px;color:var(--muted);margin:0}
.ex-diagram{min-height:70px;display:flex;align-items:center;justify-content:center;overflow:auto;padding:10px 0}
.ex-diagram svg{max-width:100%;height:auto}
.ex-diagram.is-error{color:#e5534b}
.ex-err{font-size:12.5px;margin:0}
.ex-details summary{cursor:pointer;font-size:12.5px;color:var(--muted);list-style:none}
.ex-details summary::-webkit-details-marker{display:none}
.ex-details summary::before{content:'▸ ';color:var(--faint)}
.ex-details[open] summary::before{content:'▾ '}
.ex-details .code{margin-top:8px;max-height:280px;overflow:auto}
.ex-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:auto;padding-top:4px}
.empty-note{color:var(--muted)}

/* 图种页的首屏 —— 给 SEO,也给读 */
.kind-lead{margin:0 0 28px;padding:20px 22px;background:var(--panel);border:1px solid var(--line);border-radius:var(--radius)}
.kind-purpose{font-size:15.5px;color:var(--ink);margin:0 0 12px;max-width:70ch}
.kind-kw{margin:0 0 4px}
.kind-kw code{font-family:var(--mono);font-size:12px;color:var(--accent);background:var(--accent-soft);border-radius:6px;padding:1px 7px;margin-right:6px}
.kind-snips{margin:18px 0 4px;border-top:1px solid var(--line);padding-top:12px}
.kind-snips summary{font-size:12px;color:var(--faint);font-weight:600;letter-spacing:.05em;text-transform:uppercase;cursor:pointer;list-style:none}
.kind-snips summary::-webkit-details-marker{display:none}
.kind-snips summary::before{content:'▸ ';color:var(--faint)}
.kind-snips[open] summary::before{content:'▾ '}
.kind-snip{margin-bottom:14px}
.kind-snip-label{font-size:12px;color:var(--muted);margin-bottom:6px}
.kind-draw{font-size:13px;color:var(--muted);margin:16px 0 0;padding-top:14px;border-top:1px solid var(--line)}
.kind-draw b{color:var(--draw)}
.kind-docs{font-size:12.5px;margin:10px 0 0}
.kind-docs a{color:var(--accent)}
`;
