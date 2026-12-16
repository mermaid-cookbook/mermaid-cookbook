// 站读数据的地方 —— 事实源是仓根的 data/*.json。
//
// 这里把 JSON 整成页面要用的形状:路由那边只认这些导出,不知道 JSON 的存在。
// 数据的来源是 data/ 那一堆 JSON(由 scripts/export.mjs 从 data/src/*.ts 生成)。
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// 打包后 import.meta.url 指的是 bundle 的位置,不是源码的位置 —— 根目录跟 cwd 走
// (构建脚本在仓根跑)。
const root = process.env.COOKBOOK_ROOT || process.cwd();
const read = (name: string): any => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'));

export const DIAGRAMS = read('diagrams.json');
export const GROUPS = read('groups.json');
export const EXAMPLES = read('examples.json');
export const SCENES = read('scenes.json');
export const CONTRASTS = read('contrasts.json');
export const VIEWS = read('views.json').views;
export const SKINS = read('skins.json');

const GAPS_JSON = read('gaps.json');
export const GAP_COUNTS = GAPS_JSON.counts;

/** 缺口行 —— 整成页面用的形状(带 diagram 嵌套) */
export const GAP_ROWS = GAPS_JSON.rows.map((r: any) => ({
  diagram: {
    id: r.diagram,
    title: r.title,
    keywords: r.keywords,
    draw: r.endpoint ? { endpoint: r.endpoint, via: r.via, depth: r.depth, note: r.note } : undefined,
  },
  via: r.via,
  depth: r.depth,
}));

export const GAPS = GAP_ROWS.filter((r: any) => r.via === 'none');
export const MANUALS = GAP_ROWS.filter((r: any) => r.via === 'manual');

/** 官方文档链接与语法速查 —— 从图种表里取 */
export const DOCS: Record<string, string> = {};
export const SNIPPETS: Record<string, { label: string; code: string }[]> = {};
for (const d of DIAGRAMS) {
  if (d.docs) DOCS[d.id] = d.docs;
  if (d.snippets?.length) SNIPPETS[d.id] = d.snippets;
}
