// 左侧分类导航 —— 首页与案例库页共用一份。
//
// 37 个图种 + 28 个场景全摊开能占满一屏,把下面的例子全推到折叠线以下,
// 所以默认只展开当前所在的那一组。
import { esc, type L } from './i18n.js';
import { DIAGRAMS, EXAMPLES, GROUPS, SCENES } from './data.js';

export function sideNav(l: L, activeKind = '', activeScene = ''): string {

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
    // 在某个图种页:展开它所在的那组;在首页:展开第一组(数据与比较)。
    // 其余的收着 —— 全摊开能占满一屏,把下面的例子全推到折叠线以下。
    const open = activeKind ? items.some((d) => d.id === activeKind) : i === 0;
    return `<button type="button" class="side-group" aria-expanded="${open ? 'true' : 'false'}">
  <span class="side-caret">▾</span>
  <span class="side-label">${esc(l.raw(g.title.en, g.title.zh))}</span>
</button>
<div class="side-items${open ? '' : ' closed'}">${rows}</div>`;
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
