---
title: "The Persistence and Transience of Memory"
authors: ["Blake A. Richards", "Paul W. Frankland"]
year: 2017
source_file: "raw/richards-frankland-2017-persistence-transience.md"
source_url: "https://doi.org/10.1016/j.neuron.2017.04.037"
type: "paper"
source_type: "review"
category: "forgetting"
memory_dimensions: ["forgetting", "episodic", "semantic", "machine", "consolidation"]
timescale: ["days", "lifetime"]
scale: ["cellular", "neural-system", "individual", "artificial"]
access: "copyrighted-summary"
content: "summary"
sha256: ""
related: ["adult hippocampal neurogenesis", "regularization / overfitting", "catastrophic forgetting", "Funes the Memorious", "Schacter's transience", "Josselyn & Tonegawa engrams"]
fidelity: "summary-derived"
unverified:
  - "Quotes attributed to Frankland and Richards come from the U of T press release (21 June 2017), not from the paper"
  - "Account of the paper's argument is based on the published abstract, the press release and citing literature; full text (cell.com) was not retrieved"
tags: ["forgetting", "transience", "neurogenesis", "regularization", "overfitting", "generalization", "decision-making", "machine learning"]
processed_date: "2026-12-08"
---

## Abstract

*Abstract (synthesized; no explicit abstract in source. Written from the raw summary only; the real abstract is not quoted in the raw file.)*

Memory research has focused on persistence, the storage and retention of information. Richards and Frankland argue that transience, or forgetting, matters just as much. Both serve one goal: optimizing memory-guided decisions in changing, noisy environments, rather than transmitting information faithfully through time. The authors review evidence for dedicated forgetting mechanisms, including synaptic weakening and neurogenesis-driven circuit remodelling. They propose two benefits of forgetting: flexibility, because stale information loses influence, and generalization, because forgetting prevents overfitting. They frame the second explicitly as a form of regularization in machine learning.

## Summary

Derived from a secondary summary; not checked against the original. Bibliographic details from the raw file: *Neuron* 94(6), 1071–1084, doi:10.1016/j.neuron.2017.04.037.

⚠ unverified: the full text was blocked (HTTP 403). This account rests on the abstract, the University of Toronto press release (21 June 2017) and citing literature.

**Core thesis.** Persistence and transience together optimize decision-making. They do not exist to preserve information for its own sake.

**Forgetting is active.** The raw summary says the paper reviews mechanisms that promote memory loss and are distinct from storage mechanisms:
- weakening and elimination of synapses among engram cells;
- integration of new hippocampal neurons, which remodels circuits and makes older memories harder to retrieve. Frankland's lab had linked this to infantile amnesia and adult forgetting.

⚠ unverified: a quote attributed to Frankland ("there are mechanisms that promote memory loss…") comes from the press release, not the paper.

**Two computational benefits.**
1. **Flexibility.** Outdated memories lose their pull, so behaviour tracks current conditions. Many conflicting retrieved memories make decisions harder.
2. **Generalization.** Keeping every detail risks overfitting to idiosyncrasies. Shedding detail while keeping gist helps transfer to new situations. This is the explicit analogy to regularization in ML.

**Implications.** Optimal memory is neither maximal nor permanent. It should persist when information is stable and useful and decay when it is volatile or too specific. This links neurobiology to AI concerns such as catastrophic forgetting and continual learning.

⚠ unverified: Richards's lines "The real goal of memory is to optimize decision-making" and the Stanley Cup remark are press-release quotes, not text from the paper.

**Connections (per the raw file).** The paper is a modern counterpart to Ebbinghaus and to Schacter's view of transience as adaptive, and it resonates with Borges's Funes.

**Limitations.** This is a theoretical and review paper. The digest cannot report its specific evidence, figures or references because the full text is not held.

## Citations

Partial, from secondary summary. The paper's reference list is not held; these are only the works named in the raw file.

1. University of Toronto press release on Richards & Frankland (21 June 2017). Title unknown.
2. Ebbinghaus, H. (1885). Forgetting curve. (see `ebbinghaus-1885-memory`)
3. Schacter, D. L. (1999). The seven sins of memory. (see `schacter-1999-seven-sins`)
4. Borges, J. L. (1942). "Funes the Memorious." (see `borges-1942-funes-the-memorious`)
