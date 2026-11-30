# Decisions

Architectural and product decisions that aren't obvious from the diff
alone. Add a new entry below for anything a future session (or reviewer)
would otherwise have to re-derive or re-litigate.

## 2026-11-29 — The browser suite is a separate command, not part of `npm run gate`

**Decision:** `npm run gate` stays type check → lint → unit suite → Docker build.
The Playwright suite is `npm run e2e`, and `npm run gate:full` runs both.

**Reason:** A gate should be runnable on a fresh clone by someone who knows nothing
about the project. Playwright needs a ~150 MB Chromium download that `npm ci` does not
perform, and takes about three minutes. Putting it in the gate turns the first command
a reviewer runs into "browser executable not found" — a failure of the environment,
not of the code, which is the worst possible first impression and a genuinely
misleading one. Keeping them separate costs nothing: `gate:full` is the command this
build was verified with, and it is documented next to the gate everywhere.

**Consequences:** A reviewer can trust `npm run gate` to be fast and self-contained,
and must run one more command to get the UI coverage. `docs/TESTING.md` says so in
the command table, and the README repeats it.

## 2026-11-29 — The Scheme Explorer reads the catalogue; it never becomes a second one

**Decision:** The explorer (`src/explore/`, `src/screens/ExploreScreen.tsx`) imports
`SCHEMES` and computes its facets at runtime. It has no scheme list, no category list,
no counts and no benefit text of its own.

**Reason:** A catalogue screen is exactly where a project quietly forks its data: a
hand-written category list that stops matching the data, a "7 schemes" headline that
is wrong after the eighth is added, a benefit summary that is nicer than the source
and therefore untrue. Deriving every option and every number means a dead filter is
impossible and the overview cannot lie. A test pins the numbers (7 / 6 / 1 / 5) to the
file so a change in data shows up as a failing expectation rather than a silent drift.

**Consequences:** Adding a scheme changes the explorer with no code change — a new
category, group or state becomes a filter on its own. The trade-off is that facet
labels need an i18n key per value (`explore_label_category_*`); an unknown value falls
back to the raw code rather than disappearing.

## 2026-11-29 — Search prefers schemes that match the whole query

**Decision:** `src/core/search.ts` matches word by word (whole words, filler words
dropped, a synonym table for everyday words) and, when any scheme matches every word,
returns only those; otherwise it falls back to partial matches.

**Reason:** A single-substring search cannot answer "pension for elderly" (our text
never says elderly) and a pure OR search cannot answer "test scheme 1999" (all two
thousand schemes contain "test"). The two-level rule gets both: the precise query is
precise, and the imprecise query still finds the closest thing instead of an empty
screen. Whole-word matching, not substring, is what stops `no` matching `no fee`.

**Consequences:** A query about something we do not cover (farmers, students, housing)
returns nothing and the empty state says so. That is the honest outcome: inventing a
near-match would be worse than an empty list.

## 2026-11-29 — Explorer eligibility is the engine's verdict, relabelled only

**Decision:** The explorer maps `MatchResult.status` onto four filterable buckets and
shows the same reason strings as the result screen. It never re-evaluates a scheme and
never guesses.

**Reason:** Two explanations of one decision is how a product starts contradicting
itself. `not_needed` ("you already have this") is shown as a label but is deliberately
not part of "you may qualify", and a scheme with no result is never counted by an
eligibility filter.

**Consequences:** Opening the catalogue after a journey requires those results, so
`src/explore/session.ts` keeps the last evaluation in memory for this tab only.
Refreshing `/explore` on a new tab shows the catalogue without statuses rather than
pretending it knows the person — consistent with the app storing nothing.

## 2026-11-29 — "Opens up later" only when a scheme can actually unlock it

**Decision:** `matchScheme` returns `needs_prerequisite` only when another scheme in
the catalogue provides the failed `requires` field. Otherwise the failed
requirement is reported as `does_not_qualify`.

**Reason:** Walking the demo story end to end showed the Telangana BOCW card sitting
under "This opens up after that" for a street vendor who had just answered *no* to
90 days of construction work. Nothing in the catalogue can supply that fact, so the
card told them to wait for something that could never happen. A bank account is a
real prerequisite (PM Jan Dhan provides it); a past work history is not.

**Consequences:** `src/core/bocwwb.test.ts` and `src/core/matcher.test.ts` pin the new
classification. No rules in `data/schemes.json` changed — the same people are
eligible for the same schemes, they are just told the truth about why not.

## 2026-11-29 — Talk and Type are a reducer decision, not a UI flag

**Decision:** The chosen interaction mode lives in `DialogState.mode`, and
`src/core/dialog.ts` emits no `speak` or `listen` effect at all in type mode.
The UI cannot start the microphone for a screen the reducer did not ask to listen
on.

**Reason:** The app used to jump straight from language selection into a
voice-first story screen, which both surprised people who wanted to type and made
it impossible to promise "type mode never touches the mic" honestly. Gating only
in React would have left the guarantee one refactor away from breaking. Putting it
in the pure reducer makes it testable without a browser (`src/core/mode.test.ts`
walks a whole typed journey and counts zero voice effects) and verifiable in a real
browser (the Playwright suite asserts no recognizer is ever constructed).

**Consequences:** `languagePicked` now shows the mode screen instead of the story
screen, and `modePicked` is the only event that can start a voice cycle. Every
speak/listen question goes through `voiceOrText()`.

## 2026-11-29 — No confidence threshold anywhere in answer acceptance

**Decision:** Remove the 0.6 confidence floor. A non-empty transcript that is on
screen is accepted: open questions take it verbatim, yes/no and number questions
try to parse it and otherwise ask again with an off-topic hint (never "your voice
was unclear").

**Reason:** The Web Speech API reports ~0 confidence for short words even when the
transcript is exactly right ("haan"), and Android Chrome routinely ends a run
without ever marking a result final. Both caused visible, correct text to be
discarded. The visible transcript is the only signal that is actually reliable.

**Consequences:** `src/voice/answer.ts` owns the one-shot listening lifecycle:
it keeps interim text, accepts on stop/onend, ignores an empty final result, and
lets an error after usable text still submit. Confidence is no longer read at all.

## 2026-11-29 — English is a fourth UI language, Hinglish keeps its own code

**Decision:** `LanguageCode` is `'hi' | 'te' | 'hinglish' | 'en'`. Hinglish is
recognised as `hi-IN` and prefers a Hindi voice; English is recognised as `en-IN`
and never borrows a Hindi voice (it has its own English text to read).

**Reason:** Hinglish and English are different written languages with the same
spoken tag family. Sharing one code (the old `en-IN`) would have meant either
speaking English text with a Hindi voice or showing Roman Hindi to someone who
picked English. The locale mapping lives in `src/voice/languages.ts`, so the rest
of the app never handles a BCP-47 tag.

**Consequences:** `src/i18n/strings.ts` keeps hi/te/hinglish; `src/i18n/english.ts`
holds English, and a test fails if the key sets drift. The catalogue's `en` field is
read for English, and `en_roman` for Hinglish.

## 2026-11-28 — Keep `citizen.ts` and `journey.ts` disconnected from the live app

**Decision:** Do not wire `src/core/citizen.ts` (M9.5 citizen explanation
layer) or `src/core/journey.ts` (M9.6/M9.7 session orchestration) into
`Flow.tsx`/`App.tsx` before submission.

**Reason:**
- `journey.ts` re-implements question sequencing, correction, and
  skip/revisit that `dialog.ts` (the live state machine) already does, but
  adds a resumable multi-session model Haq Bolo doesn't need: the product
  is one continuous voice sitting, and the project deliberately keeps no
  persistence (a stated privacy requirement). Swapping the core state
  machine two days before a hard deadline, for a capability with no
  demo-visible benefit, is pure regression risk.
- `citizen.ts` has genuinely richer per-condition reasoning and structured
  application data than the live `ResultsScreen.tsx`, but it is
  English-only with no i18n — and language parity (Hindi/Telugu/Hinglish)
  is a hard product requirement. Wiring it in now means either a rushed
  translation pass under deadline pressure, or breaking language parity.

**Alternatives considered:** Full integration (rejected — scope/time risk
documented above); partial integration of just the application-info
fields (rejected for now — still touches the demo-critical results screen
this close to the deadline; revisit after submission).

**Consequences:** `citizen.ts`/`journey.ts` remain built, tested, and
documented but unused. They're worth revisiting post-submission — e.g.
`journey.ts`'s multi-session model fits a CSC-operator kiosk scenario
(one operator, many citizens, resumable queue) that the current product
doesn't attempt. Revisit only if the project continues past this
submission.

## 2026-11-28 — No glassmorphism/neumorphism on voice-critical screens

**Decision:** Keep the existing high-contrast, flat, hard-shadow design
(`theme.css`) on Language, Story, Question, and the Results core for the
UI/UX pass. Depth/glass effects are limited to non-critical marketing
surfaces (Landing hero/cards) where legibility isn't on the line.

**Reason:** The target users are informal workers, often on budget Android
phones, often outdoors in bright light. Glass/blur effects reduce contrast
and cost GPU performance precisely where it matters most for this
audience; the current design was already built deliberately around
4.5:1+ contrast and large touch targets (`docs/UI_GUIDELINES.md`). The
request to explore morphism styles is honored where it doesn't conflict
with that — Landing's desktop layout got real structure and a tasteful
hover/depth treatment; the voice flow did not get blur or transparency.

**Alternatives considered:** Applying a glass treatment uniformly for
visual consistency (rejected — directly conflicts with the project's own
accessibility requirements and the actual use context).

**Consequences:** The product's identity stays a single coherent world
(flat/bold, not mixed with glass) rather than two different visual
languages across screens.

## 2026-11-28 — Leave Story/Question/Language/Conflict/Sheet/About screens' layout alone on desktop

**Decision:** Only `Landing.css` and `ResultsScreen.css` got a desktop
layout pass (both were a centered ~560–720px mobile column with real
multi-field content, stretched with empty space either side on a wide
screen). The remaining screens were left as narrow centered panels.

**Reason:** Story/Question/Language/Conflict are single-task voice
screens with a hard existing constraint (`docs/UI_GUIDELINES.md`: "exactly
one viewport, must not scroll") and already sit over a full-bleed
decorative night background — a centered focused panel over an ambient
scene is a legitimate, intentional desktop pattern, not a mobile layout
that leaked onto desktop by accident. Sheet is a printable document; a
narrow centered column matches how it will be read and printed. Widening
any of these for the sake of "using the screen" would risk breaking the
no-scroll rule for no real benefit.

**Consequences:** None — explicitly a non-change, recorded so a future
pass doesn't "fix" something that wasn't broken.
