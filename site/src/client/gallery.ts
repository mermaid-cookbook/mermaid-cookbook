// 图库页的渲染:每张图在滚到眼前时才画。
//
// 画布上要跑的源码在同页的 <pre> 里(服务端已经 HTML 转义过),
// 客户端取 textContent —— 一份源码,既能给人看,也能给机器读。
import { loadMermaid, renderSvg, locateError } from './mermaid';

const DIAGRAM_CLASS = 'ex-diagram';

function sourceOf(el: Element): string {
  const scope = el.closest('.ex') ?? el.parentElement ?? document;
  const pre = scope.querySelector('pre.ex-src');
  return pre?.textContent ?? '';
}

async function draw(el: HTMLElement): Promise<void> {
  const src = sourceOf(el);
  if (!src.trim()) return;
  const theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'default' : 'dark';
  try {
    const svg = await renderSvg(src, theme);
    el.innerHTML = svg;
    el.classList.remove('is-error');
  } catch (e) {
    const loc = locateError(src, e);
    el.classList.add('is-error');
    el.innerHTML = `<p class="ex-err"><b>第 ${loc.line} 行</b> ${escapeHtml(loc.message.split('\n')[0])}</p>`;
  }
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** 重画全部(切主题时用) */
export async function redrawAll(): Promise<void> {
  const els = Array.from(document.querySelectorAll<HTMLElement>(`.${DIAGRAM_CLASS}:not(.is-error)`));
  for (const el of els) await draw(el);
}

function boot(): void {
  const els = Array.from(document.querySelectorAll<HTMLElement>(`.${DIAGRAM_CLASS}`));
  if (!els.length) return;

  // 先把 mermaid 拉起来(loader + core),再开始逐张画 —— 免得每张都触发一次加载
  loadMermaid().catch(() => undefined);

  const io = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target as HTMLElement;
      io.unobserve(el);
      void draw(el);
    }
  }, { rootMargin: '300px 0px' });

  for (const el of els) io.observe(el);

  document.addEventListener('x-theme', () => {
    void redrawAll();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
