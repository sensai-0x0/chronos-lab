# Experiments

Experiments that analyse memory and its artifacts. One folder per experiment: `EXP-NNN-slug/README.md`.

Create with `bun run experiment:new` from `../../../scripts/` — never hand-number IDs. Check with `bun run validate`.

```bash
bun run experiment:new --title "Do pitch decks drift from research decks?" \
  --strata epistemic,reflective --types semantic --topics metacogna \
  --subtopics commercial-pitch,research --domains epistemic --artifacts deck \
  --sources hippocampus/research/processed/metacogna-daily-work-2026-12-05/02-metacogna/decks/metacogna-commercial-pitch--pdf.md
```

## Frontmatter (`schema_version: 1.0.0`)

Schema source: `scripts/src/schema/experiment.ts`.

| Field | Values |
|---|---|
| `id`, `title`, `status` | `EXP-001`; free text; `proposed` → `running` → `concluded` \| `abandoned` \| `superseded` |
| `created`, `updated`, `review_by` | ISO dates; `review_by` defaults to +90 days |
| `question`, `hypothesis` | Free text. State what would falsify the hypothesis in the body |
| `topics`, `subtopics` | Kebab-case slugs (projects such as `sentinel`; themes such as `knowledge-graph`) |
| `memory_strata` | **Required.** `contextual` `epistemic` `decision` `methodological` `metacognitive` `predictive` `reflective` |
| `memory_types` | `episodic` `semantic` `procedural` `prospective` `working` `autobiographical` |
| `domains` | `computational` `analytical` `epistemic` |
| `artifact_types` | `readme` `note` `deck` `ticket` `image` `manifest` `graph` `research-interest` `question` `index` `document` `other` |
| `sources` | `{ path, sha256 }`. Hashes are filled in automatically |
| `confidence` | `none` `low` `medium` `high` |
| `tags`, `related`, `supersedes` | Free links to other experiments or records |

`memory_strata` uses this repo's `memory/` folders. `memory_types` uses the cognitive-science taxonomy. A record can carry several of each.

## Rules

- Cite processed sources by path. Their frontmatter links back to the raw file and its hash in `data/`.
- Processed-source classifications are heuristic. Don't promote a finding into `memory/` until it has been verified (see `.claude/rules/memory-governance.md`).
- Supersede a record rather than rewriting its conclusions.
