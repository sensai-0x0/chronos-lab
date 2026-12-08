---
title: "Hopfield Networks is All You Need"
authors: ["Hubert Ramsauer", "Bernhard Schäfl", "Johannes Lehner", "Philipp Seidl", "Michael Widrich", "Thomas Adler", "Lukas Gruber", "Markus Holzleitner", "Milena Pavlović", "Geir Kjetil Sandve", "Victor Greiff", "David Kreil", "Michael Kopp", "Günter Klambauer", "Johannes Brandstetter", "Sepp Hochreiter"]
year: 2020
source_file: "raw/ramsauer-2020-hopfield-networks-all-you-need.pdf"
source_text: "raw/ramsauer-2020-hopfield-networks-all-you-need.md"
source_url: "https://arxiv.org/abs/2008.02217"
type: "paper"
source_type: paper
tags: ["modern-hopfield-networks", "associative-memory", "attention", "transformers", "energy-based-models", "content-addressable-memory", "multiple-instance-learning"]
processed_date: "2026-12-08"
fidelity: full-text
category: extended-and-machine-memory
memory_dimensions: [machine, associative, content-addressable, semantic, working]
timescale: [milliseconds]
scale: [artificial]
access: open-access
content: full-text
sha256: "48cecc1d10cea553538fe8d1e2f1bf7378bed6b1233b2857384f5081ac2f7579"
related: ["Hopfield 1982", "Krotov & Hopfield 2016 dense associative memory", "transformer self-attention (Vaswani et al. 2017)", "pattern completion", "2024 Nobel Prize in Physics"]
---

## Abstract

We introduce a modern Hopfield network with continuous states and a corresponding update rule. The new Hopfield network can store exponentially (with the dimension of the associative space) many patterns, retrieves the pattern with one update, and has exponentially small retrieval errors. It has three types of energy minima (fixed points of the update): (1) global fixed point averaging over all patterns, (2) metastable states averaging over a subset of patterns, and (3) fixed points which store a single pattern. The new update rule is equivalent to the attention mechanism used in transformers. This equivalence enables a characterization of the heads of transformer models. These heads perform in the first layers preferably global averaging and in higher layers partial averaging via metastable states. The new modern Hopfield network can be integrated into deep learning architectures as layers to allow the storage of and access to raw input data, intermediate results, or learned prototypes. These Hopfield layers enable new ways of deep learning, beyond fully-connected, convolutional, or recurrent networks, and provide pooling, memory, association, and attention mechanisms. We demonstrate the broad applicability of the Hopfield layers across various domains. Hopfield layers improved state-of-the-art on three out of four considered multiple instance learning problems as well as on immune repertoire classification with several hundreds of thousands of instances. On the UCI benchmark collections of small classification tasks, where deep learning methods typically struggle, Hopfield layers yielded a new state-of-the-art when compared to different machine learning methods. Finally, Hopfield layers achieved state-of-the-art on two drug design datasets. The implementation is available at: https://github.com/ml-jku/hopfield-layers

## Summary

Source text is arXiv:2008.02217v3 (28 Apr 2021); the raw file notes publication at ICLR 2021. The main paper is about 10 pages; the remainder is a long mathematical appendix (proofs, transformer analysis, experiment details, PyTorch implementation).

**Problem.** Deep learning has sought memory mechanisms beyond RNNs (fast weights, neural Turing machines, memory networks, transformers). Classical binary Hopfield networks (Hopfield 1982) are associative memories, but their capacity is limited: roughly d uncorrelated patterns, about 0.138d with small errors. Dense associative memories (Krotov & Hopfield 2016) and exponential-interaction models (Demircigil et al. 2017, capacity 2^(d/2)) raised capacity but stay binary, so they cannot be trained by gradient descent inside deep networks.

**Method.** The authors generalise the Demircigil energy to continuous states: E = −lse(β, Xᵀξ) + ½ξᵀξ + β⁻¹ log N + ½M², with the update rule ξ_new = X softmax(β Xᵀ ξ). The update is a concave-convex procedure (CCCP) and is proven to converge globally to stationary points of the energy.

**Theoretical results.**
- Storage capacity exponential in the dimension d (Theorem 3).
- Well-separated patterns are retrieved after one update, with exponentially small retrieval error (Theorems 4–5).
- Three kinds of fixed point: a global fixed point averaging all patterns (no separation), metastable states averaging a subset of similar patterns, and fixed points near single patterns.

**Hopfield update = transformer attention.** Mapping stored and query patterns through learned projections and setting β = 1/√d_k turns the update into softmax(QKᵀ/√d_k)V, the transformer attention. Analysing pre-trained BERT heads by how many softmax values are needed to reach 0.90 mass, the authors find lower layers mostly average globally and middle and higher layers operate in large or small metastable states.

**Hopfield layers.** Three PyTorch layer types: `Hopfield` (associates two sets; with skip connections it is the transformer), `HopfieldPooling` (learned static queries pool a set, enabling multiple instance learning), and `HopfieldLayer` (memory filled with a training, reference or learned set, behaving like k-NN, SVM or learning vector quantization).

**Experiments.**
- Immune repertoire classification (DeepRC, about 300,000 instances per repertoire): AUC 0.832 ± 0.022 on real-world data, best on average across datasets.
- MIL benchmarks (Tiger, Fox, Elephant, UCSB breast cancer): new state-of-the-art on Tiger, Elephant and UCSB; not on Fox.
- 75 small UCI datasets: best average rank among compared methods, new state-of-the-art on 10 datasets; difference not significant against the top three runners-up (SVM, SNN, Random Forest).
- Drug design: state-of-the-art on SIDER (0.672 ± 0.019) and BACE (0.902 ± 0.023).

**Limitations noted in the source.** Global convergence guarantees energy convergence to stationary points (local minima or saddle points), not necessarily to a single fixed point; one-step retrieval requires well-separated patterns; gains over the strongest baselines on UCI were not statistically significant.

**Why it matters for the Atlas.** It shows every attention layer can be read as content-addressable associative retrieval, closing the loop from Hopfield's 1982 attractor memory (and hippocampal pattern completion) to large language models.

## Citations

truncated: 39 of ~110 (count approximate; reference list extracted from PDF text, selected for relevance).

1. Y. Abu-Mostafa and J.-M. StJacques. Information capacity of the Hopfield model. IEEE Transactions on Information Theory, 31, 1985. doi: 10.1109/tit.1985.1057069.
2. S. Andrews, I. Tsochantaridis, and T. Hofmann. Support vector machines for multiple-instance learning. In S. Becker, S. Thrun, and K. Obermayer (eds.), Advances in Neural Information Processing Systems 15, pp. 577–584. MIT Press, 2003.
3. D. Bahdanau, K. Cho, and Y. Bengio. Neural machine translation by jointly learning to align and translate. ArXiv, 1409.0473, 2014. appeared in ICRL 2015.
4. A. Banino, A. P. Badia, R. Köster, M. J. Chadwick, V. Zambaldi, D. Hassabis, C. Barry, M. Botvinick, D. Kumaran, and C. Blundell. MEMO: a deep network for flexible combination of episodic memories. ArXiv, 2001.10913, 2020.
5. A. Barra, M. Beccaria, and A. Fachechi. A new mechanical approach to handle generalized Hopfield neural networks. Neural Networks, 106:205–222, 2018. doi: 10.1016/j.neunet.2018.07.010.
6. J. Bruck and V. P. Roychowdhury. On the number of spurious memories in the Hopfield model. IEEE Transactions on Information Theory, 36(2):393–397, 1990.
7. K. Cho, B. vanMerriënboer, C. Gulcehre, D. Bahdanau, F. Bougares, H. Schwenk, and Y. Bengio. Learning phrase representations using RNN encoder–decoder for statistical machine translation. In Proceedings of the Conference on Empirical Methods in Natural Language Processing (EMNLP), pp. 1724–1734. Association for Computational Linguistics, 2014. doi: 10.3115/v1/D14-1179.
8. A. Crisanti, D. J. Amit, and H. Gutfreund. Saturation level of the Hopfield model for neural network. Europhysics Letters (EPL), 2(4):337–341, 1986. doi: 10.1209/0295-5075/2/4/012.
9. I. Danihelka, G. Wayne, B. Uria, N. Kalchbrenner, and A. Graves. Associative long short-term memory. In M. F. Balcan and K. Q. Weinberger (eds.), Proceedings of The 33rd International Conference on Machine Learning, volume 48 of Proceedings of Machine Learning Research, pp. 1986–1994, New York, USA, 2016.
10. M. Demircigil, J. Heusel, M. Löwe, S. Upgang, and F. Vermet. On a model of associative memory with huge storage capacity. Journal of Statistical Physics, 168(2):288–299, 2017.
11. J. Devlin, M.-W. Chang, K. Lee, and K. Toutanova. BERT: pre-training of deep bidirectional transformers for language understanding. ArXiv, 1810.04805, 2018.
12. T. G. Dietterich, R. H. Lathrop, and T. Lozano-Pérez. Solving the multiple instance problem with axis-parallel rectangles. Artificial Intelligence, 89(1-2):31–71, 1997.
13. M. Fernández-Delgado, E. Cernadas, S. Barro, and D. Amorim. Do we need hundreds of classifiers to solve real world classification problems? The Journal of Machine Learning Research, 15(1): 3133–3181, 2014. V. Folli, M. Leonetti, and G. Ruocco. On the maximum storage capacity of the Hopfield model. Frontiers in Computational Neuroscience, 10(144), 2017. doi: 10.3389/fncom.2016.00144.
14. A. Graves, G. Wayne, and I. Danihelka. Neural turing machines. ArXiv, 1410.5401, 2014.
15. J. Hertz, A. Krogh, and R. G. Palmer. Introduction to the Theory of Neural Computation. Addison- Wesley Longman Publishing Co., Inc., Redwood City, CA, 1991. ISBN 0201503956.
16. S. Hochreiter and J. Schmidhuber. Long short-term memory. Neural Comput., 9(8):1735–1780, 1997.
17. J. J. Hopfield. Neural networks and physical systems with emergent collective computational abilities. Proceedings of the National Academy of Sciences, 79(8):2554–2558, 1982.
18. J. J. Hopfield. Neurons with graded response have collective computational properties like those of two-state neurons. Proceedings of the National Academy of Sciences, 81(10):3088–3092, 1984. doi: 10.1073/pnas.81.10.3088.
19. M. Ilse, J. M. Tomczak, and M. Welling. Attention-based deep multiple instance learning. Interna- tional Conference on Machine Learning (ICML), pp. 3376–3391, 2018.
20. M. Kandemir, C. Zhang, and F. A. Hamprecht. Empowering multiple instance histopathology cancer diagnosis by cell graphs. In International Conference on Medical Image Computing and Computer-Assisted Intervention, pp. 228–235. Springer, 2014.
21. G. Klambauer, T. Unterthiner, A. Mayr, and S. Hochreiter. Self-normalizing neural networks. In Advances in Neural Information Processing Systems, pp. 971–980, 2017a.
22. P. Koiran. Dynamics of discrete time, continuous state Hopfield networks. Neural Computation, 6(3): 459–468, 1994. doi: 10.1162/neco.1994.6.3.459.
23. D. Krotov and J. J. Hopfield. Dense associative memory for pattern recognition. In D. D. Lee, M. Sugiyama, U. V. Luxburg, I. Guyon, and R. Garnett (eds.), Advances in Neural Information Processing Systems, pp. 1172–1180. Curran Associates, Inc., 2016.
24. D. Krotov and J. J. Hopfield. Dense associative memory is robust to adversarial inputs. Neural Computation, 30(12):3151–3167, 2018.
25. D. Krotov and J. J. Hopfield. Large associative memory problem in neurobiology and machine learning. ArXiv, 2008.06996, 2020.
26. C. Mazza. On the storage capacity of nonlinear neural networks. Neural Networks, 10(4):593–597, 1997. doi: 10.1016/S0893-6080(97)00017-8.
27. R. J. McEliece, E. C. Posner, E. R. Rodemich, and S. S. Venkatesh. The capacity of the Hopfield associative memory. IEEE Trans. Inf. Theor., 33(4):461–482, 1987. doi: 10.1109/TIT.1987. 1057328.
28. I. Schlag and J. Schmidhuber. Learning to reason with third order tensor products. In S. Bengio, H. Wallach, H. Larochelle, K. Grauman, N. Cesa-Bianchi, and R. Garnett (eds.), Advances in Neural Information Processing Systems 31, pp. 9981–9993. Curran Associates, Inc., 2018.
29. I. Schlag, P. Smolensky, R. Fernandez, N. Jojic, J. Schmidhuber, and J. Gao. Enhancing the transformer with explicit relational encoding for math problem solving. arXiv, 1910.06611, 2019.
30. I. Schlag, K. Irie, and J. Schmidhuber. Linear transformers are secretly fast weight memory systems. arXiv, 2102.11174, 2021.
31. J. Schmidhuber. Learning to control fast-weight memories: An alternative to dynamic recurrent networks. In Neural Computations, Volume: 4, Issue: 1, pp. 131 – 139. MIT Press, 1992.
32. S. Sukhbaatar, A. Szlam, J. Weston, and R. Fergus. End-to-end memory networks. In C. Cortes, N. D. Lawrence, D. D. Lee, M. Sugiyama, and R. Garnett (eds.), Advances in Neural Information Processing Systems 28, pp. 2440–2448. Curran Associates, Inc., 2015a.
33. F. Tanaka and S. F. Edwards. Analytic theory of the ground state properties of a spin glass. I. Ising spin glass. Journal of Physics F: Metal Physics, 10(12):2769–2778, 1980. doi: 10.1088/0305-4608/10/ 12/017.
34. J. J. Torres, L. Pantic, and Hilbert H. J. Kappen. Storage capacity of attractor neural networks with depressing synapses. Phys. Rev. E, 66:061910, 2002. doi: 10.1103/PhysRevE.66.061910.
35. A. Vaswani, N. Shazeer, N. Parmar, J. Uszkoreit, L. Jones, A. N. Gomez, L. Kaiser, and I. Polosukhin. Attention is all you need. In I. Guyon, U. V. Luxburg, S. Bengio, H. Wallach, R. Fergus, S. Vishwanathan, and R. Garnett (eds.), Advances in Neural Information Processing Systems 30, pp. 5998–6008. Curran Associates, Inc., 2017a.
36. J. Weston, S. Chopra, and A. Bordes. Memory networks. ArXiv, 1410.3916, 2014.
37. M. Widrich, B. Schäfl, M. Pavlović, H. Ramsauer, L. Gruber, M. Holzleitner, J. Brandstetter, G. K. Sandve, V. Greiff, S. Hochreiter, and G. Klambauer. Modern Hopfield networks and attention for immune repertoire classification. In Advances in Neural Information Processing Systems. Curran Associates, Inc., 2020b.
38. T. Wolf, L. Debut, V. Sanh, J. Chaumond, C. Delangue, A. Moi, P. Cistac, T. Rault, R. Louf, M. Funtowicz, and J. Brew. HuggingFace’s transformers: State-of-the-art natural language processing. ArXiv, 1910.03771, 2019.
39. A. L. Yuille and A. Rangarajan. The concave-convex procedure (CCCP). In T. G. Dietterich, S. Becker, and Z. Ghahramani (eds.), Advances in Neural Information Processing Systems 14, pp. 1033–1040. MIT Press, 2002.
