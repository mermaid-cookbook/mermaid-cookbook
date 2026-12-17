// 生成 skill —— SKILL.md + skill-card.md + references/。
//
// 跟站共用同一份 data/:站给��看,skill 给 agent 看,内容不会各说各话。
//
// 用法:node scripts/gen-skill.mjs
import { mkdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (n) => JSON.parse(readFileSync(join(root, 'data', n), 'utf8'));

const diagrams = read('diagrams.json');
const groups = read('groups.json');
const examples = read('examples.json');
const scenes = read('scenes.json');
const contrasts = read('contrasts.json');
const gaps = read('gaps.json');

const out = join(root, 'skill');
// 只重写 references/ —— SKILL.md 与 skill-card.md 是手写的,不在这儿生成
rmSync(join(out, 'references'), { recursive: true, force: true });
mkdirSync(join(out, 'references'), { recursive: true });

const exOf = (id) => examples.filter((e) => e.diagram === id);
const write = (rel, body) => {
  writeFileSync(join(out, rel), body.replace(/\n{3,}/g, '\n\n'));
  console.log('  ' + rel);
};

// ── references/types.md ──────────────────────────────────────────────────────
{
  const p = [`# The 37 diagram types`, '', 'Every diagram type Mermaid v12 registers — what it answers, the keyword you type, and a runnable example.', ''];
  for (const g of groups) {
    const items = diagrams.filter((d) => d.group === g.id);
    if (!items.length) continue;
    p.push(`## ${g.title.en} / ${g.title.zh}`, '', g.desc.en, '', g.desc.zh, '');
    for (const d of items) {
      p.push(`### \`${d.keywords[0]}\` — ${d.title.en} · ${d.title.zh}`, '', `**${d.purpose.en}**`, '', d.purpose.zh, '');
      const exs = exOf(d.id);
      if (exs.length) {
        const e = exs[0];
        p.push('```mermaid', e.src, '```', '');
      }
      if (d.draw) {
        const via = d.draw.via === 'source' ? 'same source works' : d.draw.via === 'manual' ? 'draw needs its own parameters' : 'not in draw';
        p.push(`**draw:** ${via} — ${d.draw.note.en}`, '');
      }
      if (d.docs) p.push(`Docs: ${d.docs}`, '');
    }
  }
  write('references/types.md', p.join('\n'));
}

// ── references/examples.md ──────────────────────────────────────────────────
{
  const p = [`# All ${examples.length} examples`, '', 'Runnable Mermaid source, by diagram type.', ''];
  for (const g of groups) {
    const items = diagrams.filter((d) => d.group === g.id);
    if (!items.length) continue;
    p.push(`## ${g.title.en} / ${g.title.zh}`, '');
    for (const d of items) {
      const exs = exOf(d.id);
      if (!exs.length) continue;
      p.push(`### ${d.title.en} · ${d.title.zh} (\`${d.keywords[0]}\`)`, '');
      for (const e of exs) {
        p.push(`#### ${e.title.en} · ${e.title.zh}`, '', e.intent.en, '', '```mermaid', e.src, '```', '');
      }
    }
  }
  write('references/examples.md', p.join('\n'));
}

// ── references/scenarios.md ─────────────────────────────────────────────────
{
  const p = ['# Start from what you need to explain', '', 'People arrive with a thing to explain, not a diagram type in mind. Enter here.', ''];
  for (const s of scenes) {
    const kinds = s.diagrams.map((id) => diagrams.find((d) => d.id === id)).filter(Boolean);
    p.push(`## ${s.title.en} · ${s.title.zh}`, '', `**${s.want.en}**`, '', s.want.zh, '');
    p.push(`→ ${kinds.map((k) => `\`${k.keywords[0]}\``).join(' · ')}`, '');
    for (const id of s.examples) {
      const e = examples.find((x) => x.id === id);
      if (e) p.push(`- **${e.title.en}** · ${e.title.zh} — ${e.intent.en}`);
    }
    p.push('');
  }
  write('references/scenarios.md', p.join('\n'));
}

// ── references/gotchas.md ───────────────────────────────────────────────────
{
  const c = gaps.counts;
  const p = [
    '# Traps that break diagrams',
    '',
    'Measured while writing the examples in this cookbook — not copied from anywhere.',
    '',
    '## On GitHub specifically',
    '',
    '| Trap | What happens |',
    '| --- | --- |',
    '| `%%{init:{"theme":"forest"}}%%` | **Ignored** — your theme and fonts do not apply |',
    '| `click` handlers and tooltips | **Stripped** — only interactive pages have them |',
    '| `fontSize` / `fontFamily` in a classDef | **Stripped** |',
    '| Code fence `mmd` | **Does not render** — the fence must be lowercase `mermaid` |',
    '| `—>` (em dash arrow) | **Nothing happens** — Mermaid only knows `-->`, `-.->`, `--x`, `--o` |',
    '',
    '## In Mermaid itself',
    '',
    '| Trap | Note |',
    '| --- | --- |',
    '| `end` and `call` are reserved words in flowcharts | They cannot be node ids. `call[Call downstream]` parses; `wait --> call` does not |',
    '| The line number in the error message is often wrong | It reports where the parser choked, not where you broke it. The structured `hash.loc.first_line` is the accurate one |',
    '| `sankey-beta` / `xychart-beta` / `radar-beta` / `block-beta` / `packet-beta` | The `-beta` spelling is the one `x-cmd/draw` dispatches on |',
    '| Square-bracket labels in a block diagram must be quoted | `a["Label"]` works, `a[Label]` does not |',
    '| A task id in a Gantt chart cannot be `crit` | It is a status flag, not an id |',
    '| A Gantt task name may not start with "Section" | It is read as a section declaration |',
    '| EBNF uses `\\|` for alternation, ABNF and PEG use `/` | Mixing them is a lexer error |',
    '| `railroad-beta` is the IR form | It takes constructors (`sequence(...)`), not the `a <- b` grammar |',
    '| An agentflow `flow` block needs `end` | And its edges cannot carry `\\|label\\|` |',
    '',
    '## Layout',
    '',
    'Since Mermaid 12.0.0 the default layout engine for flowcharts, state, class, ER and requirement',
    'diagrams is **ELK** — diagrams written for v11 re-layout when they are upgraded.',
    '',
    '## Versions',
    '',
    'This cookbook renders with **Mermaid 12.4.1**. GitHub is on 12.3.x, so the layout can differ slightly.',
    '',
    `Mermaid has **${diagrams.length}** diagram types. draw can render the same source for **${c.source}** of them,`,
    `needs its own parameters for **${c.manual}**, and has no equivalent for **${c.none}**.`,
    '',
    'The ones draw does not have yet: ' + gaps.rows.filter((r) => r.via === 'none').map((r) => `\`${r.keywords[0]}\``).join(', ') + '.',
    '',
  ];
  write('references/gotchas.md', p.join('\n'));
}

// ── references/draw.md ──────────────────────────────────────────────────────
{
  const c = gaps.counts;
  const p = [
    '# When Mermaid is not enough — x-cmd/draw',
    '',
    'Mermaid is one general DSL over one fixed governance structure. That is exactly what you want',
    'most of the time, and exactly what runs out on the scenarios where depth is the point.',
    '',
    'draw is a renderer whose data lives in the URL: the same source can be rendered by draw\'s engine,',
    'and draw adds chart types Mermaid has no type for.',
    '',
    '## The same source, two engines',
    '',
    '```',
    'https://x-cmd.com/draw/mermaid?m=<urlencoded mermaid source>',
    '```',
    '',
    '## Chart types Mermaid does not have',
    '',
    '```',
    'https://x-cmd.com/draw?type=calendar&layout=year&start=2026-01-01&ev=2026-01-08;work;Commit',
    'https://x-cmd.com/draw?type=line&labels=Jan,Feb,Mar&values=120,340,780&title=Stars',
    'https://x-cmd.com/draw/echarts?d=<urlencoded ECharts option>',
    '```',
    '',
    '## Twelve deep cases, side by side',
    '',
    'Same requirement, drawn by both engines, with the difference written down.',
    '',
  ];
  for (const x of contrasts) {
    p.push(`### ${x.requirement.en}`, '', x.requirement.zh, '', `**Mermaid:** ${x.mermaid.limit.en}`, '', `**draw:** ${x.draw.how.en}`, '', `**Verdict:** ${x.verdict.en}`, '');
  }
  p.push('## The gap list', '', `draw can render the same source for ${c.source} of the ${c.total} types, needs its own parameters for ${c.manual}, and has no equivalent for ${c.none}:`, '');
  for (const r of gaps.rows.filter((x) => x.via !== 'source')) {
    p.push(`- \`${r.keywords[0]}\` — ${r.via === 'manual' ? 'draw has its own endpoint' : 'not in draw yet'}${r.note ? `: ${r.note.en}` : ''}`);
  }
  p.push('');
  write('references/draw.md', p.join('\n'));
}

console.log('skill 生成完毕 →', out);
