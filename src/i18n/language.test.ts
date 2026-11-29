import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { extractProfile } from '../core/extractor'
import { initialState, step } from '../core/dialog'
import { SCHEMES } from '../core/schemes'
import { documentNames, schemeBenefit, schemeName } from '../screens/localize'
import { recognitionLocaleFor, SAMPLE_STORY } from '../voice/languages'
import { ENGLISH } from './english'
import { STRINGS, stringLangFor, t, type StringLang } from './strings'

const DEVANAGARI = /[\u0900-\u097F]/
const TELUGU = /[\u0C00-\u0C7F]/
// The three languages kept in strings.ts; English lives in english.ts.
const LANGS: StringLang[] = ['hi', 'te', 'hinglish']
const KEYS = Object.keys(STRINGS)
const ALL_LANGS: StringLang[] = ['hi', 'te', 'hinglish', 'en']

describe('translation coverage', () => {
  it.each(KEYS)('%s has text in all three Indian languages', (key) => {
    for (const lang of LANGS) {
      expect(STRINGS[key][lang as 'hi' | 'te' | 'hinglish'], `${key} is missing ${lang}`).toBeTruthy()
    }
  })

  it('every Telugu string is really Telugu (no silent Hindi fallback)', () => {
    for (const key of KEYS) {
      const te = STRINGS[key].te!
      if (DEVANAGARI.test(te)) throw new Error(`${key}.te is Devanagari, not Telugu`)
      expect(t('te', key), `${key} resolves to Hindi in Telugu`).toBe(te)
    }
  })

  it('Hindi and Hinglish strings are not swapped', () => {
    for (const key of KEYS) {
      expect(TELUGU.test(STRINGS[key].hi)).toBe(false)
      expect(TELUGU.test(STRINGS[key].hinglish)).toBe(false)
    }
  })

  it('maps a picked language to its UI language, one to one', () => {
    expect(stringLangFor('hi')).toBe('hi')
    expect(stringLangFor('te')).toBe('te')
    expect(stringLangFor('hinglish')).toBe('hinglish')
    expect(stringLangFor('en')).toBe('en')
  })
})

describe('English is a complete fourth language', () => {
  it('has exactly the same keys as the Indian-language dictionary', () => {
    const english = Object.keys(ENGLISH).sort()
    const indian = [...KEYS].sort()
    expect(english.filter((k) => !indian.includes(k))).toEqual([])
    expect(indian.filter((k) => !english.includes(k))).toEqual([])
  })

  it.each(KEYS)('%s is real English, not Devanagari, Telugu or Roman Hindi', (key) => {
    const text = ENGLISH[key]
    expect(text, `${key} is missing English text`).toBeTruthy()
    expect(DEVANAGARI.test(text), `${key}.en contains Devanagari`).toBe(false)
    expect(TELUGU.test(text), `${key}.en contains Telugu`).toBe(false)
  })

  it('resolves English through t(), and never falls back to Hinglish', () => {
    for (const key of KEYS) expect(t('en', key)).toBe(ENGLISH[key])
    expect(t('en', 'label_yes')).toBe('Yes')
    expect(t('en', 'label_no')).toBe('No')
    expect(t('hinglish', 'label_yes')).toBe('Haan')
    expect(t('en', 'mode_title')).toContain('How would you like')
  })

  it('every language renders its own text for the same key', () => {
    for (const key of KEYS) {
      const rendered = ALL_LANGS.map((lang) => t(lang, key))
      for (const lang of ALL_LANGS) expect(rendered, `${key} is empty in ${lang}`).toBeTruthy()
    }
  })
})

describe('scheme content in every language', () => {
  it.each(SCHEMES.map((s) => s.id))('%s has Telugu name, benefit and documents', (id) => {
    const scheme = SCHEMES.find((s) => s.id === id)!
    expect(scheme.name_te).toBeTruthy()
    expect(scheme.benefit_te).toBeTruthy()
    for (const doc of scheme.documents) expect(doc.te).toBeTruthy()
  })

  it.each(SCHEMES.map((s) => s.id))('%s reads in Telugu, not Hindi or Roman', (id) => {
    const scheme = SCHEMES.find((s) => s.id === id)!
    for (const text of [schemeName(scheme, 'te'), schemeBenefit(scheme, 'te'), ...documentNames(scheme, 'te')]) {
      expect(DEVANAGARI.test(text)).toBe(false)
      expect(TELUGU.test(text) || /[A-Za-z0-9₹]/.test(text)).toBe(true)
    }
    expect(schemeName(scheme, 'hi')).toBe(scheme.name_hi)
    expect(schemeName(scheme, 'hinglish')).toBe(scheme.name_en)
    expect(schemeName(scheme, 'en')).toBe(scheme.name_en)
  })

  it.each(SCHEMES.map((s) => s.id))('%s has English name, benefit and documents', (id) => {
    const scheme = SCHEMES.find((s) => s.id === id)!
    const texts = [schemeName(scheme, 'en'), schemeBenefit(scheme, 'en'), ...documentNames(scheme, 'en')]
    expect(scheme.name_en).toBeTruthy()
    for (const text of texts) {
      expect(text).toBeTruthy()
      expect(DEVANAGARI.test(text)).toBe(false)
      expect(TELUGU.test(text)).toBe(false)
    }
  })
})

describe('sample mode follows the selected language', () => {
  it.each(ALL_LANGS)('%s has its own sample story', (lang) => {
    const sample = SAMPLE_STORY[lang]
    expect(sample).toBeTruthy()
    if (lang === 'te') expect(DEVANAGARI.test(sample)).toBe(false)
    if (lang === 'hi') expect(DEVANAGARI.test(sample)).toBe(true)
    if (lang === 'hinglish' || lang === 'en') expect(DEVANAGARI.test(sample)).toBe(false)
  })

  it.each(ALL_LANGS)('%s sample maps to the same fields, with the bank account not in the user’s name', (lang) => {
    const profile = extractProfile(SAMPLE_STORY[lang])
    expect(profile.occupation).toBe('street_vendor')
    expect(profile.dependants).toBe(3)
    expect(profile.has_bank_account).toBe(false)
  })
})

describe('speech locales', () => {
  it('uses the language’s own recognition locale, hi-IN for Hinglish and en-IN for English', () => {
    expect(recognitionLocaleFor('hi')).toBe('hi-IN')
    expect(recognitionLocaleFor('te')).toBe('te-IN')
    expect(recognitionLocaleFor('hinglish')).toBe('hi-IN')
    expect(recognitionLocaleFor('en')).toBe('en-IN')
  })
})

describe('changing language keeps the profile', () => {
  it('picking a language only sets the language and moves to the mode screen', () => {
    const start = { ...initialState(), lang: 'te' as const }
    const result = step(start, { type: 'languagePicked', lang: 'hi' })
    expect(result.state.lang).toBe('hi')
    expect(result.state.screen).toBe('mode')
    expect(result.state.profile).toEqual(start.profile)
  })
})

// Guards against new user-facing text being hardcoded in a screen again.
describe('screens have no hardcoded Hindi', () => {
  // HelloBubbles is the intentional trilingual decoration on the language picker (aria-hidden).
  const files = ['src/screens', 'src/components'].flatMap((dir) =>
    readdirSync(resolve(process.cwd(), dir))
      .filter((f) => f.endsWith('.tsx') && f !== 'HelloBubbles.tsx')
      .map((f) => [dir, f] as const),
  )
  it.each(files)('%s/%s', (dir, file) => {
    const source = readFileSync(resolve(process.cwd(), dir, file), 'utf8')
    expect(DEVANAGARI.test(source), `${file} contains hardcoded Devanagari`).toBe(false)
    expect(TELUGU.test(source), `${file} contains hardcoded Telugu`).toBe(false)
  })
})
