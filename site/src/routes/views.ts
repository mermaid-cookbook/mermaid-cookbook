// 三个页面:多角度可视化、mermaid SSR、mermaid + ECharts。
//
// 它们对着三个搜索意图:
//   mermaid        —— 本书
//   mermaid ssr    —— 在不支持 mermaid 插件的网页里放一张 mermaid 图
//   mermaid echarts —— mermaid 画不了的那类图,用 ECharts 补
import viewsView from '../views/views.html';
import { fill } from '../fill.js';
import { SITE_CSS, MERMAID_PRELOAD, siteScript, siteFooter, siteHeader } from '../site.js';
import { esc, L } from '../i18n.js';
import { link, pageSlots, urlPath, type PageCtx } from '../page.js';
import { htmlResponse } from '../http.js';
import { VIEWS, SKINS } from '../data.js';

const DRAW_ORIGIN = 'https://x-cmd.com';

/** 一个角度的图 —— mermaid 的现画,draw/echarts 的贴图 */
function angleFigure(a: (typeof VIEWS)[number]['angles'][number]): string {
  if (a.engine === 'mermaid') {
    return `<div class="view-fig ex"><pre class="code ex-src" hidden>${esc(a.src ?? '')}</pre>
  <div class="ex-diagram"></div></div>`;
  }
  const label = a.engine === 'echarts' ? 'ECharts' : 'draw';
  return `<div class="view-fig"><img alt="${esc(label)} 渲染的结果" src="${DRAW_ORIGIN}${esc(a.url ?? '')}" loading="lazy"></div>`;
}

// ── /views ──────────────────────────────────────────────────────────────────

export function viewsPage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const cards = VIEWS.map((v) => {
    const angles = v.angles
      .map(
        (a) => `<div class="view-angle">
  <div class="view-angle-head">
    <span class="view-engine ${a.engine}">${a.engine === 'mermaid' ? 'Mermaid' : a.engine === 'echarts' ? 'ECharts' : 'draw'}</span>
    <span class="view-angle-name">${esc(l.raw(a.angle.en, a.angle.zh))}</span>
  </div>
  ${angleFigure(a)}
  <p class="view-why">${esc(l.raw(a.why.en, a.why.zh))}</p>
  ${a.url ? `<p class="view-link"><a class="tag" href="${DRAW_ORIGIN}${esc(a.url)}" target="_blank" rel="noopener">${l.raw('打开这张图', '打开这张图')}</a></p>` : ''}
</div>`,
      )
      .join('');
    return `<article class="view">
  <header class="view-head">
    <h3>${esc(l.raw(v.title.en, v.title.zh))}</h3>
    <p class="view-req">${esc(l.raw(v.requirement.en, v.requirement.zh))}</p>
  </header>
  <div class="view-angles">${angles}</div>
</article>`;
  }).join('');

  const heading = l.raw('One need, several pictures', '同一个需求,不止一张图');
  const desc = l.raw(
    'The same requirement, drawn by three engines. Mermaid for structure, draw for its own chart types, ECharts for the quantitative angles mermaid has no type for.',
    '同一个需求,三个引擎各画一遍。结构用 mermaid,draw 自己的图种用 draw,mermaid 根本没有的那类量化角度用 ECharts。',
  );

  return fill(viewsView, {
    ...pageSlots(ctx),
    pageTitle: `${heading} · The Mermaid Cookbook`,
    pageDesc: esc(desc),
    heading: esc(heading),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${viewsCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('views', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    kind: 'views',
    body: cards,
    footNote: l.raw(
      '每个 URL 都是能直接贴进 README 的图片地址 —— 数据在 URL 里,agent 读得懂也能改。',
      '每个 URL 都是能直接贴进 README 的图片地址 —— 数据在 URL 里,agent 读得懂也能改。',
    ),
  });
}

export function viewsHandler(ctx: PageCtx): Response {
  return htmlResponse(viewsPage(ctx));
}

// ── /ssr ────────────────────────────────────────────────────────────────────

const SSR_SAMPLES: { src: string; note: { en: string; zh: string } }[] = [
  {
    src: `flowchart LR
  A[Commit] --> B[Build]
  B --> C{Tests pass?}
  C -->|yes| D[Release]
  C -->|no| E[Fix]`,
    note: {
      en: 'The point: the diagram is not a picture you upload. It is a URL whose parameters are the diagram.',
      zh: '关键:这张图不是一张你上传的图片,而是一个「参数就是图」的 URL。',
    },
  },
  {
    src: `sequenceDiagram
  participant U as User
  participant S as Service
  U->>S: request
  S-->>U: response`,
    note: {
      en: 'Same deal — a sequence diagram becomes one link, renderable anywhere an <img> is allowed.',
      zh: '一样的道理 —— 一张时序图变成一个链接,凡是能放 <img> 的地方都能放。',
    },
  },
];

export function ssrPage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const blocks = SSR_SAMPLES.map((s) => {
    const url = `${DRAW_ORIGIN}/draw/mermaid?m=${encodeURIComponent(s.src)}`;
    return `<section class="ssr-case">
  <h3>${esc(l.raw('The source', '源码'))}</h3>
  <pre class="code">${esc(s.src)}</pre>
  <h3>${esc(l.raw('The URL', '那个 URL'))}</h3>
  <pre class="code ssr-url">${esc(url)}</pre>
  <h3>${esc(l.raw('The image', '那张图'))}</h3>
  <p class="ssr-note">${esc(l.raw(s.note.en, s.note.zh))}</p>
  <div class="ssr-fig"><img alt="mermaid 渲染的流程图" src="${esc(url)}" loading="lazy"></div>
  <p class="ssr-embed">${esc(l.raw('Embed it:', '贴进去:'))} <code>&lt;img src="${esc(url)}"&gt;</code></p>
</section>`;
  }).join('');

  const heading = l.raw('Mermaid SSR', 'Mermaid SSR');
  const desc = l.raw(
    'GitHub renders Mermaid. Your CMS, your wiki, your email client and your slide deck usually do not. Same source, rendered server-side, delivered as an image URL.',
    'GitHub 渲染 mermaid。你的 CMS、你的 wiki、你的邮件客户端和幻灯片软件通常不渲染。同一份源码,服务端渲染,交付成一个图片 URL。',
  );

  return fill(viewsView, {
    ...pageSlots(ctx),
    pageTitle: `${heading} — server-side Mermaid as a URL | The Mermaid Cookbook`,
    pageDesc: esc(desc),
    heading: esc(heading),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${viewsCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('docs', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    kind: 'ssr',
    body: `
<p class="lead">${esc(desc)}</p>
<div class="note">
  <b>${esc(l.raw('How it works', '怎么做到的'))}</b>
  ${esc(l.raw(
    'x-cmd.com/draw/mermaid?m=<source> renders the source server-side and returns an SVG. Add format=png for a bitmap, or scale=2 for a retina one. The source stays in the URL, so an agent can read it and change it.',
    'x-cmd.com/draw/mermaid?m=<source> 在服务端渲染源码并返回 SVG。加 format=png 出位图,加 scale=2 出高清图。源码留在 URL 里,所以 agent 读得懂也能改。',
  ))}
</div>
${blocks}
<p class="foot-note">${esc(l.raw(
  'The same URL also works from the command line and from npm (@x-cmd/draw) — one contract, three doors.',
  '同一个 URL 也能从命令行和 npm(@x-cmd/draw)用 —— 一份契约,三个入口。',
))}</p>`,
    footNote: l.raw(
      '数据在 URL 里 —— 所以图能被 agent 读、被 CI 缓存、被任何人分享。',
      '数据在 URL 里 —— 所以图能被 agent 读、被 CI 缓存、被任何人分享。',
    ),
  });
}

export function ssrHandler(ctx: PageCtx): Response {
  return htmlResponse(ssrPage(ctx));
}

// ── /echarts ────────────────────────────────────────────────────────────────

const ECHARTS_SAMPLES: { d: string; note: { en: string; zh: string } }[] = [
  {
    d: JSON.stringify({
      title: { text: 'p99 latency by stage' },
      tooltip: {},
      legend: { data: ['Network', 'App', 'Database'] },
      xAxis: { type: 'category', data: ['W1', 'W2', 'W3', 'W4', 'W5'] },
      yAxis: { type: 'value', name: 'ms' },
      series: [
        { name: 'Network', type: 'line', data: [22, 20, 19, 21, 18] },
        { name: 'App', type: 'line', data: [38, 40, 41, 43, 42] },
        { name: 'Database', type: 'line', data: [96, 104, 118, 131, 138] },
      ],
    }),
    note: {
      en: 'Mermaid has no line chart with a legend and a value axis. It has xychart, which is close, but it is not this.',
      zh: 'mermaid 没有「带图例和数值轴的折线图」。它有 xychart,接近,但不是这个。',
    },
  },
  {
    d: JSON.stringify({
      title: { text: 'Where the errors come from' },
      tooltip: {},
      xAxis: { type: 'category', data: ['4xx', '5xx', 'timeout', 'DNS'] },
      yAxis: { type: 'value' },
      series: [{ type: 'bar', data: [820, 140, 62, 8] }],
    }),
    note: {
      en: 'And no stacked bars, no waterfall, no gauge, no heatmap, no map.',
      zh: '也没有堆叠柱、瀑布图、仪表盘、热力图、地图。',
    },
  },
];

export function echartsPage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const blocks = ECHARTS_SAMPLES.map((s) => {
    const url = `${DRAW_ORIGIN}/draw/echarts?d=${encodeURIComponent(s.d)}`;
    return `<section class="ssr-case">
  <h3>${esc(l.raw('The option', '那个 option'))}</h3>
  <pre class="code">${esc(JSON.stringify(JSON.parse(s.d), null, 2))}</pre>
  <h3>${esc(l.raw('The image', '那张图'))}</h3>
  <p class="ssr-note">${esc(l.raw(s.note.en, s.note.zh))}</p>
  <div class="ssr-fig"><img alt="ECharts 渲染的结果" src="${esc(url)}" loading="lazy"></div>
</section>`;
  }).join('');

  const heading = l.raw('Mermaid, enhanced with ECharts', 'Mermaid,用 ECharts 增强');
  const desc = l.raw(
    'Mermaid covers 37 diagram types. ECharts covers the quantitative angles it has no type for — and draw renders both, so one URL form covers the whole range.',
    'mermaid 覆盖 37 种图。ECharts 覆盖它没有类型的那类量化角度 —— 而 draw 两边都渲染,所以一个 URL 形式覆盖整个范围。',
  );

  return fill(viewsView, {
    ...pageSlots(ctx),
    pageTitle: `${heading} | The Mermaid Cookbook`,
    pageDesc: esc(desc),
    heading: esc(heading),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${viewsCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('docs', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    kind: 'echarts',
    body: `
<p class="lead">${esc(desc)}</p>
<div class="note">
  <b>${esc(l.raw('How it works', '怎么做到的'))}</b>
  ${esc(l.raw(
    'x-cmd.com/draw/echarts?d=<option json> renders an ECharts option server-side. The option is plain JSON, so an agent can write it, and the result is an SVG URL you can embed anywhere.',
    'x-cmd.com/draw/echarts?d=<option json> 在服务端渲染一个 ECharts option。option 是纯 JSON,所以 agent 能写;结果是个 SVG URL,哪儿都能贴。',
  ))}
</div>
${blocks}
<p class="foot-note">${esc(l.raw(
  'Best used together, not instead: the mermaid diagram says how it works, the ECharts picture says how much.',
  '最好一起用,不是二选一:mermaid 那张图说「怎么运作」,ECharts 那张说「有多少」。',
))}</p>`,
    footNote: l.raw(
      '一个需求可以有多个角度 —— 这就是 /views 那一页在做的事。',
      '一个需求可以有多个角度 —— 这就是 /views 那一页在做的事。',
    ),
  });
}

export function echartsHandler(ctx: PageCtx): Response {
  return htmlResponse(echartsPage(ctx));
}

const viewsCss = `
.lead{font-size:16px;color:var(--muted);max-width:64ch;margin:0 0 20px}
.note{border:1px solid var(--line);border-left:3px solid var(--accent);border-radius:8px;padding:12px 16px;background:var(--panel);font-size:13.5px;color:var(--muted);margin-bottom:26px}
.note b{color:var(--ink);margin-right:6px}
.view{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px;margin-bottom:18px}
.view-head h3{font-size:17px;margin:0 0 6px}
.view-req{font-size:13.5px;color:var(--muted);margin:0 0 16px}
.view-angles{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:18px}
.view-angle{display:flex;flex-direction:column;gap:8px;min-width:0}
.view-angle-head{display:flex;align-items:baseline;gap:8px}
.view-engine{font-size:10.5px;font-family:var(--mono);color:var(--faint);border:1px solid var(--line);border-radius:5px;padding:1px 6px}
.view-engine.draw{color:var(--draw);border-color:var(--draw)}
.view-engine.echarts{color:var(--accent);border-color:var(--accent)}
.view-angle-name{font-size:13.5px;font-weight:600}
.view-fig{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--panel-2);min-height:90px;display:flex;align-items:center;justify-content:center;overflow:auto}
.view-fig img{max-width:100%;height:auto}
.view-why{font-size:12.5px;color:var(--muted);margin:0}
.view-link{margin:0}
.ssr-case{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:18px 20px;margin-bottom:18px}
.ssr-case h3{font-size:12px;font-weight:600;color:var(--faint);margin:0 0 8px;letter-spacing:.04em;text-transform:uppercase}
.ssr-case h3:not(:first-child){margin-top:16px}
.ssr-url{color:var(--accent);word-break:break-all;white-space:pre-wrap}
.ssr-note{font-size:13.5px;color:var(--muted);margin:0 0 12px}
.ssr-fig{border:1px solid var(--line);border-radius:10px;padding:14px;background:var(--panel-2);overflow:auto}
.ssr-fig img{max-width:100%;height:auto}
.ssr-embed{font-size:12.5px;color:var(--faint);margin:12px 0 0;word-break:break-all}
.ssr-embed code{font-family:var(--mono);font-size:11.5px}
.foot-note{font-size:13.5px;color:var(--muted);border-top:1px solid var(--line);padding-top:16px;margin-top:32px}
`;
