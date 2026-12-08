---
title: "Grid Cells, Place Cells and Memory (Nobel Lecture)"
authors: ["May-Britt Moser"]
year: 2014
source_file: "raw/maybritt-moser-2014-nobel-lecture.pdf"
source_text: "raw/maybritt-moser-2014-nobel-lecture.md"
source_url: "https://www.nobelprize.org/uploads/2018/06/may-britt-moser-lecture.pdf"
type: "paper"
source_type: "lecture"
fidelity: "full-text"
tags: ["grid cells", "place cells", "remapping", "speed cells", "lateral entorhinal cortex", "object trace cells", "odour-place association", "beta-gamma coherence", "nucleus reuniens", "method of loci", "episodic memory"]
processed_date: "2026-12-08"
category: "systems-of-memory"
memory_dimensions: ["spatial", "episodic", "cognitive map", "working"]
timescale: ["milliseconds", "seconds", "lifetime"]
scale: ["cellular", "neural-system", "species"]
access: "open-access"
content: "full-text"
sha256: "bedd5bc252c78048148ca0583a3011ae5630e6f714d3496f0553cd528e4e8734"
related: ["grid cells", "place cells", "remapping", "medial entorhinal cortex", "Edvard Moser", "John O'Keefe"]
---

## Abstract

*Abstract (synthesized — no explicit abstract in source)*

In her 2014 Nobel Lecture (delivered 7 December 2014; NTNU, Trondheim), May-Britt Moser asks how the hippocampal–entorhinal space circuit, which sits at the top of the cortical hierarchy, relates to memory. She shows that the hippocampus receives functionally mixed input from medial entorhinal grid, border and head-direction cells, so place fields probably form in more than one way. She introduces a dedicated population of entorhinal speed cells that could drive path integration. Turning to memory, she presents lateral entorhinal "trace" cells that mark where objects used to be, and 20–40 Hz entorhinal–CA1 coherence that emerges as rats learn odour–place associations. She then describes CA3 remapping that keeps 11 room maps fully independent, and a prefrontal–reuniens–CA1 circuit carrying goal-directed trajectory information. Together these findings explain how a map of space can become a memory of particular places and episodes.

## Summary

**Framing.** The entorhinal cortex and hippocampus sit at the top of the cortical hierarchy. The grid and place patterns cannot be extracted from any single sensory input, which suggests they arise within the circuit itself. Moser presents the circuit as a model system for learning how cortical activity is generated and transformed from one cell type to another.

**From grid cells to place cells.**
- Grid cells are one synapse upstream of place cells. Early models (Fuhs & Touretzky, 2006; McNaughton et al., 2006; Solstad et al., 2006) proposed that place fields arise by Fourier-like linear summation of grids at several scales, analogous to Hubel & Wiesel's summation model for orientation cells.
- MEC also contains head-direction cells, mostly in intermediate and deep layers (Sargolini et al., 2006), and border cells in all layers (Solstad et al., 2008). The functional identity of each type holds across environments.
- Functional tagging used retrograde AAV-ChR2 injected into the hippocampus, with light-evoked identification of the tagged cells in MEC (Zhang et al., 2013). Of the hippocampus-projecting MEC cells, about 25% were grid cells, 7% border cells and 12% head-direction cells, and a large fraction showed no detectable spatial firing. Moser concludes that the projection is functionally mixed. This supports both grid-cell and boundary-vector models, and it implies that intrahippocampal processes contribute to the transformation. The exact mechanism of place-field formation "remains elusive."

**Speed cells (new data).** With Kropff, she recorded MEC while rats ran in a motor-driven bottomless frame (a "Flintstone car") and during open-field foraging (17 rats, >2000 cells). About 15% of cells increased their firing rate linearly with running speed and showed virtually no spatial preference. They form a discrete class: only 8 of 518 grid cells were also speed-responsive, and overlap with head-direction and border cells was similarly low. Because the response is linear, integrating it over time gives displacement, which is exactly what grid cells need for path integration. Efference copies from the mesencephalic locomotor region are suggested as a possible source (Lee et al., 2014).

**Space and memory.** Scoville & Milner's (1957) H.M. and the method of loci (Yates, 1966) both link space and memory. Place cells can express remembered locations without the original sensory input (O'Keefe & Speakman, 1987), and reactivation of place-cell patterns has been reported repeatedly. Moser suggests that each hippocampal memory encodes place in the firing location of place cells and the events at that place in rate variation (Leutgeb et al., 2005b). The lateral entorhinal cortex (LEC) supplies object and odour information.
- *Object trace cells*: in LEC, some cells fired where a LEGO object *had been* after it was removed. The traces were sometimes transient but could last up to about two weeks, and successive object positions each left traces (Tsao et al., 2013). Whether trace cells project to the hippocampus "remains to be determined."
- *Odour–place learning*: rats learned to run to food location A′ or B′ depending on the odour presented, reaching about 85% correct (Igarashi et al., 2014). (The PDF-to-text extraction renders the primes as "A¢"/"B¢".) Odour-selective firing grew to about half the cells in LEC and distal CA1. In parallel, 20–40 Hz power and LEC–distal CA1 coherence rose during cue sampling. Both selectivity and coherence were abolished on error trials. In CA1, coherence preceded odour selectivity. Moser proposes 20–40 Hz coupling as a mechanism for forming functional entorhinal–hippocampal circuits, possibly supplying the pre/post coincidence needed for synaptic change.

**Remapping keeps memories apart.** Remapping was first shown by Muller & Kubie (1987). CA3 maps for two rooms are no more similar than chance (Leutgeb et al., 2004). In the 11-room experiment (Alme et al., 2014), CA3 cells were recorded across 11 similar boxes, 10 of them novel, giving 55 room pairs. All pairs of different rooms were uncorrelated by population-vector analysis, and representations were stable on repeat visits. Thirty per cent of cells fired in only one room, 13% in two, and 6% in six or more. Spatial patterns never carried over, which is the independence a memory system needs to minimise interference. Moser takes this as evidence that the hippocampus can store large numbers of orthogonal representations.

**From mapping to navigation.** CA1 place cells on a T-maze stem fire differently on left- versus right-turn trajectories, with retrospective and prospective components (Wood et al., 2000; Ferbinteanu & Shapiro, 2003; Catanese et al., 2014). Ito et al. found:
- 55% of CA1 cells were trajectory-dependent versus 18% in CA3, which does not receive nucleus reuniens input.
- 42% of nucleus reuniens cells and about one-third of medial prefrontal (anterior cingulate and prelimbic) cells were trajectory-dependent.
- Ibotenic-acid lesions or optogenetic silencing (eNpHR3.1) of the reuniens reduced trajectory-dependent CA1 cells to about 16%, roughly the CA3 level.

Moser concludes that a medial prefrontal → nucleus reuniens → CA1 circuit carries the intended direction of movement. This also points to a thalamic role in long-range cortical communication.

**Limitations noted in the source.** Several open questions are stated explicitly: how grid patterns are transformed into place fields; whether place cells receive different or common input mixes; how the speed signal is generated; whether LEC trace cells project to the hippocampus; and how place and grid maps are read out for navigation ("not well understood"). Much of the speed-cell and trajectory data was new or in press at the time. The Ito et al. work is cited as 2015 ("in press") in the reference list but as 2014 in several figure captions.

**Why it matters.** The lecture connects the spatial-cell story to declarative and episodic memory. The hippocampus combines MEC spatial input, LEC object/odour/event input and prefrontal goal signals. Orthogonal remapping keeps these episodes separate. The method of loci, Moser suggests, works because it exploits the hippocampus's readiness to associate items with places.

## Citations

Verbatim from the lecture's reference list, keeping the original numbering. truncated: 40 of 54 (kept the entries most relevant to grid/place/speed cells, entorhinal–hippocampal connectivity, remapping, memory and trajectory coding; omitted entries are mainly general anatomy, visual-cortex, sleep-reactivation, odour-recognition and oscillation-theory background).

1. Alme CB et al. (2014). Place cells in the hippocampus: Eleven maps for eleven rooms. Proc. Natl. Acad. Sci. USA, 111, 18428–18435.
2. Barry C et al. (2006). The boundary vector model of place cell firing and spatial memory. Rev. Neurosci. 17, 71–97.
3. Bi GQ and Poo MM (1998). Synaptic modifications in cultured hippocampal neurons: dependence on spike timing, synaptic strength, and postsynaptic cell type. J. Neurosci. 18, 10464–72.
5. de Almeida L, Idiart M and Lisman JE (2009). The input-output transformation of the hippocampal granule cells: from grid cells to place cells. J. Neurosci. 29, 7504–7512.
6. Cassel JC et al. (2013). The reuniens and rhomboid nuclei: neuroanatomy, electrophysiological characteristics and behavioral implications. Prog. Neurobiol. 111, 34–52.
7. Catanese J, Viggiano A, Cerasti E, Zugaro MB and Wiener SI (2014). Retrospectively and prospectively modulated hippocampal place responses are differentially distributed along a common path in a continuous T-maze. J. Neurosci. 34, 13163–13169.
8. Deshmukh SS and Knierim JJ (2011). Representation of non-spatial and spatial information in the lateral entorhinal cortex. Front. Behav. Neurosci. 5, 69.
10. Ferbinteanu J and Shapiro ML (2003). Prospective and retrospective memory coding in the hippocampus. Neuron 40, 1227–1239.
12. Fyhn M, Molden S, Witter MP, Moser EI and Moser M-B (2004). Spatial representation in the entorhinal cortex. Science 305, 1258–1264.
13. Hafting T, Fyhn M, Molden S, Moser M-B and Moser EI (2005). Microstructure of a spatial map in the entorhinal cortex. Nature 436, 801–806.
14. Hartley T, Burgess N, Lever C, Cacucci F and O'Keefe J (2000). Modeling place fields in terms of the cortical inputs to the hippocampus. Hippocampus 10, 369–379.
16. Igarashi KM, Lu L, Colgin LL, Moser M-B and Moser EI (2014). Coordination of entorhinal-hippocampal ensemble activity during associative learning. Nature 510, 143–147.
17. Ito HT, Zhang S-J, Witter MP, Moser EI, Moser M-B (2015). A prefrontal-thalamo-hippocampal circuit for goal-directed spatial coding. Nature, in press.
20. Leutgeb S, Leutgeb JK, Treves A, Moser MB and Moser EI (2004). Distinct ensemble codes in hippocampal areas CA3 and CA1. Science 305, 1295–1298.
22. Leutgeb S, Leutgeb JK, Moser M-B, Moser EI (2005b). Place cells, spatial maps and the population code for memory. Curr. Opin. Neurobiol. 15, 738–746.
23. Lever C, Burton S, Jeewajee A, O'Keefe J and Burgess N (2009). Boundary vector cells in the subiculum of the hippocampal formation. J. Neurosci. 29, 9771–9777.
24. McNaughton BL, Battaglia FP, Jensen O, Moser EI and Moser M-B (2006). Path integration and the neural basis of the 'cognitive map'. Nature Rev. Neurosci. 7, 663–678.
25. Monaco JD and Abbott LF (2011). Modular reealignment of entorhinal grid cell activity as a basis for hippocampal remapping. J. Neurosci. 31, 9414–9425.
26. Muller RU and Kubie JL (1987). The effects of changes in the environment on the spatial firing of hippocampal complex-spike cells. J. Neurosci., 1951–1968.
27. O'Keefe J (1976). Place units in the hippocampus of the freely moving rat. Exp. Neurol. 51, 78–109.
28. O'Keefe J and Burgess N (1996). Geometric determinants of the place fields of hippocampal neurons. Nature 381, 425–428.
29. O'Keefe J and Dostrovsky J (1971). The hippocampus as a spatial map. Preliminary evidence from unit activity in the freely-moving rat. Brain Res. 34, 171–175 (1971).
30. O'Keefe J and Nadel L (1978). The Hippocampus as a Cognitive Map (Oxford: Clarendon Press).
31. O'Keefe J and Speakman A (1987). Single unit activity in the rat hippocampus during a spatial memory task. Exp.Brain Res. 68, 1–27.
35. Rolls ET, Stringer SM and Ellio T (2006). Entorhinal cortex grid cells can map to hippocampal place cells by competitive learning. Network 17, 447–465.
36. Sargolini F, Fyhn M, Hafting T, McNaughton BL, Witter MP, Moser M-B and Moser EI (2006). Conjunctive representation of position, direction, and velocity in entorhinal cortex. Science 312, 758–762.
37. Savelli F and Knierim JJ (2010). Hebbian analysis of the transformation of medial entorhinal grid-cell inputs to hippocampal place fields. J. Neurophysiol. 103, 3167–3183.
38. Savelli F, Yoganarasimha D and Knierim JJ (2008). Influence of boundary removal on the spatial representations of the medial entorhinal cortex. Hippocampus 18, 1270–1282.
39. Scoville WB and Milner B (1957). Loss of recent memory after bilateral hippocampal lesions. J. Neurol. Neurosurg. Psychiatry 20, 11–21.
41. Solstad T, Boccara CN, Kropff E, Moser M-B and Moser EI (2008). Representation of geometric borders in the entorhinal cortex. Science 322, 1865–1868.
42. Solstad T, Moser EI, Einevoll GT (2006). From grid cells to place cells: A mathematical model. Hippocampus 16, 1026–1031.
43. Squire LR (1992). Memory and the hippocampus: A synthesis from findings with rats, monkeys, and humans. Psychol. Review 99, 195–231.
44. Squire LR and Wixted JT (2011). The cognitive neuroscience of human memory since H.M. Annu. Rev. Neurosci. 34, 259–288.
47. Tsao A, Moser M-B and Moser EI (2013). Traces of experience in the lateral entorhinal cortex. Curr. Biol. 23, 399–405.
48. Wills TJ, Barry C and Cacucci F (2012). The abrupt development of adult-like grid cell firing in the medial entorhinal cortex. Front Neural Circuits 6, 21.
49. Wilson MA and McNaughton BL (1993). Dynamics of the hippocampal ensemble code for space. Science 261, 1055–1058.
50. Wilson MA and McNaughton BL (1994). Reactivation of hippocampal ensemble memories during sleep. Science 265, 676–679.
52. Wood ER, Dudchenko PA, Robitsek RJ and Eichenbaum H (2000). Hippocampal neurons encode information about different types of memory episodes occurring in the same location. Neuron 27, 623–633.
53. Yates, FA (1966). The Art of Memory. Chicago: University of Chicago Press.
54. Zhang SJ et al. (2013). Optogenetic dissection of entorhinal-hippocampal functional connectivity. Science 340, 1232627.
