import type { CSSProperties } from 'react'
import type { LanguageCode } from '../core'
import { LANGUAGES } from '../voice/languages'
import { t } from '../i18n/strings'
import HelloBubbles from '../components/HelloBubbles'
import './LanguageScreen.css'

// Same order as LANGUAGES: hi, te, hinglish, en. Each card shows the language's
// own name in its own script, with its English name underneath so a family member
// or a judge can find it too.
const LANG_META: Record<LanguageCode, { subtitle: string; accent: string }> = {
  hi: { subtitle: 'Hindi', accent: 'var(--mint)' },
  te: { subtitle: 'Telugu', accent: 'var(--lavender)' },
  hinglish: { subtitle: 'Hinglish', accent: 'var(--orange)' },
  en: { subtitle: 'English', accent: 'var(--pink)' },
}

// Shown in all four languages at once: this is the one screen that comes before a
// language has been chosen, so it must not assume any single one.
const CHOOSE = (['hi', 'te', 'hinglish', 'en'] as const).map((lang) => t(lang, 'choose_language')).join(' · ')

export default function LanguageScreen({ onPick }: { onPick: (lang: LanguageCode) => void }) {
  return (
    <div className="language-screen">
      <HelloBubbles />
      <div className="language-content">
        <img className="language-logo" src="/Logo.png" alt="" />
        <h1 tabIndex={-1} data-screen-title>
          Haq <span className="accent">Bolo</span>
        </h1>
        <p className="tagline">{CHOOSE}</p>
        <div className="language-buttons">
          {LANGUAGES.map((lang) => {
            const meta = LANG_META[lang.code]
            return (
              <button
                key={lang.code}
                type="button"
                className="language-button"
                lang={lang.code === 'hinglish' ? 'hi-Latn' : lang.code}
                style={{ '--lang-accent': meta.accent } as CSSProperties}
                onClick={() => onPick(lang.code)}
              >
                <span className="language-button-word">{lang.label}</span>
                <span className="language-button-sub">{meta.subtitle}</span>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
