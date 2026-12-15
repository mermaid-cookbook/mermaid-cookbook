// 缺口清单 —— **派生**,不手写。
//
// 两个来源:
//   1. diagrams.ts 里每条 draw.via —— draw 能不能接住这个图种的需求
//   2. 画种里那些「mermaid 有、draw 完全没有」的类型
//
// 三档:
//   source —— 同一份源码直接喂 /draw/mermaid?m= 就出图
//   manual —— draw 有原生端点,但要换成它自己的参数写法
//   none   —— draw 里没有对应的东西 —— 这是缺口,是 draw 的机会
import { DIAGRAMS } from './diagrams.js';
import type { Depth, DiagramSpec } from './types.js';

export interface GapRow {
  diagram: DiagramSpec;
  via: 'source' | 'manual' | 'none';
  depth: Depth;
}

/** 每一行:一个 mermaid 图种与 draw 的对照 */
export const GAP_ROWS: GapRow[] = DIAGRAMS.map((d) => ({
  diagram: d,
  via: d.draw?.via ?? 'none',
  depth: d.draw?.depth ?? 'none',
}));

/** draw 完全接不住的:mermaid 有这个图种,draw 没有对应的东西 */
export const GAPS: GapRow[] = GAP_ROWS.filter((r) => r.via === 'none');

/** draw 接得住但要换写法 */
export const MANUALS: GapRow[] = GAP_ROWS.filter((r) => r.via === 'manual');

/** 同一份源码就能画 */
export const DIRECT: GapRow[] = GAP_ROWS.filter((r) => r.via === 'source');

/** draw 比 mermaid 更深的那几族 */
export const DEEPER: GapRow[] = GAP_ROWS.filter((r) => r.depth === 'deeper');

export const GAP_COUNTS = {
  total: GAP_ROWS.length,
  source: DIRECT.length,
  manual: MANUALS.length,
  none: GAPS.length,
  deeper: DEEPER.length,
};
