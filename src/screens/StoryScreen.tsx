import { useState } from 'react'
import type { InteractionMode, Profile } from '../core'
import { t, type StringLang } from '../i18n/strings'
import { sampleStoryFor } from '../voice/languages'
import Button from '../components/Button'
import DotField from '../components/DotField'
import Waveform from '../components/Waveform'
import ProfileChips from './ProfileChips'
import './StoryScreen.css'

export default function StoryScreen({
  profile,
  lang,
  interactionMode,
  listening,
  interim,
  primaryFallback,
  message,
  onMicTap,
  onSubmitText,
}: {
  profile: Profile
  lang: StringLang
  interactionMode: InteractionMode
  listening: boolean
  interim: string
  primaryFallback?: boolean // after two low-confidence failures: make typed/sample stand out
  message?: string | null // mic denied, recognition unsupported, nothing heard
  onMicTap: () => void
  onSubmitText: (text: string) => void
}) {
  const [sampleIndex, setSampleIndex] = useState(0)
  const [typed, setTyped] = useState('')
  const talking = interactionMode === 'talk'

  // One Submit button does three jobs, in order: while the mic is still
  // listening, stop it and send whatever was heard (same as tapping the mic
  // a second time). If the session already ended by itself — Android Chrome
  // does this after a short pause — the heard text is sitting in `interim`
  // but was never handed off anywhere, so send that next. Only then fall
  // back to the typed box.
  function submit() {
    if (talking && listening) {
      onMicTap()
      return
    }
    if (talking && interim.trim()) {
      onSubmitText(interim.trim())
      return
    }
    if (!typed.trim()) return
    onSubmitText(typed.trim())
    setTyped('')
  }

  return (
    <div className={talking ? 'story-screen' : 'story-screen story-screen--type'}>
      <DotField />
      <div className="story-content">
        <span className="eyebrow">{t(lang, 'eyebrow_story')}</span>
        <h1 className="story-title" tabIndex={-1} data-screen-title>
          {t(lang, 'story_prompt')}
        </h1>

        {message && (
          <p className="mic-message" role="status">
            {message}
          </p>
        )}

        {talking && (
          <>
            <div className="mic-wrap">
              {listening && (
                <div className="mic-rings" aria-hidden="true">
                  <span className="ring" />
                  <span className="ring" />
                  <span className="ring" />
                </div>
              )}
              <button
                type="button"
                className={listening ? 'story-mic listening' : 'story-mic'}
                aria-pressed={listening}
                aria-label={t(lang, listening ? 'mic_stop' : 'mic_start')}
                onClick={onMicTap}
              >
                {listening ? t(lang, 'mic_stop') : t(lang, 'mic_start')}
              </button>
            </div>

            <Waveform active={listening} bars={7} />

            <p className="transcript" aria-live="polite">
              {interim || (listening ? t(lang, 'mic_listening') : ' ')}
            </p>
          </>
        )}

        <ProfileChips profile={profile} lang={lang} />

        <div className={primaryFallback ? 'fallback primary-fallback' : 'fallback'}>
          {!talking && (
            <p className="type-hint" id="story-type-hint">
              {t(lang, 'type_story_hint')}
            </p>
          )}
          <label className="visually-hidden" htmlFor="story-text">
            {t(lang, 'answer_placeholder')}
          </label>
          <textarea
            id="story-text"
            className="type-box"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            placeholder={t(lang, 'answer_placeholder')}
            rows={talking ? 3 : 5}
            disabled={talking && listening}
            aria-describedby={!talking ? 'story-type-hint' : undefined}
          />
          <div className="fallback-buttons">
            <Button variant="primary" onClick={submit}>
              {t(lang, 'submit_label')}
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                onSubmitText(sampleStoryFor(lang, sampleIndex))
                setSampleIndex((n) => n + 1)
              }}
            >
              {t(lang, 'play_sample_label')}
            </Button>
          </div>
          {!talking && <p className="voice-hint">{t(lang, 'voice_optional_hint')}</p>}
        </div>
      </div>
    </div>
  )
}
