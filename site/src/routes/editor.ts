// 编辑器页。
//
// 服务端只做两件事:把源码填进 textarea(从 ?e= 或 ?code= 拿),以及把「图种元数据」
// 交给客户端 —— draw 支不支持这一族、官方文档在哪、语法速查有几条。
import editorView from '../views/editor.html';
import { fill } from '../fill.js';
import { SITE_CSS, MERMAID_PRELOAD, siteScript, siteFooter, siteHeader } from '../site.js';
import { esc, L } from '../i18n.js';
import { pageSlots, urlPath, type PageCtx } from '../page.js';
import { DIAGRAMS, DOCS, EXAMPLES, SNIPPETS, SKINS } from '../data.js';
import { htmlResponse } from '../http.js';




/** 给客户端的图种元数据 —— 只带它用得到的字段 */
function metasJson(): string {
  const out: Record<string, unknown> = {};
  for (const d of DIAGRAMS) {
    out[d.id] = {
      id: d.id,
      title: d.title,
      keywords: d.keywords,
      docs: DOCS[d.id],
      draw: d.draw,
      snippets: SNIPPETS[d.id] ?? [],
    };
  }
  // 放进 <script type="application/json">,只需要转义会提前闭合标签的那几个字符
  return JSON.stringify(out).replace(/</g, '\\u003c');
}

export function editorPage(ctx: PageCtx, params: URLSearchParams): string {
  const l = new L(ctx.lang);
  const exampleId = params.get('e');
  const fromExample = exampleId ? EXAMPLES.find((e) => e.id === exampleId) : undefined;
  const source = fromExample?.src ?? params.get('code') ?? DEFAULT_SOURCE[l.lang];

  const heading = fromExample
    ? l.raw(fromExample.title.en, fromExample.title.zh)
    : l.raw('Mermaid editor', 'Mermaid 编辑器');
  const desc = l.raw(
    'Write Mermaid, watch it render — then switch to x-cmd/draw and see the same source through a second engine.',
    '写 mermaid,实时看效果 —— 再切到 x-cmd/draw,同一份源码换个引擎再看一遍。',
  );

  return fill(editorView, {
    ...pageSlots(ctx),
    pageTitle: esc(`${heading} · ${l.raw('Mermaid', 'Mermaid')}`),
    pageDesc: esc(desc),
    heading,
    pageDesc2: '',
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${editorCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('editor', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    source: esc(source),
    metas: metasJson(),
    tMermaid: l.raw('Mermaid', 'Mermaid'),
    tDraw: l.raw('Draw', 'Draw'),
    tSplit: l.t('Side by side', '并排'),
    tTheme: l.t('Theme', '主题'),
    tSyntax: l.t('Syntax', '语法速查'),
    tSource: esc(l.raw('Mermaid source', 'Mermaid 源码')),
    tCopyBlock: l.t('Copy code block', '复制代码块'),
    tCopyDraw: l.t('Copy draw URL', '复制 draw URL'),
    tCopyPng: l.t('Copy image URL', '复制图片 URL'),
    tCopyLink: l.t('Copy link', '复制链接'),
    tSvg: l.t('Download SVG', '下载 SVG'),
    tPng: l.t('Download PNG', '下载 PNG'),
    footNote: l.t(
      'The source lives in the URL\'s ?code= — so the link can be shared, and an agent can read it. mermaid.live #pako: links are accepted too.',
      '源码写在 URL 的 ?code= 里 —— 链接可以分享,agent 也读得懂。mermaid.live 的 #pako: 链接粘进来也能接着改。',
    ),
  });
}

export function editorHandler(ctx: PageCtx, params: URLSearchParams): Response {
  return htmlResponse(editorPage(ctx, params));
}

/** 默认源码 —— 跟着页面语言走 */
const DEFAULT_SOURCE = {
  en: `flowchart TD
  start([Request arrives]) --> auth{"Authenticated?"}
  auth -->|no| deny[Return 401]
  auth -->|yes| work[Handle the request]
  work --> db[(Read and write)]
  db --> ok[Return the result]`,
  zh: `flowchart TD
  start([收到请求]) --> auth{"鉴权通过?"}
  auth -->|否| deny[返回 401]
  auth -->|是| work[处理请求]
  work --> db[(读写数据库)]
  db --> ok[返回结果]`,
};

const editorCss = `
.pane-draw img{max-width:100%;height:auto;display:block;margin:0 auto}

.editor-page{padding-bottom:56px}
.editor-head{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;flex-wrap:wrap;margin:30px 0 16px}
.editor-modes{display:flex;gap:4px;background:var(--panel);border:1px solid var(--line);border-radius:999px;padding:3px}
.mode-btn{font:inherit;font-size:13px;border:0;background:none;color:var(--muted);border-radius:999px;padding:6px 14px}
.mode-btn[aria-pressed=true]{background:var(--accent);color:var(--accent-ink);font-weight:600}
.editor{display:grid;grid-template-columns:minmax(320px,1fr) minmax(360px,1.15fr);gap:18px;align-items:stretch}
@media(max-width:900px){.editor{grid-template-columns:1fr}}
.ed-left,.ed-right{display:flex;flex-direction:column;min-width:0}
.ed-left{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden}
.ed-bar{display:flex;align-items:center;gap:10px;padding:9px 12px;border-bottom:1px solid var(--line);background:var(--panel-2)}
.ed-kind{font-size:12.5px;color:var(--muted);font-family:var(--mono)}
.ed-kind.is-unknown{color:var(--draw)}
.ed-spacer{flex:1}
.ed-select{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--muted)}
.ed-select select{font:inherit;font-size:12.5px;background:var(--surface-2,var(--panel-2));border:1px solid var(--line);border-radius:8px;padding:4px 8px;color:var(--ink)}
#ed-src{flex:1;min-height:380px;width:100%;border:0;outline:none;resize:vertical;background:transparent;color:var(--ink);font-family:var(--mono);font-size:13px;line-height:1.65;padding:14px 16px;tab-size:2}
.ed-err{padding:10px 14px;border-top:1px solid var(--line);background:rgba(229,83,75,.1);color:#f0a09a;font-size:13px}
.ed-right{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);overflow:hidden}
.ed-preview{display:grid;gap:0;flex:1;min-height:420px}
.ed-preview[data-mode=mermaid]{grid-template-columns:1fr}
.ed-preview[data-mode=draw]{grid-template-columns:1fr}
.ed-preview[data-mode=split]{grid-template-columns:1fr 1fr}
.ed-preview[data-mode=split] .pane-draw{border-left:1px solid var(--line)}
.pane{display:flex;flex-direction:column;min-width:0;overflow:auto}
.pane-label{font-size:11px;letter-spacing:.06em;color:var(--faint);padding:8px 12px;border-bottom:1px solid var(--line);text-transform:uppercase}
.pane .ex-diagram{flex:1;padding:16px;align-items:flex-start}
.pane .ex-diagram svg{max-width:100%;height:auto}
.ed-note{margin:0;padding:10px 14px;font-size:13px;color:var(--muted)}
.ed-note.is-warn{color:#f0a09a;background:rgba(229,83,75,.08)}
.ed-note code{font-family:var(--mono);font-size:12px;background:var(--panel-2);padding:1px 5px;border-radius:5px}
.ed-draw-note{color:var(--faint);font-size:12.5px}
.ed-notes{border-top:1px solid var(--line)}
.ed-notes:empty{display:none}
.ed-snippets{border-top:1px solid var(--line);padding:14px}
.snip{margin-bottom:14px}
.snip-head{display:flex;align-items:center;justify-content:space-between;font-size:12.5px;color:var(--muted);margin-bottom:6px}
.editor-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:16px}
.editor-foot{color:var(--faint);font-size:12.5px;margin-top:14px}
`;
