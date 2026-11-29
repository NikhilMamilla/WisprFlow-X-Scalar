import { useEffect, useRef, useState } from 'react'
import {
  initialState,
  step,
  LOW_CONFIDENCE_LIMIT,
  OFF_TOPIC_LIMIT,
  type DialogEvent,
  type DialogState,
  type Effect,
  type LanguageCode,
  type ListenMode,
} from './core'
import { parseSpokenNumber, parseYesNo } from './core/answers'
import { stringLangFor, t, type StringLang } from './i18n/strings'
import { forgetEvaluation, rememberEvaluation } from './explore/session'
import { isRecognitionSupported } from './voice/recognition'
import { createAnswerListener, type AnswerListener } from './voice/answer'
import { createSession, type ListeningSession } from './voice/session'
import { recognitionLocaleFor, speechLocaleFor } from './voice/languages'
import { cancel, chooseSpeech, getAllVoices, isSynthesisSupported, onVoicesChanged, speak } from './voice/synthesis'
import Footer from './components/Footer'
import Header from './components/Header'
import LanguageSwitch from './components/LanguageSwitch'
import WhatIUnderstood from './components/WhatIUnderstood'
import AboutScreen from './screens/AboutScreen'
import ExploreScreen from './screens/ExploreScreen'
import ConflictScreen from './screens/ConflictScreen'
import LanguageScreen from './screens/LanguageScreen'
import ModeScreen from './screens/ModeScreen'
import QuestionScreen from './screens/QuestionScreen'
import ResultsScreen from './screens/ResultsScreen'
import SheetScreen from './screens/SheetScreen'
import StoryScreen from './screens/StoryScreen'
import './Flow.css'

const NIGHT_SCREENS = new Set(['language', 'mode', 'story'])
const SILENCE_NUDGE_MS = 6000
const SILENCE_STOP_MS = 12000

export default function Flow() {
  const [state, setState] = useState<DialogState>(() => initialState())
  const [history, setHistory] = useState<DialogState[]>([])
  const [listening, setListening] = useState(false)
  const [interim, setInterim] = useState('')
  const [heard, setHeard] = useState('')
  const [showAbout, setShowAbout] = useState(false)
  const [showExplore, setShowExplore] = useState(false)
  const [aboutLang, setAboutLang] = useState<StringLang | null>(null)
  const [voicesReady, setVoicesReady] = useState(false)
  const [micMessage, setMicMessage] = useState<string | null>(null)

  const screenRef = useRef<HTMLDivElement>(null)
  const storySession = useRef<ListeningSession | null>(null)
  const answerListener = useRef<AnswerListener | null>(null)
  const silenceTimer = useRef<number | undefined>(undefined)
  const hardStopTimer = useRef<number | undefined>(undefined)
  // The reducer is driven from the latest state even when two events arrive in the
  // same tick (a fast double tap, or a recognizer settling while the person types).
  const stateRef = useRef(state)

  const lang = state.lang ?? 'en'
  const stringLang = stringLangFor(lang)
  // One flag decides everything voice-related. In type mode there is no speaking,
  // no recognition, no microphone permission and no listening UI at all.
  const voiceOn = state.mode === 'talk'
  // Event handlers run before React re-renders, so they must read the mode from the
  // same synchronous snapshot the reducer used (stateRef), not from `voiceOn`.
  const isTalk = () => stateRef.current.mode === 'talk'
  const noVoice =
    voiceOn && voicesReady && isSynthesisSupported() && chooseSpeech(lang, getAllVoices()).kind === 'text_only'

  // Screen changes move focus to the new screen's heading for screen readers.
  useEffect(() => {
    const heading = screenRef.current?.querySelector<HTMLElement>('[data-screen-title]')
    heading?.focus()
  }, [state.screen, showAbout, showExplore])

  // The explorer lives on its own URL; keep this tab's evaluation in memory so it
  // can show "your result" per scheme. Starting over clears it again.
  useEffect(() => {
    if (state.screen === 'results' && state.results.length > 0) rememberEvaluation(state.profile, state.results)
    if (state.screen === 'language') forgetEvaluation()
  }, [state.screen, state.results, state.profile])

  // A transcript shown for one question must not linger over the next one.
  useEffect(() => {
    setHeard('')
    setMicMessage(null)
  }, [state.screen, state.currentFollowup?.field])

  // Voices can finish loading after first paint; re-check a couple of times before trusting "none".
  useEffect(() => {
    if (!isSynthesisSupported()) {
      setVoicesReady(true)
      return
    }
    const check = () => {
      if (getAllVoices().length > 0) setVoicesReady(true)
    }
    check()
    const unsubscribe = onVoicesChanged(check)
    const t1 = window.setTimeout(check, 500)
    const t2 = window.setTimeout(() => {
      check()
      setVoicesReady(true) // give up waiting either way
    }, 1500)
    return () => {
      unsubscribe()
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [])

  // Leaving the flow must never leave a recognizer running or a voice talking.
  useEffect(() => {
    return () => {
      answerListener.current?.abort()
      storySession.current?.abort()
      cancel()
    }
  }, [])

  function clearSilenceTimers() {
    window.clearTimeout(silenceTimer.current)
    window.clearTimeout(hardStopTimer.current)
  }

  function startSilenceTimers(langCode: LanguageCode) {
    clearSilenceTimers()
    const nudge = () => speak(t(langCode, 'silence_nudge'), speechLocaleFor(langCode))
    silenceTimer.current = window.setTimeout(nudge, SILENCE_NUDGE_MS)
    hardStopTimer.current = window.setTimeout(forceStopListening, SILENCE_STOP_MS)
  }

  function bumpSilenceNudge(langCode: LanguageCode) {
    window.clearTimeout(silenceTimer.current)
    silenceTimer.current = window.setTimeout(
      () => speak(t(langCode, 'silence_nudge'), speechLocaleFor(langCode)),
      SILENCE_NUDGE_MS,
    )
  }

  function forceStopListening() {
    clearSilenceTimers()
    storySession.current?.abort()
    answerListener.current?.abort()
    answerListener.current = null
    setListening(false)
  }

  function dispatch(event: DialogEvent) {
    const prev = stateRef.current
    const result = step(prev, event)
    stateRef.current = result.state
    setHistory((h) => [...h, prev])
    setState(result.state)
    runEffects(result.effects, result.state)
  }

  // A plain snapshot-restore undo: every dispatch already pushed the state it
  // was leaving, so going back is just popping one off and silencing whatever
  // audio was in flight — no need to replay the reducer or re-derive anything,
  // since questionText/conflictText are pure functions of state.
  function goBack() {
    if (history.length === 0) return
    cancel()
    clearSilenceTimers()
    storySession.current?.abort()
    answerListener.current?.abort()
    answerListener.current = null
    setListening(false)
    setInterim('')
    setMicMessage(null)
    const previous = history[history.length - 1]
    stateRef.current = previous
    setState(previous)
    setHistory((h) => h.slice(0, -1))
  }

  function runEffects(effects: Effect[], next: DialogState) {
    if (next.mode !== 'talk') return // type mode performs no voice effects at all
    const speakEffect = effects.find((e): e is Effect & { type: 'speak' } => e.type === 'speak')
    const listenEffect = effects.find((e): e is Effect & { type: 'listen' } => e.type === 'listen')
    const nextLang = next.lang ?? 'en'
    const startListening = () => {
      if (!listenEffect) return
      // After repeated empty recognitions the mic stops reopening by itself: the
      // screen already shows large buttons and a text box, and looping the same
      // question forever is worse than handing control back.
      if (next.lowConfidenceFailures >= LOW_CONFIDENCE_LIMIT) return
      // In talk mode the question is spoken first, then the mic opens — including
      // the opening story, so the person never has to hunt for the button.
      if (listenEffect.mode === 'story') startStoryListening()
      else startAnswerListening(listenEffect.mode, nextLang)
    }
    if (speakEffect) {
      const decision = chooseSpeech(nextLang, getAllVoices())
      if (decision.kind === 'text_only') {
        startListening()
        return
      }
      const speakStrLang = decision.kind === 'fallback_en' ? 'en' : stringLangFor(nextLang)
      const text = t(speakStrLang, speakEffect.key, speakEffect.params)
      speak(text, decision.speakLang, startListening)
    } else {
      startListening()
    }
  }

  // Talk mode's answer loop: speak (in runEffects) -> listen -> settle with the
  // best transcript seen -> reducer decides. Nothing here runs in type mode.
  function startAnswerListening(mode: ListenMode, listenLang: LanguageCode) {
    if (!isTalk()) return
    cancel() // interruption: a new listen cycle always wins over speech still playing
    clearSilenceTimers()
    answerListener.current?.abort() // one answer at a time; never overlap two recognizers
    answerListener.current = null
    const uiLang = stringLangFor(listenLang)
    if (!isRecognitionSupported()) {
      setMicMessage(t(uiLang, 'recognition_unsupported_message'))
      setListening(false)
      return
    }
    // Any notice already on screen ("I could not hear anything") stays until the
    // question or screen changes, so the explanation is not wiped by the retry.
    setInterim('')
    setListening(true)
    startSilenceTimers(listenLang)

    const listener = createAnswerListener(recognitionLocaleFor(listenLang), {
      onPartial: (text) => {
        cancel()
        bumpSilenceNudge(listenLang)
        setInterim(text)
      },
      onHeard: (text) => {
        answerListener.current = null
        clearSilenceTimers()
        setListening(false)
        setInterim('')
        setHeard(text)
        handleSpokenAnswer(mode, text)
      },
      onGiveUp: (reason) => {
        answerListener.current = null
        clearSilenceTimers()
        setListening(false)
        setInterim('')
        if (reason === 'unsupported') {
          setMicMessage(t(uiLang, 'recognition_unsupported_message'))
          return
        }
        if (reason === 'denied') {
          setMicMessage(t(uiLang, 'mic_denied_message'))
          return
        }
        if (reason === 'unavailable') {
          setMicMessage(t(uiLang, 'language_unsupported_message'))
          return
        }
        // Nothing usable was heard. Say so once, then let the reducer re-ask.
        setMicMessage(t(uiLang, 'nothing_heard_message'))
        dispatch({ type: 'recognitionFailed' })
      },
    })
    answerListener.current = listener
    listener.start()
  }

  function stopAnswerListening() {
    answerListener.current?.stop() // accepts whatever is on the screen right now
  }

  // A matched yes/no or number is a strong signal on its own; there is no
  // confidence gate anywhere in here. If the text is on the screen, it is the
  // answer. Structured questions only ask again when the words did not answer
  // *this* question — never with a "your voice was unclear" message.
  function handleSpokenAnswer(mode: ListenMode, transcript: string) {
    if (!transcript.trim()) {
      dispatch({ type: 'recognitionFailed' })
      return
    }
    if (stateRef.current.screen === 'conflict' && stateRef.current.conflict) {
      const n = parseSpokenNumber(transcript)
      const match = stateRef.current.conflict.values.find(
        (v) => v === n || String(v).toLowerCase() === transcript.trim().toLowerCase(),
      )
      if (match !== undefined) {
        dispatch({ type: 'conflictResolved', value: match })
        return
      }
      dispatch({ type: 'offTopicAnswer' })
      return
    }
    if (mode === 'yesno') {
      const value = parseYesNo(transcript)
      if (value) {
        dispatch({ type: 'yesNoAnswer', value })
        return
      }
      dispatch({ type: 'offTopicAnswer' })
      return
    }
    if (mode === 'number') {
      const value = parseSpokenNumber(transcript)
      if (value !== null) {
        dispatch({ type: 'numberAnswer', value })
        return
      }
      dispatch({ type: 'offTopicAnswer' })
      return
    }
    // Open answers have no shape to validate: any non-empty transcript is the answer.
    dispatch({ type: 'textAnswer', text: transcript })
  }

  function startStoryListening() {
    if (!isTalk()) return
    cancel() // interruption: the mic always wins over speech still playing
    if (!isRecognitionSupported()) {
      setMicMessage(t(stringLang, 'recognition_unsupported_message'))
      return
    }
    setMicMessage(null)
    setInterim('')
    const session = createSession(
      recognitionLocaleFor(lang),
      (update) => {
        bumpSilenceNudge(lang)
        setInterim(update.transcript ? `${update.transcript} ${update.interim}`.trim() : update.interim)
        // The browser can end a long recording by itself; the button and the
        // waveform must follow the real state instead of pretending to listen.
        setListening(update.listening)
      },
      (code) => {
        clearSilenceTimers()
        setListening(false)
        if (code === 'not-allowed' || code === 'service-not-allowed' || code === 'audio-capture') {
          setMicMessage(t(stringLang, 'mic_denied_message'))
        } else if (code === 'language-not-supported') {
          setMicMessage(t(stringLang, 'language_unsupported_message'))
        } else {
          // A transient error with text already captured: keep it and let the
          // person submit what is on the screen.
          setMicMessage(null)
        }
      },
    )
    storySession.current = session
    session.start()
    startSilenceTimers(lang)
    setListening(true)
  }

  function toggleStoryMic() {
    if (!isTalk()) return
    if (listening) {
      clearSilenceTimers()
      const result = storySession.current?.stop() ?? { transcript: '', confidence: 0 }
      setListening(false)
      setInterim('')
      // An empty transcript means nothing was heard. The engine's confidence score
      // is not used: it rejected perfectly readable stories before.
      if (!result.transcript.trim()) {
        setMicMessage(t(stringLang, 'nothing_heard_message'))
        dispatch({ type: 'recognitionFailed' })
      } else {
        dispatch({ type: 'storyDone', transcript: result.transcript })
      }
      return
    }
    startStoryListening()
  }

  function submitStoryText(text: string) {
    dispatch({ type: 'storyDone', transcript: text })
  }

  // Manual "speak again" from a question screen: the same cycle a spoken question starts.
  function listenToCurrentQuestion() {
    if (!isTalk() || !state.lang) return
    cancel()
    startAnswerListening(questionMode(state), state.lang)
  }

  const isNight = !showAbout && !showExplore && NIGHT_SCREENS.has(state.screen)
  const primaryFallback = state.lowConfidenceFailures >= LOW_CONFIDENCE_LIMIT
  const showSkip = state.offTopicFailures >= OFF_TOPIC_LIMIT

  return (
    <div className={isNight ? 'flow theme-night' : 'flow'} lang={stringLang}>
      <Header
        lang={stringLang}
        onBack={
          showExplore
            ? () => setShowExplore(false)
            : !showAbout && history.length > 0
              ? goBack
              : undefined
        }
      />
      {noVoice && !showExplore && <p className="no-voice-banner">{t(stringLang, 'no_voice_notice')}</p>}

      <div
        key={showAbout ? 'about' : showExplore ? 'explore' : state.screen}
        className="screen-enter"
        ref={screenRef}
      >
        {showExplore && (
          <ExploreScreen lang={stringLang} results={state.results} onBack={() => setShowExplore(false)} />
        )}

        {showAbout && (
          <>
            <LanguageSwitch value={aboutLang ?? stringLang} onChange={setAboutLang} />
            <AboutScreen lang={aboutLang ?? stringLang} onBack={() => setShowAbout(false)} />
          </>
        )}

        {!showAbout && !showExplore && state.screen === 'language' && (
          <LanguageScreen onPick={(pickedLang) => dispatch({ type: 'languagePicked', lang: pickedLang })} />
        )}

        {!showAbout && !showExplore && state.screen === 'mode' && (
          <ModeScreen lang={stringLang} onPick={(mode) => dispatch({ type: 'modePicked', mode })} />
        )}

        {!showAbout && !showExplore && state.screen === 'story' && (
          <StoryScreen
            profile={state.profile}
            lang={stringLang}
            interactionMode={state.mode ?? 'talk'}
            listening={listening}
            interim={interim}
            primaryFallback={primaryFallback}
            message={micMessage}
            onMicTap={toggleStoryMic}
            onSubmitText={submitStoryText}
          />
        )}

        {!showAbout && !showExplore && (state.screen === 'readback' || state.screen === 'followup') && (
          <>
            <WhatIUnderstood profile={state.profile} lang={stringLang} mode="compact" />
            <QuestionScreen
              text={questionText(state, stringLang)}
              mode={questionMode(state)}
              lang={stringLang}
              interactionMode={state.mode ?? 'talk'}
              quick={state.currentFollowup?.field === 'occupation'}
              listening={listening}
              interim={interim}
              heard={heard}
              notice={state.notice ? t(stringLang, state.notice) : null}
              message={micMessage}
              primaryFallback={primaryFallback}
              showSkip={state.screen === 'followup' && showSkip}
              onYesNo={(value) => dispatch({ type: 'yesNoAnswer', value })}
              onNumber={(value) => dispatch({ type: 'numberAnswer', value })}
              onText={(text) => dispatch({ type: 'textAnswer', text })}
              onSkip={() => dispatch({ type: 'skip' })}
              onListen={listenToCurrentQuestion}
              onStop={stopAnswerListening}
            />
          </>
        )}

        {!showAbout && !showExplore && state.screen === 'conflict' && state.conflict && (
          <ConflictScreen
            text={conflictText(state, stringLang)}
            values={state.conflict.values}
            lang={stringLang}
            onPick={(value) => dispatch({ type: 'conflictResolved', value })}
          />
        )}

        {!showAbout && !showExplore && state.screen === 'results' && (
          <>
            <WhatIUnderstood profile={state.profile} lang={stringLang} mode="results" />
            <ResultsScreen
              results={state.results}
              profile={state.profile}
              lang={stringLang}
              onViewSheet={() => dispatch({ type: 'skip' })}
              onChangeLocation={() => dispatch({ type: 'locationCorrection' })}
              onExplore={() => setShowExplore(true)}
            />
          </>
        )}

        {!showAbout && !showExplore && state.screen === 'sheet' && (
          <SheetScreen
            results={state.results}
            profile={state.profile}
            lang={stringLang}
            onBack={() => dispatch({ type: 'restart' })}
          />
        )}
      </div>

      <Footer
        lang={stringLang}
        onAbout={
          state.screen === 'sheet'
            ? undefined
            : () => {
                setShowExplore(false)
                setShowAbout((v) => {
                  if (v) setAboutLang(null)
                  return !v
                })
              }
        }
      />
    </div>
  )
}

function questionMode(state: DialogState): 'yesno' | 'number' | 'open' {
  if (state.screen === 'readback') return 'yesno'
  const followup = state.currentFollowup
  if (!followup) return 'yesno'
  if (followup.field === 'occupation' || followup.answer === 'text') return 'open'
  return followup.answer === 'number' ? 'number' : 'yesno'
}

function questionText(state: DialogState, lang: StringLang): string {
  if (state.screen === 'readback' && state.pendingReadback) {
    const field = state.pendingReadback
    const key = field === 'age' ? 'readback_age' : state.profile.income_estimated ? 'readback_income_roughly' : 'readback_income'
    return t(lang, key, { value: state.profile[field] as number })
  }
  const followup = state.currentFollowup
  if (!followup) return ''
  const key = followup.field === 'occupation' ? 'ask_occupation_open' : `followup_${followup.field}`
  return t(lang, key)
}

function conflictText(state: DialogState, lang: StringLang): string {
  if (!state.conflict) return ''
  const key = state.conflict.field === 'age' ? 'conflict_age' : 'conflict_generic'
  return t(lang, key, { a: state.conflict.values[0] as never, b: state.conflict.values[1] as never })
}
