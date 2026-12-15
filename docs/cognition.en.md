# Cognition: what mermaid and x-cmd/draw actually are to each other

> 中文版见 [cognition.md](cognition.md).

This document is the **conclusion** behind x-cmd.com/mermaid, not a pitch. The pitch is the
homepage; the conclusion is here.

The conclusion was not reasoned into existence. It fell out of running all 37 mermaid v12 diagram
types, 72 working examples and 12 deep cases through **both** engines — mermaid itself and
x-cmd/draw — and recording what each one could do.

---

## 1. The framing: partners, no default

`edwinjhlee/ai#90` already settled the framing: **no default, pick by the requirement**.

- Mermaid code blocks and datalink are both best practices we offer. The requirement decides.
- The decision table is a **reference**, not a rule — an agent has room to judge.
- They are not rivals. We are not going to re-implement what mermaid does well, and we are not
  going to work around what draw does well.

What is left to answer: **for the same requirement, how far does each engine get?**

---

## 2. Where mermaid is strong (do not route around it)

- **Editing a diagram means editing code.** The diagram lives in Markdown, so review is a diff
  rather than a picture passed around.
- **It goes everywhere.** GitHub, Obsidian, Typora, VS Code, docsify.
- **The ecosystem knows it.** 37 diagram types, each with a large body of existing idioms, and
  it is the one LLMs know best.
- **It starts instantly.** `graph TD` and you have a diagram.

In the cell "carrier is Markdown, there is a mermaid plugin, the diagram is not complicated",
mermaid is simply the best answer, and nothing should compete with it.

---

## 3. Where mermaid hits its ceiling (measured, not guessed)

Mermaid is **one DSL that covers everything, over one fixed governance structure**. That gives
four concrete ceilings.

### 3.1 No control over the marks or the layout

Mermaid hands the graph to a general-purpose layout engine and takes what comes back. Node shapes
are a fixed set; the layout is the engine's decision; the user gets no dial to turn.

The result: dense graphs cross, and those crossings **carry no meaning** — they are just where
the engine ran out of room.

### 3.2 One structure does not fit every scenario

There is exactly one way to say "these things belong together" in mermaid — `subgraph` in a
flowchart — and the box it draws has no relationship with the lines. Lines still cross other
groups.

But in real requirements, grouping is often the content itself: subnets, teams, pipeline stages,
availability zones.

### 3.3 Depth requires workarounds

Icons: no. A label per edge: you squeeze it into `-- text -->`. Annotations: no. Tables placed
by foreign key: no.

### 3.4 The carrier is not a URL

The diagram is in a code block. To publish it, embed it, or let an agent read and rewrite it,
you first have to turn it into something else.

---

## 4. What draw adds

| Gap | What it actually means |
|---|---|
| **Deep scenario diagram types** | A registry that grew out of scenarios: clusters, icons, port allocation, orthogonal routing, an annotation layer |
| **The carrier** | The data is in the URL — one link is one diagram: embeddable, shareable, CI-friendly |
| **Agent-readable and writable** | An agent reads the URL, changes the parameters, regenerates — it never has to look at a picture |
| **Rendering and export** | SVG, PNG, interactive, with one set of styles and one cache |

The point is not "draw is stronger than mermaid". It is: **draw grew out of scenario depth;
mermaid grew out of syntactic completeness.**

---

## 5. The two conclusions the case library produced

### 5.1 Of 37 diagram types, draw handles 20

| | Count | Types |
|---|---|---|
| **Renders the same source** | 20 | flowchart, sequence, stateDiagram, erDiagram, classDiagram, gantt, pie, quadrantChart, xychart, requirementDiagram, gitGraph, C4, mindmap, timeline, journey, sankey, packet, block, radar, kanban |
| **Needs draw's own syntax** | 6 | architecture → `/draw/arch2`, usecase → `/draw/uc`, swimlane → `/draw/arch2` + clusters, agentflow → `/draw/arch2`, eventmodeling → `/draw/arch2`, treeView → `/draw/mindmap` |
| **Not in draw yet** | 11 | treemap, venn, ishikawa, info, wardley, cynefin, railroad ×4, flowchart-elk |

> The full list is on the site at `/mermaid/gaps`. That page is a **work list**, not a scoreboard.

**Nine of them draw is clearly deeper on**: flowchart, architecture, usecase, swimlane, agentflow,
eventmodeling, er, treeView, mindmap.

### 5.2 Twelve deep cases, and only two kinds of verdict

`/mermaid/gallery/contrast` has twelve side-by-side cases — one requirement, drawn once by each
engine. There are only two ways to write the verdict:

- **① mermaid cannot do it, draw can**
- **② mermaid does it generically, draw does it deeper**

What the measurement showed: ② is the overwhelming majority. Most of the time mermaid is not
unable to draw the diagram — it draws it *too generically*, sanding away the parts that carried
the requirement: the subnet boundary, the icon, the ownership, the main path.

What genuinely belongs to ① is what only draw can express: cluster boundaries, real cloud
icons, port allocation, the annotation layer.

---

## 6. Concrete limits found on the way (measured while writing the examples)

These are not speculation. Each one was hit while writing the 72 examples, and each one affects
whether the same source can be handed to draw directly.

### On the mermaid side

| Limit | What it means |
|---|---|
| **`call` is a reserved word in flowcharts** | `call[Call downstream]` parses; `wait --> call` does not. Like `end`, it cannot be a node id. |
| **The line number in the error message is often wrong** | The "Parse error on line N" is where the parser choked, not where you broke it. Its structured `hash.loc.first_line` is the accurate one — that is what the editor here reads. |
| **v12 changed the default layout** | Since 12.0.0, flowcharts, state, class, ER and requirement diagrams lay out with ELK. Diagrams written for v11 re-layout on upgrade. |
| **GitHub drops things** | `%%{init:…}%%` is ignored (so your theme does not apply), `click` and tooltips are stripped, the fence must be lowercase `mermaid`. |
| **An em dash is not an arrow** | `—>` does nothing. Only `-->`, `-.->`, `--x`, `--o`. |
| **Twelve types are still beta** | architecture, usecase, treeView, treemap, venn, ishikawa, wardley, cynefin, railroad\*, swimlane, agentflow, eventmodeling, info. Their syntax may change without a major version. |

### On the draw side

| Limit | What it means |
|---|---|
| **It matches the keyword, not the diagram id** | draw wants `sankey-beta`/`xychart-beta`/`radar-beta`/`block-beta`/`packet-beta`; it does not want `sankey`/`xychart`/… — while mermaid accepts both. |
| **The block translator does not read nested blocks** | draw's block translator does not handle mermaid's `block:ID … end`, and it wants every block declared exactly once with the arrows inline. |
| **Radar keeps only the first curve** | A two-curve radar comes out of draw with one curve. |
| **Sequence diagrams lose some flourishes** | `Note`, `activate`, `autonumber` and `link` are dropped — rather than draw them wrong, draw leaves them out. |
| **State diagrams treat fork/join as a plain decision** | `<<fork>>`/`<<join>>` become decision nodes. |

**All five are gaps, not conclusions** — they are the work waiting on the draw side.

---

## 7. The decision table (a reference, not a rule)

| You are writing in… | The renderer… | Needs annotation / agent-readable data? | Reach for |
|---|---|---|---|
| Markdown with a mermaid plugin | GitHub / Obsidian / VS Code | No | **mermaid code block** |
| Markdown with a mermaid plugin | GitHub / Obsidian / VS Code | Yes | **mermaid code block**, plus a draw link for the annotated version |
| README, issue, PR, blog | Anywhere images work | No | **mermaid code block** |
| README, issue, PR, blog | Email, PDF, chat (no SVG) | No | **mermaid code block**, exported to PNG |
| A spec, a design doc, handed to an agent | Something an agent must read or rewrite | Yes | **x-cmd/draw** — the data is in the URL |
| A dense, grouped architecture | Anywhere | No | **x-cmd/draw** — clusters, icons, routed edges |

---

## 8. What this site is for

Three things, all in service of driving traffic to the drawing tools:

1. **The editor** — the same source, side by side through two engines: native mermaid and
   x-cmd/draw. The source lives in the URL's `?code=` (plain text, so an agent can read it), and
   mermaid.live's `#pako:` links are accepted.
2. **The case library** — 37 diagram types × 72 examples, organised two ways: by type and by
   the thing you need to explain.
3. **The deep cases** — twelve side-by-side comparisons, with the difference written as a verdict.

Every "draw version" link on the site points at a real endpoint on x-cmd.com/draw, and every one
of them opens a real diagram — `npm run check:links` verifies them on every change.

---

## 9. What is next

- **Draw side**: add the 11 missing types — treemap, venn and ishikawa first, because they map
  onto real business scenarios.
- **Draw side**: fix the block translator's nested blocks and the radar's multiple curves.
- **Mermaid side**: accept the non-`-beta` spellings too, so nobody has to change their source
  for compatibility.
- **Both sides**: sharpen the decision table — right now it is a guess, and it should be derived
  from what these twelve cases actually showed.
- **Skills**: fold these conclusions into the `datalink-ac` and `x-cmd/draw` SKILL.md files.
  Neither has been narrowed to "pick by the requirement, with the table as a reference" yet.
