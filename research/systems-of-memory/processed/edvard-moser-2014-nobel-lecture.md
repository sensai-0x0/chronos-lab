---
title: "Grid Cells and the Entorhinal Map of Space (Nobel Lecture)"
authors: ["Edvard I. Moser"]
year: 2014
source_file: "raw/edvard-moser-2014-nobel-lecture.pdf"
source_text: "raw/edvard-moser-2014-nobel-lecture.md"
source_url: "https://www.nobelprize.org/uploads/2018/06/edvard-moser-lecture.pdf"
type: "paper"
source_type: "lecture"
fidelity: "full-text"
tags: ["grid cells", "medial entorhinal cortex", "cognitive map", "place cells", "grid modules", "continuous attractor networks", "shearing", "two-photon imaging", "path integration", "behaviourism"]
processed_date: "2026-12-08"
category: "systems-of-memory"
memory_dimensions: ["spatial", "episodic", "cognitive map", "working"]
timescale: ["milliseconds", "seconds", "lifetime"]
scale: ["cellular", "neural-system", "species"]
access: "open-access"
content: "full-text"
sha256: "50088be42b0e6892eaa16dfc030ea346e697862e20363dfb4be3296be2f53130"
related: ["grid cells (Hafting et al. 2005)", "head-direction cells", "border cells", "speed cells", "path integration", "Tolman", "behaviourism"]
---

## Abstract

*Abstract (synthesized — no explicit abstract in source)*

In his 2014 Nobel Lecture (delivered 7 December 2014; Kavli Institute for Systems Neuroscience, NTNU), Edvard I. Moser traces his and May-Britt Moser's path from behaviourist psychology to single-cell neurophysiology. He then recounts how the search for the source of the hippocampal place signal led to the discovery of grid cells in the medial entorhinal cortex. He describes how the grid map is organised: grid phase is scattered, grid scale forms discrete modules with a near-constant ratio, and module relationships stay the same across environments, unlike place-cell maps. He presents then-recent work on shearing as the cause of grid alignment to box geometry and on fine-scale clustering seen with two-photon imaging. He also covers attractor models of how the hexagonal pattern forms. He closes by arguing that the entorhinal–hippocampal space system is among the first cognitive functions understood mechanistically, and that it may reveal general principles of neural pattern formation.

## Summary

**From psychology to physiology.** The Mosers started in psychology at Oslo (1983), drawn to the learning theories of Watson, Hull, Skinner and Tolman. They were frustrated that behaviourism left physiology out. Moser places their work in a lineage running from Lashley's search for the engram, through Hebb's cell assemblies, to Hubel & Wiesel's single-unit work. He notes that clear external correlates are rare high in the cortical hierarchy, and that hippocampal place cells (O'Keefe & Dostrovsky, 1971) are a striking exception. All three 2014 laureates are said to "stand on the shoulders of" Tolman's cognitive map. After three months in O'Keefe's lab in 1996, the Mosers set up their own lab in Trondheim, aiming to find out how the place signal is generated.

**Locating the place signal upstream.** At the time, the common view was that place fields were computed inside the hippocampus (dentate gyrus/CA3), because earlier entorhinal recordings had shown broad, dispersed fields. When CA1 was disconnected from CA3 (Brun et al., 2002), CA1 place fields persisted, though somewhat blurred. This pointed to direct entorhinal input. Recording further dorsally in medial entorhinal cortex (MEC) revealed sharp, multi-peaked fields with regular spacing (Fyhn et al., 2004).

**Grid cells (2005).** Recordings in larger enclosures showed that the fields form a hexagonal lattice tiling the whole space (Hafting et al., 2005). Grid cells were named and found in all MEC layers, and they are most regular in layer II, where roughly half the cells qualify (Sargolini et al., 2006). Moser highlights that nothing like this pattern exists in the sensory input, which suggests it is generated intrinsically. It also supplies the metric that the hippocampal place map lacked.

**Organisation of the grid map.**
- *Phase*: neighbouring cells on one tetrode have unrelated grid phases. At tetrode resolution, phase is represented non-topographically ("salt-and-pepper").
- *Scale*: spacing increases from dorsal to ventral MEC, from about 30 cm to over a metre. With up to ~200 grid cells recorded per animal, Stensola et al. (2012) showed that scale increases in discrete steps. There are four or five anatomically overlapping modules, recruited additively towards ventral MEC, with cell numbers falling from M1 to M4/M5. The mean scale ratio between successive modules is about 1.40–1.43, a geometric progression that theoretical work (Mathis et al., 2012; Wei et al., 2013) suggests may be optimal.
- *Universality*: simultaneously recorded grid cells keep their relative phase, scale and orientation across rooms and enclosure shapes (Fyhn et al., 2007). This rigidity holds within a module but not necessarily across modules (Stensola et al., 2012). Hippocampal place maps instead remap to decorrelated patterns. Moser concludes that grid modules behave like a universal metric, while place cells vary "as would be expected if they also participate in memory for events."
- *Species*: grid cells have been reported in rats, mice, Egyptian fruit bats, macaques and humans, which suggests an early mammalian origin.

**Grid alignment and shearing (much then unpublished).** In 587 grid cells from 6 rats in a 1.5 m box, orientations clustered at about ±7.5° from a wall axis, with almost none at 0° or 15°. Moser argues that 7.5° minimises symmetry between grid and box, which would help tell apart positions along orthogonal walls. Rotation differed across the three grid axes and correlated with elliptical deformation. Simulated simple shear (the transform T(x, y) = [[1, γ1], [γ2, 1]]·[x, y], with one γ non-zero) reproduced a 7.5° rotation at the observed ellipticity. Reverse-shearing the real data along the north–south axis removed both the offset and the deformation (Stensola et al., 2015). His conclusion is that boundaries exert distance-dependent forces on the grid; whether border cells mediate these forces remains to be determined.

**Fine-scale topography (two-photon imaging).** Working with Tsao and Bonhoeffer, the lab imaged MEC layer II in head-fixed mice running in virtual reality. Access came through a prism inserted between cortex and cerebellum, with the cells expressing GCaMP6f. Grid cells on the 1-D track were classified by matching their activity to slices through simulated 2-D grids. Grid cells were anatomically clustered more than shuffled data would predict. Neighbouring cells (≤50–100 µm apart) also had more similar firing locations than random pairs, consistent with Heys et al. (2014). So there is some fine-scale phase topography below tetrode resolution.

**How the hexagon forms.** Continuous-attractor models with Mexican-hat connectivity explain a localised bump of activity moved by speed inputs, but not hexagonal symmetry. Later models (Fuhs & Touretzky, 2006; McNaughton et al., 2006; Burak & Fiete, 2009) obtain hexagons from competing bumps that inhibit each other. Layer II stellate cells lack recurrent excitation (Dhillon & Jones, 2000; Couey et al., 2013). Purely inhibitory "inverted Lincoln hat" all-or-none connectivity still yields hexagonal patterns that speed input can update (Couey et al., 2013; Bonnevie et al., 2013). Moser notes that "data in support of these models are still scarce."

**Why it matters.** The grid, border, head-direction and place cell network is presented as one of the first cognitive functions understood mechanistically at the cell and assembly level. It realises Tolman's map at the behavioural level and Hebb's assemblies at the cell level. Moser suggests grid cells may expose general principles of self-organised pattern formation, with analogues in Turing reaction–diffusion patterns and Abrikosov vortex lattices in superconductors.

**Limitations noted in the source.** Several of the reported findings (shearing, imaging) were described as largely unpublished at the time of the lecture. Whether border cells mediate the shear forces, whether grid-cell clusters correspond to modules, and how fine-scale topography relates to cell identity are all stated as open. Mechanistic models of grid formation lack strong empirical support.

## Citations

Verbatim from the lecture's reference list, keeping the original numbering. truncated: 40 of 72 (the entries most relevant to grid and place cells, entorhinal–hippocampal circuitry, grid-formation models and the psychology–physiology lineage were kept; omitted entries are mainly visual-cortex, imaging-method and physics background).

2. Andersen P (1971). Lamellar organization of hippocampal pathways. Exp. Brain Res. 13, 222–238.
3. Barnes CA, McNaughton BL, Mizumori SJ, Leonard BW and Lin LH (1990). Comparison of spatial and temporal characteristics of neuronal activity in sequential stages of hippocampal processing. Prog. Brain Res. 83, 287–300.
4. Bonnevie T et al (2013). Grid cells require excitatory drive from the hippocampus. Nature Neurosci. 16, 309–317.
6. Brun, VH, Otnass MK, Molden S, Steffenach HA, Witter MP, Moser M-B and Moser EI (2002). Place cells and place recognition maintained by direct entorhinal-hippocampal circuitry. Science 296, 2243–2246.
7. Burak Y and Fiete IR (2009). Accurate path integration in continuous attractor network models of grid cells. PLoS Comput. Biol. 5, e1000291.
8. Couey JJ et al (2013). Recurrent inhibitory circuitry as a mechanism for grid formation. Nature Neurosci. 16, 318–324.
9. Dhillon A and Jones RS (2000). Laminar differences in recurrent excitatory transmission in the rat entorhinal cortex in vitro. Neuroscience 99, 413–422.
11. Dombeck DA, Khabbaz AN, Collman F, Adelman TL and Tank DW (2007). Imaging large-scale neural activity with cellular resolution in awake, mobile mice. Neuron 56, 43–57.
18. Fuhs MC and Touretzky DS (2006). A spin glass model of path integration in rat medial entorhinal cortex. J. Neurosci. 26, 4266–4276.
19. Fyhn M, Molden S, Witter MP, Moser EI and Moser M-B (2004). Spatial representation in the entorhinal cortex. Science 305, 1258–1264.
20. Fyhn M, Hafting T, Treves A, Moser M-B and Moser EI (2007). Hippocampal remapping and grid realignment in entorhinal cortex. Nature 446, 190–194.
21. Fyhn M, Hafting T, Witter MP, Moser EI and Moser M-B (2008). Grid cells in mice. Hippocampus 18, 1230–1238.
25. Hafting T, Fyhn M, Molden S, Moser M-B and Moser EI (2005). Microstructure of a spatial map in the entorhinal cortex. Nature 436, 801–806.
26. Hartley T, Burgess N, Lever C, Cacucci F and O'Keefe J (2000). Modeling place fields in terms of the cortical inputs to the hippocampus. Hippocampus 10, 369–379.
27. Hebb DO (1949). The Organization of Behavior. New York: Wiley.
28. Heys JG, Rangarajan KV and Dombeck DA (2014). The functional micro-organization of grid cells revealed by cellular-resolution imaging. Neuron 84, 1079–1090.
32. Jacobs J et al. (2013). Direct recordings of grid-like neuronal activity in human spatial navigation. Nature Neurosci. 16, 1188–1190.
35. Killian NJ, Jutras MJ and Buffalo EA (2012). A map of visual space in the primate entorhinal cortex. Nature 491, 761–764.
37. Krupic J, Bauza M, Burton S, Lever C and O'Keefe J. How environment geometry affects grid cell symmetry and what we can learn from it. Philos. Trans. R. Soc. Lond. B Biol. Sci. 369, 20130188 (2014).
39. Lashley KS (1950). In search of the engram. Society of Experimental Biology Symposium 4, 454–482.
42. Mathis A, Herz AV & Stemmler M (2012). Optimal population codes for space: grid cells outperform place cells. Neural Comput. 24, 2280–2317.
43. McNaughton BL et al (1996). Deciphering the hippocampal polyglot: The hippocampus as a path integration system. J. Exp. Biol. 199, 173–185.
44. McNaughton BL, Battaglia FP, Jensen O, Moser EI and Moser M-B (2006). Path integration and the neural basis of the 'cognitive map'. Nature Rev. Neurosci. 7, 663–678.
45. Moser EI, Kropff E and Moser M-B (2008). Place cells, grid cells, and the brain's spatial representation system. Annu. Rev. Neurosci. 31, 69–89.
46. Moser EI et al. (2014). Grid cells and cortical representation. Nature Rev. Neurosci. 15, 466–481.
47. Muller RU and Kubie JL (1987). The effects of changes in the environment on the spatial firing of hippocampal complex-spike cells. J. Neurosci. 7, 1951–1968.
50. O'Keefe J (1976). Place units in the hippocampus of the freely moving rat. Exp. Neurol. 51, 78–109.
51. O'Keefe J and Dostrovsky J (1971). The hippocampus as a spatial map. Preliminary evidence from unit activity in the freely-moving rat. Brain Res. 34, 171–175 (1971).
52. O'Keefe J and Nadel L (1978). The Hippocampus as a Cognitive Map (Oxford: Clarendon Press).
54. Quirk GJ, Muller RU, Kubie JL and Ranck JB Jr (1992). The positional firing properties of medial entorhinal neurons: description and comparison with hippocampal place cells. J. Neurosci. 12, 1945–1963.
55. Samsonovich A and McNaughton BL (1997). Path integration and cognitive mapping in a continuous attractor neural network model. J. Neurosci. 17, 5900–5920.
56. Sargolini F, Fyhn M, Hafting T, McNaughton BL, Witter MP, Moser M-B and Moser EI (2006). Conjunctive representation of position, direction, and velocity in entorhinal cortex. Science 312, 758–762.
57. Savelli F, Yoganarasimha D and Knierim JJ (2008). Influence of boundary removal on the spatial representations of the medial entorhinal cortex. Hippocampus 18, 1270–1282.
58. Solstad T, Boccara CN, Kropff E, Moser M-B and Moser EI (2008). Representation of geometric borders in the entorhinal cortex. Science 322, 1865–1868.
59. Stensola H, Stensola T, Solstad T, Frøland K, Moser M-B and Moser EI (2012). The entorhinal grid map is discretized. Nature 492, 72–78.
60. Stensola T, Stensola H, Moser M-B and Moser EI (2015). Shearing-induced asymmetry in entorhinal grid cells. Nature 518, 207–212.
64. Tolman EC (1948). Cognitive maps in rats and men. Psychol. Rev. 55, 189–208.
66. Tsodyks M and Sejnowski T (1995). Associative memory and hippocampal place cells. Int. J. Neural Syst. 6 (Suppl.), 81–86 (1995).
69. Wei X-X, Prentice J and Balasubramanian V (2013). The sense of place: Grid cells in the brain and the transcendental number e. arXiv:1304.0031 [q-bio.NC].
72. Yartsev MM, Witter MP and Ulanovsky N (2011). Grid cells without theta oscillations in the entorhinal cortex of bats. Nature 479, 103–107.
