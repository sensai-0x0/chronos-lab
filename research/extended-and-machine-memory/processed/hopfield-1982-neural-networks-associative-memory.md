---
title: "Neural networks and physical systems with emergent collective computational abilities"
authors: ["John J. Hopfield"]
year: 1982
source_file: "raw/hopfield-1982-neural-networks-associative-memory.pdf"
source_text: "raw/hopfield-1982-neural-networks-associative-memory.md"
source_url: "https://doi.org/10.1073/pnas.79.8.2554"
type: "paper"
source_type: paper
tags: ["hopfield-network", "content-addressable-memory", "attractor-dynamics", "associative-memory", "hebbian-learning", "neural-networks"]
processed_date: "2026-12-08"
fidelity: full-text
category: extended-and-machine-memory
memory_dimensions: [machine, associative, content-addressable, reconstructive, semantic]
timescale: [milliseconds, seconds]
scale: [neural-system, artificial]
access: open-access
content: full-text
sha256: "7d1ccdc29ae1c55a29fbc27095101bd9acb56aba03be60ebd676208b0ccc0d38"
related: ["Hebbian learning", "attractor networks", "Hopfield Networks is All You Need (Ramsauer et al. 2020)", "2024 Nobel Prize in Physics", "pattern completion in hippocampal CA3"]
---

## Abstract

Computational properties of use to biological organisms or to the construction of computers can emerge as collective properties of systems having a large number of simple equivalent components (or neurons). The physical meaning of content-addressable memory is described by an appropriate phase space flow of the state of a system. A model of such a system is given, based on aspects of neurobiology but readily adapted to integrated circuits. The collective properties of this model produce a content-addressable memory which correctly yields an entire memory from any subpart of sufficient size. The algorithm for the time evolution of the state of the system is based on asynchronous parallel processing. Additional emergent collective properties include some capacity for generalization, familiarity recognition, categorization, error correction, and time sequence retention. The collective properties are only weakly sensitive to details of the modeling or the failure of individual devices.

## Summary

Published in PNAS 79(8):2554–2558, April 1982, doi:10.1073/pnas.79.8.2554 (also PMC346238).

**Question.** Are useful computational abilities — stable memories, categories, time-sequence memory — spontaneous collective properties of many interacting simple neurons, analogous to magnetic domains or vortices in physical systems, rather than products of planned circuitry?

**Content-addressable memory as phase-space flow.** A general content-addressable memory retrieves a whole item from partial or erroneous input (Hopfield's example: a reference recovered from "& Wannier, (1941)"). Any physical system whose dynamics flow toward locally stable points can serve: stored items are the stable points, a starting state near one represents partial knowledge, and the flow completes it.

**Model.** Two-state (McCulloch–Pitts style) neurons V_i ∈ {0,1} with connection strengths T_ij and thresholds update asynchronously and randomly in time. Memories are stored with a Hebbian-like rule summing outer products of stored states. For symmetric T_ij an energy function E decreases monotonically under the update, so the state flows to local minima, which are the stored memories. Random asymmetry acts roughly like a finite temperature.

**Results (simulation, N = 30 and N = 100).**
- About 0.15 N states can be stored simultaneously before recall errors become severe.
- Memories are retrieved from sufficiently large subparts; ambiguities are resolved statistically; some generalization and categorization emerge.
- Overloading beyond capacity makes all memories irretrievable unless there is a provision for forgetting; bounded (saturating) synaptic strengths provide such forgetting, so that recent memories are retained.
- Familiarity can be read out even under heavy overload (N = 100, n = 500, where no stored state was stable): familiar and unfamiliar inputs were usually distinguishable by the initial processing rate, which was faster for unfamiliar states.
- Non-symmetric terms allow short time sequences, but sequences longer than four states could not be generated reliably.

**Discussion.** The properties follow from the flow in phase space and are robust to modelling details and device failure, suggesting they would persist with more biological detail; the model could be implemented in integrated-circuit hardware.

**Why it matters for the Atlas.** Recall as attractor dynamics and pattern completion: the hinge between neuroscience and machine memory, and the ancestor of attention-as-associative-memory (see Ramsauer et al. 2020). The raw note records that Hopfield shared the 2024 Nobel Prize in Physics for this line of work.

## Citations

1. Willows, A. O. D., Dorsett, D. A. & Hoyle, G. (1973) J. Neurobiol 4, 207-237, 255-285.
2. Kristan, W. B. (1980) in Information Processing in the Nervous System, eds. Pinsker, H. M. & Willis, W. D. (Raven, New York), 241-261.
3. Knight, B. W. (1975) Lect. Math. Life Sci. 5, 111-144.
4. Smith, D. R. & Davidson, C. H. (1962) J. Assoc. Comput. Mach. 9, 268-279.
5. Harmon, L. D. (1964) in Neural Theory and Modeling, ed. Reiss, R. F. (Stanford Univ. Press, Stanford, CA), pp. 23-24.
6. Amari, S.-I. (1977) Bio. Cybern. 26, 175-185.
7. Amari, S.-I. & Akikazu, T. (1978) Biol Cybern. 29, 127-136.
8. Little, W. A. (1974) Math. Biosci. 19, 101-120.
9. Marr, J. (1969) J. Physiol 202, 437-470.
10. Kohonen, T. (1980) Content Addressable Memories (Springer, New York).
11. Palm, G. (1980) Biol Cybern. 36, 19-31.
12. McCulloch, W. S. & Pitts, W. (1943) Bull. Math Biophys. 5, 115-133.
13. Minsky, M. & Papert, S. (1969) Perceptrons: An Introduction to Computational Geometry (MIT Press, Cambridge, MA).
14. Rosenblatt, F. (1962) Principles of Perceptrons (Spartan, Washington, DC).
15. Cooper, L. N. (1973) in Proceedings of the Nobel Symposium on Collective Properties of Physical Systems, eds. Lundqvist, B. & Lundqvist, S. (Academic, New York), 252-264.
16. Cooper, L. N., Liberman, F. & Oja, E. (1979) Biol Cybern. 33, 9-28.
17. Longuet-Higgins, J. C. (1968) Proc. Roy. Soc. London Ser. B 171, 327-334.
18. Longuet-Higgins, J. C. (1968) Nature (London) 217, 104-105.
19. Kohonen, T. (1977) Associative Memory-A System-Theoretic Approach (Springer, New York).
20. Willwacher, G. (1976) Biol Cybern. 24, 181-198.
21. Anderson, J. A. (1977) Psych. Rev. 84, 413-451.
22. Perkel, D. H. & Bullock, T. H. (1969) Neurosci. Res. Symp. Summ. 3, 405-527.
23. John, E. R. (1972) Science 177, 850-864.
24. Roney, K. J., Scheibel, A. B. & Shaw, G. L. (1979) Brain Res. Rev. 1, 225-271.
25. Little, W. A. & Shaw, G. L. (1978) Math. Biosci. 39, 281-289.
26. Shaw, G. L. & Roney, K. J. (1979) Phys. Rev. Lett. 74, 146-150.
27. Hebb, D. O. (1949) The Organization of Behavior (Wiley, New York).
28. Eccles, J. G. (1953) The Neurophysiological Basis of Mind (Clarendon, Oxford).
29. Kirkpatrick, S. & Sherrington, D. (1978) Phys. Rev. 17, 4384-4403.
30. Mountcastle, V. B. (1978) in The Mindful Brain, eds. Edelman, G. M. & Mountcastle, V. B. (MIT Press, Cambridge, MA), pp. 36-41.
31. Goldman, P. S. & Nauta, W. J. H. (1977) Brain Res. 122, 393-413.
32. Kandel, E. R. (1979) Sci. Am. 241, 61-70.

(Reference list transcribed from a PDF text extraction; minor OCR artefacts in the source text, e.g. "BulL", were normalised.)
