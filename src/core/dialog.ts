// Pure dialog reducer for the happy-path flow. No browser or server imports:
// the UI reads `effects` and performs the actual speaking/listening/navigation.
import { extractWithConflicts, type Conflict } from './extractor'
import { pickNextFollowUp, READ_BACK_FIELDS, type FollowUp } from './followups'
import { findRegion, normalizeDistrict } from './geo'
import { matchSchemes, type MatchResult } from './matcher'
import { SCHEMES } from './schemes'
import type { Scheme } from './scheme'
import { emptyProfile, PROFILE_FIELDS, type Profile, type ProfileField } from './types'

export type Screen = 'language' | 'mode' | 'story' | 'readback' | 'followup' | 'conflict' | 'results' | 'sheet'
// A picked language is also the UI language, the recognition locale and the
// speech-output locale. 'hinglish' is Roman Hindi: it is recognised as hi-IN and
// spoken with a Hindi voice when one exists, but its own code keeps it separate
// from English.
export type LanguageCode = 'hi' | 'te' | 'hinglish' | 'en'
// Chosen once, right after the language. Talk mode speaks and listens; type mode
// never touches the microphone at all.
export type InteractionMode = 'talk' | 'type'
export type ListenMode = 'story' | 'yesno' | 'number' | 'open'

export const LOW_CONFIDENCE_LIMIT = 2 // after this many, the UI makes manual controls primary
export const OFF_TOPIC_LIMIT = 1 // after this many, the UI offers a Skip button

export interface DialogState {
  screen: Screen
  lang: LanguageCode | null
  mode: InteractionMode | null
  profile: Profile
  locked: ProfileField[] // confirmed at read-back: never overwritten by a later extraction
  asked: ProfileField[] // follow-up fields already asked (at most MAX_FOLLOWUPS)
  currentFollowup: FollowUp | null
  pendingReadback: ProfileField | null
  conflict: Conflict | null // two different values for one field in a single utterance
  lowConfidenceFailures: number // empty/low-confidence recognition on the current question
  offTopicFailures: number // recognised fine, but didn't answer the current question
  notice: string | null // a string key to show above the current question (e.g. unknown place)
  results: MatchResult[]
}

export type Effect =
  | { type: 'speak'; key: string; params?: Record<string, string | number | boolean> }
  | { type: 'listen'; mode: ListenMode }
  | { type: 'show'; screen: Screen }

export type DialogEvent =
  | { type: 'languagePicked'; lang: LanguageCode }
  | { type: 'modePicked'; mode: InteractionMode }
  | { type: 'storyDone'; transcript: string }
  | { type: 'yesNoAnswer'; value: 'yes' | 'no' }
  | { type: 'numberAnswer'; value: number }
  | { type: 'textAnswer'; text: string }
  | { type: 'conflictResolved'; value: string | number | boolean }
  | { type: 'locationCorrection' } // "change my state/district": clear it and ask again
  | { type: 'recognitionFailed' } // nothing usable was heard on the current question
  | { type: 'offTopicAnswer' } // recognised fine, but didn't fit the question asked
  | { type: 'skip' }
  | { type: 'restart' }

export interface StepResult {
  state: DialogState
  effects: Effect[]
}

export function initialState(): DialogState {
  return {
    screen: 'language',
    lang: null,
    mode: null,
    profile: emptyProfile(),
    locked: [],
    asked: [],
    currentFollowup: null,
    pendingReadback: null,
    conflict: null,
    lowConfidenceFailures: 0,
    offTopicFailures: 0,
    notice: null,
    results: [],
  }
}

// Later non-null answers override earlier ones; a locked field is never touched again.
// (A contradiction within one utterance already comes back null from the extractor,
// so it falls through to an ordinary follow-up question for that field.)
function mergeProfile(prev: Profile, incoming: Profile, locked: ProfileField[]): Profile {
  const merged: Profile = { ...prev, evidence: { ...prev.evidence } }
  for (const field of PROFILE_FIELDS) {
    if (locked.includes(field)) continue
    const value = incoming[field]
    if (value === null) continue
    merged[field] = value as never
    const evidence = incoming.evidence[field]
    if (evidence) merged.evidence[field] = evidence
    if (field === 'monthly_income') merged.income_estimated = incoming.income_estimated
  }
  return merged
}

function applyYesNo(profile: Profile, field: ProfileField, value: 'yes' | 'no'): Profile {
  if (field === 'urban_or_rural') return { ...profile, urban_or_rural: value === 'yes' ? 'urban' : 'rural' }
  return { ...profile, [field]: value === 'yes' } as Profile // every other yes/no field is boolean
}

function listenModeFor(followup: FollowUp): ListenMode {
  // Occupation and location are open answers; a state name is not a yes/no.
  if (followup.field === 'occupation' || followup.answer === 'text') return 'open'
  return followup.answer === 'number' ? 'number' : 'yesno'
}

function speakKeyFor(followup: FollowUp): string {
  return followup.field === 'occupation' ? 'ask_occupation_open' : `followup_${followup.field}`
}

function conflictKeyFor(field: ProfileField): string {
  return field === 'age' ? 'conflict_age' : 'conflict_generic'
}

function toConflict(state: DialogState, conflict: Conflict): StepResult {
  return {
    state: { ...state, screen: 'conflict', conflict, currentFollowup: null, pendingReadback: null },
    effects: voiceOrText(state.mode, 'conflict', {
      speak: { type: 'speak', key: conflictKeyFor(conflict.field), params: { a: conflict.values[0], b: conflict.values[1] } },
      listen: { type: 'listen', mode: 'open' },
    }),
  }
}

// Re-ask the current question. Talk mode speaks it again and reopens the mic;
// type mode only shows the notice (the reducer's own notice field feeds the screen).
function retryEffects(state: DialogState): Effect[] {
  if (state.mode !== 'talk') return []
  return [
    { type: 'speak', key: 'location_unknown' },
    { type: 'listen', mode: 'open' },
  ]
}

// Type mode is silent by construction: the reducer never emits a speak or listen
// effect for it, so no screen can start the microphone even by accident.
function voiceOrText(
  mode: InteractionMode | null,
  screen: Screen,
  voice: { speak: Effect; listen: Effect },
): Effect[] {
  if (mode !== 'talk') return [{ type: 'show', screen }]
  return [voice.speak, voice.listen, { type: 'show', screen }]
}

function toReadback(state: DialogState, field: ProfileField): StepResult {
  const key =
    field === 'age' ? 'readback_age' : state.profile.income_estimated ? 'readback_income_roughly' : 'readback_income'
  const params: Record<string, string | number | boolean> = { value: state.profile[field] as number }
  return {
    state: { ...state, screen: 'readback', pendingReadback: field, currentFollowup: null },
    effects: voiceOrText(state.mode, 'readback', {
      speak: { type: 'speak', key, params },
      listen: { type: 'listen', mode: 'yesno' },
    }),
  }
}

function toFollowup(state: DialogState, followup: FollowUp): StepResult {
  return {
    state: { ...state, screen: 'followup', currentFollowup: followup, pendingReadback: null },
    effects: voiceOrText(state.mode, 'followup', {
      speak: { type: 'speak', key: speakKeyFor(followup) },
      listen: { type: 'listen', mode: listenModeFor(followup) },
    }),
  }
}

// Decide what happens after any profile/asked update: read back age/income first
// (one at a time), then the next follow-up, then results. A new question starts with
// a clean slate of failures.
function advance(stateIn: DialogState, schemes: Scheme[] = SCHEMES): StepResult {
  const state: DialogState = { ...stateIn, lowConfidenceFailures: 0, offTopicFailures: 0, notice: null }
  for (const field of READ_BACK_FIELDS) {
    if (state.profile[field] !== null && !state.locked.includes(field)) return toReadback(state, field)
  }
  const results = matchSchemes(state.profile, schemes)
  const followup = pickNextFollowUp(state.profile, results, state.asked)
  // Keep state.results current on every step, not only once the screen reaches
  // 'results': a location answer can resolve a scheme's status (e.g. "not
  // applicable" outside its state) well before the interview itself is done.
  if (followup) return toFollowup({ ...state, results }, followup)
  return {
    state: { ...state, screen: 'results', currentFollowup: null, pendingReadback: null, results },
    // Results are read aloud in talk mode; type mode is silent throughout.
    effects:
      state.mode === 'talk'
        ? [{ type: 'speak', key: 'results_summary' }, { type: 'show', screen: 'results' }]
        : [{ type: 'show', screen: 'results' }],
  }
}

export function step(state: DialogState, event: DialogEvent, schemes: Scheme[] = SCHEMES): StepResult {
  // `schemes` is injectable so geography behaviour can be tested with a state
  // scheme without adding invented schemes to the real catalogue.
  const go = (next: DialogState) => advance(next, schemes)
  switch (event.type) {
    case 'languagePicked':
      // Nothing is spoken or listened to yet: the person must choose how they
      // want to continue first. This is the screen that used to be skipped.
      return {
        state: { ...state, screen: 'mode', lang: event.lang, mode: null },
        effects: [{ type: 'show', screen: 'mode' }],
      }

    case 'modePicked':
      return {
        state: { ...state, screen: 'story', mode: event.mode },
        effects:
          event.mode === 'talk'
            ? [
                { type: 'speak', key: 'welcome' },
                { type: 'listen', mode: 'story' },
                { type: 'show', screen: 'story' },
              ]
            : [{ type: 'show', screen: 'story' }],
      }

    case 'restart':
      return { state: initialState(), effects: [{ type: 'show', screen: 'language' }] }

    case 'storyDone': {
      if (state.screen !== 'story') return { state, effects: [] }
      const { profile: extracted, conflicts } = extractWithConflicts(event.transcript)
      const profile = mergeProfile(state.profile, extracted, state.locked)
      const conflict = conflicts.find((c) => !state.locked.includes(c.field))
      if (conflict) return toConflict({ ...state, profile }, conflict)
              return go({ ...state, profile })
    }

    case 'yesNoAnswer': {
      if (state.screen === 'readback' && state.pendingReadback) {
        const field = state.pendingReadback
        if (event.value === 'yes') return go({ ...state, locked: [...state.locked, field], pendingReadback: null })
        // "no": clear it and ask again, routed back through the number follow-up screen.
        const profile = { ...state.profile, [field]: null } as Profile
        const followup: FollowUp = { field, answer: 'number', readBack: true }
        return {
          state: { ...state, profile, pendingReadback: null, screen: 'followup', currentFollowup: followup },
          effects: voiceOrText(state.mode, 'followup', {
            speak: { type: 'speak', key: `ask_again_${field}` },
            listen: { type: 'listen', mode: 'number' },
          }),
        }
      }
      if (state.screen === 'followup' && state.currentFollowup?.answer === 'yes_no') {
        const field = state.currentFollowup.field
        const profile = applyYesNo(state.profile, field, event.value)
        return go({ ...state, profile, asked: [...state.asked, field], currentFollowup: null })
      }
      return { state, effects: [] }
    }

    case 'numberAnswer': {
      if (state.screen === 'followup' && state.currentFollowup?.answer === 'number') {
        const field = state.currentFollowup.field
        const profile = { ...state.profile, [field]: event.value } as Profile
        const asked = state.asked.includes(field) ? state.asked : [...state.asked, field]
        return go({ ...state, profile, asked, currentFollowup: null })
      }
      return { state, effects: [] }
    }

    case 'textAnswer': {
      if (state.screen !== 'followup' || !state.currentFollowup) return { state, effects: [] }
      const field = state.currentFollowup.field

      if (field === 'occupation') {
        const { profile: extracted, conflicts } = extractWithConflicts(event.text)
        const profile = mergeProfile(state.profile, extracted, state.locked)
        const asked = [...state.asked, 'occupation' as ProfileField]
        const conflict = conflicts.find((c) => !state.locked.includes(c.field))
        if (conflict) return toConflict({ ...state, profile, asked }, conflict)
        return go({ ...state, profile, asked, currentFollowup: null })
      }

      if (field === 'state') {
        // Only a recognised state/UT is accepted: an unrecognised answer must not be
        // stored as "somewhere else", because that would wrongly exclude state schemes.
        const region = findRegion(event.text)
        if (!region) {
          const next = { ...state, notice: 'location_unknown' }
          return { state: next, effects: retryEffects(next) }
        }
        const profile: Profile = {
          ...state.profile,
          state: region.name,
          district: null, // a different state invalidates the old district
          evidence: { ...state.profile.evidence, state: event.text },
        }
        return go({ ...state, profile, asked: [...state.asked, 'state'], currentFollowup: null })
      }

      if (field === 'place_name') {
        // Free text, never validated against a list: there is no master list of
        // every city/town, unlike state (REGIONS) and district (per-state lists).
        const trimmed = event.text.trim()
        if (!trimmed) {
          const next = { ...state, notice: 'location_unknown' }
          return { state: next, effects: retryEffects(next) }
        }
        const profile: Profile = {
          ...state.profile,
          place_name: trimmed,
          evidence: { ...state.profile.evidence, place_name: event.text },
        }
        return go({ ...state, profile, asked: [...state.asked, 'place_name'], currentFollowup: null })
      }

      if (field === 'district') {
        const district = normalizeDistrict(event.text)
        if (!district) {
          const next = { ...state, notice: 'location_unknown' }
          return { state: next, effects: retryEffects(next) }
        }
        const profile: Profile = {
          ...state.profile,
          district: district.value,
          evidence: { ...state.profile.evidence, district: event.text },
        }
        return go({ ...state, profile, asked: [...state.asked, 'district'], currentFollowup: null })
      }

      return { state, effects: [] }
    }

    case 'locationCorrection': {
      // Correcting location must re-evaluate, not reset unrelated answers: only the
      // three location fields and their "already asked" marks are cleared.
      const evidence = { ...state.profile.evidence }
      delete evidence.state
      delete evidence.place_name
      delete evidence.district
      const profile: Profile = { ...state.profile, state: null, place_name: null, district: null, evidence }
      const asked = state.asked.filter((f) => f !== 'state' && f !== 'place_name' && f !== 'district')
      const locked = state.locked.filter((f) => f !== 'state' && f !== 'place_name' && f !== 'district')
      return go({ ...state, profile, asked, locked, currentFollowup: null, pendingReadback: null })
    }

    case 'conflictResolved': {
      if (state.screen !== 'conflict' || !state.conflict) return { state, effects: [] }
      const field = state.conflict.field
      const profile = { ...state.profile, [field]: event.value } as Profile
      return go({ ...state, profile, locked: [...state.locked, field], conflict: null })
    }

    case 'recognitionFailed': {
      // A voice-only recovery: in type mode there is nothing to retry by voice.
      if (state.mode !== 'talk') return { state, effects: [] }
      const failures = state.lowConfidenceFailures + 1
      const next = { ...state, lowConfidenceFailures: failures }
      if (state.screen === 'story') {
        return { state: next, effects: [{ type: 'speak', key: 'low_confidence' }, { type: 'listen', mode: 'story' }] }
      }
      if (state.screen === 'readback' && state.pendingReadback) {
        return { state: next, effects: [{ type: 'speak', key: 'low_confidence' }, { type: 'listen', mode: 'yesno' }] }
      }
      if (state.screen === 'followup' && state.currentFollowup) {
        return {
          state: next,
          effects: [{ type: 'speak', key: 'low_confidence' }, { type: 'listen', mode: listenModeFor(state.currentFollowup) }],
        }
      }
      if (state.screen === 'conflict') {
        return { state: next, effects: [{ type: 'speak', key: 'low_confidence' }, { type: 'listen', mode: 'open' }] }
      }
      return { state, effects: [] }
    }

    case 'offTopicAnswer': {
      if (state.mode !== 'talk') return { state, effects: [] }
      if (state.screen !== 'followup' && state.screen !== 'readback') return { state, effects: [] }
      const mode = state.screen === 'readback' ? 'yesno' : listenModeFor(state.currentFollowup!)
      return {
        state: { ...state, offTopicFailures: state.offTopicFailures + 1 },
        effects: [{ type: 'speak', key: 'off_topic_hint' }, { type: 'listen', mode }],
      }
    }

    case 'skip': {
      if (state.screen === 'followup' && state.currentFollowup) {
        return go({ ...state, asked: [...state.asked, state.currentFollowup.field], currentFollowup: null })
      }
      if (state.screen === 'readback' && state.pendingReadback) {
        // Skipping confirmation trusts the extracted value, so it doesn't get asked forever.
        return go({ ...state, locked: [...state.locked, state.pendingReadback], pendingReadback: null })
      }
      if (state.screen === 'results') {
        return { state: { ...state, screen: 'sheet' }, effects: [{ type: 'show', screen: 'sheet' }] }
      }
      return { state, effects: [] }
    }

    default:
      return { state, effects: [] }
  }
}
