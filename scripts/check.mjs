// 校验:每个样例都要能被 mermaid v12 解析,每个指向 draw 的链接都要还活着。
//
// 用法:node scripts/check.mjs
//   --offline   只做本地校验(不联网验链接)
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { JSDOM } from 'jsdom';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'));
const examples = read('examples.json');
const diagrams = read('diagrams.json');
const contrasts = read('contrasts.json');
const views = read('views.json').views;
const skins = read('skins.json');
const offline = process.argv.includes('--offline');

// ── DOM ─────────────────────────────────────────────────────────────────────
// mermaid 的部分图种在解析时要过 DOMPurify,没有 DOM 会报 "DOMPurify.addHook is not a function"。
// dompurify 在 import 时就绑定 window,所以必须先备好 DOM 再 import mermaid。
const dom = new JSDOM('<!doctype html><html><body></body></html>', { pretendToBeVisual: true, url: 'https://localhost/' });
const w = dom.window;
const g = globalThis;
for (const k of ['window', 'document', 'navigator', 'location', 'history', 'HTMLElement', 'SVGElement', 'MathMLElement', 'Element', 'Node', 'Text', 'Comment', 'DocumentFragment', 'DOMParser', 'XMLSerializer', 'MutationObserver', 'Range', 'NodeFilter', 'CSSStyleSheet', 'getComputedStyle', 'Event', 'CustomEvent', 'requestAnimationFrame', 'cancelAnimationFrame']) {
  if (g[k] === undefined && w[k] !== undefined) g[k] = w[k];
}
Object.defineProperty(globalThis, 'navigator', { value: w.navigator, configurable: true });
if (w.SVGElement) {
  w.SVGElement.prototype.getBBox = function () { return { x: 0, y: 0, width: 60, height: 18, top: 0, left: 0, right: 60, bottom: 18 }; };
  w.SVGElement.prototype.getComputedTextLength = function () { return 60; };
}
if (typeof w.CSS?.escape !== 'function') w.CSS = { escape: (s) => String(s).replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`) };
if (g.CSS === undefined) g.CSS = w.CSS;

const mermaid = (await import('mermaid')).default;
mermaid.initialize({ startOnLoad: false });

// ── 样例 ────────────────────────────────────────────────────────────────────
const known = new Set(diagrams.map((d) => d.id));
let bad = 0;
const ids = new Set();

for (const ex of examples) {
  if (ids.has(ex.id)) {
    console.log(`✗ 重复的样例 id: ${ex.id}`);
    bad++;
  }
  ids.add(ex.id);
  if (!known.has(ex.diagram)) {
    console.log(`✗ ${ex.id}: 登记的图种 "${ex.diagram}" 不在图种表里`);
    bad++;
    continue;
  }
  try {
    const r = await mermaid.parse(ex.src);
    const got = r?.diagramType ?? '(none)';
    if (got !== ex.diagram) {
      console.log(`✗ ${ex.id}: 登记 "${ex.diagram}",实际解析成 "${got}"`);
      bad++;
    }
  } catch (e) {
    const err = e;
    const at = err?.hash?.loc?.first_line ? ` (第 ${err.hash.loc.first_line} 行)` : '';
    console.log(`✗ ${ex.id}${at}: ${String(err?.message ?? e).split('\n')[0]}`);
    bad++;
  }
}

for (const v of views) {
  for (const a of v.angles) {
    if (a.engine !== 'mermaid' || !a.src) continue;
    try {
      await mermaid.parse(a.src);
    } catch (e) {
      console.log(`✗ 多角度 ${v.id}/${a.id}: ${String(e?.message ?? e).split('\n')[0]}`);
      bad++;
    }
  }
}

const covered = new Set(examples.map((e) => e.diagram));
const missing = diagrams.filter((d) => !covered.has(d.id)).map((d) => d.id);
console.log(`样例 ${examples.length} 个,解析失败 ${bad} 个,图种覆盖 ${covered.size}/${diagrams.length}`);
if (missing.length) console.log(`还没有样例的图种: ${missing.join(', ')}`);

// ── draw 链接 ───────────────────────────────────────────────────────────────
if (!offline) {
  const links = [];
  for (const c of contrasts) links.push({ what: `对照案例 ${c.id}`, url: `https://x-cmd.com${c.draw.url}` });
  for (const ex of examples) {
    const d = diagrams.find((x) => x.id === ex.diagram);
    if (d?.draw?.via !== 'source') continue;
    links.push({ what: `样例 ${ex.id}`, url: `https://x-cmd.com/draw/mermaid?m=${encodeURIComponent(ex.src)}` });
  }
  for (const v of views) {
    for (const a of v.angles) {
      if (a.url) links.push({ what: `多角度 ${v.id}/${a.id}`, url: `https://x-cmd.com${a.url}` });
    }
  }
  let idx = 0;
  let dead = 0;
  const worker = async () => {
    while (idx < links.length) {
      const link = links[idx++];
      try {
        const res = await fetch(link.url, { redirect: 'follow' });
        const ct = res.headers.get('content-type') ?? '';
        if (!res.ok || !ct.includes('svg')) {
          console.log(`✗ ${link.what} — ${res.status} ${ct} ${(await res.text()).slice(0, 120).replace(/\n/g, ' ')}`);
          dead++;
        }
      } catch (e) {
        console.log(`✗ ${link.what} — ${String(e).slice(0, 100)}`);
        dead++;
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  console.log(`检查了 ${links.length} 个 draw 链接,坏掉 ${dead} 个`);
  if (dead) bad += dead;
}

// ── 配色跟 draw 对齐 ────────────────────────────────────────────────────────
// 抄来的色板会过时 —— 拿线上的 draw 渲染结果核对一遍,变了就报出来。
if (!offline) {
  let drift = 0;
  for (const skin of skins) {
    const url = `https://x-cmd.com/draw?type=pie&labels=a,b&values=1,2&t=${encodeURIComponent(skin.family)}`;
    try {
      const res = await fetch(url, { redirect: 'follow' });
      const svg = await res.text();
      const live = [];
      for (let i = 1; i <= skin.series.length; i++) {
        const m = new RegExp(`--d-s${i}:(#[0-9A-Fa-f]{6})`).exec(svg);
        if (!m) continue;
        live.push(m[1].toUpperCase());
      }
      // draw 渲染出来的 SVG 是浅底版,所以对的是 light 那面
      const ours = skin.series.map((d) => d.light.toUpperCase());
      if (live.length && live.join(',') !== ours.join(',')) {
        console.log(`✗ 配色 ${skin.family} 与 draw 不一致:线上 ${live.join(',')} / 本地 ${ours.join(',')}`);
        drift++;
      }
    } catch (e) {
      console.log(`✗ 配色 ${skin.family} 核对失败: ${String(e).slice(0, 80)}`);
      drift++;
    }
  }
  console.log(`核对了 ${skins.length} 套配色,与 draw 不一致的 ${drift} 套`);
  if (drift) bad += drift;
}

process.exit(bad ? 1 : 0);
