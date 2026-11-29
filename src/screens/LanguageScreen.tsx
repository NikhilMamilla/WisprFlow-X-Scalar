import type { CSSProperties } from 'react'
import { LANGUAGES } from '../voice/languages'
import type { LanguageCode } from '../core'
import HelloBubbles from '../components/HelloBubbles'
import './LanguageScreen.css'

// Same order as LANGUAGES: hi-IN, te-IN, en-IN. A subtitle (the language's
// own English name) plus an accent color give each card its own identity
// instead of three identical blue bars.
const LANG_META: Record<LanguageCode, { subtitle: string; accent: string }> = {
  'hi-IN': { subtitle: 'Hindi', accent: 'var(--mint)' },
  'te-IN': { subtitle: 'Telugu', accent: 'var(--lavender)' },
  'en-IN': { subtitle: 'Hinglish', accent: 'var(--orange)' },
}

export default function LanguageScreen({ onPick }: { onPick: (lang: LanguageCode) => void }) {
  return (
    <div className="language-screen">
      <HelloBubbles />
      <div className="language-content">
        <img className="language-logo" src="/Logo.png" alt="" />
        <h1 tabIndex={-1} data-screen-title>
          Haq <span className="accent">Bolo</span>
        </h1>
        <p className="tagline">Speak. We find your schemes.</p>
        <div className="language-buttons">
          {LANGUAGES.map((lang) => {
            const meta = LANG_META[lang.code]
            return (
              <button
                key={lang.code}
                type="button"
                className="language-button"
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
