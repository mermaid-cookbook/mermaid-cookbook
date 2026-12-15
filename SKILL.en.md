---
name: x-cmd-mermaid
description: Mermaid editor, example library and the draw comparison. Use when a diagram has to be written or chosen — pick the diagram type, get a working Mermaid example, or decide between a Mermaid code block and x-cmd/draw.
---

# x-cmd/mermaid — two ways to draw, and how to choose

## The idea

Mermaid and x-cmd/draw are **both good ways to make a diagram. They are not rivals.**

- **A Mermaid code block** — one general DSL, typed into Markdown. Editing a diagram means editing
  code; the carrier is everywhere; it starts instantly.
- **x-cmd/draw** — a renderer whose data lives in the URL. The diagram can be read and rewritten
  by an agent, annotated, exported in any format, and it goes deeper on the scenarios where
  depth is the whole point (clusters, icons, port allocation, routed edges).

**No default. Pick by the requirement.** The table below is a reference, not a rule.

## Which one

| You are writing in… | The renderer… | Needs annotation / agent-readable data? | Reach for |
|---|---|---|---|
| Markdown with a mermaid plugin | GitHub / Obsidian / VS Code | No | **mermaid code block** |
| Markdown with a mermaid plugin | GitHub / Obsidian / VS Code | Yes | **mermaid code block**, plus a draw link for the annotated version |
| README, issue, PR, blog | Anywhere images work | No | **mermaid code block** |
| README, issue, PR, blog | Email, PDF, chat (no SVG) | No | **mermaid code block**, exported to PNG |
| A spec, a design doc, handed to an agent | Something an agent must read or rewrite | Yes | **x-cmd/draw** — the data is in the URL |
| A dense, grouped architecture | Anywhere | No | **x-cmd/draw** — clusters, icons, routed edges |

## Getting a working example

Unsure which diagram type, or unsure of the syntax — the library has 72 examples that all run:

```
https://x-cmd.com/mermaid/gallery                 all of them
https://x-cmd.com/mermaid/gallery/flowchart-v2    by type
https://x-cmd.com/mermaid/gallery/scene/ci-cd     by what you need to explain
```

**Searching by scenario beats searching by type.** People arrive with a thing to explain, not
with a diagram type in mind. The scene pages map "I need to show how one request travels"
straight onto sequence + flowchart.

The full type-to-purpose mapping is at `/mermaid/docs`.

## One source, two engines

The editor puts two engines side by side — native mermaid on the left, draw on the right:

```
https://x-cmd.com/mermaid/editor?code=<urlencoded source>
```

The source sits in `?code=` as plain text, so an agent can read it and rewrite it; change the URL
and you are done. Mermaid-live `#pako:` links are accepted too.

The same source through draw:

```
https://x-cmd.com/draw/mermaid?m=<urlencoded source>
```

## The deep cases

To see "the same requirement, how far does each engine get", there are twelve side-by-side
cases: home network, CI/CD on AWS, multi-tenant ERD, an EKS cluster, a state machine, use cases,
a long conversation, an org chart, a swimlane handover, a mind map, a protocol layout, a dense
dependency graph.

```
https://x-cmd.com/mermaid/gallery/contrast
```

There are only two verdicts: **mermaid cannot do it, draw can**, and **mermaid does it
generically, draw does it deeper**.

## Limits and gotchas

- draw matches the **keyword**, not the diagram id: `sankey-beta` / `xychart-beta` /
  `radar-beta` / `block-beta` / `packet-beta`. Mermaid accepts both spellings; draw only the
  `-beta` one.
- `end` and `call` are reserved words in flowcharts and cannot be node ids.
- GitHub ignores `%%{init:…}%%` (so your theme does not apply), strips `click` and tooltips,
  and needs a lowercase `mermaid` fence.
- The **line number in a mermaid error message is often wrong** — "Parse error on line N" is
  where the parser choked, not where you broke it.
- mermaid v12 changed the default layout engine to ELK (since 12.0.0), so diagrams written for
  v11 re-layout on upgrade.
- Twelve types are still beta (architecture, usecase, treeView, treemap, venn, ishikawa,
  wardley, cynefin, railroad\*, swimlane, agentflow, eventmodeling, info); their syntax may
  change without a major version.

## The contract, for an agent

```
https://x-cmd.com/mermaid/llms.txt        the parameter contract (types, endpoints, gotchas)
https://x-cmd.com/mermaid/examples.json   the whole library as JSON
```

## Delivery

- **Markdown / web**: `![alt](render URL)` or `<img>`; add `format=png&scale=2` where SVG is not
  accepted.
- **draw links**: the data is in the URL, so an agent can read the parameters, change them and
  regenerate.
- **Important documents**: the hosted service can go down and the image breaks — keep the
  rendered SVG in the repo, or generate it in CI with the CLI.
- **Privacy**: a hosted URL is public. No passwords, tokens or personal data, and no internal
  architecture that is not cleared for publication.

## Reference

| Need | Read |
|---|---|
| The full measured conclusion | [docs/cognition.en.md](docs/cognition.en.md) |
| Types and purposes, syntax cheat sheet, decision table | https://x-cmd.com/mermaid/docs |
| What draw still lacks | https://x-cmd.com/mermaid/gaps |
