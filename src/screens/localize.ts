// Picks the right-language text out of a Scheme's per-language fields, and labels
// profile values (occupation, urban_or_rural) that are otherwise raw code identifiers.
// The fallback rule itself lives in src/core/localization.ts.
import { textIn, type TextLang } from '../core/localization'
import type { Occupation, Scheme } from '../core'
import { t, type StringLang } from '../i18n/strings'

// Hinglish reads the Roman-script fields of the catalogue; English reads the
// English ones. They share the 'en' slot of LocalizedText but are different UI
// languages, and must never be shown for each other.
function schemeTextLang(lang: StringLang): TextLang {
  return lang === 'hinglish' ? 'en' : lang
}

export function schemeName(scheme: Scheme, lang: StringLang): string {
  return textIn({ en: scheme.name_en, hi: scheme.name_hi, te: scheme.name_te }, schemeTextLang(lang))
}

export function schemeBenefit(scheme: Scheme, lang: StringLang): string {
  return textIn(
    { en: scheme.benefit_en, hi: scheme.benefit_hi, en_roman: scheme.benefit_en_roman, te: scheme.benefit_te },
    schemeTextLang(lang),
    { roman: lang === 'hinglish' },
  )
}

export function documentNames(scheme: Scheme, lang: StringLang): string[] {
  return scheme.documents.map((d) =>
    textIn({ en: d.en, hi: d.hi, en_roman: d.en_roman, te: d.te }, schemeTextLang(lang), {
      roman: lang === 'hinglish',
    }),
  )
}

export function occupationLabel(occupation: Occupation, lang: StringLang): string {
  return t(lang, `label_occupation_${occupation}`)
}

export function urbanRuralLabel(value: 'urban' | 'rural', lang: StringLang): string {
  return t(lang, value === 'urban' ? 'label_urban' : 'label_rural')
}

// "2026-11-28" -> "28 Nov 2026". Falls back to the raw text for anything unparseable.
export function formatCheckedOn(iso: string | null | undefined): string {
  if (!iso) return '—'
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}
