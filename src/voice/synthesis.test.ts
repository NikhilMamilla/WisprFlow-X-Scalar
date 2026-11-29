import { describe, expect, it } from 'vitest'
import { chooseSpeech, type VoiceOption } from './synthesis'

const voice = (lang: string): VoiceOption => ({ name: lang, lang, localService: true })

describe('chooseSpeech', () => {
  it('uses a voice for the chosen language when one exists', () => {
    expect(chooseSpeech('hi', [voice('hi-IN')])).toEqual({ kind: 'voice', speakLang: 'hi-IN' })
    expect(chooseSpeech('te', [voice('te-IN')])).toEqual({ kind: 'voice', speakLang: 'te-IN' })
    expect(chooseSpeech('en', [voice('en-IN')])).toEqual({ kind: 'voice', speakLang: 'en-IN' })
  })

  it('Hindi falls back to an en-IN voice (speaking the English text) when no hi voice exists', () => {
    expect(chooseSpeech('hi', [voice('en-IN'), voice('te-IN')])).toEqual({ kind: 'fallback_en', speakLang: 'en-IN' })
  })

  it('Hindi with no hi and no en voice at all is text only', () => {
    expect(chooseSpeech('hi', [voice('te-IN')])).toEqual({ kind: 'text_only' })
    expect(chooseSpeech('hi', [])).toEqual({ kind: 'text_only' })
  })

  it('Telugu never borrows another language’s voice', () => {
    expect(chooseSpeech('te', [voice('en-IN'), voice('hi-IN')])).toEqual({ kind: 'text_only' })
  })

  it('English never borrows the Hindi voice: it has its own text to read', () => {
    expect(chooseSpeech('en', [voice('hi-IN')])).toEqual({ kind: 'text_only' })
    expect(chooseSpeech('en', [voice('en-IN'), voice('hi-IN')])).toEqual({ kind: 'voice', speakLang: 'en-IN' })
    expect(chooseSpeech('en', [])).toEqual({ kind: 'text_only' })
  })

  it('Hinglish prefers a hi-IN voice over its own en-IN one', () => {
    expect(chooseSpeech('hinglish', [voice('hi-IN'), voice('en-IN')])).toEqual({ kind: 'voice', speakLang: 'hi-IN' })
    expect(chooseSpeech('hinglish', [voice('hi-IN')])).toEqual({ kind: 'voice', speakLang: 'hi-IN' })
    expect(chooseSpeech('hinglish', [voice('en-IN')])).toEqual({ kind: 'voice', speakLang: 'en-IN' })
  })

  it('Hinglish with neither hi nor en voice is text only', () => {
    expect(chooseSpeech('hinglish', [voice('te-IN')])).toEqual({ kind: 'text_only' })
  })
})
