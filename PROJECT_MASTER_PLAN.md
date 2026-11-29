# Haq Bolo — Master Plan (historical: pre-submission sequencing)

> **Status: historical.** Everything sequenced below was completed and verified
> before submission. For what the product actually does today, read
> [`README.md`](README.md) and [`docs/README.md`](docs/README.md); this file is
> kept as the record of how the last two days were ordered.

Written: 2026-11-28. Deadline: Mon 30 Nov 2026, 11:59pm IST. No resubmission.
This document supersedes informal planning for what remains before submission.
It does not replace `PLAN.md` (historical milestone log) — it sequences what's
left, using `PLAN.md` and `PROJECT_AUDIT` findings (summarized below) as its
baseline. Do not start a task ahead of its listed order without flagging the
deviation first.

## 1. Current implementation baseline (verified, not assumed)

**Live product** (what actually runs): `Landing.tsx` → `#/start` → `Flow.tsx`,
driven by `src/core/dialog.ts`'s state machine, calling `extractor.ts`,
`followups.ts`, `matcher.ts`/`rules.ts`, `geo.ts`/`geography.ts` against the
7-scheme `data/schemes.json`. Voice via `voice/recognition.ts` +
`voice/synthesis.ts`. 727 Vitest tests pass. Zero secrets required to run
(`docker compose up` → `localhost:3000`, `/api/extract` returns 501 and
nothing depends on it).

**Built but disconnected from the live product:** `citizen.ts` (M9.5),
`journey.ts` (M9.6/M9.7) — tested and documented, never imported by
`Flow.tsx`/`App.tsx`. `research*.ts` + `data/research/records.json` — a
CLI-only research/evidence-tracking subsystem (98 records, 0 import-ready),
correctly excluded from the browser bundle but not feeding new schemes into
the live catalogue.

**Unverified (the real gap):** `docs/MANUAL_TESTS.md` and
`docs/VOICE_FINDINGS.md` are blank templates. No evidence in the repo that
the voice flow has been run on a real phone or laptop. This is the single
biggest risk to a voice-first submission and the reason Phase 1 below is
verification, not a feature.

**Stale docs:** project `CLAUDE.md` says "6 schemes"; the catalogue has 7
(added Telangana BOCWWB construction worker registration). README.md and
PLAN.md are accurate and were used as ground truth for this plan.

## 2. Final project vision and scope (unchanged from CLAUDE.md / README.md)

One core flow, working end to end, submitted once: a worker picks a
language, tells their story by voice (or types, or plays the sample),
answers up to 4 follow-ups, hears/sees which of 7 schemes they likely
qualify for with plain-code explanations, and gets a printable sheet.
Deterministic matching, no LLM dependency, no secrets required to run,
honest about the dataset's limits (7 hand-built schemes, Telugu needs
native review, no pilot data yet).

**Explicitly out of scope for this submission** (confirmed with the user
in the prior audit — do not build unless re-approved):
- Wiring `citizen.ts`/`journey.ts` into the live UI.
- Importing more research records into `data/schemes.json` (more states,
  districts, schemes).
- The optional LLM `/api/extract` path (already deferred per PLAN.md M5-original).
- Any new screens, schemes, or state machines.

## 3–4. Phased roadmap with task-level detail

### Phase 1 — Voice verification (blocking everything else) — DONE 2026-11-28
**Objective:** prove the voice path works on real hardware, since nothing
else in the repo demonstrates this.
**Files/modules:** none changed — this is a human test session against
the already-deployed or locally-run app, using `src/DiagnosticPage.tsx`
for raw recognition/voice checks and `docs/MANUAL_TESTS.md` for the full flow.
**Dependencies:** none; can start immediately. `npm run dev` or
`docker compose up` already works per the audit.
**Steps:**
1. Run `npm run dev` (or Docker). Open on an Android Chrome phone and a
   laptop Chrome.
2. Open `#/diagnostic`, run through the recognition/voice-availability
   table in `docs/VOICE_FINDINGS.md` for all three languages on both devices.
   Fill in the table with pass/fail/error code.
3. Run every checked box in `docs/MANUAL_TESTS.md` (happy path, failure
   handling, rules sanity) on both devices. Tick what passes; write down
   exactly what happens where it doesn't.
4. Commit the filled-in docs (plain commit, no code change).
**Acceptance criteria:** both docs have no blank cells; the Hindi happy
path completes by voice at least once on a real Android phone; Telugu's
actual fallback behavior (voice vs. text-only notice) is observed and
recorded, not assumed.
**Risk if skipped:** live demo failure; this is the top risk identified
in the audit.
**Estimated effort:** 1–2 hours.
**Result:** both docs fully filled in, confirmed by the project owner on a
real Android phone (Chrome, reached over an HTTPS ngrok tunnel — a plain
`http://` LAN address fails `getUserMedia`/`SpeechRecognition` outright,
see `docs/VOICE_FINDINGS.md`) and laptop Chrome (`localhost`). Every row in
`docs/MANUAL_TESTS.md` passed. No defects found. One real bug fixed along
the way: Vite's `server.allowedHosts` blocked the ngrok domain, fixed in
`vite.config.ts` (dev-only convenience config, does not affect the
production build/server).

### Phase 2 — Fix what Phase 1 finds — NOT NEEDED (no defects found)
**Objective:** close only the defects Phase 1 surfaces — no speculative
hardening.
**Files/modules:** scoped by whatever fails; most likely candidates per
PLAN.md M3 notes are `voice/recognition.ts` (continuous-mode restart on
Android), `voice/synthesis.ts` (Telugu voice fallback), or `i18n/strings.ts`
wording.
**Dependencies:** Phase 1 results.
**Steps:** for each failing checklist row — reproduce, fix at the
narrowest layer, add/adjust a Vitest case only where the bug is in
testable logic (not raw browser API behavior), re-run the specific
checklist row by hand.
**Acceptance criteria:** the previously-failing rows in
`docs/MANUAL_TESTS.md` now pass; `npx vitest run src/core src/i18n` still
green; `npx tsc -b` clean.
**Risk:** scope creep — a tempting unrelated "while I'm in here" fix.
Resist; log anything noticed but out of scope instead of fixing it now.
**Estimated effort:** variable; budget up to half a day. If a fix would
take longer, stop and flag it rather than absorbing the delay silently.

### Phase 3 — Documentation hygiene — DONE 2026-11-28
**Objective:** remove the one confirmed inaccuracy and keep docs trustworthy
for submission reviewers.
**Files/modules:** `CLAUDE.md` (project) — change "6 schemes" references to 7
and name the Telangana BOCWWB scheme, matching README.md's existing accurate
wording.
**Dependencies:** none.
**Steps:** edit the stale count; do not touch README.md or PLAN.md (both
already accurate per the audit).
**Acceptance criteria:** `CLAUDE.md` scheme count matches
`data/schemes.json` (7) and README.md.
**Estimated effort:** 15 minutes.

### Phase 4 — Ship (per PLAN.md's own M6, unchanged)
**Objective:** final submission readiness exactly as your own plan already
scoped it — this phase does not introduce new requirements.
**Files/modules:** none expected to change; this is validation of what
exists.
**Steps:**
1. Clean-clone the repo on a second machine (or a fresh temp directory) and
   run `docker compose up` with no `.env` file present — confirm the
   placeholder-free, fully working app loads at `localhost:3000`.
2. Run the full gate: `npm run gate` (`tsc -b && vitest run && docker build`).
3. Optional: live deploy (render.yaml already exists in the repo — decide
   whether to use it; not required by the organisers' rules).
4. Final README pass — confirm run instructions, limitations, and scheme
   sources are still accurate (they were as of this audit).
**Acceptance criteria:** `npm run gate` passes clean; a second machine can
clone, run `docker compose up`, and complete the Hindi happy path with no
`.env` file.
**Dependencies:** Phases 1–3 complete.
**Estimated effort:** 1–2 hours plus whatever the gate surfaces.

## 5. Dependencies and priorities

Strict order: Phase 1 → Phase 2 → Phase 3 → Phase 4. Phase 3 is independent
and can run in parallel with Phase 1/2 if convenient, but does not block or
get blocked by them. Nothing in Phases 1–4 depends on `citizen.ts`,
`journey.ts`, or the research subsystem — they are deliberately untouched.

## 6. Risks and blockers

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Voice path fails on real device (untested) | High (unverified) | High — demo-breaking | Phase 1, immediately |
| Telugu speech synthesis unavailable on demo device | Medium | Medium (fallback exists, untested) | Phase 1 observation, Phase 2 fix if needed |
| Scope creep: wiring citizen.ts/journey.ts, importing more schemes "while we're at it" | Medium (tempting, lots of sunk work) | High — eats remaining time before deadline | Explicitly out of scope (Section 2); any deviation needs your sign-off first |
| Docker clean-clone fails on second machine | Low (Dockerfile exists and is simple) | High if it happens this late | Phase 4, with time buffer before deadline |
| Deadline is 2 days out | Fixed | High | This plan sequences only blocking work; no new features |

## 7. Definition of Done

- `docs/MANUAL_TESTS.md` and `docs/VOICE_FINDINGS.md` fully filled in from
  real device runs, not assumed.
- All Vitest tests green, `tsc -b` clean, `npm run gate` passes.
- `docker compose up` on a clean clone, no `.env`, serves the working app.
- `CLAUDE.md` scheme count matches the actual catalogue.
- No new features, screens, schemes, or wired-in subsystems beyond what
  exists today, unless separately approved.

## 8. Final submission checklist

- [x] Phase 1: voice verified on real Android Chrome + laptop Chrome
- [x] Phase 2: not needed — no defects found
- [x] Phase 3: `CLAUDE.md` scheme count corrected
- [ ] Phase 4: `npm run gate` green; clean-clone Docker run confirmed
- [ ] README/PLAN.md spot-checked against final code (expected: still accurate)
- [ ] Repo pushed to `https://github.com/NikhilMamilla/WisprFlow-X-Scalar.git`, `main`
- [ ] No secrets committed; `.env` absent from the clean-clone test
- [ ] Submitted once, before Mon 30 Nov 2026, 11:59pm IST

## Decisions made since this plan was written

See `DECISIONS.md` for full reasoning. Summary:
- `citizen.ts`/`journey.ts` stay disconnected from the live app (not a scope
  addition before submission) — documented as a future direction, not dropped.
- A desktop-specific layout pass was done on `Landing.css` and
  `ResultsScreen.css` (both previously capped at a centered ~560–720px mobile
  column with no real desktop layout) per the owner's UI/UX request. Voice-
  critical screens (Language/Story/Question/Results core) keep the existing
  high-contrast flat design; no glassmorphism/neumorphism was applied there,
  to protect accessibility and performance on low-end phones in daylight —
  see `DECISIONS.md`.

## Deviation protocol

If executing any phase surfaces a necessary change outside this plan's
scope (a real bug needing more than a narrow fix, a missing piece the
organisers' rules require that isn't listed here), stop, explain what was
found, its impact on the timeline, and get explicit approval before
proceeding. Do not silently expand a phase's scope.
