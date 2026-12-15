// 从 data/ 生成书里的章节与 llms.txt。
//
// data/*.json 是事实源;这里把它变成人能读的正文章节。
// 生成的文件头部有「本文件由 scripts/gen.mjs 生成」——别手改,改 data/。
//
// 用法:node scripts/gen.mjs
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const data = (name) => JSON.parse(readFileSync(join(root, 'data', name), 'utf8'));

const diagrams = data('diagrams.json');
const groups = data('groups.json');
const examples = data('examples.json');
const scenes = data('scenes.json');
const contrasts = data('contrasts.json');
const gaps = data('gaps.json');

const byDiagram = new Map(diagrams.map((d) => [d.id, d]));
const byExample = new Map(examples.map((e) => [e.id, e]));
const exOf = (id) => examples.filter((e) => e.diagram === id);

const GENERATED = '<!-- 本文件由 scripts/gen.mjs 生成 —— 别手改,改 data/ 里的 JSON -->';

function write(rel, body) {
  mkdirSync(dirname(join(root, rel)), { recursive: true });
  writeFileSync(join(root, rel), body.replace(/\n{3,}/g, '\n\n'));
  console.log('  ' + rel);
}

// ── 图种 ────────────────────────────────────────────────────────────────────
{
  const parts = [`${GENERATED}`, '# The 37 diagram types', '', 'Every diagram type mermaid v12 registers — what it answers, and where x-cmd/draw goes further.', ''];
  for (const g of groups) {
    const items = diagrams.filter((d) => d.group === g.id);
    if (!items.length) continue;
    parts.push(`## ${g.title.en} / ${g.title.zh}`, '', g.desc.en, '', g.desc.zh, '');
    for (const d of items) {
      parts.push(`### \`${d.keywords[0]}\` — ${d.title.en}`, '', d.title.zh, '', `**${d.purpose.en}**`, '', d.purpose.zh, '');
      const exs = exOf(d.id);
      if (exs.length) {
        parts.push('#### Examples', '');
        for (const e of exs) {
          parts.push(`##### ${e.title.en} · ${e.title.zh}`, '', e.intent.en, '', e.intent.zh, '', '```mermaid', e.src, '```', '');
        }
      }
      if (d.draw) {
        const via = d.draw.via === 'source' ? 'same source' : d.draw.via === 'manual' ? 'different syntax' : 'not in draw yet';
        parts.push(`#### x-cmd/draw — ${via}`, '', d.draw.note.en, '', d.draw.note.zh, '');
        if (d.draw.via !== 'none') parts.push(`Endpoint: \`${d.draw.endpoint}\``, '');
      }
      if (d.docs) parts.push(`Docs: ${d.docs}`, '');
    }
  }
  write('cookbook/types.md', parts.join('\n'));
}

// ── 场景索引 ────────────────────────────────────────────────────────────────
{
  const parts = [`${GENERATED}`, '# Pick a diagram', '', 'Most people arrive with something to explain, not a diagram type in mind. Start here.', '', '中文:多数人带着一件要讲清楚的事来,脑子里并没有图种。从这儿开始。', ''];
  for (const s of scenes) {
    const kinds = s.diagrams.map((id) => byDiagram.get(id)).filter(Boolean);
    parts.push(`## ${s.title.en} · ${s.title.zh}`, '', `**${s.want.en}**`, '', s.want.zh, '');
    parts.push(`→ ${kinds.map((k) => `\`${k.keywords[0]}\``).join(' · ')}`, '');
    for (const id of s.examples) {
      const e = byExample.get(id);
      if (!e) continue;
      parts.push(`- **${e.title.en}** · ${e.title.zh} — ${e.intent.en}`);
    }
    parts.push('');
  }
  write('cookbook/pick-a-diagram.md', parts.join('\n'));
}

// ── 语法速查 ────────────────────────────────────────────────────────────────
{
  const parts = [`${GENERATED}`, '# Syntax cheat sheet', '', 'The most common construct for each family. The full list lives in the mermaid docs.', ''];
  for (const g of groups) {
    const items = diagrams.filter((d) => d.group === g.id && d.snippets?.length);
    if (!items.length) continue;
    parts.push(`## ${g.title.en} / ${g.title.zh}`, '');
    for (const d of items) {
      parts.push(`### \`${d.keywords[0]}\``, '');
      for (const s of d.snippets) {
        parts.push(`**${s.label}**`, '', '```mermaid', s.code, '```', '');
      }
      if (d.docs) parts.push(`Docs: ${d.docs}`, '');
    }
  }
  write('cookbook/syntax.md', parts.join('\n'));
}

// ── 全部样例 ────────────────────────────────────────────────────────────────
{
  const parts = [`${GENERATED}`, '# All examples', '', `${examples.length} working examples across ${diagrams.length} diagram types. Every one of them parses under mermaid v12.4.1.`, ''];
  for (const g of groups) {
    const items = diagrams.filter((d) => d.group === g.id);
    if (!items.length) continue;
    parts.push(`## ${g.title.en} / ${g.title.zh}`, '');
    for (const d of items) {
      const exs = exOf(d.id);
      if (!exs.length) continue;
      parts.push(`### ${d.title.en} · ${d.title.zh} (\`${d.keywords[0]}\`)`, '');
      for (const e of exs) {
        parts.push(`#### ${e.title.en} · ${e.title.zh}`, '', e.intent.en, '', '```mermaid', e.src, '```', '');
      }
    }
  }
  write('cookbook/examples.md', parts.join('\n'));
}

// ── 深度场景对照 ────────────────────────────────────────────────────────────
{
  const parts = [`${GENERATED}`, '# Deep cases: one need, two engines', '', 'Cases where mermaid\'s general DSL stops being enough, and where draw goes further. Every draw link opens a real diagram.', ''];
  for (const c of contrasts) {
    parts.push(`## ${c.requirement.en}`, '', c.requirement.zh, '');
    if (c.mermaid.src) {
      parts.push('### Mermaid', '', '```mermaid', c.mermaid.src, '```', '', `**How far it goes:** ${c.mermaid.limit.en}`, '', c.mermaid.limit.zh, '');
    } else {
      parts.push('### Mermaid', '', `**How far it goes:** ${c.mermaid.limit.en}`, '', c.mermaid.limit.zh, '');
    }
    parts.push('### x-cmd/draw', '', `**How draw does it:** ${c.draw.how.en}`, '', c.draw.how.zh, '', `Endpoint: \`${c.draw.url}\``, '');
    parts.push(`### Verdict`, '', c.verdict.en, '', c.verdict.zh, '');
  }
  write('cookbook/contrasts.md', parts.join('\n'));
}

// ── 缺口清单 ────────────────────────────────────────────────────────────────
{
  const c = gaps.counts;
  const parts = [`${GENERATED}`, '# Where draw is missing', '', `All ${c.total} mermaid diagram types, and how x-cmd/draw handles each one. The "none" column is the work waiting to be done.`, '', `**${c.source}** can be rendered from the same mermaid source. **${c.manual}** need draw's own parameter syntax. **${c.none}** draw does not have yet.`, ''];
  parts.push('| mermaid type | keyword | draw | depth | endpoint |', '| --- | --- | --- | --- | --- |');
  for (const r of gaps.rows) {
    const via = r.via === 'source' ? 'same source' : r.via === 'manual' ? 'different syntax' : '**not in draw**';
    const depth = r.depth === 'deeper' ? '**deeper**' : r.depth === 'same' ? 'about the same' : '—';
    parts.push(`| ${r.title.en} | \`${r.keywords[0]}\` | ${via} | ${depth} | ${r.endpoint && r.via !== 'none' ? `\`${r.endpoint}\`` : '—'} |`);
  }
  parts.push('');
  write('cookbook/gaps.md', parts.join('\n'));
}

// ── llms.txt ────────────────────────────────────────────────────────────────
{
  const c = gaps.counts;
  const body = `# The Mermaid Cookbook

mermaid 的做法手册。${diagrams.length} 种图的用途、${examples.length} 个跑得通的样例、
${scenes.length} 个「我要讲清 X」的入口,以及每个会在 GitHub 上坏掉的坑。

x-cmd.com/mermaid-cookbook.github.io

## 你能拿到什么

| 要什么 | 去哪儿 |
|---|---|
| 挑一种图 | https://mermaid-cookbook.github.io/cookbook/pick-a-diagram |
| 某个图种的用法与样例 | https://mermaid-cookbook.github.io/cookbook/types |
| 语法速查 | https://mermaid-cookbook.github.io/cookbook/syntax |
| 会踩的坑 | https://mermaid-cookbook.github.io/cookbook/gotchas |
| mermaid 画不动的时候 | https://mermaid-cookbook.github.io/cookbook/contrasts |
| 全部数据(JSON) | https://mermaid-cookbook.github.io/data/examples.json |
| 本文件 | https://mermaid-cookbook.github.io/llms.txt |

## 两条路,不是一条

- **mermaid 代码块** —— 一套通用 DSL,写进 Markdown。改图就是改代码,载体广。
- **x-cmd/draw** —— 数据在 URL 里的渲染器。图能被 agent 读和改、能加标注、能导出,
  而且在「深度场景」上做得更深(簇、图标、端口分配、绕开的连线)。

**不设默认,按需求选。** 判定表在站上 /cookbook/pick-a-diagram。

## 写 mermaid 时的硬约束(实测)

- draw 认**关键字**,不认图种 id:要 \`sankey-beta\`/\`xychart-beta\`/\`radar-beta\`/\`block-beta\`/\`packet-beta\`。
- 流程图里 \`end\` 和 \`call\` 是保留字,不能当节点 id。
- mermaid 报文里「Parse error on line N」的 N 是解析器卡住的位置,不是你写错的那一行。
- 从 12.0.0 起,流程图/状态图/类图/ER/需求图的默认排版换成了 ELK。
- GitHub 会忽略 \`%%{init:…}%%\`、剥掉 \`click\`,代码围栏必须小写 \`mermaid\`。

## 图种覆盖

draw 能吃同一份源码的 ${c.source} 种,要换写法的 ${c.manual} 种,还没有的 ${c.none} 种。

## 许可

Apache-2.0。Mermaid 本身是 MIT。
`;
  write('llms.txt', body);
}

console.log('生成完成');
