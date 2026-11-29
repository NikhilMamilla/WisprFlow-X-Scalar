import type { InteractionMode } from '../core'
import { t, type StringLang } from '../i18n/strings'
import './ModeScreen.css'

// The one decision the old flow skipped: talk or type. Nothing is spoken and the
// microphone stays untouched until this screen is answered.
function TalkIcon() {
  return (
    <svg className="mode-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 3.5a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0v-5a3 3 0 0 0-3-3Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
      />
      <path d="M6 11.5a6 6 0 0 0 12 0" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
      <path d="M12 17.5v3" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
    </svg>
  )
}

function TypeIcon() {
  return (
    <svg className="mode-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <rect x="3" y="6.5" width="18" height="11" rx="2.2" fill="none" stroke="currentColor" strokeWidth="1.9" />
      <path
        d="M7 10h.01M11 10h.01M15 10h.01M7.5 14h9"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  )
}

export default function ModeScreen({
  lang,
  onPick,
}: {
  lang: StringLang
  onPick: (mode: InteractionMode) => void
}) {
  return (
    <div className="mode-screen">
      <div className="mode-content">
        <h1 className="mode-title" tabIndex={-1} data-screen-title>
          {t(lang, 'mode_title')}
        </h1>
        <p className="mode-subtitle">{t(lang, 'mode_subtitle')}</p>

        <div className="mode-options">
          <button type="button" className="mode-option mode-option--talk" onClick={() => onPick('talk')}>
            <span className="mode-option-icon">
              <TalkIcon />
            </span>
            <span className="mode-option-text">
              <strong className="mode-option-title">{t(lang, 'mode_talk_title')}</strong>
              <span className="mode-option-body">{t(lang, 'mode_talk_body')}</span>
              <span className="mode-option-hint">{t(lang, 'mode_talk_hint')}</span>
            </span>
          </button>

          <button type="button" className="mode-option mode-option--type" onClick={() => onPick('type')}>
            <span className="mode-option-icon">
              <TypeIcon />
            </span>
            <span className="mode-option-text">
              <strong className="mode-option-title">{t(lang, 'mode_type_title')}</strong>
              <span className="mode-option-body">{t(lang, 'mode_type_body')}</span>
              <span className="mode-option-hint">{t(lang, 'mode_type_hint')}</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  )
}
