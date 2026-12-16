// 浏览器端的 mermaid:按需加载、渲染、把报错翻成人话。
//
// 供给方式:vendored 的 ESM 构建(public/mermaid/)。它的入口是个 31KB 的 loader,
// 静态引 core、按图种动态引 chunk —— 所以打开一页只付「core + 当前这一个图种」的代价,
// 不会一次性拉全部 37 个图种。
//
// 加载路径写成变量,esbuild 就不会把它当静态依赖打进包里(它会原样留在浏览器端)。

import { allSkins, currentSkin, mermaidTheme } from './skins';

type MermaidApi = {
  initialize: (cfg: Record<string, unknown>) => void;
  render: (id: string, text: string) => Promise<{ svg: string }>;
  detectType: (text: string, opts?: { suppressErrors?: boolean }) => string;
  parse: (text: string) => Promise<{ diagramType?: string }>;
};

const MERMAID_URL = '/mermaid/mermaid.esm.min.mjs';

let pending: Promise<MermaidApi> | null = null;

export function loadMermaid(): Promise<MermaidApi> {
  if (!pending) {
    pending = import(/* @vite-ignore */ MERMAID_URL).then((mod) => {
      const m = (mod as { default?: MermaidApi }).default ?? (mod as unknown as MermaidApi);
      m.initialize({ startOnLoad: false, securityLevel: 'strict' });
      return m;
    });
  }
  return pending;
}

let seq = 0;

/**
 * 渲染是串行的,而且可以插队。
 *
 * mermaid.render 不是可重入的 —— 它往文档里塞一个临时元素再取出来,
 * 两个渲染撞在一起就会互相踩(表现为 promise 永远不 resolve)。
 * 一屏有几十张图,再点开一个面板,必然并发 —— 所以排成一条队。
 *
 * 面板那一次渲染要插到队首:用户点了卡片,不能让他等着前面十几张图画完。
 */
interface Job {
  run: () => Promise<void>;
}

/**
 * 并发上限 4。
 *
 * mermaid.render 不可重入 —— 它往文档里塞临时元素,两个渲染撞在一起会互相踩。
 * 但全串行更糟:一个慢 chunk(比如 elk)会把后面 100 多张图全堵住。
 * 所以:并发 4,超出的排队;面板那一次插到队首。
 */
const MAX_PARALLEL = 4;
const queue: Job[] = [];
let running = 0;

async function drain(): Promise<void> {
  while (running < MAX_PARALLEL && queue.length) {
    const job = queue.shift();
    if (!job) break;
    running++;
    void job.run().finally(() => {
      running--;
      void drain();
    });
  }
}

function enqueue<T>(fn: () => Promise<T>, priority = false): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const job: Job = {
      run: async () => {
        try {
          resolve(await fn());
        } catch (e) {
          reject(e);
        }
      },
    };
    if (priority) queue.unshift(job);
    else queue.push(job);
    void drain();
  });
}

/**
 * 渲染成 SVG 字符串。
 *
 * 配色用站上当前那套(默认 neon):theme=base 把颜色全交给我们定,
 * themeVariables 由皮肤翻译而来 —— 图和站的强调色是一套。
 * mermaid 的配置是全局的,所以每次渲染前都要重设。
 */
export async function renderSvg(src: string, priority = false, hue = 0): Promise<string> {
  const m = await loadMermaid();
  const skin = currentSkin(allSkins());
  const dark = document.documentElement.getAttribute('data-theme') !== 'light';
  return enqueue(async () => {
    m.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      // 不开 darkMode —— 开了它会换成 dark 主题,那套自己算 nodeBkg/mainBkg,
      // 我们给的底色就被覆盖了。要什么颜色,自己给全。
      themeVariables: mermaidTheme(skin, dark, hue),
      flowchart: { htmlLabels: true },
    });
    const { svg } = await m.render(`mmd-${Date.now().toString(36)}-${seq++}`, src);
    return svg;
  }, priority);
}

/** 图种 id(检测不出来时返回 null) */
export async function detectDiagram(src: string): Promise<string | null> {
  try {
    const m = await loadMermaid();
    return m.detectType(src, { suppressErrors: true }) ?? null;
  } catch {
    return null;
  }
}

/**
 * mermaid 的报错常常报错行号 —— 报文里那句 "Parse error on line N" 里的 N 经常是错的
 * (它是解析器**卡住**的那一行,不是你**写错**的那一行)。
 * 但它结构化的 hash.loc.first_line 是准的:先信它,拿不到再退回模糊匹配。
 */
export interface LocatedError {
  message: string;
  /** 1 起算的行号 */
  line: number;
  column: number;
}

export function locateError(src: string, e: unknown): LocatedError {
  const err = e as {
    message?: string;
    hash?: {
      token?: string;
      line?: number;
      loc?: { first_line?: number; first_column?: number; last_column?: number };
    };
  };
  const message = String(err?.message ?? e ?? 'Unknown error');
  const lines = src.split('\n');
  const column = err?.hash?.loc?.first_column ?? 0;

  // 1) 结构化的位置 —— mermaid v12 这里给的是真正出问题的那一行
  const structured = err?.hash?.loc?.first_line ?? err?.hash?.line ?? 0;
  if (structured >= 1 && structured <= lines.length) {
    return { message, line: structured, column };
  }

  // 2) 拿不到位置 —— 用报错文本跟每一行求最长公共子串,取最像的那行
  const best = bestMatchingLine(lines, message);
  if (best > 0) return { message, line: best, column };

  return { message, line: 1, column };
}

/** 找出跟 errorText 最像的一行(1 起算;找不到返回 0) */
function bestMatchingLine(lines: string[], errorText: string): number {
  const needle = errorText.replace(/\s+/g, ' ');
  let best = 0;
  let bestScore = 0;
  for (let i = 0; i < lines.length; i++) {
    const score = longestCommonSubstring(lines[i], needle);
    if (score > bestScore) {
      bestScore = score;
      best = i + 1;
    }
  }
  return bestScore >= 4 ? best : 0;
}

function longestCommonSubstring(a: string, b: string): number {
  if (!a || !b) return 0;
  let prev = new Array<number>(b.length + 1).fill(0);
  let best = 0;
  for (let i = 1; i <= a.length; i++) {
    const cur = new Array<number>(b.length + 1).fill(0);
    for (let j = 1; j <= b.length; j++) {
      if (a[i - 1] === b[j - 1]) {
        cur[j] = prev[j - 1] + 1;
        if (cur[j] > best) best = cur[j];
      }
    }
    prev = cur;
  }
  return best;
}
