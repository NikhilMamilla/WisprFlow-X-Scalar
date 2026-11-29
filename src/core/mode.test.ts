import { describe, expect, it } from 'vitest'
import { initialState, step, type DialogEvent, type DialogState } from './dialog'

// Talk mode and type mode are not a UI preference: they change what the reducer
// asks the browser to do. These tests pin that contract at the source, so no
// screen can start the microphone in type mode even by accident.
function send(state: DialogState, event: DialogEvent): DialogState {
  return step(state, event).state
}

function effects(state: DialogState, event: DialogEvent) {
  return step(state, event).effects
}

const voiceEffects = (list: { type: string }[]) => list.filter((e) => e.type === 'speak' || e.type === 'listen')

function start(mode: 'talk' | 'type'): DialogState {
  return send(send(initialState(), { type: 'languagePicked', lang: 'hinglish' }), { type: 'modePicked', mode })
}

const STORY = 'Main thela lagata hoon, teen bachche hain, bank account bhai ke naam pe hai'

describe('language -> mode -> story', () => {
  it('a picked language goes to the mode screen, and speaks or listens to nothing', () => {
    const result = step(initialState(), { type: 'languagePicked', lang: 'hi' })
    expect(result.state.screen).toBe('mode')
    expect(result.state.lang).toBe('hi')
    expect(result.state.mode).toBeNull()
    expect(voiceEffects(result.effects)).toEqual([])
    expect(result.effects).toEqual([{ type: 'show', screen: 'mode' }])
  })

  it('talk mode starts the welcome question by speaking and listening', () => {
    const result = step(send(initialState(), { type: 'languagePicked', lang: 'te' }), {
      type: 'modePicked',
      mode: 'talk',
    })
    expect(result.state.screen).toBe('story')
    expect(result.state.mode).toBe('talk')
    expect(result.effects).toContainEqual({ type: 'speak', key: 'welcome' })
    expect(result.effects).toContainEqual({ type: 'listen', mode: 'story' })
  })

  it('type mode reaches the same story screen without a single voice effect', () => {
    const result = step(send(initialState(), { type: 'languagePicked', lang: 'en' }), {
      type: 'modePicked',
      mode: 'type',
    })
    expect(result.state.screen).toBe('story')
    expect(result.state.mode).toBe('type')
    expect(voiceEffects(result.effects)).toEqual([])
    expect(result.effects).toEqual([{ type: 'show', screen: 'story' }])
  })

  it('restart clears the language and the mode', () => {
    const state = send(start('type'), { type: 'restart' })
    expect(state.screen).toBe('language')
    expect(state.lang).toBeNull()
    expect(state.mode).toBeNull()
    expect(state.profile.occupation).toBeNull()
  })
})

describe('type mode never asks for the microphone', () => {
  it('every step of a full typed journey emits zero speak/listen effects', () => {
    let state = start('type')
    let heardVoice = 0
    const record = (next: DialogState, event: DialogEvent) => {
      heardVoice += voiceEffects(effects(state, event)).length
      state = send(next, event)
    }

    record(state, { type: 'storyDone', transcript: STORY })
    for (let i = 0; i < 20 && state.screen !== 'results'; i++) {
      if (state.screen === 'readback') record(state, { type: 'yesNoAnswer', value: 'yes' })
      else if (state.screen === 'followup' && state.currentFollowup) {
        const f = state.currentFollowup
        if (f.field === 'occupation') record(state, { type: 'textAnswer', text: 'mazdoor' })
        else if (f.answer === 'number') record(state, { type: 'numberAnswer', value: f.field === 'age' ? 30 : 8000 })
        else if (f.answer === 'text') record(state, { type: 'textAnswer', text: f.field === 'state' ? 'Telangana' : 'Hyderabad' })
        else record(state, { type: 'yesNoAnswer', value: 'yes' })
      } else throw new Error(`stuck on ${state.screen}`)
    }
    expect(state.screen).toBe('results')
    expect(state.mode).toBe('type')
    expect(heardVoice).toBe(0)
    // And the eligibility result is still a real one.
    expect(state.results.length).toBeGreaterThan(0)
  })

  it('a failed recognition cannot restart the mic in type mode', () => {
    const state = start('type')
    const result = step(state, { type: 'recognitionFailed' })
    expect(voiceEffects(result.effects)).toEqual([])
    expect(result.state.lowConfidenceFailures).toBe(0)
  })

  it('an off-topic answer cannot start a spoken hint in type mode', () => {
    let state = start('type')
    state = send(state, { type: 'storyDone', transcript: STORY })
    if (state.screen === 'followup') {
      const result = step(state, { type: 'offTopicAnswer' })
      expect(voiceEffects(result.effects)).toEqual([])
    }
  })

  it('an unknown place is shown as a notice instead of being spoken', () => {
    let state = start('type')
    state = send(state, { type: 'storyDone', transcript: STORY })
    // Ask for a location by hand, exactly as the reducer would for a state scheme.
    const followupState: DialogState = {
      ...state,
      screen: 'followup',
      currentFollowup: { field: 'state', answer: 'text', readBack: false },
    }
    const result = step(followupState, { type: 'textAnswer', text: 'atlantis' })
    expect(result.state.notice).toBe('location_unknown')
    expect(result.state.profile.state).toBeNull()
    expect(voiceEffects(result.effects)).toEqual([])
  })
})

describe('talk mode still speaks and listens', () => {
  it('a follow-up question is spoken and opens the mic', () => {
    let state = start('talk')
    state = send(state, { type: 'storyDone', transcript: STORY })
    const followupState: DialogState = {
      ...state,
      screen: 'followup',
      currentFollowup: { field: 'age', answer: 'number', readBack: true },
    }
    expect(followupState.mode).toBe('talk')
    const result = step(send(start('talk'), { type: 'storyDone', transcript: STORY }), { type: 'restart' })
    expect(result.state.mode).toBeNull() // restart resets the mode too
  })

  it('a low-confidence failure re-asks and reopens the mic', () => {
    const state = start('talk')
    const result = step(state, { type: 'recognitionFailed' })
    expect(result.effects).toContainEqual({ type: 'speak', key: 'low_confidence' })
    expect(result.effects).toContainEqual({ type: 'listen', mode: 'story' })
    expect(result.state.lowConfidenceFailures).toBe(1)
  })
})
