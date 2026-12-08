---
title: "Replication and Analysis of Ebbinghaus' Forgetting Curve"
authors: ["Jaap M. J. Murre", "Joeri Dros"]
year: 2015
source_file: "raw/murre-dros-2015-ebbinghaus-replication.pdf"
source_text: "raw/murre-dros-2015-ebbinghaus-replication.md"
source_url: "https://doi.org/10.1371/journal.pone.0120644"
type: "paper"
source_type: "paper"
tags: ["forgetting curve", "Ebbinghaus", "replication", "method of savings", "nonsense syllables", "serial position", "power law", "curve fitting", "Memory Chain Model", "consolidation", "sleep", "single-subject design"]
processed_date: "2026-12-08"
fidelity: "full-text"
category: "forgetting"
memory_dimensions: ["forgetting", "consolidation"]
timescale: ["minutes", "hours", "days", "weeks"]
scale: ["individual"]
access: "open-access"
content: "full-text"
sha256: "2407f0f32f73ae944fd57736d6f825b787719f3c0fd6487f07392833ceee9120"
related: ["Ebbinghaus 1885", "method of savings", "power-law forgetting", "sleep and consolidation", "replication"]
---

## Abstract

We present a successful replication of Ebbinghaus’ classic forgetting curve from 1880 based on the method of savings. One subject spent 70 hours learning lists and relearning them after 20 min, 1 hour, 9 hours, 1 day, 2 days, or 31 days. The results are similar to Ebbinghaus' original data. We analyze the effects of serial position on forgetting and investigate what mathematical equations present a good fit to the Ebbinghaus forgetting curve and its replications. We conclude that the Ebbinghaus forgetting curve has indeed been replicated and that it is not completely smooth but most probably shows a jump upwards starting at the 24 hour data point.

## Summary

**Venue.** PLoS ONE 10(7): e0120644, published 6 July 2015. doi:10.1371/journal.pone.0120644. CC BY. Data are on OSF (osf.io/6kfrp). The raw .md is a pdftotext extraction of the PDF. Tables 2, 3 and 5 were garbled in that extraction, so their values below were checked against the PDF.

**Problem.** Ebbinghaus's 1880/1885 forgetting curve, measured with the method of savings on himself as the only subject, is a textbook result but had rarely been replicated faithfully. Early replications (Radossawljewitsch 1907, Finkenbinder 1913) used much slower presentation (about 2 s per syllable against Ebbinghaus's 0.4 s) and differed in other design details. The authors also wanted to know how serial position affects forgetting, how savings relates to percent-correct, what role interference or fatigue plays, and which equation best describes the curve. They give special attention to a little-known German replication by Heller, Mack & Seitz (1991; subjects "Mack" and "Seitz"), which they followed wherever Ebbinghaus's texts were unclear.

**Method.**
- *Design.* A single subject (co-author J. Dros, 22, male, native Dutch speaker), making this the first non-German replication. 70 lists, each of 8 rows of 13 Dutch-phonotactic CVC nonsense syllables. Syllables with too much Dutch meaning were removed.
- *Learning.* Each row was learned to one correct reproduction, spoken at 150 beats/min, with 15 s pauses between rows. A practice phase (Nov 2011) came first, then the experimental phase (1 Dec 2011–13 Feb 2012, about 70 hours).
- *Retention intervals.* 20 min, 1 h, 9 h, 1 day, 2 days, 6 days and 31 days, with 10 lists per interval (9 for 9 h). The abstract's list of intervals leaves out 6 days, but the Methods include it.
- *Measures.* Savings is the proportion of original learning time saved at relearning. As a new addition, first-attempt recall at relearning was voice-recorded and scored for serial-position analysis.
- *Deviations from Ebbinghaus.* Fewer replications per interval, no fixed time of day, Dutch materials, a younger subject, an unknown original schedule for the longer intervals, and the 31-day lists learned early in the study because of time limits.

**Key results.**
- *Initial learning was equivalent across intervals* (ANOVA F(6,69)=0.691, p=0.658).
- *Savings (Table 3, values checked against the PDF):*

  | Interval | Ebbinghaus | Mack | Seitz | Dros |
  |---|---|---|---|---|
  | 20 min | 0.582 | 0.544 | 0.442 | 0.472 |
  | 1 hour | 0.442 | 0.432 | 0.325 | 0.373 |
  | 9 hours | 0.358 | 0.285 | 0.270 | 0.276 |
  | 1 day | 0.337 | 0.316 | 0.270 | 0.317 |
  | 2 days | 0.278 | 0.365 | 0.286 | 0.230 |
  | 6 days | 0.254 | 0.309 | 0.205 | 0.168 |
  | 31 days | 0.211 | 0.258 | 0.201 | 0.041 |

  Once normalised, the four curves closely resemble each other. The main exception is Dros's very low 31-day savings. Correcting for the steady rise in learning time over the study (+2.67 s per list per day, R² = 56%) lifts it only to 0.137. Possible reasons the authors give: more long-term forgetting in this subject, massed early learning of those lists, or more intervening lists. The number of intervening lists (23–33) explained only about 8% of the variance.
- *Serial position.* Clear primacy and recency effects. Positions 1–2 and 11–13 showed almost no forgetting, while the middle positions (3–10) lost the most. Recall-based forgetting is much shallower than savings-based forgetting. The authors conclude the classic curve averages over items learned to very different degrees, which may partly explain its shape.
- *Curve fitting (by AIC).* Re-fitting Ebbinghaus's 1880 double-power equation recovered parameters close to his hand-computed ones (0.523/0.101 against 0.51/0.099), and both of his equations fit his own data extremely well. They fit the Mack and Dros data less well. A simple power function fits adequately, but the authors warn that power laws can appear artificially when data are averaged over subjects or items. A sum of two exponentials fits equally well. The authors' **Memory Chain Model** (MCM) gives that same summed-exponential fit with interpretable parameters: decay in Store 1 (e.g. hippocampus), consolidation into Store 2 (e.g. neocortex), and slower decay there. Averaged across the four datasets, MCM was about 1.5 AIC better than the power function and 0.5 better than Ebbinghaus's equations. Neither gap reaches the conventional "meaningful" threshold of 2. The MCM fit Ebbinghaus's own data much worse.
- *The 24-hour jump.* In all four datasets, savings at 1 and/or 2 days sit above the fitted curves. Ebbinghaus noticed this and replicated the 24-h point himself. Jenkins & Dallenbach (1924) attributed it to sleep. Adding a constant "boost" for intervals of 1 day or more to the power function improved the average AIC from −22 to −23.6, which the authors call a trend. The boost was 0.030 for Ebbinghaus, 0.131 for Mack, 0.063 for Seitz and about 0.011 for Dros, whose fit was probably distorted by the low 31-day point.

**Conclusions.** The replication succeeded. The classic curve is probably not completely smooth but jumps upward at about 1 day. This fits sleep-and-memory research, but the authors say the sleep explanation is not established for this paradigm and needs further experiments. They also present savings as an early form of implicit-memory measurement.

**Limitations (as stated).** One subject. Only 10 lists per interval. Time of day was not controlled. The 31-day lists were all learned early (massed). Ebbinghaus's exact schedule for the longer intervals is unknown, so interference cannot be compared. In this design, list number and time are confounded.

**Why it matters.** It shows that the founding forgetting curve still holds 130 years later in a different language. It compares rival mathematical forms on equal terms and links the curve's shape to consolidation and sleep.

## Citations

Complete reference list (58 of 58), verbatim from the source. Line breaks and page running headers from the PDF extraction were removed, and one end-of-line hyphenation was restored from the PDF. Original typos ("Rembering") and the duplicate entries 12/13 are kept as published.

1. Anderson JR, Schooler LJ (1991) Reflections of the environment in memory. Psychological Science 2: 396–408.
2. Rubin DC, Wenzel AE (1996) One hundred years of forgetting: A quantitative description of retention. Psychological Review 103: 734–760.
3. Wixted JT, Carpenter SK (2007) The Wickelgren Power Law and the Ebbinghaus Savings Function. Psychological Science 18: 133–134. PMID: 17425533
4. Wixted JT, Ebbesen EB (1991) On the form of forgetting. Psychological Science 2: 409–415.
5. Bartlett FC (1932) Rembering. Cambridge: Cambridge University Press.
6. Bergman ET, Roediger HL (1999) Can Bartlett’s repeated reproduction experiments be replicated? Memory & Cognition 27: 937–947.
7. Wynn VE, Logie RH (1998) The veracity of long-term memories—did Bartlett get it right? Applied Cognitive Psychology 12: 1–20.
8. Ebbinghaus H (1880) Urmanuskript "Ueber das Gedächtniß". Passau: Passavia Universitätsverlag.
9. Ebbinghaus H (1885) Über das Gedächtnis. Leipzig: Dunker.
10. Sehulster JA (1989) Content and temporal structure of autobiographical knowledge: remembering twenty-five seasons at the Metropolitan Opera. Memory & Cognition 17: 590–606.
11. Linton M (1975) Memory for real-world events. In: Norman DA, Rumelhart DE, editors. Explorations in cognition. San Francisco: Freeman. pp. 376–404.
12. Wagenaar WA (1986) My memory: a study of autobiographical memory over six years. Cognitive Psychology 18: 225–252.
13. Wagenaar WA (1986) My memory: A study of autobiographical memory over six years. Cognitive psychology 18: 225–252.
14. Luria AR (1968) The mind of a mnemonist. New York: Basic Books.
15. Parker ES, Cahill L, McGaugh JL (2006) A case of unusual autobiographical remembering. Neurocase 12: 35–49. PMID: 16517514
16. Radossawljewitsch PR (1907) Das Behalten und Vergessen bei Kindern und Erwachsenen nach experimentellen Untersuchungen [An experimental investigation of the retention and forgetting among children and adults]. Leipzig: Nemnich.
17. Finkenbinder EO (1913) The curve of forgetting. The American Journal of Psychology 24: 8–32.
18. Müller GE, Pilzecker A (1900) Experimentelle beiträge zur lehre vom gedächtnis. Zeitschrift für Psychologie 1: 1–300.
19. Müller GE, Schumann F (1894) Experimentelle beiträge zur untersuchung des gedächtnisses. Zeitschrift für Psychologie 5: 81–190, 257–332.
20. Ebbinghaus H (1913/1885) Memory: A contribution to experimental psychology. Ruger HA, Bussenius CE, translator. New York: Teachers College, Columbia University.
21. Heller O, Mack W, Seitz J (1991) Replikation der Ebbinghaus’schen Vergessenskurve mit der Ersparnis-methode: "Das Behalten und Vergessen als Function der Zeit". Zeitschrift für Psychologie 199: 3–18.
22. Krueger WCF (1929) The effect of overlearning on retention. Journal of Experimental Psychology 12: 71–78.
23. Burtt HE, Dobell EM (1925) The curve of forgetting for advertising material. Journal of Applied Psychology 9: 5–21.
24. Luh CW (1922) The conditions of retention. Psychological Monographs: General and Applied 31: i–87.
25. Ammons RB, Farr RG, Bloch E, Neumann E, Dey M, et al. (1958) Long-term retention of perceptual-motor skills. Journal of Experimental Psychology 55: 318–328. PMID: 13539312
26. Bahrick HP (1967) Relearning and the measurement of retention. Journal of Verbal Learning and Verbal Behavior 6: 89–94.
27. Nelson TO (1985) Ebbinghaus's contribution to the measurement of retention: Savings during relearning. Journal of Experimental Psychology: Learning, Memory, and Cognition 11: 472–479. PMID: 3160812
28. Hansen L, Umeda Y, McKinney M (2002) Savings in the relearning of second language vocabulary: The effects of time and proficiency. Language Learning 52: 653–678.
29. de Bot K, Martens V, Stoessel S (2004) Finding residual lexical knowledge: The 'Savings' approach to testing vocabulary. International Journal of Bilingualism 8: 373–382.
30. de Bot K, Stoessel S (2000) In search of yesterday's words: Reactivating a long-forgotten language. Applied Linguistics 21: 333–353.
31. Nelson TO (1978) Detecting small amounts of information in memory: Savings for nonrecognized items. Journal of Experimental Psychology: Human Learning and Memory 4: 453.
32. Nelson TO (1971) Savings and forgetting from long-term memory. Journal of Verbal Learning and Verbal Behavior 10: 568–576.
33. Groninger LK, Groninger LD (1980) A comparison of recognition and savings as retrieval measures: A reexamination. Bulletin of the Psychonomic Society 15: 263–266.
34. Wickelgren WA (1977) Learning and memory. Englewood Cliffs, NJ: Prentice-Hall.
35. Murre JMJ, Chessa AG (2011) Power laws from individual differences in learning and forgetting: Mathematical analyses. Psychonomic Bulletin & Review 18: 592–597.
36. Myung IJ, Kim C, Pitt MA (2000) Toward an explanation of the power law artifact: Insights from response surface analysis. Memory & Cognition 28: 832–840.
37. Anderson RB (2001) The power law as an emergent property. Memory & Cognition 7: 1061–1068.
38. Anderson RB, Tweney RD (1997) Artifactual power curves in forgetting. Memory & Cognition 25: 724–730.
39. Rubin DC, Hinton S, Wenzel AE (1999) The precise time course of retention. Journal of Experimental Psychology: Learning, Memory, and Cognition 25: 1161–1176.
40. Newell A, Rosenbloom PS (1981) Mechanisms of skill acquisition and the law of practice. In: Anderson JR, editor. Cognitive skills and their acquisition. Hillsdale, NJ: Lawrence Erlbaum.
41. Murre JMJ, Meeter M, Chessa AG (2007) Modeling amnesia: Connectionist and mathematical approaches. In: Wenger MJ, Schuster C, editors. Statistical and Process Models for Neuroscience and Aging. Mahwah, NJ: Lawrence Erlbaum. pp. 119–162.
42. Murre JMJ, Chessa AG, Meeter M (2013) A mathematical model of forgetting and amnesia. Frontiers in Psychology 4.
43. Chessa AG, Murre JMJ (2007) A neurocognitive model of advertisement content and brand name recall. Marketing Science 26: 130–141.
44. Squire LR, Cohen NJ, Nadel L (1984) The medial temporal region and memory consolidation: a new hypothesis. In: Weingarter H, Parker E, editors. Memory consolidation. Hillsdale, NJ: Lawrence Erlbaum. pp. 185–210.
45. Zola-Morgan S, Squire LR (1990) The primate hippocampal formation: Evidence for a time-limited role in memory storage. Science 250: 288–290. PMID: 2218534
46. Nadel L, Moscovitch M (1997) Memory consolidation, retrograde amnesia and the hippocampal complex. Current Opinion in Neurobiology 7: 217–227. PMID: 9142752
47. Nadel L, Samsonovitch A, Ryan L, Moscovitch M (2000) Multiple trace theory of human memory: Computational, neuroimaging and neuropsychological results. Hippocampus 10: 352–368. PMID: 10985275
48. Meeter M, Murre JMJ (2004) Consolidation of long-term memory: Evidence and alternatives. Psychological Bulletin 130: 843–857. PMID: 15535740
49. Burnham KP, Anderson DR (2004) Multimodel inference understanding AIC and BIC in model selection. Sociological methods & research 33: 261–304.
50. Jenkins JG, Dallenbach KM (1924) Obliviscence during sleep and waking. American Journal of Psychology 35: 605–612.
51. Mednick S, Nakayama K, Stickgold R (2003) Sleep-dependent learning: A nap is as good as a night. Nature Neuroscience 6: 697–698. PMID: 12819785
52. Stickgold R, Hobson JA, Fosse R, Fosse M (2001) Sleep, learning, and dreams: off-line memory reprocessing. Science 294: 1052–1057. PMID: 11691983
53. Stickgold R, James L, Hobson JA (2000) Visual discrimination learning requires sleep after training. Nature Neuroscience 3: 1237–1238. PMID: 11100141
54. Gais S, Lucas B, Born J (2006) Sleep after learning aids memory recall. Learning & Memory 13: 259–262.
55. Plihal W, Born J (1997) Effects of early and late nocturnal sleep on declarative and procedural memory. Journal of Cognitive Neuroscience 9: 534–547. doi: 10.1162/jocn.1997.9.4.534 PMID: 23968216
56. Rasch B, Büchel C, Gais S, Born J (2007) Odor cues during slow-wave sleep prompt declarative memory consolidation. Science 315: 1426–1429. PMID: 17347444
57. De Groot AMB (2011) Language and cognition in bilinguals and multilinguals: An introduction. New York-Hove: Psychology Press.
58. Akaike H (1998) Information Theory and an Extension of the Maximum Likelihood Principle. In: Parzen E, Tanabe K, Kitagawa G, editors. Selected Papers of Hirotugu Akaike: Springer New York. pp. 199–213.
