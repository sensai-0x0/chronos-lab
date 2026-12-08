# Memory Atlas — research corpus

Collected 2026-12-08. 12 categories, 115 sources (`<category>/raw/*.md`, 24 with source PDFs alongside). Each category README holds its source table and the sources that could not be obtained. Every `.md` carries YAML frontmatter (`memory_dimensions`, `timescale`, `scale`, `related`, `access`, `content`, `sha256` for PDFs) intended as knowledge-graph node/edge attributes.

| Category | Dimension of memory |
|---|---|
| systems-of-memory | neural taxonomy: episodic/semantic, working memory, engrams, place & grid cells, H.M. |
| forgetting | forgetting as function: Ebbinghaus, motivated forgetting, infantile amnesia, right to erasure |
| reconstructive-memory | memory as reconstruction: Bartlett, Loftus, flashbulbs, reconsolidation, eyewitnesses |
| emotion-and-trauma | emotional modulation, PTSD, Holocaust testimony, nostalgia |
| exceptional-memory | lives at the extremes: Shereshevsky, HSAM, Clive Wearing, SDAM, aphantasia |
| art-of-memory | mnemonic traditions: Simonides, the loci, Ricci, memory athletes |
| collective-memory | groups and places: Halbwachs, Nora, postmemory, memorials |
| oral-tradition | memory without writing: songlines, Parry–Lord, griots, wayfinding |
| sensory-and-involuntary | senses and body: Proust, odour, music in dementia, posture |
| time-and-self | lifespan and future: reminiscence bump, mental time travel, narrative identity |
| extended-and-machine-memory | writing, Memex, extended mind, transactive memory, Hopfield → LLM agents |
| non-human-memory | jays, elephants, bees, slime mould, plants, immunity, CRISPR, epigenetics |

## Open integrity items (per `.claude/rules/evidence-integrity.md`)

These are raw research artifacts — NOT promoted to `memory/`. Before promotion:

1. **Details written from model recall, not checked against the source.** Includes: H.M. surgical details (`exceptional-memory/scoville-milner-1957-hm-hippocampal-lesions`; check against the full text in `systems-of-memory/scoville-milner-1957-hm`), LePort 2012 brain regions, Maguire 2003 "9 of 10 used loci", the Ricci images in the Spence summary, Neisser & Harsch figures (2.95/7, ~25% zero), the Primo Levi opening quote, the Halbwachs/Nora/Ong/Assmann quotes, Tulving 1985 N.N. "blank" paraphrase, Clayton/McComb/Gagliano experimental specifics, partial reconstruction in the Tulving/Butler/Conway/McAdams/Nabokov summaries. See each category README.
2. **Duplicates to merge as single nodes:** Scoville & Milner 1957 (systems-of-memory + exceptional-memory), Borges "Funes" (forgetting + exceptional-memory), Sacks "The Abyss" (exceptional-memory + sensory-and-involuntary).
3. **Copyright stricter-line candidates** (full text kept from freely posted but publisher-copyrighted copies): Rubin 2009 (oral-tradition), Hirst 2009, Sedikides 2008, Squire 2009, Josselyn & Tonegawa 2020, Scoville & Milner reprint, Sparrow 2011, MyLifeBits. Downgrade to summary before any public push.
4. **Summary-only, worth full reads:** Richards & Frankland 2017, Nunn & Reid 2016, Wertsch & Roediger 2008 (abstract/press-release based).
