---
schema_version: 1.0.0
kind: processed-source
id: metacogna-daily-work-2026-12-05/05-sentinel/tickets/SEN-001-Sentinel-Build-Ticket.md
title: SEN-001 | Prove One Sentinel Detection with a Reproducible Replay
collection: metacogna-daily-work-2026-12-05
source_path: data/metacogna-2027/media/Metacogna_Daily_Work_2026-12-05.zip
archive_member: 05-sentinel/tickets/SEN-001-Sentinel-Build-Ticket.md
sha256: 550d070c0b91db867eeda99e2fa56b00ee766cc69a1c1544f7e7ed65924d74ee
size_bytes: 5376
media_type: text/markdown
artifact_type: ticket
manifest_verified: true
extraction: 
  method: read
  status: ok
  chars: 5363
classification_method: rules:taxonomy-v1
processed_at: 2026-12-07T20:14:05.332Z
review_by: 2027-03-07
topics: 
  - sentinel
subtopics: 
  - cybersecurity
  - detection
memory_strata: 
  - decision
  - epistemic
  - methodological
  - predictive
memory_types: 
  - procedural
  - prospective
domains: 
  - analytical
  - epistemic
---

# SEN-001 | Prove One Sentinel Detection with a Reproducible Replay

> Derived artifact. Source `data/metacogna-2027/media/Metacogna_Daily_Work_2026-12-05.zip` → `05-sentinel/tickets/SEN-001-Sentinel-Build-Ticket.md` (sha256 `550d070c0b91…`).
> Classification is heuristic (`rules:taxonomy-v1`) — verify before promoting into `memory/`.

## Extracted text

# SEN-001 | Prove One Sentinel Detection with a Reproducible Replay

**Status:** Ready for implementation. Not implemented or measured. **Priority:** P0 for the analyst triage demo. **Timebox:** one sprint. **Suggested owner:** detection engineer; independent verification by a detection auditor.

## Outcome
Replay one labelled synthetic network event and one matched benign control through a real, deterministic S0 path. Demonstrate that the expected High incident is forwarded with inspectable evidence and the similar benign connection is not. Deliver a reproducible scorecard, not a dashboard.

## Current state (5 December 2026)
`develop` reports that the canonical model, first-cut normaliser, pipeline P1, eight checked rule definitions and E0 evaluator are built. The S0 rule engine is still planned (Plan 0007 P2–P3). The CI golden bundle verifies the evaluator, not runtime detection. The fingerprint coverage file maps an existing positive fixture to `fp-c2-indicator-ip` and shows no matching negative. Use that one rule with its existing High floor. [Develop status](https://github.com/sensai-0x0/sentinel-cyber/blob/develop/README.md#status-honest) · [Coverage](https://github.com/sensai-0x0/sentinel-cyber/blob/develop/fingerprints/coverage.json) · [Evaluator CLI](https://github.com/sensai-0x0/sentinel-cyber/blob/develop/crates/sentinel-eval/src/main.rs).

## Implementation
- [ ] **Pin inputs.** Record the branch commit, rule version/hash and fixture hashes. Run the existing evaluator self-test unchanged. Reuse the existing committed synthetic positive as replay input. Add a schema-valid benign control matching event class, protocol, timing shape and endpoint role, but with a different synthetic destination not listed in the pinned local indicator feed. Assign distinct stable event IDs. Add a narrow evaluator-only manifest for this pair, with one expected High case, its required evidence references and the benign control. Keep the repository's original golden scenario unchanged.
- [ ] **Build the smallest real execution path.** Read static canonical OCSF input and a separate synthetic STIX indicator list. Evaluate only `fp-c2-indicator-ip` through the smallest eligible S0 component, reusing validation, canonical models and ID helpers. The matcher has no access to coverage mappings or eval labels. Emit a schema-valid High incident bundle on match, with rule/version, event ID and relevant indicator/technique references. Do not forward a non-match. Deduplicate on stable identities; malformed input or invalid rules must fail visibly through the supported error path. If starting from canonical fixtures, state that normalisation was bypassed.
- [ ] **Make verification repeatable.** Provide one documented offline replay command and run it twice on pinned inputs. Test duplicate delivery and an invalid-input case. Score actual replay output, never a prewritten prediction. Validate and score using the current CLI, and run the repository’s existing verification script with its supported setup.
- [ ] **Hand off proof.** Independent reviewer reruns from a clean checkout and records commit, fixture/rule hashes, command, exit status and output digests. Supply the score JSON and a filled scorecard with denominators.

```bash
cargo run -q -p sentinel-eval -- validate <predictions.ndjson>
cargo run -q -p sentinel-eval -- score --scenarios <eval-only-scenario-root> --predictions <predictions.ndjson> --out <score.json>
```

Add `--baseline <baseline.json>` only when a comparable measured High-precision baseline exists. The review-queue comparison below is not that baseline.

## Acceptance
1. Exactly **1/1 expected High case detected** and **0/1 benign controls forwarded at High or Critical**. No extra High/Critical bundles. Fail if predictions are empty, even if the scorer returns zero.
2. Required evidence references resolve; no out-of-scope events are bundled. Completeness, integrity, benign-leakage, and existing CI/golden checks pass. Critical recall is **not exercised** by a High-only slice. Mark High-precision no-regression N/A without a valid baseline.
3. Repeating the pinned run yields equivalent canonical bundles and scores. A duplicate event yields the same single incident ID. Invalid input triggers a visible error. Runtime cannot read evaluator-only labels.

## Demo Scorecard (fill after verification)

| Measure | Unfiltered candidate review, same fixtures | Sentinel S0 |
|---|---|---|
| Cases shown for review | TBD | TBD |
| Labelled positive retained | TBD / 1 | TBD / 1 |
| Benign control shown | TBD / 1 | TBD / 1 |
| Evidence complete and links resolve | N/A if raw only | TBD |
| Analyst time to disposition | Unmeasured unless independently timed | Unmeasured unless independently timed |

Compare with a queue that displays each fixture candidate. Do not present that as Wazuh/OpenSearch performance or make a general claim from two events. External-facing title: **Analyst triage demo**. Optional pilot question: “What evidence would a managed security provider need before trying this on one client’s alert queue?”

**Out of scope:** seven-day replay, scans or exploitation, live collectors, production connectors, customer data, a general rule engine, sequence rules, ML/LLM cascade, dashboard, automated response and outbound contact. A green result proves only the selected slice.
