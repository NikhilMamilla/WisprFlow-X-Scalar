# Submission brief

Everything a judge, reviewer or organiser needs in one page: what Haq Bolo is, why it
matters, what is actually engineered, how to see it in four minutes, and what is
honestly not finished. Product detail lives in the [README](../README.md); this
document is the argument.

Round 2 · Scaler × Wispr Flow "India Runs on Voice" · Team Abhyudaya (Nikhil Mamilla,
Yagna Sri Hasa, Dubasi Mukundh).

---

## Abstract

India runs welfare through dozens of schemes whose eligibility rules are scattered
across department websites, PDFs and office counters, written in a register most
citizens never use. Haq Bolo is a voice-first (or type-first) scheme finder: a worker
picks a language and how they want to answer, describes their life in one sentence,
answers at most eight short follow-ups, and receives the schemes to chase first — with
the exact rule that matched or failed, the official source, and a printable list of
what to carry. Every eligibility decision is deterministic TypeScript over a
researched, versioned JSON catalogue. No language model decides whether anyone
qualifies.

## The problem

- **Discovery is the first barrier.** A street vendor does not know PM SVANidhi exists;
  nobody tells them at the market.
- **Eligibility is written as law, not as a question.** "Annual family income from all
  sources", "engaged in building or other construction work for 90 days or more" —
  these are decidable facts phrased in a register that assumes a literate English
  reader with time to read a PDF.
- **The cost of being wrong is a lost day.** A wasted trip to an office costs a daily
  wage, and most informal workers cannot spare it speculatively.
- **Forms assume typing.** A large share of the target audience is more comfortable
  speaking than filling a text field in a second language.

## The solution

A four-screen conversation, available in हिन्दी, తెలుగు, Hinglish and English:

1. **Language** — nothing is spoken, no microphone is requested.
2. **Talk or Type** — an explicit choice on its own screen. Talk speaks each question
   and listens; Type never constructs a speech recognizer at all.
3. **Your story** — say (or write) what you do, who lives with you, what you earn.
4. **Follow-ups** — at most eight, one at a time, each answerable by a number, yes/no or
   a short phrase. Age and income are read back and confirmed. Anything not said stays
   unknown — never guessed.

Then **Results**: do this first · you qualify · unlocks after · maybe, more information
needed · not eligible right now — each with a plain-language reason — a **printable
sheet** of documents, and **Explore all 7 schemes**: the full catalogue with search,
filters, details and your own verdict marked on every scheme.

## What is genuinely engineered

This is the part that separates the project from a chatbot over a PDF.

| Layer | What it is | Why it is hard |
| --- | --- | --- |
| Research | `data/schemes.json` + `data/research/records.json`: each scheme's rules, documents, application steps, official source, verification status and a note where sources disagree | Every rule is traced to a source; unresearched fields are absent, not invented |
| Rule model | `age_min`, `age_max`, `income_max_monthly`, `occupation_in`, `urban_only`, `not`, `requires`, `only_if`, geography | Conditions compose; a prerequisite is a reference to another scheme, not a hardcoded string |
| Evaluation | `src/core/rules.ts` + `matcher.ts`: pure functions, no React, no network | Boundaries, missing data (`null` ≠ fail), prerequisite chains, state geography |
| Statuses | `qualifies`, `needs_prerequisite`, `needs_info`, `does_not_qualify`, `not_needed`, `not_applicable` | "We don't know yet" is a first-class outcome, not an error |
| Explanation | Every result carries the failed rule, the actual value and the expected value, rendered in four languages | A citizen sees "your income is above the limit", never a rule id |
| Discovery | `src/explore/` + `src/screens/ExploreScreen.tsx`: facets, filters, sort, four eligibility buckets, detail dialog | All options and counts derived from the catalogue at runtime |
| Search | `src/core/search.ts`: tokenised, whole-word, filler words dropped, synonym table (`thela` → street vendor, `bima` → insurance, `khata` → bank account), full-match preference | Everyday words find the right scheme with no LLM |

Correctness is pinned by tests rather than by prose: 1,137 unit and integration tests
over the engine, catalogue validation, four-language dictionaries and the speech
state machine, plus 42 real-browser tests over the UI.

## Accessibility innovation

- **Two modes, chosen explicitly.** The voice path is a first-class experience, and the
  typed path is a complete journey — not a fallback link. Picking Type emits zero
  recognizer constructions and zero speech calls for the entire session (asserted in
  the browser suite).
- **Text on screen is the truth.** A visible transcript is accepted even when the
  browser marks it interim, and even when a non-fatal error follows it. A confidence
  score is never used to reject what the person can read.
- **Four languages, including Hinglish**, with the rule that Telugu never silently
  falls back to Hindi.
- **Large targets, 4.5:1 contrast, visible focus, one viewport per voice screen, no
  horizontal scroll from 320px.**

## Transparency

The product says what it does not know, in the UI, not only in a README:

- Seven schemes: six national, one Telangana. Stated on the About screen, the landing
  page and the explorer's overview.
- Five of the seven are fully verified; the other two (e-Shram, PM SVANidhi) show
  "Likely — confirm at the office" and a badge in their detail view instead of
  "You qualify".
- Results are guidance, not a government decision; every scheme links its official
  source.
- Where a record has no application steps, the detail view says so.
- Recognition uses the browser's Web Speech API, which on Chrome typically sends audio
  to a vendor service — the About screen says that rather than claiming it is local.

## Architecture

```mermaid
flowchart LR
    subgraph Browser
      S[Language] --> M[Talk / Type]
      M --> D[dialog reducer<br/>src/core/dialog.ts]
      D --> X[extractor<br/>null = not said]
      X --> P[(Profile)]
      P --> E[matcher + rules<br/>deterministic]
      E --> R[Results + explanations]
      R --> SH[Printable sheet]
      R --> EX[Scheme Explorer<br/>facets · filters · search]
      C[(data/schemes.json)] --> E
      C --> EX
    end
    P -.->|never uploaded| SRV[Express: dist/ + /healthz]
```

All decision logic is pure TypeScript with no DOM and no network, so the same code runs
in the browser, in Vitest and in the catalogue CLI. The server only serves static files
and a health check; there is no database, no account and no analytics.

## Feature list

- Voice or typed journey, four languages, talk/type choice before any microphone.
- Profile extraction with read-back and confirmation; unknown stays unknown.
- At most eight follow-ups; prerequisite-aware statuses.
- Results grouped by what to do first, each with the rule that decided it.
- Printable document sheet.
- Scheme Explorer at `/explore` and at the end of every result: search over names,
  aliases, categories, tags and everyday synonyms; filters by who it is for, kind of
  help, where it applies, and your own result; sort by relevance, name or category;
  detail dialog with rules in words, documents, application steps, source, last-checked
  date and verification note.
- Responsive from 320px to 1920px, keyboard operable, focus returned after dialogs.

## Technology

TypeScript · React 19 · Vite · Express (static + health check) · Vitest · Playwright ·
Docker. No database, no accounts, no LLM on any user path, no secret keys.

## Challenges

- **Speech events are messy.** Interim results, empty final events, duplicate finals and
  errors that arrive *after* usable text. The fix was a one-shot listener with an
  explicit acceptance rule (`src/voice/answer.ts`) and tests for each shape — and
  removing the confidence gate entirely.
- **Making "no answer" honest.** The temptation is to default a missing field; that
  turns "we don't know" into a false rejection. Missing data now produces
  `needs_info`, and a prerequisite whose provider is absent produces
  `does_not_qualify` rather than a promise that never unlocks.
- **Search that works for people, not for the data model.** Official names are long and
  English. Ranking plus a small synonym table makes `thela`, `bima` and `khata` work
  without pretending to understand arbitrary language.
- **A catalogue screen that could quietly fork the data.** Solved by deriving every
  facet from the file at runtime and pinning the numbers in a test.

## Demo (four minutes)

1. **Landing** — one line of what it is; note the seven-scheme, honest-coverage line.
2. **हिन्दी → Talk** — press "Play a sample" if the room is noisy: the engine, not the
   microphone, is what is being demonstrated.
3. **Answer two follow-ups** — show read-back and confirmation, then Results: a scheme
   that qualifies, one that needs a step, one that does not match, each with its reason.
4. **Tap "Explore all 7 schemes"** — search `thela`, then filter `Insurance` and show the
   count change; open PMSBY and show rules in words, documents, official source, and
   your own verdict; press Escape and show the result is still there.
5. **Switch to English and then Type** — show the same journey with no microphone at
   all. Close on the About screen's limits.

## Limitations (stated, not hidden)

Seven schemes only; two partially verified; Telugu needs native review; real
microphone behaviour is a human checklist (`docs/MANUAL_TESTS.md`) and not part of the
automated suite; the landing page is English-only; no district table yet; the app is
guidance, not an official government service.
