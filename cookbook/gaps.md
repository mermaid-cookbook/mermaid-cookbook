<!-- 本文件由 scripts/gen.mjs 生成 —— 别手改,改 data/ 里的 JSON -->
# Where draw is missing

All 37 mermaid diagram types, and how x-cmd/draw handles each one. The "none" column is the work waiting to be done.

**20** can be rendered from the same mermaid source. **6** need draw's own parameter syntax. **11** draw does not have yet.

| mermaid type | keyword | draw | depth | endpoint |
| --- | --- | --- | --- | --- |
| Flowchart | `graph` | same source | **deeper** | `/draw/mermaid` |
| Flowchart (ELK layout) | `flowchart-elk` | **not in draw** | — | — |
| Sequence diagram | `sequenceDiagram` | same source | about the same | `/draw/mermaid` |
| State diagram | `stateDiagram` | same source | about the same | `/draw/mermaid` |
| C4 diagram | `C4Context` | same source | about the same | `/draw/mermaid` |
| Architecture diagram (beta) | `architecture` | different syntax | **deeper** | `/draw/arch2` |
| Block diagram | `block` | same source | about the same | `/draw/mermaid` |
| Packet diagram | `packet` | same source | about the same | `/draw/mermaid` |
| Use case diagram | `usecase` | different syntax | **deeper** | `/draw/uc` |
| Swimlane diagram | `swimlane` | different syntax | **deeper** | `/draw/arch2` |
| Agent flow | `agentflow` | different syntax | **deeper** | `/draw/arch2` |
| Event modeling | `eventmodeling` | different syntax | **deeper** | `/draw/arch2` |
| Kanban diagram | `kanban` | same source | about the same | `/draw/mermaid` |
| Gantt chart | `gantt` | same source | about the same | `/draw/mermaid` |
| Timeline | `timeline` | same source | about the same | `/draw/mermaid` |
| User journey | `journey` | same source | about the same | `/draw/mermaid` |
| Pie chart | `pie` | same source | about the same | `/draw/mermaid` |
| XY chart | `xychart` | same source | about the same | `/draw/mermaid` |
| Radar chart | `radar-beta` | same source | about the same | `/draw/mermaid` |
| Quadrant chart | `quadrantChart` | same source | about the same | `/draw/mermaid` |
| Treemap | `treemap` | **not in draw** | — | — |
| Venn diagram | `venn-beta` | **not in draw** | — | — |
| Fishbone diagram | `ishikawa` | **not in draw** | — | — |
| ER diagram | `erDiagram` | same source | **deeper** | `/draw/mermaid` |
| Class diagram | `classDiagram` | same source | about the same | `/draw/mermaid` |
| Requirement diagram | `requirementDiagram` | same source | about the same | `/draw/mermaid` |
| Sankey diagram | `sankey` | same source | about the same | `/draw/mermaid` |
| Git graph | `gitGraph` | same source | about the same | `/draw/mermaid` |
| Info diagram | `info` | **not in draw** | — | — |
| Tree view | `treeView-beta` | different syntax | **deeper** | `/draw/mindmap` |
| Railroad diagram | `railroad-beta` | **not in draw** | — | — |
| Railroad diagram (EBNF) | `railroad-ebnf-beta` | **not in draw** | — | — |
| Railroad diagram (ABNF) | `railroad-abnf-beta` | **not in draw** | — | — |
| Railroad diagram (PEG) | `railroad-peg-beta` | **not in draw** | — | — |
| Mindmap | `mindmap` | same source | **deeper** | `/draw/mermaid` |
| Wardley map | `wardley` | **not in draw** | — | — |
| Cynefin framework | `cynefin` | **not in draw** | — | — |
