import { describe, expect, it } from 'vitest'
import { ASKABLE_FIELDS } from '../core/followups'
import { type MatchStatus } from '../core/matcher'
import { compileChecks } from '../core/rules'
import { SCHEMES } from '../core/schemes'
import { ENGLISH } from './english'
import { STRINGS } from './strings'

// Every status the matcher can return must have a spoken/displayed label.
const STATUS_KEY: Record<MatchStatus, string> = {
  qualifies: 'status_qualifies',
  does_not_qualify: 'status_not_eligible',
  needs_info: 'status_maybe',
  needs_prerequisite: 'status_do_this_first',
  not_needed: 'status_not_needed',
  not_applicable: 'status_not_applicable',
}

function requiredKeys(): string[] {
  const keys = new Set<string>(['welcome', 'results_summary', 'ask_occupation_open'])

  // Every askable field in followups.ts: a follow-up question, or (age/income) a retry prompt.
  for (const field of ASKABLE_FIELDS) {
    keys.add(field === 'occupation' ? 'ask_occupation_open' : `followup_${field}`)
  }
  keys.add('readback_age')
  keys.add('readback_income')
  keys.add('readback_income_roughly')
  keys.add('ask_again_age')
  keys.add('ask_again_monthly_income')

  // Every match status.
  for (const key of Object.values(STATUS_KEY)) keys.add(key)

  // Every rule id that data/schemes.json actually produces.
  for (const scheme of SCHEMES) {
    for (const check of compileChecks(scheme)) keys.add(`rule_${check.ruleId.replace(':', '_')}`)
  }

  // The mode picker is the screen the citizen flow cannot work without.
  for (const key of ['choose_language', 'mode_title', 'mode_talk_title', 'mode_type_title']) keys.add(key)

  return [...keys]
}

describe('every key the dialog/UI can build has text in all four languages', () => {
  it.each(requiredKeys())('%s', (key) => {
    const entry = STRINGS[key]
    expect(entry, `missing STRINGS entry for "${key}"`).toBeDefined()
    expect(entry.hi, `missing hi text for "${key}"`).toBeTruthy()
    expect(entry.hinglish, `missing hinglish text for "${key}"`).toBeTruthy()
    expect(entry.te, `missing te text for "${key}"`).toBeTruthy()
    expect(ENGLISH[key], `missing en text for "${key}"`).toBeTruthy()
  })
})
