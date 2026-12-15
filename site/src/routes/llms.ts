// /mermaid/llms.txt —— 给 agent 的参数契约。
//
// 图种、样例、缺口清单都从注册表现生成(跟着代码走,不会写过期);
// 表格里的说明是手写的约定。
import { CONTRASTS, DIAGRAMS, EXAMPLES, GAP_COUNTS, SCENES } from '../data.js';






export function llmsText(): string {
  const kinds = DIAGRAMS.map((d) => `${d.id} (${d.keywords.join(' | ')})`).join('\n');
  const direct = DIAGRAMS.filter((d) => d.draw?.via === 'source').map((d) => d.id).join(', ');
  const manual = DIAGRAMS.filter((d) => d.draw?.via === 'manual').map((d) => d.id).join(', ');
  const missing = DIAGRAMS.filter((d) => (d.draw?.via ?? 'none') === 'none').map((d) => d.id).join(', ');
  const scenes = SCENES.map((s) => `${s.id} — ${s.want.en}`).join('\n');

  return `# x-cmd/mermaid — Mermaid editor, example library and draw comparison

A mermaid editor at x-cmd.com/mermaid, plus a library of ${EXAMPLES.length} working examples
across all ${DIAGRAMS.length} diagram types mermaid v12 has, plus ${CONTRASTS.length} deep cases
where x-cmd/draw goes further than mermaid.

Two ways to get a diagram, and they are partners, not rivals:

- **mermaid code block** — the general DSL. Type it into Markdown. Best when the diagram is
  not complex and the carrier is Markdown with a mermaid plugin.
- **x-cmd/draw** — a renderer whose data lives in the URL, so an agent can read it, rewrite it,
  annotate it, and export it as SVG or PNG. Best for dense scenarios, annotations, and anything
  an agent has to touch.

## What you can get

| What | Where |
|---|---|
| Live editor, source in the URL | \`GET /mermaid/editor?code=<urlencoded source>\` |
| Editor preloaded with an example | \`GET /mermaid/editor?e=<example id>\` |
| The whole example library as JSON | \`GET /mermaid/examples.json\` |
| Examples by diagram type | \`GET /mermaid/gallery/<diagram id>\` |
| Examples by scenario | \`GET /mermaid/gallery/scene/<scene id>\` |
| Deep cases: mermaid vs draw | \`GET /mermaid/gallery/contrast\` |
| Gap list: what draw cannot do yet | \`GET /mermaid/gaps\` |
| Same source rendered by draw | \`GET https://x-cmd.com/draw/mermaid?m=<urlencoded source>\` |
| This file | \`GET /mermaid/llms.txt\` |

## Editing a diagram

\`\`\`
# 1. write the source
curl -sG --data-urlencode "code=flowchart TD
  A[Start] --> B{OK?}
  B -->|yes| C[Ship]
  B -->|no| D[Fix]" \\
  https://x-cmd.com/mermaid/editor

# 2. render the same source through draw
curl -sG --data-urlencode "m=flowchart TD
  A[Start] --> B{OK?}
  B -->|yes| C[Ship]
  B -->|no| D[Fix]" \\
  https://x-cmd.com/draw/mermaid
\`\`\`

The editor URL keeps the source in \`?code=\` as plain text — readable and writable by an agent,
no decompression needed. Mermaid-live \`#pako:\` links are accepted as input.

## Diagram types

Every type mermaid v12.4.1 registers, with the keyword you type:

${kinds}

## How draw handles each type

- **Same source** (${GAP_COUNTS.source}) — feed it to \`/draw/mermaid?m=\` unchanged:
${direct}
- **Different parameter syntax** (${GAP_COUNTS.manual}) — draw has a native endpoint for the
  same need, but its own \`n=/e=/b=\` parameters:
${manual}
- **Not in draw yet** (${GAP_COUNTS.none}) — a real gap:
${missing}

## Scenarios

"What am I trying to explain?" → which diagram type:

${scenes}

## Rules worth knowing

- draw matches the **keyword**, not the diagram id: it expects \`sankey-beta\`, \`xychart-beta\`,
  \`radar-beta\`, \`block-beta\`, \`packet-beta\`. Mermaid accepts both spellings.
- \`end\` and \`call\` are reserved words in flowcharts and cannot be node ids.
- Since mermaid 12.0.0, ELK is the default layout engine for flowcharts, state, class, ER and
  requirement diagrams.
- GitHub ignores \`%%{init:…}%%\`, strips \`click\` handlers, and needs a lowercase \`mermaid\`
  fence.
- draw drops what it cannot draw faithfully (mermaid \`Note\`, \`activate\`, \`autonumber\` in
  sequence diagrams) rather than draw it wrong.

## Licence

Apache-2.0. Mermaid itself is MIT.
`;
}
