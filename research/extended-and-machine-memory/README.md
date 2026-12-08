# Extended and Machine Memory

Memory has never stayed entirely inside the skull. This category follows memory as it moves outward:

- into **writing**: Plato's Theuth and Thamus, the first warning that an external store breeds forgetfulness
- into **other people**: Wegner's transactive memory, where couples and teams remember *who knows what*
- into **tools and notebooks**: Clark and Chalmers' Otto, Bush's memex, Bell's MyLifeBits lifelog
- into the **search engine**: Sparrow et al.'s "Google effects"
- into **machines that remember on their own terms**: Hopfield's attractor networks, their rebirth as transformer attention, and LLM agents with memory hierarchies (MemGPT) and memory streams with reflection (Generative Agents)

Complementary learning systems theory is the bridge between brain consolidation and machine replay. Ted Chiang's novelette is the human counterpoint: it asks what perfect external recall does to forgiveness and self-narrative. The recurring tension across the whole set is offloading versus internalising, *vough* (precise record) versus *mimi* (right story).

| slug | title | author / year | type | access | note |
|---|---|---|---|---|---|
| `plato-370bce-phaedrus-theuth-writing` | Phaedrus (Theuth & Thamus extract) | Plato, tr. Jowett / c. 370 BCE | book-chapter | public-domain | The root text: writing as "an aid not to memory, but to reminiscence" |
| `bush-1945-as-we-may-think` | As We May Think | Vannevar Bush / 1945 | essay | copyrighted-summary | Memex, associative trails, "the privilege of forgetting" |
| `clark-chalmers-1998-extended-mind` | The Extended Mind | Clark & Chalmers / 1998 | paper | open-access (author HTML) | Otto's notebook; parity principle |
| `wegner-1986-transactive-memory-group-mind` | Transactive Memory: A Contemporary Analysis of the Group Mind | Daniel Wegner / 1986 (pub. 1987) | book-chapter | open-access (author-hosted PDF) | Memory distributed across people |
| `sparrow-liu-wegner-2011-google-effects-on-memory` | Google Effects on Memory | Sparrow, Liu & Wegner / 2011 | paper | open-access (author-hosted PDF) | Internet as transactive memory; Exp. 1 failed SSRP replication (caveat in file) |
| `gemmell-bell-lueder-2006-mylifebits` | MyLifeBits: A Personal Database for Everything | Gemmell, Bell & Lueder / 2006 | paper | open-access (course-reading PDF) | Lifelogging; memex realised for Gordon Bell |
| `hopfield-1982-neural-networks-associative-memory` | Neural networks and physical systems with emergent collective computational abilities | J. J. Hopfield / 1982 | paper | open-access (PDF) | Content-addressable memory as attractor dynamics |
| `ramsauer-2020-hopfield-networks-all-you-need` | Hopfield Networks is All You Need | Ramsauer et al. / 2020 | paper | open-access (arXiv) | Modern Hopfield update equals transformer attention |
| `packer-2023-memgpt` | MemGPT: Towards LLMs as Operating Systems | Packer et al. / 2023 | paper | open-access (arXiv) | Context window as RAM, external store as disk |
| `park-2023-generative-agents` | Generative Agents: Interactive Simulacra of Human Behavior | Park et al. / 2023 | paper | open-access (arXiv) | Memory stream, recency/importance/relevance retrieval, reflection |
| `kumaran-hassabis-mcclelland-2016-complementary-learning-systems` | What Learning Systems do Intelligent Agents Need? CLS Theory Updated | Kumaran, Hassabis & McClelland / 2016 | review | open-access (author MS) | Hippocampus/neocortex, replay, links to AI |
| `chiang-2013-truth-of-fact-truth-of-feeling` | The Truth of Fact, the Truth of Feeling | Ted Chiang / 2013 | fiction | copyrighted-summary | Lifelog search vs. memory; literacy among the Tiv; mimi vs vough |

## Sources tried but unavailable or substituted

- **Clark & Chalmers PDF** (`consc.net/papers/extended.pdf`) returned 404. The author's HTML version was used instead.
- **Bush, The Atlantic page**: the site could not be fetched. The summary was written from the W3C-hosted full-text mirror (https://www.w3.org/History/1945/vbush/vbush.txt). It is treated as copyrighted, so there is no full text.
- **Wegner, Erber & Raymond 1991**, "Transactive memory in close relationships": scholar.harvard.edu returned 403. A copy did later download from Wegner's lab site, but it was not added because the 1986 chapter covers the theory.
- **Microsoft Research PDF of MyLifeBits (MSR-TR-2006-23)**: the guessed URL returned 404. The CACM course-reading copy was used.
- **arXiv downloads**: these were very slow and sometimes reset (HTTP/2 errors), so they were retried with resumable HTTP/1.1.
