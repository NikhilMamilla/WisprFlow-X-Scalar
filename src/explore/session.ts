// The Scheme Explorer can be opened at /explore without the voice journey. When a
// citizen has just been evaluated, this module remembers that one result — in
// memory, for this tab only — so the explorer can show "your result" on each
// scheme. It is deliberately not persisted: the app stores nothing on the device.
import type { MatchResult, Profile } from '../core'

export interface Evaluation {
  profile: Profile
  results: MatchResult[]
}

let last: Evaluation | null = null

export function rememberEvaluation(profile: Profile, results: MatchResult[]): void {
  last = { profile, results }
}

export function lastEvaluation(): Evaluation | null {
  return last
}

export function forgetEvaluation(): void {
  last = null
}
