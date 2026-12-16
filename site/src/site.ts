// 站点的共用外壳:顶栏、页脚、图标、主题切换脚本。
//
// 双语是两个 URL(英文无前缀 / 中文 /zh/),所以顶栏里的语言切换是一个**普通链接**,
// 不是一个前端按钮 —— 爬虫能顺着它走到另一种语言。
import siteCss from './styles/site.css';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { altPath, esc, type Lang } from './i18n.js';
import type { Skin } from './client/skins.js';

export const SITE_CSS = siteCss;

/** 内联 SVG 图标(lucide 风格,24 格) */
const ICONS: Record<string, string> = {
  'arrow-right': '<path d="M5 12h14M13 6l6 6-6 6"/>',
  'arrow-left': '<path d="M19 12H5M11 18l-6-6 6-6"/>',
  'languages': '<path d="m5 8 6 6M4 14l6-6 2-3M2 5h12M22 22l-5-10-5 10M14 18h6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>',
  external: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  github: '<path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"/>',
  code: '<path d="m16 18 6-6-6-6M8 6l-6 6 6 6"/>',
  split: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M12 3v18"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
};

export function icon(name: string, size = 16): string {
  const body = ICONS[name];
  if (!body) return '';
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" ` +
    `stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export type NavKey = 'home' | 'gallery' | 'editor' | 'docs' | 'contrast' | 'views' | 'ssr' | 'echarts' | 'gaps';

/** 顶栏。文案按当前语言给;语言切换是一个链接。 */
export function siteHeader(active: NavKey, lang: Lang, path: string, skins: Skin[] = []): string {
  const t = (en: string, zh: string) => esc(lang === 'zh' ? zh : en);
  const cur = (key: NavKey) => (active === key ? ' aria-current="page"' : '');
  const other = altPath(path, lang === 'zh' ? 'en' : 'zh');
  const otherLabel = lang === 'zh' ? 'English' : '中文';
  return `<div class="site-header">
<header class="nav wrap">
<div class="nav-left">
  <div class="brand">
    <a class="product" href="/">Mermaid Cookbook</a>
  </div>
  <nav class="nav-links" aria-label="Navigation">
    <a href="/"${cur('home')}>${t('Examples', '样例')}</a>
    <a href="/views"${cur('views')}>${t('Views', '多角度')}</a>
    <a href="/ssr"${cur('ssr')}>SSR</a>
    <a href="/echarts"${cur('echarts')}>ECharts</a>
    <a href="/gallery/contrast"${cur('contrast')}>${t('Deep cases', '深度场景')}</a>
    <a href="/gaps"${cur('gaps')}>${t('Gaps', '缺口')}</a>
    <a href="/docs"${cur('docs')}>${t('Docs', '文档')}</a>
    <a href="/editor"${cur('editor')}>${t('Editor', '编辑器')}</a>
  </nav>
</div>
<div class="nav-actions">
  ${skins.length ? `<select class="palette-select" id="palette" aria-label="${t('Palette', '配色')}">
${skins.map((k) => `    <option value="${esc(k.family)}">${esc(t(k.label.en, k.label.zh))}</option>`).join('\n')}
  </select>` : ''}
  <button class="side-toggle" id="side-toggle" type="button" aria-label="Toggle categories">${icon('split', 15)}</button>
  <button class="theme-toggle" id="theme-toggle" type="button" aria-label="Toggle theme">${icon('sun', 15)}</button>
  <a class="lang-toggle" id="lang-toggle" href="${esc(other)}" hreflang="${lang === 'zh' ? 'en' : 'zh-CN'}" aria-label="Switch language">${icon('languages', 15)}<span>${esc(otherLabel)}</span></a>
</div>
</header>
</div>`;
}

export function siteFooter(lang: Lang): string {
  const t = (en: string, zh: string) => esc(lang === 'zh' ? zh : en);
  return `<div class="wrap"><footer class="site-footer"><div class="inner">
<div class="brand"><span class="product">Mermaid Cookbook</span></div>
<nav aria-label="Links">
  <a href="/docs">${t('Docs', '文档')}</a>
  <a href="/llms.txt">llms.txt</a>
  <a href="https://github.com/mermaid-cookbook/mermaid-cookbook" target="_blank" rel="noopener">GitHub</a>
</nav>
</div></footer></div>`;
}

/**
 * 主题切换脚本。内联在 <head> 里 —— 主题要在首帧之前定下来,不然会闪一下。
 * 语言不在这里管:两种语言是两个 URL。
 */
/**
 * mermaid 的 core chunk 预加载 —— 首屏画图要等它们,不如并行下。
 * 清单由 scripts/build.mjs 生成(dist/mermaid/_preload.html)。
 */
export const MERMAID_PRELOAD = (() => {
  try {
    const f = join(process.cwd(), 'dist', 'mermaid', '_preload.html');
    return readFileSync(f, 'utf8');
  } catch {
    return '  <link rel="modulepreload" href="/mermaid/mermaid.esm.min.mjs">';
  }
})();

export function siteScript(skins: Skin[] = []): string {
  return `<script>
window.__SKINS = ${JSON.stringify(skins).replace(/</g, '\\u003c')};
(function () {
  var THEME_KEY = 'x_theme';
  function readCookie(name) {
    var hit = document.cookie.split(';').map(function (p) { return p.trim(); })
      .find(function (p) { return p.indexOf(name + '=') === 0; });
    return hit ? decodeURIComponent(hit.slice(name.length + 1)) : '';
  }
  function writeCookie(name, value) {
    document.cookie = name + '=' + encodeURIComponent(value) + ';path=/;max-age=31536000;samesite=lax';
  }
  var theme = readCookie(THEME_KEY);
  if (!theme) theme = matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', theme);

  // 配色:cookie 里的那套,首帧之前就把 CSS 变量铺好 —— 不闪
  var PALETTE_KEY = 'x_palette';
  function pick(family) {
    var list = window.__SKINS || [];
    var skin = null;
    for (var i = 0; i < list.length; i++) if (list[i].family === family) skin = list[i];
    if (!skin) skin = list[0];
    if (!skin) return;
    var dark = document.documentElement.getAttribute('data-theme') !== 'light';
    function side(d) { return dark ? d.dark : d.light; }
    function series(i) { var a = skin.series; return side(a[((i % a.length) + a.length) % a.length]); }
    function rgba(hex, a) {
      var h = hex.replace('#', '');
      if (h.length === 3) h = h.split('').map(function (c) { return c + c; }).join('');
      var n = parseInt(h, 16);
      return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
    }
    var r = document.documentElement.style;
    // 底色、面板、文字、描边 —— 全取自这套皮肤。换一套配色,整个站的性格就变了。
    r.setProperty('--bg', side(skin.neutrals.halo));
    r.setProperty('--panel', side(skin.neutrals.card));
    r.setProperty('--panel-2', rgba(side(skin.neutrals.ink), dark ? 0.07 : 0.045));
    r.setProperty('--code', rgba(side(skin.neutrals.ink), dark ? 0.05 : 0.03));
    r.setProperty('--ink', side(skin.neutrals.ink));
    r.setProperty('--muted', side(skin.neutrals.text));
    r.setProperty('--faint', side(skin.neutrals.muted));
    r.setProperty('--line', side(skin.neutrals.border));
    r.setProperty('--line-hi', side(skin.neutrals.baseline));
    // 强调色:系列色里最亮的那一个,配同族的中性色
    r.setProperty('--accent', series(0));
    r.setProperty('--accent-ink', '#0a0c12');
    r.setProperty('--accent-soft', rgba(series(0), dark ? 0.20 : 0.16));
    r.setProperty('--accent-2', series(1));
    r.setProperty('--accent-3', series(2));
    r.setProperty('--draw', series(3));
    r.setProperty('--draw-soft', rgba(series(3), 0.18));
    r.setProperty('--skin-ink', side(skin.neutrals.ink));
    r.setProperty('--skin-muted', side(skin.neutrals.muted));
    r.setProperty('--skin-grid', side(skin.neutrals.grid));
  }
  var family = readCookie(PALETTE_KEY) || 'primer';
  pick(family);
  // 下拉的值要跟 cookie 一致 —— 不然它永远显示第一项
  function syncSelect() {
    var sel = document.getElementById('palette');
    if (sel) sel.value = family;
  }
  if (document.body) syncSelect();
  else document.addEventListener('DOMContentLoaded', syncSelect);

  function paintTheme() {
    var btn = document.getElementById('theme-toggle');
    if (!btn) return;
    var dark = document.documentElement.getAttribute('data-theme') !== 'light';
    btn.innerHTML = dark
      ? '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4"/></svg>'
      : '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  }
  paintTheme();

  // 侧栏的开合状态存在 cookie 里 —— 这段脚本在 <head> 里,body 那时还不存在,得等
  var SIDE_KEY = 'x_side';
  var sideOff = readCookie(SIDE_KEY) === 'off';
  function paintSide() { document.body.classList.toggle('side-off', sideOff); }
  if (document.body) paintSide();
  else document.addEventListener('DOMContentLoaded', paintSide);

  document.addEventListener('change', function (e) {
    var t = e.target;
    if (t instanceof HTMLSelectElement && t.id === 'palette') {
      writeCookie(PALETTE_KEY, t.value);
      pick(t.value);
      document.dispatchEvent(new CustomEvent('x-palette', { detail: { family: t.value } }));
    }
  });

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (!(t instanceof Element)) return;
    if (t.closest('#side-toggle')) {
      sideOff = !sideOff;
      paintSide();
      writeCookie(SIDE_KEY, sideOff ? 'off' : 'on');
    } else if (t.closest('#theme-toggle')) {
      var next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      document.documentElement.setAttribute('data-theme', next);
      writeCookie(THEME_KEY, next);
      paintTheme();
      pick(readCookie(PALETTE_KEY) || 'neon');
      document.dispatchEvent(new CustomEvent('x-theme', { detail: { theme: next } }));
    }
  });
})();
</script>`;
}
