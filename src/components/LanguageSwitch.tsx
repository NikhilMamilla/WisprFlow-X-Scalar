import { LANGUAGES } from '../voice/languages'
import { stringLangFor, type StringLang } from '../i18n/strings'
import './LanguageSwitch.css'

// A small pill row to change which language a screen's text is shown in,
// independent of the voice dialog's own language (used by the standalone
// About page and the in-flow About overlay).
export default function LanguageSwitch({ value, onChange }: { value: StringLang; onChange: (lang: StringLang) => void }) {
  return (
    <div className="language-switch" role="group" aria-label="Language">
      {LANGUAGES.map((option) => {
        const optionLang = stringLangFor(option.code)
        return (
          <button
            key={option.code}
            type="button"
            className={optionLang === value ? 'language-switch-btn language-switch-btn--active' : 'language-switch-btn'}
            aria-pressed={optionLang === value}
            onClick={() => onChange(optionLang)}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
