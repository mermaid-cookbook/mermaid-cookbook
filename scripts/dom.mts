// Node 里给 mermaid 备一个 DOM。
//
// mermaid v12 的部分图种在解析时要过一遍 DOMPurify,没有 DOM 就报
// "DOMPurify.addHook is not a function"。这里用 jsdom 补齐:窗口、文档、
// 以及 jsdom 没实现的几个 SVG 度量接口(getBBox / getComputedTextLength)。
//
// 必须在 import mermaid **之前**调用 —— dompurify 在 import 时就绑定了 window。
import { JSDOM } from 'jsdom';

/** mermaid 的最小接口面(脚本里用) */
export interface MermaidApi {
  initialize: (cfg: Record<string, unknown>) => void;
  render: (id: string, text: string) => Promise<{ svg: string }>;
  detectType: (text: string, opts?: { suppressErrors?: boolean }) => string;
  parse: (text: string) => Promise<{ diagramType?: string }>;
}

export function setupDom(): void {
  const dom = new JSDOM('<!doctype html><html><body></body></html>', {
    pretendToBeVisual: true,
    url: 'https://localhost/',
  });
  const w = dom.window as unknown as Record<string, unknown>;
  const g = globalThis as unknown as Record<string, unknown>;

  const keys = [
    'window', 'document', 'navigator', 'location', 'history',
    'HTMLElement', 'SVGElement', 'MathMLElement', 'Element', 'Node', 'Text', 'Comment',
    'DocumentFragment', 'DOMParser', 'XMLSerializer', 'XMLHttpRequest', 'MutationObserver',
    'Range', 'NodeFilter', 'CSSStyleSheet', 'getComputedStyle', 'Event', 'CustomEvent',
    'requestAnimationFrame', 'cancelAnimationFrame', 'DOMParser',
  ];
  for (const k of keys) {
    if (g[k] === undefined && w[k] !== undefined) g[k] = w[k];
  }
  // Node 24 的 globalThis.navigator 是只读 getter,直接赋值会抛
  Object.defineProperty(globalThis, 'navigator', { value: w.navigator, configurable: true });

  // jsdom 没有的 SVG 度量接口 —— mermaid 用它们算文字宽度
  const svgProto = w.SVGElement as { prototype: Record<string, unknown> } | undefined;
  if (svgProto) {
    svgProto.prototype.getBBox = function () {
      return { x: 0, y: 0, width: 60, height: 18, top: 0, left: 0, right: 60, bottom: 18 };
    };
    svgProto.prototype.getComputedTextLength = function () {
      return 60;
    };
    svgProto.prototype.getScreenCTM = function () {
      return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0, inverse: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }) };
    };
    svgProto.prototype.getCTM = svgProto.prototype.getScreenCTM;
  }
  if (typeof (w as { CSS?: { escape?: (s: string) => string } }).CSS?.escape !== 'function') {
    (w as { CSS?: unknown }).CSS = { escape: (s: string) => String(s).replace(/[^a-zA-Z0-9_-]/g, (c) => `\\${c}`) };
  }
  if (g.CSS === undefined) g.CSS = w.CSS;
}
