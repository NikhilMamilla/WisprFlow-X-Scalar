# Manual and real-device tests

Automated coverage lives in `npm test` (unit) and `npx playwright test` (real
browser, simulated speech). This file is the part automation cannot prove: an
actual human speaking into an actual microphone.

Run it on a phone (Android Chrome) and on a laptop (Chrome). Tick a box only when
you have seen it yourself, on the build you are testing.

## 0. Before you start

- Chrome or Edge. Firefox has no speech recognition: it must show the "recognition
  does not work in this browser" notice and let the person finish by typing.
- On a phone, the page must be served over **https** or from `localhost`. Chrome
  refuses the microphone on a plain `http://<lan-ip>` address before it ever asks
  for permission. Use an https tunnel (e.g. `ngrok http 5173`) for a local build.
- Two separate things can be missing: **recognition** (hearing you) and a
  **voice** for speaking (speechSynthesis). A language can hear but not speak, and
  the app then shows a "no voice, everything is written" banner instead of failing.

## 1. Entry: language, then how you want to continue

- [ ] Opening `/start` shows four languages, each in its own script: हिन्दी, తెలుగు, Hinglish, English.
- [ ] The language screen speaks nothing and asks for no microphone permission.
- [ ] After choosing a language, a second screen asks "How would you like to continue?" with **Talk** and **Type**.
- [ ] Choosing **Type** never asks for microphone permission, on any screen, at any point.
- [ ] Choosing **Talk** speaks the welcome line and then opens the microphone by itself.

## 2. Talk mode, happy path

- [ ] Hindi: say "मैं ठेला लगाता हूँ, तीन बच्चे हैं, किराये के घर में रहता हूँ, बैंक खाता भाई के नाम पर है।" Chips fill in as you speak; the next question is about age.
- [ ] Hinglish: say your age as a number word ("battis") and hear it read back correctly.
- [ ] Telugu: complete the same story in Telugu (or note the "no Telugu voice" banner and confirm every question is readable as text).
- [ ] English: say "I sell vegetables on a cart, I have three children, the bank account is in my brother's name." The same profile is extracted as in Hindi.
- [ ] After the welcome, the microphone opens without tapping anything.
- [ ] Questions are spoken first, and the microphone is not open while the app is still talking.
- [ ] The read-back question ("I heard your age is 32 years. Is that right?") waits for a yes/no.
- [ ] Results are spoken in the chosen language; cards show the source and the verified status.

## 3. Talk mode, what goes wrong in the real world

- [ ] Say nothing for 6 seconds: you hear "Speak, I am listening." After 12 seconds listening stops.
- [ ] Answer with a single short word ("haan"): it is accepted; you are not told your voice was unclear.
- [ ] Speak a full answer, then stop mid-way: whatever is on screen is accepted when you tap Stop.
- [ ] Cover the microphone / speak from across the room: after two empty attempts the large Haan/Nahi buttons and the text box become the obvious controls, and the mic stops reopening by itself.
- [ ] Play loud background noise: you get a plain message ("I could not hear anything"), never an error code such as `no-speech` or `network`.
- [ ] Deny the microphone permission: a plain sentence explains it, and the typed box plus "Play a sample" still finish the whole flow.
- [ ] Tap "Speak again" on a question: the question is spoken again and the mic reopens.
- [ ] Tap "Stop listening" while the app is listening: what is on screen is accepted.
- [ ] Say a wrong age, then answer No at the read-back: it asks again instead of using the wrong number.
- [ ] Give two different ages in one story: it asks which one is right.
- [ ] Tap the mic while the app is speaking: the speech stops at once and it listens.

## 4. Type mode

- [ ] Every question is readable as text, with no listening animation, no microphone icon and no voice-specific warnings.
- [ ] The whole journey finishes without ever touching the microphone.
- [ ] The story box accepts a long paragraph; Submit moves to the first follow-up.
- [ ] A number question rejects an empty box, words, and a negative number with a plain message, and accepts only a number.
- [ ] A state question rejects an unknown place with a plain message and asks again.
- [ ] The hint "If typing is difficult, you can use your voice too" is visible and is not a hidden mode switch.
- [ ] "Play a sample" fills the journey with the same sample story in the chosen language.

## 5. Languages (repeat the typed journey in all four)

- [ ] हिन्दी: every question, button, message and result is Devanagari Hindi; no English or Telugu leaks in.
- [ ] తెలుగు: every question, button, message and result is Telugu script; no Devanagari leaks in.
- [ ] Hinglish: Roman Hindi throughout, with the English scheme names where the catalogue has them.
- [ ] English: plain English throughout; no Roman Hindi strings appear.
- [ ] The spoken question and the written question are always in the same language.
- [ ] Switching language inside the About panel does not change the answers already collected.

## 6. Rules sanity (check the reason, not just the badge)

- [ ] Age 42 is not matched to PM-SYM, and the card says the entry age stops at 40.
- [ ] Someone in EPF or ESIC is not matched to PM-SYM or e-Shram.
- [ ] A construction worker in Telangana with 90+ days sees the Telangana registration; the same worker in another state does not.
- [ ] A scheme whose rules are not fully verified says "likely — confirm at the office", never "you qualify".
- [ ] The printed sheet says it is guidance, not an application.

## Status of this checklist

The previous build of the app (three languages, a single voice-first flow) was
run end to end by the project owner on 2026-11-28 on Android Chrome over an HTTPS
tunnel and on laptop Chrome, and is recorded in `docs/VOICE_FINDINGS.md`.

The **Talk/Type mode flow, the English language and the new recognition handling
have not yet been confirmed on a real microphone** by a human. Until they are,
treat that half of this checklist as open, not as passed. The automated browser
suite (`e2e/haq-bolo.spec.ts`) covers the same event shapes with a simulated
recognizer, which proves the app's handling but not the device's audio.
