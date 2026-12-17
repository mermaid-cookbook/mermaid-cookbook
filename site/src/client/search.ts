// 首页的客户端:搜索、筛选、展开面板、画图。
//
// 理念(见母版仓的 design-language 记录):
//   少文字,多图 —— 卡片的主体是图,文字只说一句「这张图在讲什么」
//   打开就是大 gallery —— 没有介绍段,别的页面都在导航栏里
//   文字直说价值 —— 一句话说清这张图能解决什么问题
import { renderSvg, locateError } from './mermaid';

interface Payload {
  examples: {
    id: string;
    diagram: string;
    kind: { en: string; zh: string };
    keyword: string;
    title: { en: string; zh: string };
    intent: { en: string; zh: string };
    src: string;
    tags: string[];
    hue: number;
    drawUrl: string | null;
    drawAngles: { id: string; requirement: { en: string; zh: string }; angle: { en: string; zh: string }; engine: string; url: string }[];
    related: string[];
  }[];
  scenes: { id: string; title: { en: string; zh: string }; examples: string[] }[];
}

const $ = <T extends HTMLElement>(sel: string): T | null => document.querySelector<T>(sel);
const isZh = document.documentElement.getAttribute('data-lang') === 'zh';

let data: Payload = { examples: [], scenes: [] };
try {
  data = JSON.parse($('#ex-data')?.textContent ?? '{"examples":[],"scenes":[]}');
} catch {
  /* 数据坏了就当没有 */
}

const byId = new Map(data.examples.map((e) => [e.id, e]));
const cards = Array.from(document.querySelectorAll<HTMLElement>('.ex'));
const input = $<HTMLInputElement>('#q');
const countEl = $('#q-count');
const clearBtn = $<HTMLButtonElement>('#clear');
const emptyNote = $('#empty-note');
const grid = $('#gallery');

let query = '';
let filterDiagram = '';
let filterScene = '';

// ── 筛选 ────────────────────────────────────────────────────────────────────

function visibleCards(): HTMLElement[] {
  const sceneIds = filterScene
    ? new Set(data.scenes.find((s) => s.id === filterScene)?.examples ?? [])
    : null;
  return cards.filter((c) => {
    if (filterDiagram && c.dataset.diagram !== filterDiagram) return false;
    if (sceneIds && !sceneIds.has(c.dataset.id ?? '')) return false;
    if (query && !(c.dataset.q ?? '').includes(query)) return false;
    return true;
  });
}

function apply(): void {
  const shown = new Set(visibleCards().map((c) => c.dataset.id));
  for (const c of cards) {
    // 只管显不显示 —— 画不画由 IntersectionObserver 决定(滚到眼前才画)。
    // 在这里画的话,一开页就要画 115 张,慢而且没必要。
    c.hidden = !shown.has(c.dataset.id);
  }
  if (countEl) countEl.textContent = String(shown.size);
  if (emptyNote) emptyNote.hidden = shown.size > 0;
  if (clearBtn) clearBtn.hidden = !query && !filterDiagram && !filterScene;

  // URL 跟着走 —— 搜到的结果可以分享
  const url = new URL(location.href);
  if (query) url.searchParams.set('q', query);
  else url.searchParams.delete('q');
  history.replaceState(null, '', url);
}

// ── 画图(懒画:滚到眼前才画) ────────────────────────────────────────────────

const rendered = new Set<HTMLElement>();

function queueRender(card: HTMLElement): void {
  if (rendered.has(card)) return;
  const id = card.dataset.id;
  const ex = id ? byId.get(id) : undefined;
  if (!ex) return;
  const fig = card.querySelector<HTMLElement>('.ex-diagram');
  if (!fig) return;
  rendered.add(card);
  // 没画出来之前给个占位 —— 一个空灰框看着像坏了
  fig.innerHTML = '<span class="fig-loading">…</span>';
  void draw(fig, ex.src, false, ex.hue ?? 0);
}

/**
 * mermaid 出的 SVG 是响应式的(width="100%" + max-width=原宽)。
 * 塞进窄框里就等于把一张 2000px 宽的图压成 100px 高的一条 —— 看不清。
 * 这里把宽度换回原尺寸,框里横向滚动:看得清。
 */
function naturalize(svg: string): string {
  const m = /max-width:\s*([0-9.]+)px/.exec(svg);
  if (!m) return svg;
  const w = Math.round(Number(m[1]));
  if (!Number.isFinite(w) || w < 1) return svg;
  return svg.replace(/width="100%"/, `width="${w}"`).replace(/\s*style="max-width:[^"]*"/, '');
}

async function draw(fig: HTMLElement, src: string, priority = false, hue = 0, natural = false): Promise<void> {
  try {
    const svg = await renderSvg(src, priority, hue);
    fig.innerHTML = natural ? naturalize(svg) : svg;
  } catch (e) {
    const loc = locateError(src, e);
    fig.innerHTML = `<p class="fig-err">${loc.line}: ${escapeHtml(loc.message.split('\n')[0])}</p>`;
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ── 右侧面板 ────────────────────────────────────────────────────────────────

const panel = $('#panel');
const scrim = $('#scrim');
let lastFocus: HTMLElement | null = null;

async function openPanel(id: string, push = true): Promise<void> {
  const ex = byId.get(id);
  if (!ex || !panel) return;
  lastFocus = document.activeElement as HTMLElement | null;
  // URL 跟着变 —— 这一张图能被分享、能被收藏,后退也能回到上一个
  if (push && new URLSearchParams(location.search).get('e') !== id) {
    const url = new URL(location.href);
    url.searchParams.set('e', id);
    history.pushState({ e: id }, '', url);
  }

  const t = (v: { en: string; zh: string }) => (isZh ? v.zh : v.en);
  const title = $('#p-title');
  const sub = $('#p-sub');
  const fig = $('#p-fig');
  const actions = $('#p-actions');
  const srcBox = $('#p-src');
  if (title) title.textContent = t(ex.title);
  if (sub) sub.textContent = t(ex.intent);
  if (srcBox) {
    srcBox.innerHTML = `<div class="src-head"><span>${isZh ? '源码' : 'Source'}</span>` +
      `<button type="button" class="btn small" data-copy="${escapeHtml(ex.src)}">${isZh ? '复制' : 'Copy'}</button></div>` +
      `<pre class="code">${escapeHtml(ex.src)}</pre>`;
  }
  if (actions) {
    actions.innerHTML =
      `<a class="btn small" href="/editor?code=${encodeURIComponent(ex.src)}">${isZh ? '在编辑器里打开' : 'Open in the editor'}</a>` +
      `<a class="btn small" href="/gallery/${escapeHtml(ex.diagram)}">${isZh ? '这一族的其他样例' : 'More of this type'}</a>` +
      `<span class="panel-kind">${escapeHtml(ex.keyword)}</span>`;
  }
  // 相关:draw 的同一个需求 + 相关的 mermaid 样例
  const related = $('#p-related');
  if (related) {
    const angles = ex.drawAngles ?? [];
    const drawBlock = angles.length
      ? `<div class="rel-block">
  <div class="rel-head">${isZh ? '同一个需求,draw 画得更好' : 'The same need, drawn better by draw'}</div>
  <div class="rel-angles">
${angles.map((a) => `    <figure class="rel-angle">
      <div class="rel-angle-label"><span class="rel-engine ${a.engine}">${a.engine === 'echarts' ? 'ECharts' : 'draw'}</span> ${escapeHtml(isZh ? a.angle.zh : a.angle.en)}</div>
      <div class="rel-angle-img"><img alt="${escapeHtml(isZh ? a.angle.zh : a.angle.en)}" src="${a.url}" loading="lazy"></div>
      <figcaption>${escapeHtml(isZh ? a.requirement.zh : a.requirement.en)}</figcaption>
    </figure>`).join('\n')}
  </div>
</div>`
      : '';
    const relIds = ex.related ?? [];
    const relCards = relIds
      .map((id) => byId.get(id))
      .filter((x): x is NonNullable<typeof x> => !!x)
      .map(
        (x) => `<button type="button" class="rel-card" data-open="${x.id}">
  <span class="rel-card-title">${escapeHtml(isZh ? x.title.zh : x.title.en)}</span>
  <span class="rel-card-kind">${escapeHtml(x.keyword)}</span>
</button>`,
      )
      .join('');
    related.innerHTML =
      drawBlock +
      (relCards
        ? `<div class="rel-block">
  <div class="rel-head">${isZh ? '相关的 mermaid 样例' : 'Related Mermaid examples'}</div>
  <div class="rel-cards">${relCards}</div>
</div>`
        : '');
  }

  // 面板先开,图后画 —— 让用户立刻看到标题和源码,别等图
  if (fig) fig.innerHTML = '<span class="fig-loading">…</span>';
  scrim?.removeAttribute('hidden');
  panel?.removeAttribute('hidden');
  requestAnimationFrame(() => {
    scrim?.classList.add('on');
    panel?.classList.add('on');
  });
  document.body.style.overflow = 'hidden';
  if (fig) void draw(fig, ex.src, true, ex.hue ?? 0, true);
}

function closePanel(pop = true): void {
  if (!panel) return;
  if (pop && new URLSearchParams(location.search).get('e')) {
    history.back();
    return;
  }
  panel.classList.remove('on');
  scrim?.classList.remove('on');
  document.body.style.overflow = '';
  window.setTimeout(() => {
    panel?.setAttribute('hidden', '');
    scrim?.setAttribute('hidden', '');
  }, 240);
  lastFocus?.focus();
}

// ── 事件 ────────────────────────────────────────────────────────────────────

function boot(): void {
  // 侧栏:分组折叠 + 筛选
  document.querySelectorAll<HTMLElement>('.side-group').forEach((g) => {
    g.addEventListener('click', () => {
      const open = g.getAttribute('aria-expanded') === 'true';
      g.setAttribute('aria-expanded', String(!open));
      g.nextElementSibling?.classList.toggle('closed', open);
    });
  });

  document.querySelectorAll<HTMLElement>('.side-item').forEach((b) => {
    b.addEventListener('click', () => {
      const diagram = b.dataset.diagram ?? '';
      const scene = b.dataset.scene ?? '';
      filterDiagram = diagram;
      filterScene = scene;
      document.querySelectorAll<HTMLElement>('.side-item').forEach((o) => o.classList.remove('on'));
      b.classList.add('on');
      apply();
    });
  });

  input?.addEventListener('input', () => {
    query = input.value.trim().toLowerCase();
    apply();
  });

  clearBtn?.addEventListener('click', () => {
    if (input) input.value = '';
    query = '';
    filterDiagram = '';
    filterScene = '';
    document.querySelectorAll<HTMLElement>('.side-item').forEach((o) => o.classList.remove('on'));
    document.querySelector<HTMLElement>('.side-item[data-diagram=""]')?.classList.add('on');
    apply();
    input?.focus();
  });

  // 卡片:点开看示例
  grid?.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const tag = t.closest<HTMLElement>('.ex-tag');
    if (tag) {
      e.stopPropagation();
      if (input) {
        input.value = tag.dataset.tag ?? '';
        query = (tag.dataset.tag ?? '').toLowerCase();
      }
      apply();
      return;
    }
    const card = t.closest<HTMLElement>('.ex');
    if (card?.dataset.id) void openPanel(card.dataset.id);
  });

  // 相关样例:点一下就把面板换成那一张
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const open = t.closest<HTMLElement>('[data-open]');
    if (open?.dataset.open) void openPanel(open.dataset.open);
  });

  $('#p-close')?.addEventListener('click', () => closePanel());
  scrim?.addEventListener('click', () => closePanel());

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (panel && !panel.hasAttribute('hidden')) closePanel();
      return;
    }
    if (e.key === '/' && document.activeElement !== input) {
      e.preventDefault();
      input?.focus();
      input?.select();
    }
  });

  // 复制源码
  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const btn = t.closest<HTMLElement>('[data-copy]');
    if (!btn) return;
    void navigator.clipboard.writeText(btn.dataset.copy ?? '').then(() => {
      const old = btn.textContent;
      btn.textContent = isZh ? '已复制' : 'Copied';
      window.setTimeout(() => { btn.textContent = old; }, 1200);
    });
  });

  // 首屏:URL 里带着搜索词就先填上
  const params0 = new URLSearchParams(location.search);
  const q0 = params0.get('q');
  if (q0 && input) {
    input.value = q0;
    query = q0.trim().toLowerCase();
  }
  apply();

  // 首屏:URL 里点名了某一张,直接把它打开
  const e0 = params0.get('e');
  if (e0 && byId.has(e0)) void openPanel(e0, false);

  // 前进后退:面板跟着 URL 走
  window.addEventListener('popstate', () => {
    const id = new URLSearchParams(location.search).get('e');
    if (id && byId.has(id)) void openPanel(id, false);
    else if (panel && !panel.hasAttribute('hidden')) {
      panel.classList.remove('on');
      scrim?.classList.remove('on');
      document.body.style.overflow = '';
      window.setTimeout(() => {
        panel?.setAttribute('hidden', '');
        scrim?.setAttribute('hidden', '');
      }, 240);
    }
  });

  // 滚到眼前才画
  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      io.unobserve(el);
      queueRender(el);
    }
  }, { rootMargin: '400px 0px' });
  for (const c of cards) io.observe(c);

  // 换配色 / 切主题:重画所有已经画过的
  document.addEventListener('x-palette', () => {
    for (const card of rendered) {
      const id = card.dataset.id;
      const ex = id ? byId.get(id) : undefined;
      const fig = card.querySelector<HTMLElement>('.ex-diagram');
      if (ex && fig) void draw(fig, ex.src, false, ex.hue ?? 0);
    }
  });
  document.addEventListener('x-theme', () => {
    for (const card of rendered) {
      const id = card.dataset.id;
      const ex = id ? byId.get(id) : undefined;
      const fig = card.querySelector<HTMLElement>('.ex-diagram');
      if (ex && fig) void draw(fig, ex.src, false, ex.hue ?? 0);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
