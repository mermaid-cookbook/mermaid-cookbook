// 把 src/data/ 里的结构化数据导出成公开仓要的 JSON。
//
// 事实源在 src/data/(TS),公开仓 mermaid-cookbook/mermaid-cookbook 拿的是 JSON ——
// 一份事实,两个消费者(站、skill、agent)。改完跑一次这个脚本。
//
// 用法:node scripts/export.mjs <目标 data 目录>
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { DIAGRAMS, GROUPS } from '../data/src/diagrams.js';
import { EXAMPLES } from '../data/src/examples/index.js';
import { SCENES } from '../data/src/scenes.js';
import { CONTRASTS } from '../data/src/contrasts.js';
import { GAP_ROWS, GAP_COUNTS } from '../data/src/gaps.js';
import { DOCS, SNIPPETS } from '../data/src/snippets.js';
import { SKINS } from '../data/src/skins.js';

const out = process.argv[2];
if (!out) {
  console.error('用法:node scripts/export.mjs <目标 data 目录>');
  process.exit(1);
}
mkdirSync(out, { recursive: true });

const write = (name: string, value: unknown): void => {
  writeFileSync(join(out, name), JSON.stringify(value, null, 2) + '\n');
  console.log(`  ${name}`);
};

console.log('导出到', out);

write('diagrams.json', DIAGRAMS.map((d) => ({
  id: d.id,
  keywords: d.keywords,
  title: d.title,
  purpose: d.purpose,
  group: d.group,
  docs: DOCS[d.id] ?? null,
  snippets: SNIPPETS[d.id] ?? [],
  draw: d.draw ? { endpoint: d.draw.endpoint, via: d.draw.via, depth: d.draw.depth, note: d.draw.note } : null,
})));

write('groups.json', GROUPS);
write('skins.json', SKINS);

write('examples.json', EXAMPLES.map((e) => ({
  id: e.id, diagram: e.diagram, title: e.title, intent: e.intent, tags: e.tags, src: e.src,
})));

write('scenes.json', SCENES.map((s) => ({
  id: s.id, title: s.title, want: s.want, diagrams: s.diagrams, examples: s.examples,
})));

write('contrasts.json', CONTRASTS.map((c) => ({
  id: c.id, requirement: c.requirement, mermaid: c.mermaid, draw: c.draw, verdict: c.verdict,
})));

write('gaps.json', {
  counts: GAP_COUNTS,
  rows: GAP_ROWS.map((r) => ({
    diagram: r.diagram.id,
    title: r.diagram.title,
    keywords: r.diagram.keywords,
    via: r.via,
    depth: r.depth,
    endpoint: r.diagram.draw?.endpoint ?? null,
    note: r.diagram.draw?.note ?? null,
  })),
});

console.log('完成');
