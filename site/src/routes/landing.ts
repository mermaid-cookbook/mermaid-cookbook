// 落地页:讲清这个站是干什么的,然后把人送进编辑器或案例库。
import landingView from '../views/landing.html';
import { fill } from '../fill.js';
import { SITE_CSS, MERMAID_PRELOAD, siteScript, siteFooter, siteHeader } from '../site.js';
import { esc, L } from '../i18n.js';
import { link, pageSlots, urlPath, type PageCtx } from '../page.js';
import { CONTRASTS, DIAGRAMS, EXAMPLES, GAP_COUNTS, SCENES, SKINS } from '../data.js';
import { htmlResponse } from '../http.js';






export function landingPage(ctx: PageCtx): string {
  const l = new L(ctx.lang);
  const heroSrc = EXAMPLES.find((e) => e.id === 'flow-cicd-pipeline')?.src ?? 'graph TD\nA-->B';

  const sceneCards = SCENES.slice(0, 12)
    .map((s) => {
      const kinds = s.diagrams
        .map((id) => DIAGRAMS.find((d) => d.id === id)?.title)
        .filter(Boolean)
        .map((t) => esc(l.raw(t!.en, t!.zh)))
        .join(' · ');
      return `<a class="card scene-card" href="${link(ctx, `/gallery/scene/${s.id}`)}">
  <div class="scene-card-title">${esc(l.raw(s.title.en, s.title.zh))}</div>
  <p class="scene-card-want">${esc(l.raw(s.want.en, s.want.zh))}</p>
  <div class="scene-card-kinds">${kinds}</div>
</a>`;
    })
    .join('');

  // 三个入口 —— 对着三个搜索意图
  const entries = [
    {
      href: link(ctx, '/'),
      title: l.raw('Mermaid', 'Mermaid'),
      desc: l.raw(
        'All 37 diagram types: what each one answers, with a runnable example.',
        '37 种图:每一种回答什么问题,配一个跑得通的样例。',
      ),
      tag: l.raw('the cookbook', '这本 cookbook'),
    },
    {
      href: link(ctx, '/ssr'),
      title: l.raw('Mermaid SSR', 'Mermaid SSR'),
      desc: l.raw(
        'Your page does not render Mermaid. Server-side render the same source into an image URL.',
        '你的网页不渲染 mermaid。把同一份源码服务端渲染成一个图片 URL。',
      ),
      tag: l.raw('for wikis, email, slides', '给 wiki、邮件、幻灯片'),
    },
    {
      href: link(ctx, '/echarts'),
      title: l.raw('Mermaid + ECharts', 'Mermaid + ECharts'),
      desc: l.raw(
        'The quantitative angles Mermaid has no type for — rendered by ECharts, delivered by draw.',
        'mermaid 没有类型的那类量化角度 —— ECharts 画,draw 交付。',
      ),
      tag: l.raw('for numbers', '给数字'),
    },
  ]
    .map(
      (e) => `<a class="card entry-card" href="${e.href}">
  <div class="entry-tag">${esc(e.tag)}</div>
  <div class="entry-title">${esc(e.title)}</div>
  <p class="entry-desc">${esc(e.desc)}</p>
</a>`,
    )
    .join('');

  const kindCards = DIAGRAMS.map((d) => {
    const n = EXAMPLES.filter((e) => e.diagram === d.id).length;
    const via = d.draw?.via ?? 'none';
    const mark =
      via === 'source'
        ? `<span class="kind-mark draw" title="draw 能吃同一份源码">draw</span>`
        : via === 'manual'
          ? `<span class="kind-mark" title="draw 有自己的端点">draw*</span>`
          : `<span class="kind-mark none" title="draw 里还没有">—</span>`;
    return `<a class="kind-card" href="${link(ctx, `/gallery/${d.id}`)}">
  <span class="kind-name">${esc(l.raw(d.title.en, d.title.zh))}</span>
  <span class="kind-keyword">${esc(d.keywords[0])}</span>
  <span class="kind-n">${n}</span>
  ${mark}
</a>`;
  }).join('');

  const stats = `<div class="stat"><div class="stat-n">${DIAGRAMS.length}</div><div class="stat-l">${l.t('diagram types', '种图')}</div></div>
<div class="stat"><div class="stat-n">${EXAMPLES.length}</div><div class="stat-l">${l.t('examples', '个样例')}</div></div>
<div class="stat"><div class="stat-n">${SCENES.length}</div><div class="stat-l">${l.t('scenarios', '个场景')}</div></div>
<div class="stat"><div class="stat-n">${CONTRASTS.length}</div><div class="stat-l">${l.t('deep cases', '个深度场景对照')}</div></div>
<div class="stat"><div class="stat-n">${GAP_COUNTS.none}</div><div class="stat-l">${l.t('gaps', '个缺口')}</div></div>`;

  const heading = l.raw('Mermaid editor & example library', 'Mermaid 编辑器与案例库');
  const desc = l.raw(
    'Write Mermaid, see it render, and find out what each diagram type is actually for. Then compare the same source through x-cmd/draw.',
    '写 mermaid,看它画出来,顺便弄清每一种图到底是干什么用的。再把同一份源码放到 x-cmd/draw 里对照一遍。',
  );

  return fill(landingView, {
    pageTitle: l.raw('Mermaid Editor & Gallery | X-CMD', 'Mermaid 编辑器 · 案例库 | X-CMD'),
    pageDesc: esc(desc),
    ...pageSlots(ctx),
    linkEditor: link(ctx, '/editor'),
    linkGallery: link(ctx, '/gallery'),
    linkContrast: link(ctx, '/gallery/contrast'),
    preload: MERMAID_PRELOAD,
    css: `<style>${SITE_CSS}\n${landingCss}</style>`,
    siteScript: siteScript(SKINS),
    header: siteHeader('home', l.lang, urlPath(ctx), SKINS),
    footer: siteFooter(l.lang),
    heroTitle: esc(heading),
    heroSub: esc(desc),
    heroNote: l.raw(
      '同页对照两个引擎:mermaid 原生,以及 x-cmd/draw 的版本。源码写在 URL 里,链接能分享,agent 也能直接读。',
      '同页对照两个引擎:mermaid 原生,以及 x-cmd/draw 的版本。源码写在 URL 里,链接能分享,agent 也能直接读。',
    ),
    heroSrc: esc(heroSrc),
    heroCaption: l.raw('A pipeline: every step and every branch in one picture.', '流水线:一张图看清每一步和每一个岔口。'),
    tEditor: l.t('Open the editor', '打开编辑器'),
    tGallery: l.t('Browse the gallery', '逛案例库'),
    tScenes: l.t('What are you trying to explain?', '你要讲清什么?'),
    tScenesSub: l.raw(
      'Most people arrive with a thing to explain, not a diagram type in mind. Start here.',
      '大多数人带着一件要讲清楚的事来,脑子里并没有图种。从这儿开始。',
    ),
    tAllExamples: l.t('All examples', '全部样例'),
    tKinds: l.t('All 37 diagram types', '37 种图,按图种看'),
    tKindsSub: l.raw(
      'Every diagram type mermaid v12 has — what it answers, and where x-cmd/draw goes further.',
      'mermaid v12 的每一种图 —— 它回答什么问题,以及 draw 在哪一点上更深。',
    ),
    tCompare: l.t('One need, two engines', '同一个需求,两个引擎'),
    tCompareSub: l.raw(
      'Mermaid is a general DSL. draw goes deeper on the scenarios where depth is the whole point — and is honest about the ones where it is not.',
      'mermaid 是一套通用 DSL。draw 在「深度就是全部」的些场景上做得更深 —— 而在它做不到的地方,它也直说。',
    ),
    tCompareA: l.t('Needs mermaid cannot do and draw can', 'mermaid 做不到、draw 能做到的场景'),
    tCompareB: l.t('Needs mermaid does generically and draw does deeply', 'mermaid 做得很通用、draw 更深的场景'),
    tCompareC: l.t('And the diagram types draw does not have yet', '以及 draw 还没有的图种 —— 缺口清单'),
    tCompareCta: l.t('See the deep cases', '看深度场景对照'),
    tEditorTitle: l.t('An editor you can compare with', '一个能对照的编辑器'),
    tEditorSub: l.raw(
      'Not just a live preview: the same source, two engines, one URL.',
      '不只是实时预览:同一份源码,两个引擎,一个 URL。',
    ),
    tEditorA: l.t('Errors carry a line number — and mermaid\'s own line numbers are often wrong, so they get looked up in your source', '错误带行号 —— mermaid 自己报的号常常是错的,这里会翻回去'),
    tEditorB: l.t('The GitHub gotchas are flagged up front: init directives are ignored, an em dash is not an arrow', 'GitHub 上的坑会提前说:init 指令被忽略、破折号不是箭头'),
    tEditorC: l.t('Code block, draw URL, image URL, SVG, PNG — one click each', '代码块、draw URL、图片 URL、SVG、PNG —— 一键拿走'),
    entries,
    scenes: sceneCards,
    kinds: kindCards,
    stats,
  });
}

export function landingHandler(ctx: PageCtx): Response {
  return htmlResponse(landingPage(ctx));
}

const landingCss = `
.hero{display:grid;grid-template-columns:minmax(320px,1fr) minmax(360px,1.1fr);gap:36px;align-items:center;padding:56px 32px 40px}
@media(max-width:900px){.hero{grid-template-columns:1fr;padding-top:36px}}
.hero-title{font-size:34px;line-height:1.2;font-weight:650;margin:0 0 12px;letter-spacing:-.02em}
.hero-sub{font-size:16px;color:var(--muted);margin:0 0 20px;max-width:56ch}
.hero-cta{display:flex;gap:10px;flex-wrap:wrap}
.hero-note{margin:16px 0 0;font-size:12.5px;color:var(--faint);max-width:52ch}
.hero-demo{background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:18px;overflow:auto}
.hero-demo .ex-diagram{padding:6px 0}
.hero-demo-cap{margin:10px 0 0;font-size:12.5px;color:var(--faint)}
.entry-card{display:block;text-decoration:none;color:inherit}
.entry-card:hover{border-color:var(--line-hi);text-decoration:none}
.entry-tag{font-size:11px;color:var(--faint);margin-bottom:8px;letter-spacing:.03em}
.entry-title{font-size:16px;font-weight:600;margin-bottom:6px}
.entry-desc{font-size:13px;color:var(--muted);margin:0}
.scene-card{display:block;text-decoration:none;color:inherit}
.scene-card:hover{border-color:var(--line-hi);text-decoration:none}
.scene-card-title{font-size:15px;font-weight:600;margin-bottom:6px}
.scene-card-want{font-size:13px;color:var(--muted);margin:0 0 10px}
.scene-card-kinds{font-size:11.5px;color:var(--faint);font-family:var(--mono)}
.kind-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:8px}
.kind-card{display:flex;align-items:baseline;gap:8px;text-decoration:none;color:var(--ink);border:1px solid var(--line);border-radius:9px;padding:9px 11px;background:var(--panel)}
.kind-card:hover{border-color:var(--line-hi);text-decoration:none}
.kind-name{font-size:13.5px;font-weight:500;flex:1}
.kind-keyword{font-family:var(--mono);font-size:10.5px;color:var(--faint)}
.kind-n{font-size:11px;color:var(--faint);min-width:14px;text-align:right}
.kind-mark{font-size:10px;color:var(--faint);font-family:var(--mono)}
.kind-mark.draw{color:var(--draw)}
.kind-mark.none{color:var(--line-hi)}
.compare-card{display:grid;grid-template-columns:minmax(300px,1.2fr) minmax(240px,.8fr);gap:32px;align-items:center;background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:26px}
@media(max-width:820px){.compare-card{grid-template-columns:1fr}}
.compare-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(84px,1fr));gap:12px}
.stat{text-align:center}
.stat-n{font-size:26px;font-weight:600;letter-spacing:-.02em}
.stat-l{font-size:11.5px;color:var(--faint)}
.check-list{list-style:none;padding:0;margin:0 0 16px;display:grid;gap:8px}
.check-list li{position:relative;padding-left:22px;font-size:14px;color:var(--muted)}
.check-list li::before{content:'';position:absolute;left:0;top:8px;width:7px;height:7px;border-radius:50%;background:var(--accent)}
.editor-teaser{display:grid;grid-template-columns:minmax(280px,1fr) minmax(280px,1fr);gap:32px;align-items:start;background:var(--panel);border:1px solid var(--line);border-radius:var(--radius);padding:26px}
@media(max-width:820px){.editor-teaser{grid-template-columns:1fr}}
`;
