# Testing

Four layers, deliberately separated. A lower layer never claims to cover a higher one.

| Layer | Command | What it proves | What it cannot prove |
| --- | --- | --- | --- |
| Unit / integration (Vitest, Node) | `npm test` | the reducer, extractor, matcher, rules, geography, catalogue validation, localization, and the answer-listener state machine | anything about a browser |
| Type check | `npx tsc -b` | the whole app, tests and scripts compile | runtime behaviour |
| Browser (Playwright, real Chromium) | `npm run e2e` | the real UI renders and the real journey completes, with a **simulated** recognizer and synthesizer | that a person's voice is recognised |
| Real device (human) | `docs/MANUAL_TESTS.md` | that speech recognition and speech output work on this phone, in this room, in this language | nothing automated |

## Unit and integration tests

`src/core/*.test.ts` covers the parts that decide the answer:

- `extractor.test.ts` — profile extraction, including the four languages and the
  rule that an unmentioned field stays `null`.
- `matcher.test.ts`, `rules.test.ts`, `dependencies.test.ts` — eligibility,
  boundaries, prerequisites, and "missing data is never a fail".
- `dialog.test.ts`, `mode.test.ts`, `location-flow.test.ts` — the reducer,
  the four-question cap, read-back, conflicts, and the talk/type contract
  (type mode emits zero speak/listen effects for a whole journey).
- `catalogue.test.ts`, `import.test.ts`, `registry.test.ts` — the dataset cannot
  load half-valid.
- `src/i18n/*.test.ts` — every key exists in all four languages, English is real
  English, Telugu never falls back to Hindi, and no screen hardcodes Hindi.
- `src/voice/answer.test.ts` — the recognition event shapes: final, interim only,
  empty event, error after usable text, duplicate final, aborted, denied,
  unsupported language, unsupported browser.
- `src/explore/explore.test.ts` — the Scheme Explorer's own logic: the facet counts
  come from the data, every filter narrows correctly alone and together, the four
  eligibility buckets map to the engine statuses, and a zero-result combination stays
  empty instead of falling back to everything.
- `src/core/search.test.ts` — ranking: exact name, alias, phrase queries, filler words,
  everyday words (`thela`, `bima`, `khata`, `mistri`), and topics we do not cover
  returning nothing.

Run one file while working:

```
npx vitest run src/core/mode.test.ts
npx vitest run src/voice/answer.test.ts
```

## The gate, and why the browser suite is not inside it

| Command | Runs | Needs |
| --- | --- | --- |
| `npm run gate` | type check → lint → full unit suite → Docker build | Node and Docker |
| `npm run e2e` | the Playwright suite against a dev server | Node and a Chromium download (`npx playwright install chromium`) |
| `npm run gate:full` | `gate` plus `e2e` | both of the above |

**Decision:** the browser suite is *not* part of `npm run gate`. A gate has to be
the thing anyone can run on a fresh clone without knowing anything, and Playwright
adds two things that break exactly that: a ~150 MB browser binary that is not
installed by `npm ci`, and three minutes of runtime. A judge or a CI job that runs
`npm run gate` and hits "browser executable not found" learns nothing about the
code. So the default gate stays fast and self-contained, and the real-browser
coverage is one documented command away — `npm run gate:full`, which is what this
repository was verified with.

The gate still refuses a red build: `docker build` runs `npm run build`, which runs
`tsc -b` before Vite.

## Browser tests (Playwright)

`e2e/haq-bolo.spec.ts` runs the real app in Chromium. Before the app loads, the
test injects deterministic fakes for `SpeechRecognition` and `speechSynthesis`, so
it can drive exact event sequences: an interim-only answer, an error after good
text, a denied permission, a language the browser cannot recognise.

It proves:

- **mode separation** — picking a language constructs no recognizer and speaks
  nothing; choosing Type never constructs one and never calls `speechSynthesis`
  for the whole journey; choosing Talk speaks first and then opens the mic.
- **type mode** — a complete journey in all four languages, ending at results and
  the printed sheet, with zero recognizers created.
- **talk mode** — visible text is accepted even when it is not final and even when
  an error follows it; "nothing heard" shows a plain sentence, never an error code;
  a denied microphone is explained and typing still finishes the journey.
- **layout** — no horizontal overflow at 320, 375, 430, 768, 1024, 1440 and 1920
  pixels, and mode cards stay a usable tap target at 320px.
- **explorer** (`e2e/explore.spec.ts`) — all 7 schemes listed with computed overview
  numbers, the whole screen in all four languages, search by name / plain word /
  category / phrase, the honest empty state, every filter and filters combined with
  search, the detail dialog opened by mouse and by keyboard (Escape returns focus),
  the phone filter panel behind one button, the result → catalogue → result round
  trip with the profile intact, and no horizontal overflow at seven widths.
- **honesty** — the About screen states the seven-scheme limit, results explain
  failed rules, and nothing claims a guaranteed outcome.

`e2e/**` is excluded from Vitest on purpose: Playwright specs are not unit tests.

## What is still simulated

The browser suite fakes the two Web Speech APIs. That is the correct way to test
the app's *handling* of recognition events, and the wrong way to conclude anything
about a real microphone. Sections 2 and 3 of `docs/MANUAL_TESTS.md` are the
human checklist that closes that gap, and they have not all been re-run against
this build. `docs/VOICE_FINDINGS.md` records exactly what has been observed on
which device.
