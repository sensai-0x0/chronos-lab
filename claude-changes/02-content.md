# Phase 02 — Content

Branch: `feat/claude-02-content` (from `feat/claude-01-mathematics`)

## Breaking changes

None. This phase only adds files. The new JSON is served as a static asset at `/data/motif-journey.json`. Cloudflare Pages serves static files before applying the `/* /index.html 200` rule in `public/_redirects`, so that rule is unaffected.

## What was added

All files are under `graphical-memory/`.

| File | Purpose |
| --- | --- |
| `public/data/motif-journey.json` | The content: every node, link, layer and transformation description. Load it into any simulator. |
| `src/journey/types.ts` | TypeScript contract for the JSON. |
| `src/journey/schema.ts` | `parseJourney()`: validates untrusted JSON (ids, parents, layer depth, link endpoints, transformation keys, https images) and throws `JourneyFormatError` with a JSON path. |
| `tests/journey-data.test.ts` | Checks the shipped file against the contract and the validator against broken documents. |

## Size

480 nodes (30 era-shifters, 90 motifs, 180 details, 180 traces) and 505 links (450 `unfolds` and 55 `transformation`).

## JSON shape

```text
{ format: "chronos.motif-journey", version: 1,
  meta: { title, subtitle, description, notes[] },
  layers: [{ depth 0–3, key, label, description }],
  transformations: [{ id, label, summary, description, formula, motion }],
  nodes: [{ id, layer, parent, order, title, summary, year?, place?, role?, kind?, image? }],
  links: [{ id, kind: "unfolds" | "transformation", source, target, relationship, transformation? }] }
```

| Layer | Key | Label | Revealed by |
| --- | --- | --- | --- |
| 0 | `era-shifter` | Era-shifter | Always visible |
| 1 | `motif` | Motif | Selecting an era-shifter |
| 2 | `detail` | Detail | Selecting a motif |
| 3 | `trace` | Trace | Selecting a detail |

Ids are dotted paths, so a node's ancestry can be read from its id: `vaucanson` → `vaucanson.breath-as-mechanism` → `vaucanson.breath-as-mechanism.d1` → `vaucanson.breath-as-mechanism.d1.trace`. Every `unfolds` link carries a `relationship` sentence too.

## The 30 era-shifters

| # | Year | Era-shifter | Place | Image |
| --- | --- | --- | --- | --- |
| 1 | 1738 | Vaucanson's Flute Player | Paris | yes |
| 2 | 1757 | The Musical Dice Game | Berlin | — |
| 3 | 1761 | The Glass Armonica | London | yes |
| 4 | 1843 | Lovelace's Note on Music | London | — |
| 5 | 1857 | Scott de Martinville's Phonautograph | Paris | yes |
| 6 | 1897 | Cahill's Telharmonium | Holyoke and New York | yes |
| 7 | 1913 | Russolo's Art of Noises | Milan | — |
| 8 | 1920 | Theremin's Etherphone | Petrograd | yes |
| 9 | 1922 | Avraamov's Symphony of Sirens | Baku | — |
| 10 | 1930 | Partch's 43-Tone Scale | United States | — |
| 11 | 1930 | Sala and the Trautonium | Berlin | yes |
| 12 | 1948 | Schaeffer's Musique Concrète | Paris | — |
| 13 | 1948 | Nancarrow's Player Piano Studies | Mexico City | — |
| 14 | 1954 | Xenakis and Stochastic Music | Paris | yes |
| 15 | 1956 | The Barrons' Cybernetic Circuits | New York | — |
| 16 | 1957 | Hiller and Isaacson's Illiac Suite | Urbana, Illinois | yes |
| 17 | 1957 | Mathews and the MUSIC Programs | Murray Hill, New Jersey | — |
| 18 | 1958 | Oram and Oramics | London and Kent | yes |
| 19 | 1965 | Lucier and the Room as Instrument | Waltham, Massachusetts | — |
| 20 | 1965 | Reich's Phase Process | San Francisco | — |
| 21 | 1966 | Oliveros and Deep Listening | San Francisco | — |
| 22 | 1971 | Radigue's Sustained Drones | Paris | yes |
| 23 | 1973 | King Tubby and the Dub Mix | Kingston, Jamaica | — |
| 24 | 1975 | Eno's Generative Systems | London | — |
| 25 | 1979 | Merzbow and Japanese Noise | Tokyo | — |
| 26 | 1982 | Charanjit Singh's Ten Ragas to a Disco Beat | Bombay | yes |
| 27 | 1992 | Drexciya's Underwater Mythology | Detroit | — |
| 28 | 1993 | Oval and the Aesthetics of Failure | Germany | — |
| 29 | 2004 | TOPLAP and Live Coding | Hamburg | — |
| 30 | 2019 | Herndon's Spawn | Berlin | — |

## Images

Every image shows an object, instrument, document or place, never a portrait. Each was checked on Wikimedia Commons for a public-domain status or an open licence, and the basis is recorded in `image.licenceBasis`. Any node without a verified image has text only. Images load from Commons at view time; none are stored in the repo.

| Node | Licence | Author | Basis |
| --- | --- | --- | --- |
| [Vaucanson's Flute Player](https://commons.wikimedia.org/wiki/File:Automates_Vaucanson.jpg) | Public domain | Unknown engraver | 18th-century engraving; public domain by age. |
| [The Glass Armonica](https://commons.wikimedia.org/wiki/File:Benjamin_Franklin's_glass_harmonica_(LoC)_edited.jpg) | Public domain | Unknown illustrator | 18th-century publication; public domain by age. |
| [Scott de Martinville's Phonautograph](https://commons.wikimedia.org/wiki/File:Phonautograph_1859.jpg) | Public domain | Édouard-Léon Scott de Martinville (design); engraving in Pisko, 1865 | Published 1865; public domain by age. |
| [Cahill's Telharmonium](https://commons.wikimedia.org/wiki/File:Teleharmonium1897.jpg) | Public domain | Unknown photographer | Marked public domain on Wikimedia Commons. |
| [Tonewheel alternators](https://commons.wikimedia.org/wiki/File:US580035A_Thaddeus_Cahill,_Telharmonium_patent_p.04.jpg) | Public domain | Thaddeus Cahill (US Patent Office) | US patent drawing, 1897; public domain by age. |
| [Theremin's Etherphone](https://commons.wikimedia.org/wiki/File:Theremin_in_Musical_Instrument_Museum.jpg) | CC BY-SA 4.0 | Andrevan | Licence shown on the Commons file page. |
| [Sala and the Trautonium](https://commons.wikimedia.org/wiki/File:Mixtur_Trautonium.jpg) | CC BY 2.5 | MatthiasKabel | Licence shown on the Commons file page (also GFDL). |
| [Xenakis and Stochastic Music](https://commons.wikimedia.org/wiki/File:Expo58_building_Philips.jpg) | CC BY-SA 3.0 | Wouter Hagens | Licence shown on the Commons file page (also GFDL and earlier CC BY-SA versions). |
| [Hiller and Isaacson's Illiac Suite](https://commons.wikimedia.org/wiki/File:Illiac_I_Computer_Memory_Drum,_St._Paul,_Minnesota,_United_States,_mid_1950s,_metal_-_Spurlock_Museum,_UIUC_-_DSC06141.jpg) | CC0 1.0 | Wikimedia Commons contributor | Public-domain dedication shown on the Commons file page. |
| [Oram and Oramics](https://commons.wikimedia.org/wiki/File:Oramics_Machine_-_details_2.jpg) | CC BY-SA 2.0 | linearclassifier (Flickr) | Licence shown on the Commons file page. |
| [Radigue's Sustained Drones](https://commons.wikimedia.org/wiki/File:Arp_2500_the_synth_found_in_the_movie_Close_Encounters_of_the_Third_Kind_circa_1976.jpg) | CC BY 2.0 | guiltysin (Flickr) | Licence shown on the Commons file page. |
| [Charanjit Singh's Ten Ragas to a Disco Beat](https://commons.wikimedia.org/wiki/File:Roland_TB-303_Panel.jpg) | CC0 1.0 | Steve Sims | Public-domain dedication shown on the Commons file page. |

## Editorial notes

- Transformation labels are interpretive lenses from complex-systems theory; each link's relationship text states the historical connection, and says so where the connection is a parallel rather than a documented influence.
- Images are of objects, instruments, documents and places, not portraits. Each was checked on Wikimedia Commons for a public-domain status or an open licence; nodes without a verified image carry text only.
- Facts were checked against sources during authoring. Where a link is a parallel rather than a documented influence, its `relationship` text says so.

## Verification

- `bun run typecheck`: passes.
- `bun test`: 85 tests pass.
