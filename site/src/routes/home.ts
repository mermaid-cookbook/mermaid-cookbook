// 首页:左边分类,右边搜索驱动的 gallery。
//
// 打开就是一堆样例 —— 没有介绍段,没有入口卡。所有别的页面收在顶栏导航里。
import homeView from '../views/home.html';
import { fill } from '../fill.js';
import { SITE_CSS, MERMAID_PRELOAD, siteScript, siteFooter, siteHeader } from '../site.js';
import { esc, L } from '../i18n.js';
import { link, pageSlots, urlPath, type PageCtx } from '../page.js';
import { htmlResponse } from '../http.js';
import { DIAGRAMS, EXAMPLES, GROUPS, SCENES, SKINS, VIEWS } from '../data.js';
import homeCss from '../styles/home.css';

/** 一张卡 —— 展开看示例的入口 */
function card(ex: (typeof EXAMPLES)[number], l: L): string {
  const spec = DIAGRAMS.find((d) => d.id === ex.diagram);
  // 可搜的文本:两种语言都进索引 —— 中文界面也能搜英文术语,反之亦然
  const q = [
    ex.title.en, ex.title.zh, ex.intent.en, ex.intent.zh,
    spec?.title.en ?? '', spec?.title.zh ?? '', spec?.keywords[0] ?? '',
    ...ex.tags,
  ].join(' ').toLowerCase();

  const tags = ex.tags
    .map((t) => `<button type="button" class="ex-tag" data-tag="${esc(t)}">${esc(t)}</button>`)
    .join('');

  return `<article class="ex" data-id="${esc(ex.id)}" data-diagram="${esc(ex.diagram)}" data-q="${esc(q)}">
  <div class="ex-fig"><div class="ex-diagram"></div></div>
  <h3 class="ex-title">${esc(l.raw(ex.title.en, ex.title.zh))}</h3>
  <p class="ex-intent">${esc(l.raw(ex.intent.en, ex.intent.zh))}</p>
  <div class="ex-foot">
    <span class="ex-kind">${esc(l.raw(spec?.title.en ?? ex.diagram, spec?.title.zh ?? ex.diagram))}</span>
    <div class="ex-tags">${tags}</div>
  </div>
</article>`;
}

/** 左侧导航 —— 分类(可折叠)+ 场景 */
function sideNav(l: L): string {
  const all = `<button type="button" class="side-item on" data-diagram="">
    <span class="side-label">${esc(l.raw('All', '全部'))}</span>
    <span class="side-count">${EXAMPLES.length}</span>
  </button>`;

  const groups = GROUPS.map((g, i) => {
    const items = DIAGRAMS.filter((d) => d.group === g.id);
    const rows = items
      .map((d) => {
        const n = EXAMPLES.filter((e) => e.diagram === d.id).length;
        return `<button type="button" class="side-item" data-diagram="${esc(d.id)}">
      <span class="side-label">${esc(l.raw(d.title.en, d.title.zh))}</span>
      <span class="side-count">${n}</span>
    </button>`;
      })
      .join('');
    return `<button type="button" class="side-group" aria-expanded="${i < 2 ? 'true' : 'false'}">
  <span class="side-caret">▾</span>
  <span class="side-label">${esc(l.raw(g.title.en, g.title.zh))}</span>
</button>
<div class="side-items${i < 2 ? '' : ' closed'}">${rows}</div>`;
  }).join('');

  const scenes = SCENES.map((s) => {
    const n = s.examples.length;
    return `<button type="button" class="side-item" data-scene="${esc(s.id)}">
      <span class="side-label">${esc(l.raw(s.title.en, s.title.zh))}</span>
      <span class="side-count">${n}</span>
    </button>`;
  }).join('');

  return `${all}
${groups}
<button type="button" class="side-group" aria-expanded="false">
  <span class="side-caret">▾</span>
  <span class="side-label">${esc(l.raw('By scenario', '按需求'))}</span>
</button>
<div class="side-items closed">${scenes}</div>`;
}

/** 源码的图种(按首关键字) */
function kindOf(src: string): string {
  // 首行是「关键字 + 方向」(flowchart LR / sequenceDiagram),要的是第一个词
  const first = (src.split('\n')[0] ?? '').trim().toLowerCase().split(/\s+/)[0];
  const hit = DIAGRAMS.find((d) => d.keywords.some((k) => k.toLowerCase() === first));
  return hit?.id ?? '';
}

/**
 * draw 上「更好的画法」—— 按图种索引。
 *
 * 多角度那批数据里,每个需求都有一张 mermaid 的图和几张 draw / ECharts 的图。
 * 用户打开一张 mermaid 的图时,把同类的 draw 画法摆出来 —— 那才是「draw 更深」的地方,
 * 而不是把同一份源码再用 draw 渲染一遍(那只是同一张图,看着像重复)。
 */
const drawAnglesByKind = new Map<string, { id: string; requirement: { en: string; zh: string }; angle: { en: string; zh: string }; engine: string; url: string }[]>();
for (const v of VIEWS) {
  const kinds = new Set(v.angles.filter((a) => a.engine === 'mermaid').map((a) => kindOf(a.src ?? '')));
  for (const a of v.angles) {
    if (a.engine === 'mermaid' || !a.url) continue;
    for (const k of kinds) {
      const list = drawAnglesByKind.get(k) ?? [];
      list.push({ id: v.id, requirement: v.requirement, angle: a.angle, engine: a.engine, url: a.url });
      drawAnglesByKind.set(k, list);
    }
  }
}

/** 客户端要用的数据 —— 展开面板时用 */
function clientData(): string {
  const payload = {
    examples: EXAMPLES.map((e) => {
      const spec = DIAGRAMS.find((d) => d.id === e.diagram);
      // 相关的 mermaid 样例:同族优先,再补同标签的
      const sameType = EXAMPLES.filter((x) => x.diagram === e.diagram && x.id !== e.id).map((x) => x.id);
      const sameTag = EXAMPLES.filter(
        (x) => x.id !== e.id && !sameType.includes(x.id) && x.tags.some((t) => e.tags.includes(t)),
      ).map((x) => x.id);
      return {
        id: e.id,
        diagram: e.diagram,
        kind: spec ? { en: spec.title.en, zh: spec.title.zh } : { en: e.diagram, zh: e.diagram },
        keyword: spec?.keywords[0] ?? '',
        title: e.title,
        intent: e.intent,
        src: e.src,
        tags: e.tags,
        // 色相:同一个图种里轮着换 —— 整片 gallery 才不是一片同色
        hue: EXAMPLES.findIndex((x) => x.id === e.id) % 7,
        // draw 能不能吃同一份源码
        drawUrl: spec?.draw?.via === 'source' ? `https://x-cmd.com/draw/mermaid?m=${encodeURIComponent(e.src)}` : null,
        // draw 上更好的画法(按图种)
        drawAngles: drawAnglesByKind.get(e.diagram) ?? [],
        related: [...sameType, ...sameTag].slice(0, 6),
      };
    }),
    scenes: SCENES.map((s) => ({ id: s.id, title: s.title, examples: s.examples })),
  };
  return JSON.stringify(payload).replace(/</g, '\\u003c');
}

export function homePage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const heading = l.raw('Mermaid examples', 'Mermaid 样例');
  const desc = l.raw(
    `${EXAMPLES.length} working examples across all ${DIAGRAMS.length} diagram types in Mermaid v12 — searchable, copyable, and honest about what breaks.`,
    `mermaid v12 全部 ${DIAGRAMS.length} 种图、${EXAMPLES.length} 个跑得通的样例 —— 能搜、能抄,也诚实地说清哪些会坏。`,
  );

  return fill(homeView, {
    ...pageSlots(ctx),
    pageTitle: l.raw('Mermaid Cookbook — examples for every diagram type', 'Mermaid Cookbook —— 每种图的样例'),
    pageDesc: esc(desc),
    heading: esc(heading),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${homeCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('home', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    navHead: l.raw('Categories', '分类'),
    nav: sideNav(l),
    placeholder: l.raw('Search examples: type, topic, or keyword', '搜索样例:类型、主题、关键词'),
    searchLabel: l.raw('Search examples', '搜索样例'),
    clearLabel: l.raw('Clear search', '清空搜索'),
    panelLabel: l.raw('Example', '样例'),
    closeLabel: l.raw('Close', '关闭'),
    emptyText: l.raw('No example matches that. Try a shorter word.', '没有匹配的样例。换个短一点的词试试。'),
    cards: EXAMPLES.map((e) => card(e, l)).join(''),
    exData: clientData(),
  });
}

export function homeHandler(ctx: PageCtx): Response {
  return htmlResponse(homePage(ctx));
}


