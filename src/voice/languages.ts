import type { LanguageCode } from '../core/dialog'

// The four UI languages. `label` is each language's own name in its own script,
// which is what the language picker shows — never a translation of the name.
export interface VoiceLanguage {
  code: LanguageCode
  label: string
  sample: string
}

export const LANGUAGES: VoiceLanguage[] = [
  { code: 'hi', label: 'हिन्दी', sample: 'नमस्ते, मैं हक बोलो से बात कर रहा हूँ।' },
  { code: 'te', label: 'తెలుగు', sample: 'నమస్తే, నేను హక్ బోలో నుండి మాట్లాడుతున్నాను.' },
  { code: 'hinglish', label: 'Hinglish', sample: 'Hello, main Haq Bolo se baat kar raha hoon.' },
  { code: 'en', label: 'English', sample: 'Hello, I am talking to Haq Bolo.' },
]

// Demo story per UI language, used by the "Play a sample" button. Each one is written in
// that language and only says things the extractor understands, so sample mode gives
// the same honest starting profile in every language.
export const SAMPLE_STORY: Record<LanguageCode, string> = {
  hi: 'मैं ठेला लगाता हूँ, तीन बच्चे हैं, किराये के घर में रहता हूँ, बैंक खाता भाई के नाम पर है।',
  te: 'నేను కూరగాయలు అమ్ముతాను, 3 పిల్లలు ఉన్నారు, అద్దె ఇంట్లో ఉంటాను, బ్యాంక్ ఖాతా అన్న పేరు మీద ఉంది.',
  hinglish:
    'Main thela lagata hoon, teen bachche hain, kiraye ke ghar mein rehta hoon, bank account bhai ke naam pe hai.',
  en: 'I sell vegetables on a cart, I have three children, I live in a rented house, the bank account is in my brother’s name.',
}

// A second sample: a Hyderabad construction worker with 90+ days in the year and his
// own account, so the Telangana registration can be demonstrated.
export const SECOND_SAMPLE_STORY: Record<LanguageCode, string> = {
  hi: SAMPLE_STORY.hi,
  te: SAMPLE_STORY.te,
  hinglish:
    'Main Hyderabad mein construction worker hoon, 32 saal ka hoon, pichhle saal 90 din se zyada kaam kiya, mera apna bank account hai.',
  en: 'I am a construction worker in Hyderabad, I am 32 years old, I worked more than 90 days last year, I have my own bank account.',
}

export function sampleStoryFor(lang: LanguageCode, index = 0): string {
  const stories = [SAMPLE_STORY[lang] ?? SAMPLE_STORY.en, SECOND_SAMPLE_STORY[lang] ?? SECOND_SAMPLE_STORY.en]
  return stories[index % stories.length]
}

// Fixed sentence used by the developer diagnostic page only.
export const FIXED_SAMPLE_SENTENCE = SAMPLE_STORY.hinglish

// Locale handed to Web Speech recognition. Hinglish speech is mostly Hindi words in a
// mixed English sentence, so hi-IN recognises it better than en-IN; the extractor
// understands both Devanagari and Roman output. English is recognised as en-IN.
export function recognitionLocaleFor(code: LanguageCode): string {
  if (code === 'hinglish') return 'hi-IN'
  if (code === 'en') return 'en-IN'
  return code === 'hi' ? 'hi-IN' : 'te-IN'
}

// Locale handed to speechSynthesis for the question text.
export function speechLocaleFor(code: LanguageCode): string {
  return recognitionLocaleFor(code)
}
