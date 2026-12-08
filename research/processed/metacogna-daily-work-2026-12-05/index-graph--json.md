---
schema_version: 1.0.0
kind: processed-source
id: metacogna-daily-work-2026-12-05/index-graph.json
title: index graph
collection: metacogna-daily-work-2026-12-05
source_path: data/metacogna-2027/media/Metacogna_Daily_Work_2026-12-05.zip
archive_member: index-graph.json
sha256: f1807e2a9c42b622444a27e6beb1c2dfc61cbbdce83a55cd308b334929d52ed8
size_bytes: 1584
media_type: application/json
artifact_type: graph
manifest_verified: true
extraction: 
  method: read
  status: ok
  chars: 1584
classification_method: rules:taxonomy-v1
processed_at: 2026-12-07T20:14:05.332Z
review_by: 2027-03-07
topics: 
  []
subtopics: 
  - knowledge-graph
  - osint
  - research
memory_strata: 
  - contextual
memory_types: 
  - semantic
domains: 
  []
---

# index graph

> Derived artifact. Source `data/metacogna-2027/media/Metacogna_Daily_Work_2026-12-05.zip` → `index-graph.json` (sha256 `f1807e2a9c42…`).
> Classification is heuristic (`rules:taxonomy-v1`) — verify before promoting into `memory/`.

## Extracted text

{
  "date": "2026-12-05",
  "timezone": "Australia/Adelaide",
  "nodes": [
    {
      "id": "butler",
      "path": "01-butler/README.md"
    },
    {
      "id": "metacogna",
      "path": "02-metacogna/README.md"
    },
    {
      "id": "authentyk",
      "path": "03-authentyk/README.md"
    },
    {
      "id": "harmonyk",
      "path": "04-harmonyk/README.md"
    },
    {
      "id": "sentinel",
      "path": "05-sentinel/README.md"
    },
    {
      "id": "ovo",
      "path": "06-ovo-osint/README.md"
    },
    {
      "id": "kalastra",
      "path": "07-kalastra/README.md"
    }
  ],
  "edges": [
    {
      "from": "metacogna",
      "to": "butler",
      "type": "research-to-product"
    },
    {
      "from": "authentyk",
      "to": "harmonyk",
      "type": "proposed-integration"
    },
    {
      "from": "authentyk",
      "to": "metacogna",
      "type": "proposed-trust-layer"
    },
    {
      "from": "metacogna",
      "to": "sentinel",
      "type": "related-defensive-research"
    },
    {
      "from": "kalastra",
      "to": "butler",
      "type": "research-index"
    },
    {
      "from": "kalastra",
      "to": "metacogna",
      "type": "research-index"
    },
    {
      "from": "kalastra",
      "to": "authentyk",
      "type": "research-index"
    },
    {
      "from": "kalastra",
      "to": "harmonyk",
      "type": "research-index"
    },
    {
      "from": "kalastra",
      "to": "sentinel",
      "type": "research-index"
    },
    {
      "from": "kalastra",
      "to": "ovo",
      "type": "research-index"
    }
  ]
}
