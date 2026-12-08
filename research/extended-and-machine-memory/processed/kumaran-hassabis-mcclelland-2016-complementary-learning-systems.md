---
title: "What Learning Systems do Intelligent Agents Need? Complementary Learning Systems Theory Updated"
authors: ["Dharshan Kumaran", "Demis Hassabis", "James L. McClelland"]
year: 2016
source_file: "raw/kumaran-hassabis-mcclelland-2016-complementary-learning-systems.pdf"
source_text: "raw/kumaran-hassabis-mcclelland-2016-complementary-learning-systems.md"
source_url: "https://web.stanford.edu/~jlmcc/papers/KumaranHassabisMcClelland16FinalMS.pdf"
doi: "10.1016/j.tics.2016.05.004"
type: "paper"
source_type: review
tags: ["complementary-learning-systems", "hippocampus", "neocortex", "replay", "consolidation", "catastrophic-forgetting", "continual-learning", "experience-replay"]
processed_date: "2026-12-08"
fidelity: full-text
category: extended-and-machine-memory
memory_dimensions: [episodic, semantic, consolidation, machine, replay, forgetting]
timescale: [seconds, days, lifetime]
scale: [neural-system, artificial]
access: open-access
content: full-text
sha256: "13bb80e2ad1306c3b8f900fbfe61992fb9cd5d24f8dff7922f0d73ceffe41109"
related: ["McClelland, McNaughton & O'Reilly 1995 complementary learning systems", "catastrophic interference", "hippocampal replay", "experience replay in DQN", "systems consolidation"]
---

## Abstract

We update Complementary Learning Systems theory, which holds that intelligent agents must possess two learning systems, instantiated in mammalians in neocortex and hippocampus. The first gradually acquires structured knowledge representations while the second quickly learns specifics of individual experiences. We extend the role of replay of hippocampal memories in the theory, noting that replay allows goal-dependent weighting of experience statistics. We also address recent challenges to the theory and extend it by showing that recurrent activation of hippocampal traces can support some forms of generalization and that neocortical learning can be rapid for information consistent with known structure. Finally, we note the relevance of the theory to the design of artificial intelligent agents, highlighting connections between neuroscience and machine learning.

## Summary

Source is the authors' final manuscript (Trends in Cognitive Sciences 20(7):512–534, 2016); the manuscript notes citation numbers and some details differ from the published version.

**Core theory (recap of McClelland et al. 1995).** Effective learning needs two complementary systems. The neocortex gradually acquires a structured, parametric knowledge representation in its connection weights, as multi-layer networks do when trained by error minimisation (e.g. networks learning to read words aloud). The hippocampus rapidly learns the specifics of individual items and experiences using sparse, pattern-separated codes that minimise overlap. Fast sequential learning in a single distributed network causes catastrophic interference, which motivates the split.

**Replay and interleaved learning.** Hippocampal representations are replayed to neocortex interleaved with other experiences, so new knowledge is integrated without disrupting old structure (systems-level consolidation). Evidence: in rodents, sharp-wave ripples initiated in CA3 during rest and sleep replay place-cell sequences, time-compressed by about 20x, synchronised with neocortical activity; disrupting ripples impairs consolidation.

**Update 1 — replay does more than consolidate.** Replay can be non-local, stitch together novel shortcut paths, support look-ahead planning, cover places seen but never visited, and be biased toward rewarded locations. The authors propose that the hippocampus reweights experience by significance (novelty, surprise, reward, information), so rare but important events are preferentially stabilised and replayed and the neocortex is "not a slave to the statistics of its environment". Example: a child who meets one aggressive dog among many friendly ones. A noted maladaptive case is PTSD, where runaway reactivation may make one aversive experience dominant.

**Update 2 — hippocampus and generalisation.** Evidence that the hippocampus supports rapid cross-item inference (paired associate and transitive inference tasks) challenges the view that it only stores separate episodes. The CLS-grounded REMERGE model accounts for this through recurrent similarity-based activation among separately stored traces, rather than integrated encoding.

**Update 3 — rapid schema-dependent consolidation.** In the "event arena" paradigm (Tse et al. 2007, 2011), rats that had slowly learned six flavour–place associations could learn new ones in a single trial, but only in the familiar arena; hippocampal lesions 2 days later spared the new memories, and plasticity genes rose in neocortex within 80 minutes. Neocortical learning can therefore be fast when new information fits existing structure (schema).

**Links to machine learning.** Deep networks correspond to the slow neocortical learner. Experience replay, inspired by hippocampal replay, was critical to DQN reaching human-level performance on Atari games. Continual learning without catastrophic forgetting remains a core challenge; pattern-separated hippocampal codes (e.g. rodents holding >10 distinct environment maps in CA3) suggest a second route to it. External-memory networks (Neural Turing Machines, memory networks) have content-addressable memory akin to hippocampal attractor models.

**Limitations and open issues.** The paper includes an Outstanding Questions box; it also notes that evidence for very rapid neocortical learning in patients with hippocampal damage (fast-mapping) "has proven difficult to replicate".

**Why it matters for the Atlas.** The clearest bridge between biological consolidation and machine memory architectures such as experience replay.

## Citations

truncated: 40 of 185 (selected for relevance; numbering follows the manuscript).

1. McClelland, J.L. et al. (1995) Why there are complementary learning systems in the hippocampus and neocortex: insights from the successes and failures of connectionist models of learning and memory. Psychol Rev 102, 419–457
2. O’Neill, J. et al. (2010) Play it again: reactivation of waking experience and memory. Trends Neurosci 33, 220–229
3. Wikenheiser, A.M. and Redish, A.D. (2015) Decoding the cognitive map: ensemble hippocampal sequences and decision making. Curr Opin Neurobiol 32, 8–15
4. Zeithamova, D. et al. (2012) The hippocampus and inferential reasoning: building memories to navigate future decisions. Front. Hum. Neurosci. 6, 1–14
5. Kumaran, D. and McClelland, J.L. (2012) Generalization through the recurrent interaction of episodic memories: A model of the hippocampal system. Psychol. Rev. 119, 573–616
6. Eichenbaum, H. (2004) Hippocampus: cognitive processes and neural representations that underlie declarative memory. Neuron 44, 109–120
7. Tse, D. et al. (2007) Schemas and memory consolidation. Science (80-. ). 316, 76–82
8. Tse, D. et al. (2011) Schema-dependent gene activation and memory encoding in neocortex. Science (80-. ). 333, 891–895
9. Marr, D. (1971) Simple memory: a theory for archicortex. Philos Trans R Soc L. B Biol Sci 262, 23–81
10. Rumelhart, D.E. et al. (1986) Learning representations by back-propagating errors. Nature 323, 533–536
13. Plaut, D.C. et al. (1996) Understanding normal and impaired word reading: computational principles in quasi-regular domains. Psychol Rev 103, 56–115
14. Rogers, T.T. and McClelland, J.L. (2004) Semantic Cognition: A Parallel Distributed Processing Approach, MIT Press.
16. LeCun, Y. et al. (2015) Deep learning. Nature 521, 436–444
20. McCloskey, M. and Cohen, N.J. (1989) Catastrophic Forgetting in Connectionist Networks: The problem of Sequential Learning. In The psychology of Learning and Motivation 20 (Bower, G. H., ed), pp. 109–165, Academic Press
21. Ratcliff, R. (1990) Connectionist models of recognition memory: constraints imposed by learning and forgetting functions. Psychol Rev 97, 285–308
22. French, R.M. (1999) Catastrophic forgetting in connectionist networks. Trends Cogn. Sci. 3, 128–135
25. Treves, A. and Rolls, E.T. (1992) Computational constraints suggest the need for two distinct input systems to the hippocampal CA3 network. Hippocampus 2, 189–199
50. Frankland, P.W. and Bontempi, B. (2005) The organization of recent and remote memories. Nat Rev Neurosci 6, 119–130
51. Winocur, G. et al. (2010) Memory formation and long-term retention in humans and animals: convergence towards a transformation account of hippocampal-neocortical interactions. Neuropsychologia 48, 2339–2356
57. Wilson, M.A. and McNaughton, B.L. (1994) Reactivation of hippocampal ensemble memories during sleep. Science (80-. ). 265, 676–679
58. Carr, M.F. et al. (2011) Hippocampal replay in the awake state: a potential substrate for memory consolidation and retrieval. Nat Neurosci 14, 147–153
59. Buzsaki, G. (1989) Two-stage model of memory trace formation: a role for “noisy” brain states. Neuroscience 31, 551–570
60. Kali, S. and Dayan, P. (2004) Off-line replay maintains declarative memories in a model of hippocampal-neocortical interactions. Nat Neurosci 7, 286–294
61. Sirota, A. et al. (2003) Communication between neocortex and hippocampus during sleep in rodents. Proc Natl Acad Sci U S A 100, 2065–2069
66. Ego-Stengel, V. and Wilson, M.A. (2010) Disruption of ripple-associated hippocampal activity during rest impairs spatial learning in the rat. Hippocampus 20, 1–10
67. Girardeau, G. et al. (2009) Selective suppression of hippocampal ripples impairs spatial memory. Nat Neurosci 12, 1222–1223
69. Johnson, A. and Redish, A.D. (2007) Neural ensembles in CA3 transiently encode paths forward of the animal at a decision point. J Neurosci 27, 12176–
71. Wu, X. and Foster, D.J. (2014) Hippocampal replay captures the unique topological structure of a novel environment. J Neurosci 34, 6459–6469
75. Bendor, D. and Wilson, M.A. (2012) Biasing the content of hippocampal replay during sleep. Nat. Neurosci. 15, 1439–1444
76. Schacter, D.L. and Addis, D.R. (2007) The cognitive neuroscience of constructive memory: remembering the past and imagining the future. Philos. Trans. R. Soc. B Biol. Sci. 362, 773–786
77. Hassabis, D. and Maguire, E.A. (2007) Deconstructing episodic memory with construction. Trends Cogn Sci 11, 299–306
79. Lengyel, M. and Dayan, P. (2007) Hippocampal contributions to control: the third way. Neural Inf. Process. Syst.
80. Anderson, J.R. and Milson, R. (1989) Human memory: An adaptive perspective. Psychol Rev 96, 703
82. Lisman, J. et al. (2011) A neoHebbian framework for episodic memory; role of dopamine-dependent late LTP. Trends Neurosci 34, 536–547
88. Redondo, R.L. and Morris, R.G. (2011) Making memories last: the synaptic tagging and capture hypothesis. Nat Rev Neurosci 12, 17–30
118. Mnih, V. et al. (2015) Human-level control through deep reinforcement learning. Nature 518, 529–533
119. Alme, C.B. et al. (2014) Place cells in the hippocampus: eleven maps for eleven rooms. Proc Natl Acad Sci U S A 111, 18428–18435
120. Samsonovich, A. and McNaughton, B.L. (1997) Path integration and cognitive mapping in a continuous attractor neural network model. J Neurosci 17, 5900–
124. Sukhbaatar, S. et al. (2015) End-To-End Memory Networks. NIPS, 2431-39
125. Scoville, W.B. and Milner, B. (1957) Loss of recent memory after bilateral hippocampal lesions. . J Neurol Neurosurg Psychiatry 20, 11–12
