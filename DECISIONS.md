# Decisions

Architectural and product decisions that aren't obvious from the diff
alone. Add a new entry below for anything a future session (or reviewer)
would otherwise have to re-derive or re-litigate.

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
