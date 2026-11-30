# Haq Bolo

**Speak your rights, find your schemes.**

A voice-first (or type-first) government-scheme finder for India's informal workers.
The worker chooses a language and whether they want to talk or type, tells the app
about their life, answers at most eight short follow-ups, and gets back the schemes
to chase first — with the exact rule that matched or failed, the official source,
and a printable sheet of what to carry.

Built for Scaler × Wispr Flow "India Runs on Voice", Round 2 · Team Abhyudaya.

Submitting or reviewing? [`docs/SUBMISSION.md`](docs/SUBMISSION.md) is the one-page
brief: problem, what is actually engineered, transparency, and a four-minute demo
script. [`docs/README.md`](docs/README.md) indexes every other document.

---

## The problem

Eligibility rules are scattered across department websites, PDFs and office
counters, written in a register most people never use. A street vendor, a
construction worker or a delivery rider often cannot spend a day reading them, and
cannot afford a wasted trip to an office for a scheme they were never eligible for.

The information exists. What is missing is a way in that does not assume the reader
can read English, can type a form, and understands what "annual family income from
all sources" means.

## The solution

Haq Bolo turns "which schemes am I actually eligible for?" into a short conversation
in the worker's own language, answered by plain, auditable code — never by a model
guessing.

Two things make it different from another scheme directory:

1. **The decision is deterministic.** Eligibility is TypeScript over a JSON rule
   file. Every result carries the rule that passed or failed, the value it compared,
   and whether that scheme's rules have been verified against an official source.
   No language model decides whether you qualify.
2. **The interface starts where the person is.** Voice in four languages, plus a
   complete typed journey for anyone who cannot or does not want to speak — chosen
   explicitly, on its own screen, before anything asks for a microphone.

## How it works

```
Language -> Talk or Type -> Your story -> Up to 8 follow-ups -> Results -> Printed sheet
                                                                     \-> All schemes (search, filter, read)
```

- **Language.** हिन्दी, తెలుగు, Hinglish or English. Nothing is spoken and no
  microphone permission is requested on this screen.
- **Talk or Type.** Two large, clearly different choices. Talk speaks each question
  and listens for the answer. Type never touches the microphone at all.
- **Your story.** Talk: say what you do, who lives with you, what you earn. Type:
  write the same thing. "Play a sample" fills it in for a demo without a microphone.
- **Follow-ups.** At most four, one at a time, each answerable by a number or yes/no.
  Age and income are read back and confirmed before they are used. Anything not said
  stays unknown — never guessed.
- **Results.** Grouped as: do this first · you qualify · unlocks after · maybe, more
  information needed · not eligible right now. Each card explains itself.
- **Sheet.** A printable list of documents to carry. It says on it that it is
  guidance, not an application.
- **All schemes.** The result is a guide, not a fence: one button opens the whole
  catalogue, searchable and filterable, with the same rules, documents and official
  sources — and your own result marked on every scheme you have already been checked
  against.

### Talk mode

1. The question is spoken in the chosen language.
2. When the voice finishes, the microphone opens by itself — no button to hunt for.
3. What is being heard appears on screen as it arrives.
4. When a result is final, it is accepted and the next question begins.
5. If the browser ends the recognition run with only a partial transcript, **that
   partial transcript is still the answer**, because it is what the person can see.
6. If nothing usable was heard, a plain sentence says so and the question is asked
   again. After two empty attempts the large yes/no buttons and the text box become
   the primary controls and the microphone stops reopening by itself.
7. "Speak again" and "Stop listening" are always available on a question.

### Type mode

Every question is readable and answerable as text. No microphone initialisation, no
permission request, no listening animation, no voice warnings. The only mention of
voice is one small line: *"If typing is difficult, you can use your voice too."*

Number and place answers are validated — an empty box, a word, a negative number or
an unknown state name gets a short explanation and the same question again.

## The whole catalogue, not just your matches

**"Explore all 7 schemes"** sits at the end of every result, and the same screen is
served at `/explore` (linked from the landing page) for anyone who wants to browse
before answering anything.

- **Search that works without official names.** Queries are split into words, filler
  words are dropped, and a small synonym table maps everyday words onto the
  catalogue's own concepts — `thela` finds PM SVANidhi, `bima` finds the insurance
  schemes, `khata` finds PM Jan Dhan. When one scheme matches every word it is the
  only result; when none does, partial matches are shown rather than nothing. A topic
  we do not cover (farmers, students, housing) honestly returns no schemes.
- **Filters that exist because the data does.** Who it is for, kind of help, where it
  applies, and — once you have answered the questions — your own result (you may
  qualify · one step away · more information needed · does not match). Every option
  and every count is computed from `data/schemes.json`, so no filter can be dead and
  no number can drift from the catalogue.
- **Every card is a way in.** Category, the plain-language benefit, where it applies,
  and your status if you have one. The detail view lists the rules in words ("Age 18
  to 59", "You need 90 days or more of construction work"), the documents to carry,
  the application steps when our record has them, who runs the scheme, when it was
  last checked, the research note where sources disagree, and the official source
  link.
- **No invented benefits.** There is no benefit amount, deadline or department in the
  UI that is not in the data. Where a record has no application steps, the screen
  says so instead of leaving a gap.
- **The best of both.** Your personal result is a guide; the catalogue is the library.
  Opening the catalogue keeps your answers, so every scheme you were evaluated
  against still shows the verdict and the reason.

## Languages

| Picker | UI text | Recognition | Speech output |
| --- | --- | --- | --- |
| हिन्दी | Devanagari Hindi | `hi-IN` | `hi-IN`, else an English voice reading the English text |
| తెలుగు | Telugu | `te-IN` | `te-IN` only, otherwise text-only with a notice |
| Hinglish | Roman Hindi | `hi-IN` (Hinglish is mostly Hindi words in a mixed sentence) | `hi-IN` when available |
| English | English | `en-IN` | `en-IN` only |

Every user-facing string is in a dictionary, not in a component: `src/i18n/strings.ts`
holds Hindi, Telugu and Hinglish; `src/i18n/english.ts` holds English. A test fails
if the two key sets ever drift apart, if Telugu silently falls back to Hindi, or if a
screen hardcodes Hindi text.

Scheme names, benefits and documents come from the catalogue's own localized fields.
Telugu screen text is written but **still needs native review**; the file marks it.

## Eligibility engine

`src/core/rules.ts` compiles a scheme's rules once, then evaluates them per profile:

- `age_min`, `age_max`, `income_max_monthly`, `occupation_in`, `urban_only`
- `not` (a fact must be false), `requires` (a fact must be true), `only_if`
- geography (a state scheme does not apply outside its states)

Missing information is never a pass and never a fail. Statuses: `qualifies`,
`needs_prerequisite`, `needs_info`, `does_not_qualify`, `not_needed`,
`not_applicable`. A scheme whose rules are not fully verified can never read
"You qualify" — it reads "Likely — confirm at the office".

The catalogue is hand-built and deliberately small: **7 schemes — 6 national and
1 Telangana**. The About screen inside the app says so plainly, and the landing page
repeats it.

| Scheme | Scope |
| --- | --- |
| e-Shram registration | national |
| PM-SYM (pension) | national |
| PMSBY (accident insurance) | national |
| PMJJBY (life insurance) | national |
| PM SVANidhi (street vendor loan) | national |
| PM Jan Dhan Yojana (bank account) | national |
| Telangana BOCWWB registration | Telangana |

New schemes are data, not code: add one object to `data/schemes.json` (or import a
research file), run `npm run validate:catalogue -- <file>`, and the matcher, results
screen, document list and sheet pick it up. An invalid scheme rejects the whole
batch atomically.

## Architecture

```mermaid
flowchart TD
    A[Language screen] --> B[Talk or Type]
    B -->|Talk| C1[Speak question]
    C1 --> D1[Microphone opens]
    D1 --> E1[Answer listener: final / interim / error-after-text]
    E1 --> F[Accept the visible transcript]
    B -->|Type| C2[Read the question]
    C2 --> D2[Typed answer]
    D2 --> F
    F --> G[src/core/dialog.ts reducer]
    G --> H[src/core/extractor.ts -> Profile, null = not said]
    G --> I[src/core/matcher.ts + rules.ts]
    I --> J[Results grouped by what to do first]
    J --> K[Printable sheet]
    G -.->|read-back, follow-ups| C1
```

Everything that decides an answer is pure TypeScript in `src/core` — no React, no
DOM, no server import — so the same code runs in the browser, in the test suite and
in the catalogue CLI. The UI performs the effects the reducer asks for; the reducer
is what knows whether a voice is involved at all.

`docs/ARCHITECTURE.md` has the data model, the rule engine, geography matching,
dependency handling, the catalogue import format, and the full speech lifecycle.

### Stack

| Part | Choice |
| --- | --- |
| Language | TypeScript everywhere |
| Frontend | Vite + React 19 |
| Server | ~40 lines of Node 20 + Express: static build + `GET /healthz` |
| Speech | the browser's own Web Speech API (recognition + `speechSynthesis`) |
| Data | `data/schemes.json`, validated at load |
| Tests | Vitest (unit/integration) + Playwright (real browser, simulated speech) |

No database, no accounts, no analytics, no external API. The app needs no secret
keys of any kind.

## Run it

```
docker compose up
```

Then open <http://localhost:3000>. No `.env` file, no API key, no signup.

Without Docker:

```
npm ci
npm run dev          # http://localhost:5173
```

Production build:

```
npm run build && npm run server     # serves dist/ and GET /healthz on :3000
```

### Environment variables

None are required. `.env.example` documents the single optional one:

| Variable | Effect when set | Effect when unset |
| --- | --- | --- |
| `LLM_API_KEY` | nothing in the shipped app reads it; `/api/extract` returns `501 not_configured` | identical app |

Eligibility never depends on an LLM. The endpoint exists only as a documented
extension point and is not on any user path.

## Deployment

The app is a static build behind a 40-line Express server, so any container host
works. There is nothing to configure and nothing to migrate.

| Target | How |
| --- | --- |
| Docker (anywhere) | `docker build -t haq-bolo . && docker run -p 3000:3000 haq-bolo` |
| Compose | `docker compose up` |
| Render | The included `render.yaml` blueprint builds the Dockerfile and health-checks `/healthz` |
| Any static host | Serve `dist/`; the app is client-side routed, so rewrite unknown paths to `index.html` (`/explore` and `/about` are real entries) |

The server reads `PORT` (default `3000`) and answers `GET /healthz` with `200 ok` for
load balancers. Health check paths are `/healthz`, never `/`, so a check cannot pass on
a half-deployed static directory.

## Testing

```
npx tsc -b              # type check
npm test                # unit + integration
npm run e2e             # real Chromium, simulated speech APIs
npm run gate            # type check + lint + unit suite + Docker build
npm run gate:full       # the gate plus the browser suite
```

The browser suite is deliberately **not** inside `npm run gate`: it needs a Chromium
download (`npx playwright install chromium`) and three minutes, and a gate that fails
on a fresh clone with "browser executable not found" teaches a reviewer nothing. The
default gate is self-contained; `gate:full` is what this build was verified with, and
`docs/TESTING.md` records the reasoning.

The browser suite covers language → mode → journey in all four languages, asserts
that type mode never constructs a recognizer or speaks, drives the awkward
recognition events (interim only, error after usable text, denied permission,
nothing heard), and checks layout at 320 → 1920 px. A second spec (`e2e/explore.spec.ts`)
drives the Scheme Explorer: search, every filter, filter + search together, the empty
state, the detail dialog by mouse and by keyboard, the phone filter panel, and the
result → catalogue → result round trip.

**What that does not prove:** that a real microphone recognises a real voice. That is
a human check, written down in `docs/MANUAL_TESTS.md` and recorded per device in
`docs/VOICE_FINDINGS.md`. See `docs/TESTING.md` for the four layers and what each
one can and cannot claim.

## A note on accents, noise and short answers

Recognition quality is the browser's, not ours, and a short answer ("haan") can come
back with a confidence near zero even when the words are perfect. The app therefore
never uses a confidence score to reject text:

- open answers accept any non-empty transcript;
- yes/no and number questions accept a parsed answer and otherwise ask again — they
  do not tell the person their voice was unclear;
- text that is on screen is accepted when the person stops, when the browser ends
  the run, or when a non-fatal error follows it;
- an empty transcript is the only signal treated as "nothing was heard".

## Privacy

- The engine runs in the browser. The story, profile and results are never sent to
  this app's server.
- Recognition and speech use the browser's own Web Speech API. On Chrome that is
  typically a vendor service, so audio may leave the device; the About screen says
  so rather than claiming recognition is local.
- Nothing is persisted: no local storage, no cookies, no analytics, no accounts.
- Source links open in a new tab with `rel="noreferrer"`.

## Project structure

```
src/
  core/        pure logic: extractor, dialog reducer, matcher, rules,
               geography, catalogue validation, research register
  i18n/        strings.ts (hi/te/hinglish) + english.ts, typed and tested
  voice/       recognition wrapper, one-shot answer listener, long story session,
               speech synthesis + voice choice, language/locale table
  screens/     Language, Mode, Story, Question, Conflict, Results, Sheet, About,
               Explore (catalogue search, filters, detail dialog)
  explore/     pure explorer logic: facets from the data, filters, sorting,
               eligibility buckets, and the in-memory last evaluation
  components/  Header, Footer, buttons, chips, waveform, error boundary
  landing/     the English marketing/landing page
data/          schemes.json (single source of truth) + research register
server/        Express static server (+ /healthz, /api/extract 501)
e2e/           Playwright specs
docs/          architecture, testing, manual tests, voice findings, research
               (docs/README.md indexes all of it)
```

## Known limitations

- **Seven schemes only**, hand-built, not an official decision, and two of them
  (e-Shram, PM SVANidhi) are only partially verified.
- **Voice needs Chrome or Edge.** Firefox has no speech recognition; the app says so
  and type mode works everywhere.
- **The Talk/Type flow and English have not been re-confirmed on a real microphone**
  since the rebuild. The automated browser suite simulates recognition; see
  `docs/VOICE_FINDINGS.md`.
- **Telugu screen text needs native review.**
- **One state scheme only** (Telangana); the state question appears only when a
  scheme actually needs it, and "don't know" is never treated as a rejection.
- **No district table is bundled**, so a district is compared as text and reported
  as unverifiable rather than guessed.
- **The landing page is English-only**; it is the project's presentation page, and
  the citizen app itself is fully localized.

## Future scope

- Grow the catalogue state by state from the research register
  (`data/research/records.json`), which already tracks programmes through
  discovery → source identified → officially verified → ready for import.
- Close the native Telugu review, then pilot with ~200 vendors and construction
  workers in Hyderabad (targets, not measured results — there is no pilot data yet).
- Add a verified district table so district-level schemes can be matched honestly.

## Team

Nikhil Mamilla · Yagna Sri Hasa · Dubasi Mukundh — Team Abhyudaya.

Guidance only, not a government decision, and not an official government service.
