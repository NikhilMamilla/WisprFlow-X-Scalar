# Documentation index

Start here if you are reading this repository as a reviewer, judge or new
contributor. Everything in this folder is either current, a research record, or a
historical engineering log — this page says which is which, so nothing here is
mistaken for a description of the shipping product.

## Read these first (current, kept in sync with the code)

| Document | What it covers |
| --- | --- |
| [`../README.md`](../README.md) | what Haq Bolo is, the user journey, the stack, how to run and test it |
| [`SUBMISSION.md`](SUBMISSION.md) | the judge-facing brief: problem, innovation, engineering depth, transparency, four-minute demo, limitations |
| [`ARCHITECTURE.md`](ARCHITECTURE.md) | data model, dialog state machine, rule engine, matching, speech lifecycle, diagrams |
| [`TESTING.md`](TESTING.md) | the four test layers, what each one can and cannot prove, the exact commands |
| [`MANUAL_TESTS.md`](MANUAL_TESTS.md) | the human script for real-device microphone checks, and what has not been checked yet |
| [`VOICE_FINDINGS.md`](VOICE_FINDINGS.md) | what the Web Speech API actually does per browser, and the acceptance rule we settled on |
| [`UI_GUIDELINES.md`](UI_GUIDELINES.md) | type scale, touch targets, contrast, layout rules, the widths that were checked |
| [`../DECISIONS.md`](../DECISIONS.md) | why the non-obvious choices are the way they are (modes, confidence, languages, prerequisites) |

## Research records (provenance for the scheme catalogue)

`RESEARCH_*.md` document how each scheme's rules, documents and source URLs were
verified, which sources disagreed, and what remains unresolved. They are the
evidence behind `data/schemes.json` and its `verification` block — read them when
questioning a rule, not for product behaviour.

## Historical engineering logs (do not read as product documentation)

`M9_*.md`, `M10_*.md`, `CITIZEN_*.md`, `EVIDENCE_CLOSURE_M9_9.md`, `../PLAN.md` and
`../PROJECT_MASTER_PLAN.md` are the milestone-by-milestone record of how the project
was built. Two things to keep in mind:

- Some of them describe modules that exist, are tested, and are **not wired into the
  shipping flow** — `src/core/journey.ts` (multi-session orchestration) and
  `src/core/citizen.ts` (a richer English-only explanation layer). See
  `../DECISIONS.md` for why, and `ARCHITECTURE.md` for what actually runs.
- They were written at their own point in time. Where a number or a screen differs
  from the current code, the code and the current documents above win.
