import type { LanguageCode } from '../core/dialog'

export interface VoiceOption {
  name: string
  lang: string
  localService: boolean
}

export function isSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

// Matches voices whose lang starts with the language code's 2-letter prefix
// (e.g. "hi-IN" matches "hi-IN", "hi_IN", "hi").
export function getVoicesForLanguage(langCode: string): VoiceOption[] {
  if (!isSynthesisSupported()) return []
  const prefix = langCode.split('-')[0].toLowerCase()
  return window.speechSynthesis
    .getVoices()
    .filter((v) => v.lang.toLowerCase().startsWith(prefix))
    .map((v) => ({ name: v.name, lang: v.lang, localService: v.localService }))
}

// Voice lists load asynchronously on first page load in some browsers.
export function onVoicesChanged(callback: () => void): () => void {
  if (!isSynthesisSupported()) return () => {}
  window.speechSynthesis.addEventListener('voiceschanged', callback)
  return () => window.speechSynthesis.removeEventListener('voiceschanged', callback)
}

export function speak(text: string, lang: string, onEnd?: () => void): void {
  if (!isSynthesisSupported()) {
    onEnd?.()
    return
  }
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = lang
  // 1 is the loudest the Web Speech API allows (it plays through the
  // device's own volume, which the page can't boost past); a touch slower
  // than the 1.0 default reads clearer on a phone speaker in a noisy street.
  utterance.volume = 1
  utterance.rate = 0.95
  // Speak with a voice that really matches the chosen language, not the
  // browser default, and prefer a female one — most installed Hindi/English
  // packs default to a male voice otherwise.
  const prefix = lang.split('-')[0].toLowerCase()
  const candidates = window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith(prefix))
  const voice = candidates.find((v) => !isLikelyMaleVoice(v.name)) ?? candidates[0]
  if (voice) {
    // Some engines throw when handed a voice object they did not create
    // (Safari, and any injected/third-party voice list). A missing voice must
    // never stop the question from being spoken at all.
    try {
      utterance.voice = voice
    } catch {
      /* fall back to the engine's default voice for this lang */
    }
  }
  if (onEnd) {
    utterance.onend = onEnd
    utterance.onerror = onEnd
  }
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}

export function cancel(): void {
  if (!isSynthesisSupported()) return
  window.speechSynthesis.cancel()
}

export function getAllVoices(): VoiceOption[] {
  if (!isSynthesisSupported()) return []
  return window.speechSynthesis.getVoices().map((v) => ({ name: v.name, lang: v.lang, localService: v.localService }))
}

function hasVoiceFor(prefix: string, voices: VoiceOption[]): boolean {
  return voices.some((v) => v.lang.toLowerCase().startsWith(prefix))
}

// The Web Speech API exposes no real gender field, only a name — Chrome's
// own voices spell it out ("Google UK English Female"), installed system
// voices usually don't, so this also denylists common male voice names from
// the Hindi/English/Telugu packs Windows and Android ship.
const MALE_VOICE_NAMES = ['david', 'mark', 'james', 'hemant', 'prabhat', 'madhur', 'ravi', 'ajit', 'rishi', 'guy']

function isLikelyMaleVoice(name: string): boolean {
  const n = name.toLowerCase()
  if (n.includes('female')) return false
  if (n.includes('male')) return true
  return MALE_VOICE_NAMES.some((m) => n.includes(m))
}

export type SpeechDecision =
  | { kind: 'voice'; speakLang: string } // speak the chosen language's own string, with its own voice
  | { kind: 'fallback_en'; speakLang: 'en-IN' } // Hindi only: no hi voice, but an en-IN voice exists
  | { kind: 'text_only' } // no usable voice: show text, don't call speechSynthesis

// Pure: decides which voice/language to speak with, given what's installed.
// Telugu never borrows another language's voice. Hindi may fall back to en-IN
// (speaking the English text). Hinglish is Roman Hindi, not really a separate
// language, so it prefers an actual hi-IN voice over a (usually male, by default
// on most systems) English one, and only uses en-IN if there is no Hindi voice at
// all. English never borrows a Hindi voice: it has its own text and its own voice.
export function chooseSpeech(lang: LanguageCode, voices: VoiceOption[]): SpeechDecision {
  if (lang === 'hinglish') {
    if (hasVoiceFor('hi', voices)) return { kind: 'voice', speakLang: 'hi-IN' }
    if (hasVoiceFor('en', voices)) return { kind: 'voice', speakLang: 'en-IN' }
    return { kind: 'text_only' }
  }
  if (lang === 'en') {
    return hasVoiceFor('en', voices) ? { kind: 'voice', speakLang: 'en-IN' } : { kind: 'text_only' }
  }
  if (lang === 'te') {
    return hasVoiceFor('te', voices) ? { kind: 'voice', speakLang: 'te-IN' } : { kind: 'text_only' }
  }
  if (hasVoiceFor('hi', voices)) return { kind: 'voice', speakLang: 'hi-IN' }
  if (hasVoiceFor('en', voices)) return { kind: 'fallback_en', speakLang: 'en-IN' }
  return { kind: 'text_only' }
}
