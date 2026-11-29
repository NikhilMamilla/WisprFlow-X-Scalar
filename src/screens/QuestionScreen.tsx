import { useState } from 'react'
import Button from '../components/Button'
import type { InteractionMode } from '../core'
import { t, type StringLang } from '../i18n/strings'
import './QuestionScreen.css'

// `text` is what the extractor receives, so it stays in the spellings it understands;
// only the visible label is translated.
const OCCUPATION_QUICK = [
  { labelKey: 'quick_vendor', text: 'thela' },
  { labelKey: 'quick_construction', text: 'mazdoor' },
  { labelKey: 'quick_delivery', text: 'delivery' },
  { labelKey: 'quick_other', text: 'auto' },
]

export default function QuestionScreen({
  text,
  mode,
  lang,
  interactionMode,
  quick,
  listening,
  interim,
  heard,
  notice,
  primaryFallback,
  showSkip,
  message,
  onYesNo,
  onNumber,
  onText,
  onSkip,
  onListen,
  onStop,
}: {
  text: string
  mode: 'yesno' | 'number' | 'open'
  lang: StringLang
  interactionMode: InteractionMode
  quick?: boolean // occupation shortcuts only: a state question must not show "Thela / Rehdi"
  listening: boolean
  interim: string
  heard?: string // the transcript that was just accepted, shown back to the person
  notice?: string | null // e.g. an unrecognised place name
  primaryFallback?: boolean // after two low-confidence failures: make manual controls stand out
  showSkip?: boolean // after an off-topic answer: offer a way out
  message?: string | null // microphone problems, in the person's language
  onYesNo: (value: 'yes' | 'no') => void
  onNumber: (value: number) => void
  onText: (text: string) => void
  onSkip: () => void
  onListen: () => void
  onStop: () => void
}) {
  const [numberInput, setNumberInput] = useState('')
  const [textInput, setTextInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const talking = interactionMode === 'talk'

  function submitNumber() {
    const raw = numberInput.trim()
    const n = Number(raw)
    // Only real numbers move on: an empty box, words, or a negative amount must
    // not become a profile value. Nothing here is guessed.
    if (raw === '' || !Number.isFinite(n) || n < 0) {
      setError(t(lang, 'invalid_number_message'))
      return
    }
    setError(null)
    onNumber(n)
    setNumberInput('')
  }

  function submitText() {
    if (!textInput.trim()) return
    onText(textInput.trim())
    setTextInput('')
  }

  return (
    <div className={primaryFallback ? 'question-screen primary-fallback' : 'question-screen'}>
      <span className="eyebrow">{t(lang, 'eyebrow_question')}</span>
      <div aria-live="polite" aria-atomic="true">
        <p className="question-text" tabIndex={-1} data-screen-title>
          {text}
        </p>
      </div>

      {notice && (
        <p className="question-notice" role="alert">
          {notice}
        </p>
      )}
      {message && (
        <p className="question-notice" role="status">
          {message}
        </p>
      )}
      {talking && listening && <p className="listening-indicator">{interim || t(lang, 'mic_listening')}</p>}
      {talking && !listening && heard && <p className="heard-line">{t(lang, 'heard_you_said', { text: heard })}</p>}

      {mode === 'yesno' && (
        <div className="yesno-buttons">
          <Button variant="primary" className="yes-button" onClick={() => onYesNo('yes')}>
            {t(lang, 'label_yes')}
          </Button>
          <Button variant="secondary" className="no-button" onClick={() => onYesNo('no')}>
            {t(lang, 'label_no')}
          </Button>
        </div>
      )}

      {mode === 'number' && (
        <div className="number-block">
          <div className="number-input-row">
            <label className="visually-hidden" htmlFor="number-answer">
              {t(lang, 'enter_number_hint')}
            </label>
            <input
              id="number-answer"
              type="number"
              inputMode="numeric"
              min={0}
              className="number-input"
              value={numberInput}
              onChange={(e) => {
                setNumberInput(e.target.value)
                if (error) setError(null)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitNumber()
              }}
              placeholder="0"
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? 'number-error' : undefined}
            />
            <Button variant="primary" onClick={submitNumber}>
              {t(lang, 'submit_label')}
            </Button>
          </div>
          {error && (
            <p className="field-error" id="number-error" role="alert">
              {error}
            </p>
          )}
        </div>
      )}

      {mode === 'open' && (
        <>
          <div className="open-input-row">
            <label className="visually-hidden" htmlFor="text-answer">
              {t(lang, 'answer_placeholder')}
            </label>
            <input
              id="text-answer"
              type="text"
              className="open-input"
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') submitText()
              }}
              placeholder={t(lang, 'answer_placeholder')}
            />
            <Button variant="primary" onClick={submitText}>
              {t(lang, 'submit_label')}
            </Button>
          </div>
          {quick && (
            <div className="occupation-quick">
              {OCCUPATION_QUICK.map((o) => (
                <Button key={o.labelKey} variant="secondary" onClick={() => onText(o.text)}>
                  {t(lang, o.labelKey)}
                </Button>
              ))}
            </div>
          )}
        </>
      )}

      <div className="question-actions">
        {talking && (
          <Button variant="secondary" onClick={listening ? onStop : onListen}>
            {t(lang, listening ? 'stop_listening_label' : 'mic_retry_label')}
          </Button>
        )}
        {showSkip && (
          <Button variant="secondary" className="skip-button" onClick={onSkip}>
            {t(lang, 'skip_label')}
          </Button>
        )}
      </div>
    </div>
  )
}
