// 样例库的总入口 —— 按族分开写,这里合并。
import type { Example } from '../types.js';
import { FLOW_EXAMPLES } from './flow.js';
import { TIME_EXAMPLES } from './time.js';
import { DATA_EXAMPLES } from './data.js';
import { RELATION_EXAMPLES } from './relation.js';
import { THINKING_EXAMPLES } from './thinking.js';

export const EXAMPLES: Example[] = [
  ...FLOW_EXAMPLES,
  ...TIME_EXAMPLES,
  ...DATA_EXAMPLES,
  ...RELATION_EXAMPLES,
  ...THINKING_EXAMPLES,
];

export const EXAMPLE_BY_ID = new Map(EXAMPLES.map((e) => [e.id, e]));

export function exampleOf(id: string): Example | undefined {
  return EXAMPLE_BY_ID.get(id);
}

/** 某个图种下的样例 */
export function examplesOfDiagram(diagram: string): Example[] {
  return EXAMPLES.filter((e) => e.diagram === diagram);
}
