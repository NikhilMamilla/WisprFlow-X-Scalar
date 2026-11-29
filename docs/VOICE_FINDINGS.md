# Voice findings (fill in by hand)

Open the diagnostic page (app root) on each device/browser and record what you see.

## Recognition (tap mic, speak, check live transcript + confidence)

| Device        | hi-IN | te-IN | en-IN |
|---------------|-------|-------|-------|
| Android Chrome | pass  | pass  | pass  |
| Laptop Chrome  | pass  | pass  | pass  |

## Voice available (speechSynthesis voice list non-empty for the language)

| Device        | hi-IN | te-IN | en-IN |
|---------------|-------|-------|-------|
| Android Chrome | pass  | pass  | pass  |
| Laptop Chrome  | pass  | pass  | pass  |

Confirmed 2026-11-28 by the project owner. Android Chrome was reached over an
HTTPS tunnel (ngrok) rather than a plain LAN address — plain HTTP to a
non-localhost address fails with `not-allowed` before any permission prompt,
since Chrome requires a secure context for `getUserMedia`/`SpeechRecognition`.
Mirror this for Docker/deployed testing: the shipped app must be served over
HTTPS (or localhost) for the mic to work on a phone at all.

## Notes

- Recognition: pass / fail / error code seen (e.g. not-allowed, no-speech, network, language-not-supported).
- Voice: pass if at least one voice listed and "Speak" is audible; fail (note "No voice for this language") otherwise.
