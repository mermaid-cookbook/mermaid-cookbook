// 编辑器。
//
// 三件事:
//   1. 写 mermaid,实时看效果(原生 mermaid 渲染)
//   2. 同一份源码,切到 draw 的引擎看一遍 —— 同一个需求,两个引擎各做到哪一步
//   3. 拿到能直接用的东西:代码块、draw URL、图片 URL、SVG/PNG
//
// URL 里带源码(?code=),所以链接可以分享,agent 也读得懂 —— 不像 pako 那样要解压。
// 反过来,mermaid.live 的 #pako: 链接我们认,粘进来就能接着改。
import { renderSvg, locateError, detectDiagram } from './mermaid';

interface DiagramMeta {
  id: string;
  title: { en: string; zh: string };
  keywords: string[];
  docs?: string;
  draw?: { endpoint: string; via: 'source' | 'manual' | 'none'; note: { en: string; zh: string } };
  snippets?: { label: string; code: string }[];
}

const $ = <T extends HTMLElement>(sel: string): T | null => document.querySelector<T>(sel);

const state = {
  src: '',
  mode: 'split' as 'mermaid' | 'draw' | 'split',
  theme: 'default',
  diagram: null as string | null,
  svg: '',
};

let metas: Record<string, DiagramMeta> = {};
let timer: number | undefined;
let lang: 'en' | 'zh' = 'en';

/** 客户端文案也分两种语言 —— 切语言时重画一遍 */
function t(en: string, zh: string): string {
  return lang === 'zh' ? zh : en;
}

/** draw 站的地址 —— 编辑器里所有指向 draw 的链接都去那儿 */
const DRAW_ORIGIN = 'https://x-cmd.com';

// ── URL ─────────────────────────────────────────────────────────────────────

/** mermaid.live 的 #pako:<base64url(zlib(JSON))> —— 解开取回源码 */
async function decodePako(pako: string): Promise<string | null> {
  try {
    const b64 = pako.replace(/-/g, '+').replace(/_/g, '/');
    const bin = atob(b64 + '==='.slice((b64.length + 3) % 4));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
    const obj = JSON.parse(await new Response(stream).text());
    return typeof obj?.code === 'string' ? obj.code : null;
  } catch {
    return null;
  }
}

function syncUrl(): void {
  const url = new URL(location.href);
  url.searchParams.set('code', state.src);
  history.replaceState(null, '', url);
}

async function readInitialSource(): Promise<string> {
  const p = new URLSearchParams(location.search);
  const code = p.get('code');
  if (code) return code;

  // mermaid.live 的链接:pako(现在的)或 base64(老的)
  const hash = location.hash.replace(/^#/, '');
  const m = /^pako:(.+)$/.exec(hash) ?? /^base64:(.+)$/.exec(hash);
  if (m) {
    if (m[1].startsWith('pako:')) {
      const pako = /^pako:(.+)$/.exec(hash);
      if (pako) {
        const src = await decodePako(pako[1]);
        if (src) return src;
      }
    } else {
      try {
        return atob(m[1]);
      } catch {
        /* 不是 base64,当作没有 */
      }
    }
  }
  return '';
}

// ── 渲染 ────────────────────────────────────────────────────────────────────

async function refresh(): Promise<void> {
  const src = state.src;
  const errBox = $('#ed-err');
  const kindBox = $('#ed-kind');
  const preview = $('#ed-mermaid');

  const kind = await detectDiagram(src);
  state.diagram = kind;
  if (kindBox) {
    const meta = kind ? metas[kind] : undefined;
    kindBox.textContent = meta ? `${lang === 'zh' ? meta.title.zh : meta.title.en} · ${meta.keywords[0]}` : kind ?? '—';
    kindBox.classList.toggle('is-unknown', !meta);
  }

  if (!src.trim()) {
    if (preview) preview.innerHTML = '';
    if (errBox) errBox.hidden = true;
    updateDrawPane();
    return;
  }

  try {
    const svg = await renderSvg(src, state.theme);
    state.svg = svg;
    if (preview) {
      preview.innerHTML = svg;
      preview.classList.remove('is-error');
    }
    if (errBox) errBox.hidden = true;
  } catch (e) {
    const loc = locateError(src, e);
    if (preview) {
      preview.innerHTML = `<p class="ed-err"><b>${loc.line}:${loc.column || 1}</b> ${escapeHtml(loc.message.split('\n')[0])}</p>`;
      preview.classList.add('is-error');
    }
    if (errBox) {
      errBox.hidden = false;
      errBox.innerHTML = `<b>第 ${loc.line} 行</b>${loc.column ? ` 第 ${loc.column} 列` : ''} — ${escapeHtml(loc.message.split('\n')[0])}`;
    }
  }
  updateDrawPane();
  updateGithubNotes();
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/** draw 那一栏:能直接吃同一份源码就贴图,不能就把话说清楚 */
function updateDrawPane(): void {
  const pane = $('#ed-draw');
  if (!pane) return;
  const kind = state.diagram;
  const meta = kind ? metas[kind] : undefined;
  const via = meta?.draw?.via ?? 'none';

  if (!state.src.trim()) {
    pane.innerHTML = `<p class="ed-note">${t('Write something — draw\'s version shows up here.', '写点源码,这里会显示 draw 的版本。')}</p>`;
    return;
  }
  if (via === 'source') {
    const url = `${DRAW_ORIGIN}/draw/mermaid?m=${encodeURIComponent(state.src)}`;
    pane.innerHTML = `<img alt="x-cmd draw 渲染的结果" src="${url}" loading="lazy">`;
    return;
  }
  if (via === 'manual') {
    const endpoint = meta?.draw?.endpoint ?? '/draw';
    pane.innerHTML =
      `<p class="ed-note">${t('draw has its own endpoint for this family', 'draw 有自己的端点画这一族')}` +
      ` <code>${escapeHtml(endpoint)}</code>,` +
      `${t('but it does not read mermaid source — you switch to its own parameters.', '但它不吃 mermaid 源码 —— 要换成它自己的参数写法。')}</p>` +
      `<p class="ed-note ed-draw-note">${escapeHtml(lang === 'zh' ? meta?.draw?.note.zh ?? '' : meta?.draw?.note.en ?? '')}</p>` +
      `<p><a class="btn small" href="${DRAW_ORIGIN}${endpoint}" target="_blank" rel="noopener">${t('Open draw', '打开 draw')}</a></p>`;
    return;
  }
  pane.innerHTML =
    `<p class="ed-note">${t('draw does not have this diagram type yet — that is a gap in draw.', 'draw 里还没有这一类图种 —— 这是它的一个缺口。')}</p>` +
    (meta?.draw?.note ? `<p class="ed-note ed-draw-note">${escapeHtml(lang === 'zh' ? meta.draw.note.zh : meta.draw.note.en)}</p>` : '') +
    `<p><a class="btn small" href="/mermaid/gaps">${t('See the gap list', '看看缺口清单')}</a></p>`;
}

// ── GitHub 上的坑 ────────────────────────────────────────────────────────────

interface Note {
  level: 'warn' | 'info';
  text: string;
}

function githubNotes(src: string): Note[] {
  const notes: Note[] = [];
  if (/%%\{\s*init/i.test(src)) {
    notes.push({ level: 'warn', text: t('This %%{init:…}%% directive is ignored on GitHub — your theme and fonts do not apply.', '这段 %%{init:…}%% 在 GitHub 上会被忽略 —— 主题、字体都不生效。') });
  }
  if (/—>|—–>/.test(src)) {
    notes.push({ level: 'warn', text: t('An em dash is not an arrow. Mermaid only knows -->, -.->, --x and --o.', '破折号不是箭头。mermaid 只认 -->、-.->、--x、--o 这些。') });
  }
  if (/^\s*click\s+\w+/m.test(src)) {
    notes.push({ level: 'warn', text: t('click handlers are stripped on GitHub — only interactive pages have them.', 'click 交互在 GitHub 上会被剥掉 —— 只有交互页面才有。') });
  }
  if (/\bclassDef\b/.test(src) && /(fontSize|fontFamily)\s*:/.test(src)) {
    notes.push({ level: 'warn', text: t('fontSize and fontFamily are stripped on GitHub.', 'fontSize / fontFamily 在 GitHub 上会被剥掉。') });
  }
  notes.push({ level: 'info', text: t('This page renders with mermaid 12.4.1. GitHub is on 12.3.x, so the layout can differ slightly.', '这里用的是 mermaid 12.4.1。GitHub 目前是 12.3.x,排版可能略有出入。') });
  return notes;
}

function updateGithubNotes(): void {
  const box = $('#ed-notes');
  if (!box) return;
  const notes = githubNotes(state.src);
  box.innerHTML = notes
    .map((n) => `<p class="ed-note ${n.level === 'warn' ? 'is-warn' : ''}">${escapeHtml(n.text)}</p>`)
    .join('');
}

// ── 动作 ────────────────────────────────────────────────────────────────────

function drawUrl(): string {
  return `${DRAW_ORIGIN}/draw/mermaid?m=${encodeURIComponent(state.src)}`;
}

async function copy(text: string, btn?: HTMLElement): Promise<void> {
  try {
    await navigator.clipboard.writeText(text);
    if (btn) {
      const old = btn.textContent;
      btn.textContent = '已复制';
      setTimeout(() => { btn.textContent = old; }, 1200);
    }
  } catch {
    /* 剪贴板不可用就算了 */
  }
}

function downloadSvg(): void {
  if (!state.svg) return;
  const blob = new Blob([state.svg], { type: 'image/svg+xml' });
  triggerDownload(URL.createObjectURL(blob), 'diagram.svg');
}

function downloadPng(): void {
  if (!state.svg) return;
  const img = new Image();
  const scale = 2;
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = (img.width || 1200) * scale;
    canvas.height = (img.height || 800) * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = getComputedStyle(document.body).backgroundColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(URL.createObjectURL(blob), 'diagram.png');
    }, 'image/png');
  };
  img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(state.svg)));
}

function triggerDownload(url: string, name: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function mermaidBlock(): string {
  return `\`\`\`mermaid\n${state.src}\n\`\`\``;
}

// ── 语法速查 ────────────────────────────────────────────────────────────────

function showSnippets(): void {
  const box = $('#ed-snippets');
  if (!box) return;
  const meta = state.diagram ? metas[state.diagram] : undefined;
  const items = meta?.snippets ?? [];
  if (!items.length) {
    box.innerHTML = meta?.docs
      ? `<p class="ed-note">这一族没有内置速查,看 <a href="${meta.docs}" target="_blank" rel="noopener">mermaid 官方文档</a>。</p>`
      : '<p class="ed-note">没有速查。</p>';
  } else {
    box.innerHTML = items
      .map(
        (s) =>
          `<div class="snip"><div class="snip-head"><span>${escapeHtml(s.label)}</span>` +
          `<button type="button" class="btn small" data-insert="${escapeHtml(s.code)}">插入</button></div>` +
          `<pre class="code">${escapeHtml(s.code)}</pre></div>`,
      )
      .join('');
  }
  box.hidden = false;
}

// ── 装配 ────────────────────────────────────────────────────────────────────

function setMode(mode: 'mermaid' | 'draw' | 'split'): void {
  state.mode = mode;
  document.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.mode === mode));
  });
  const wrap = $('#ed-preview');
  if (wrap) wrap.setAttribute('data-mode', mode);
}

function boot(): void {
  const ta = $<HTMLTextAreaElement>('#ed-src');
  if (!ta) return;

  try {
    metas = JSON.parse($('#ed-metas')?.textContent ?? '{}') as Record<string, DiagramMeta>;
  } catch {
    metas = {};
  }

  void (async () => {
    const initial = await readInitialSource();
    state.src = initial || ta.value;
    ta.value = state.src;
    state.theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'default' : 'dark';
    lang = document.documentElement.getAttribute('data-lang') === 'zh' ? 'zh' : 'en';
    const sel = $<HTMLSelectElement>('#ed-theme');
    if (sel) sel.value = state.theme;
    setMode('split');
    await refresh();
    syncUrl();
  })();

  ta.addEventListener('input', () => {
    state.src = ta.value;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      void refresh();
      syncUrl();
    }, 350);
  });

  document.querySelectorAll<HTMLElement>('[data-mode]').forEach((b) => {
    b.addEventListener('click', () => setMode(b.dataset.mode as 'mermaid' | 'draw' | 'split'));
  });

  $<HTMLSelectElement>('#ed-theme')?.addEventListener('change', (e) => {
    state.theme = (e.target as HTMLSelectElement).value;
    void refresh();
  });

  $('#ed-syntax')?.addEventListener('click', () => {
    showSnippets();
    $('#ed-snippets')?.scrollIntoView({ block: 'nearest' });
  });

  document.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    const insert = t.closest<HTMLElement>('[data-insert]');
    if (insert) {
      const code = insert.dataset.insert ?? '';
      const pos = ta.selectionStart ?? ta.value.length;
      ta.value = ta.value.slice(0, pos) + code + '\n' + ta.value.slice(pos);
      state.src = ta.value;
      void refresh();
      syncUrl();
      return;
    }
    const act = t.closest<HTMLElement>('[data-action]')?.dataset.action;
    if (!act) return;
    if (act === 'copy-block') void copy(mermaidBlock(), t);
    else if (act === 'copy-draw') void copy(drawUrl(), t);
    else if (act === 'copy-png') void copy(`${drawUrl()}&format=png`, t);
    else if (act === 'copy-link') void copy(location.href, t);
    else if (act === 'svg') downloadSvg();
    else if (act === 'png') downloadPng();
  });

  document.addEventListener('x-theme', () => {
    state.theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'default' : 'dark';
    const sel = $<HTMLSelectElement>('#ed-theme');
    if (sel) sel.value = state.theme;
    void refresh();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
