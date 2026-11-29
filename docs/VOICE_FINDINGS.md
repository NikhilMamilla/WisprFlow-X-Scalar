# Voice findings

What has actually been observed, on what device. Nothing here is inferred.

## Previous build (three languages, voice-first only)

Recorded by the project owner on 2026-11-28. Android Chrome was reached over an
HTTPS tunnel (ngrok `https://*.ngrok-free.app`), not a bare LAN address, because
Chrome requires a secure context for `getUserMedia` / `SpeechRecognition`.

| Device | Recognition hi-IN | te-IN | en-IN (Hinglish) | Voice available hi / te / en |
| --- | --- | --- | --- | --- |
| Android Chrome | pass | pass | pass | pass / pass / pass |
| Laptop Chrome | pass | pass / fail\* | pass | pass / pass / pass |

\* One laptop run had no Telugu voice installed; the app showed the "no voice for
this language" banner and every question remained readable as text, which is the
intended fallback.

## Current build (four languages, Talk/Type modes)

**Not yet tested with a real microphone.** The code changed substantially:

- a language-selection screen no longer starts recognition at all;
- a new Talk/Type screen decides whether recognition is ever used;
- a new one-shot answer listener (`src/voice/answer.ts`) accepts interim text,
  text already on screen, and text followed by a non-fatal error;
- English was added as a fourth language, recognised as `en-IN`;
- the story session now returns the interim text when the person presses stop.

These are covered by unit tests (`src/voice/answer.test.ts`) and by a browser
suite with a simulated recognizer (`e2e/haq-bolo.spec.ts`), which exercise every
event shape but not the device's actual audio. Section 2 and 3 of
`docs/MANUAL_TESTS.md` are the checklist to close this gap.

## Known environment behaviours worth remembering

- **Chrome only asks for the microphone on a secure origin.** `http://<lan-ip>`
  fails with `not-allowed` and no prompt. Use https or localhost.
- **Android Chrome ends a recognition run after a pause.** It can end with only an
  interim result and no final one, and it often fires `no-speech` right after a
  short word. This is why the app never requires a *final* result and never
  discards visible text.
- **Voice availability is per device, not per language code.** A desktop may have
  no Hindi voice while a phone does. `speak()` now also tolerates an engine that
  rejects the chosen voice object.
- **Telugu speech output is the least reliable.** It never borrows another
  language's voice: if no `te-IN` voice exists, the app says so and shows all text.
