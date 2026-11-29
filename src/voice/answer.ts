// A one-shot listening session for a single answer, built around one rule:
// **if usable text is on the screen, it is the answer.**
//
// The old code only submitted a *final* recognition result and threw away
// everything else. Android Chrome often ends a recognition run with only an
// interim result, and a trailing 'no-speech'/'aborted'/'network' error can arrive
// after perfectly good text, so visible text was repeatedly discarded and the
// person was told their voice was unclear. This module keeps the best transcript
// it has seen, and settles with it whichever event ends the run.
import { createRecognizer, isRecognitionSupported, type RecognitionErrorCode } from './recognition'

export type AnswerFailure = 'unsupported' | 'denied' | 'unavailable' | 'empty'

export interface AnswerHandlers {
  onPartial: (text: string) => void // what is on the screen right now
  onHeard: (text: string) => void // called at most once, only with usable text
  onGiveUp: (reason: AnswerFailure, code?: RecognitionErrorCode) => void
}

export interface AnswerListener {
  start: () => void
  stop: () => void // accept whatever is on screen now
  abort: () => void // cancel without accepting anything
}

type Recognizer = ReturnType<typeof createRecognizer>

const DENIED: ReadonlySet<RecognitionErrorCode> = new Set(['not-allowed', 'service-not-allowed', 'audio-capture'])

export function createAnswerListener(
  locale: string,
  handlers: AnswerHandlers,
  makeRecognizer: typeof createRecognizer = createRecognizer,
  // Injected in tests: in a Node test run there is no window, so the real check
  // would always report "unsupported" before the fake recognizer is reached.
  supported: () => boolean = isRecognitionSupported,
): AnswerListener {
  let finals: string[] = []
  let interim = ''
  let settled = false
  let failure: RecognitionErrorCode | null = null
  let recognizer: Recognizer = null

  function bestText(): string {
    return [...finals, interim].join(' ').replace(/\s+/g, ' ').trim()
  }

  function settle(): void {
    if (settled) return
    settled = true
    const text = bestText()
    if (text) {
      handlers.onHeard(text)
      return
    }
    if (failure && DENIED.has(failure)) handlers.onGiveUp('denied', failure)
    else if (failure === 'language-not-supported') handlers.onGiveUp('unavailable', failure)
    else handlers.onGiveUp('empty', failure ?? undefined)
  }

  return {
    start() {
      if (settled) return
      if (!supported()) {
        settled = true
        handlers.onGiveUp('unsupported')
        return
      }
      recognizer = makeRecognizer(locale, {
        onResult: (result) => {
          if (settled) return
          const text = result.transcript.trim()
          if (result.isFinal) {
            // An empty final result must never erase text already captured.
            if (!text) return
            finals.push(text)
            interim = ''
          } else if (text) {
            // An empty interim must never overwrite a good one either.
            interim = text
          } else {
            return
          }
          const current = bestText()
          if (!current) return
          handlers.onPartial(current)
          if (result.isFinal) {
            // A final result is an answer: stop the mic and settle with it.
            recognizer?.stop()
            settle()
          }
        },
        onError: (code) => {
          // Judgement is deferred to onEnd: an error after usable text still
          // lets that text be the answer.
          if (!settled) failure = code
        },
        onEnd: () => {
          // Some browsers never mark a short answer final; whatever is visible
          // is still what the person said.
          settle()
        },
      })
      recognizer?.start()
    },

    stop() {
      if (settled) return
      recognizer?.stop()
      settle()
    },

    abort() {
      if (settled) return
      settled = true
      recognizer?.abort()
      recognizer = null
    },
  }
}
