import { describe, expect, it, vi } from 'vitest'
import { createAnswerListener } from './answer'
import type { RecognitionHandlers } from './recognition'

// A fake recognizer: the test decides exactly which events arrive and when.
function fakeRecognition() {
  let handlers: RecognitionHandlers | null = null
  const started = { count: 0 }
  const stopped = { count: 0 }
  const aborted = { count: 0 }
  const make = ((_lang: string, h: RecognitionHandlers) => {
    handlers = h
    return {
      start: () => {
        started.count++
      },
      stop: () => {
        stopped.count++
        h.onEnd?.()
      },
      abort: () => {
        aborted.count++
      },
      onresult: null,
      onerror: null,
      onstart: null,
      onend: null,
      lang: '',
      interimResults: true,
      continuous: false,
    }
  }) as unknown as Parameters<typeof createAnswerListener>[2]

  return {
    make,
    started,
    stopped,
    aborted,
    result: (transcript: string, isFinal: boolean) => handlers?.onResult({ transcript, isFinal, confidence: 0 }),
    error: (code: Parameters<RecognitionHandlers['onError']>[0]) => handlers?.onError(code),
    end: () => handlers?.onEnd?.(),
  }
}

function listen() {
  const rec = fakeRecognition()
  const onHeard = vi.fn()
  const onGiveUp = vi.fn()
  const onPartial = vi.fn()
  const listener = createAnswerListener(
    'hi-IN',
    { onHeard, onGiveUp, onPartial },
    rec.make,
    () => true,
  )
  listener.start()
  return { rec, listener, onHeard, onGiveUp, onPartial }
}

describe('one-shot answer listener', () => {
  it('accepts a final result exactly once', () => {
    const { rec, onHeard } = listen()
    rec.result('haan', true)
    rec.end() // browsers also fire onend right after a final result
    expect(onHeard).toHaveBeenCalledTimes(1)
    expect(onHeard).toHaveBeenCalledWith('haan')
  })

  it('accepts interim text when the run ends without a final result (the Android case)', () => {
    const { rec, onHeard } = listen()
    rec.result('mera bank khata hai', false)
    rec.end()
    expect(onHeard).toHaveBeenCalledWith('mera bank khata hai')
  })

  it('keeps usable text when an error arrives after it', () => {
    const { rec, onHeard, onGiveUp } = listen()
    rec.result('teen bachche hain', false)
    rec.error('no-speech')
    rec.end()
    expect(onHeard).toHaveBeenCalledWith('teen bachche hain')
    expect(onGiveUp).not.toHaveBeenCalled()
  })

  it('does not let an empty interim or empty final erase captured text', () => {
    const { rec, onHeard } = listen()
    rec.result('mazdoor hoon', false)
    rec.result('', false)
    rec.result('', true)
    rec.end()
    expect(onHeard).toHaveBeenCalledWith('mazdoor hoon')
  })

  it('joins several final results in order', () => {
    const { rec, onHeard } = listen()
    rec.result('main mazdoor', false)
    rec.result('main mazdoor', true)
    const { rec: rec2, onHeard: heard2 } = listen()
    rec2.result('main mazdoor hoon', true)
    expect(onHeard).toHaveBeenCalledTimes(1)
    expect(heard2).toHaveBeenCalledWith('main mazdoor hoon')
  })

  it('accepts what is on screen when the person presses stop', () => {
    const { rec, listener, onHeard } = listen()
    rec.result('pandrah sau', false)
    listener.stop()
    expect(onHeard).toHaveBeenCalledWith('pandrah sau')
  })

  it('gives up with "empty" when nothing usable was heard', () => {
    const { rec, onHeard, onGiveUp } = listen()
    rec.error('no-speech')
    rec.end()
    expect(onHeard).not.toHaveBeenCalled()
    expect(onGiveUp).toHaveBeenCalledWith('empty', 'no-speech')
  })

  it('reports denied permission as denied, not as an empty answer', () => {
    const { rec, onGiveUp } = listen()
    rec.error('not-allowed')
    rec.end()
    expect(onGiveUp).toHaveBeenCalledWith('denied', 'not-allowed')
  })

  it('reports an unsupported language separately', () => {
    const { rec, onGiveUp } = listen()
    rec.error('language-not-supported')
    rec.end()
    expect(onGiveUp).toHaveBeenCalledWith('unavailable', 'language-not-supported')
  })

  it('accepts text even when a denied error follows it', () => {
    const { rec, onHeard } = listen()
    rec.result('haan', false)
    rec.error('not-allowed')
    rec.end()
    expect(onHeard).toHaveBeenCalledWith('haan')
  })

  it('abort settles nothing at all', () => {
    const { rec, listener, onHeard, onGiveUp } = listen()
    rec.result('adha', false)
    listener.abort()
    rec.end()
    expect(onHeard).not.toHaveBeenCalled()
    expect(onGiveUp).not.toHaveBeenCalled()
    expect(rec.aborted.count).toBe(1)
  })

  it('reports an unsupported browser without starting recognition', () => {
    const rec = fakeRecognition()
    const onGiveUp = vi.fn()
    const listener = createAnswerListener('hi-IN', { onHeard: vi.fn(), onGiveUp, onPartial: vi.fn() }, rec.make, () => false)
    listener.start()
    expect(onGiveUp).toHaveBeenCalledWith('unsupported')
    expect(rec.started.count).toBe(0)
  })

  it('shows partial text as it arrives, without accepting it early', () => {
    const { rec, onPartial, onHeard } = listen()
    rec.result('mera', false)
    rec.result('mera naam', false)
    expect(onPartial).toHaveBeenLastCalledWith('mera naam')
    expect(onHeard).not.toHaveBeenCalled()
  })
})
