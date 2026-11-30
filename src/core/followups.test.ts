import { describe, expect, it } from 'vitest'
import { pickNextFollowUp, MAX_FOLLOWUPS } from './followups'
import { matchSchemes } from './matcher'
import { emptyProfile, type Profile, type ProfileField } from './types'

function next(profile: Profile, asked: ProfileField[] = []) {
  return pickNextFollowUp(profile, matchSchemes(profile), asked)
}

describe('pickNextFollowUp', () => {
  it('with nothing known, asks occupation first: mandatory fields come before need-based picks', () => {
    expect(next(emptyProfile())).toEqual({ field: 'occupation', answer: 'yes_no', readBack: false })
  })

  it('works through the mandatory fields in order, never re-asking one', () => {
    expect(next(emptyProfile(), ['occupation'])?.field).toBe('urban_or_rural')
    expect(next(emptyProfile(), ['occupation', 'urban_or_rural'])?.field).toBe('has_aadhaar')
  })

  it('once the mandatory fields are known, asks has_bank_account first: it settles pmjdy outright, tied with age on need-count', () => {
    const asked: ProfileField[] = ['occupation', 'urban_or_rural', 'has_aadhaar']
    expect(next(emptyProfile(), asked)).toEqual({ field: 'has_bank_account', answer: 'yes_no', readBack: false })
  })

  it('never asks something already known', () => {
    expect(next({ ...emptyProfile(), age: 32 })?.field).not.toBe('age')
  })

  it('stops after the follow-up cap', () => {
    expect(
      next(emptyProfile(), [
        'age',
        'has_bank_account',
        'in_epf_esic_nps',
        'has_aadhaar',
        'pays_income_tax',
        'worked_90_days_construction',
        'occupation',
        'urban_or_rural',
      ]),
    ).toBeNull()
  })

  it('a simulated conversation asks at most MAX_FOLLOWUPS distinct questions', () => {
    const profile = emptyProfile()
    const asked: ProfileField[] = []
    for (let q = next(profile, asked); q; q = next(profile, asked)) asked.push(q.field)
    expect(asked.length).toBe(MAX_FOLLOWUPS)
    expect(new Set(asked).size).toBe(asked.length)
  })

  it('monthly_income is read back; yes/no fields are not', () => {
    const p: Profile = {
      ...emptyProfile(),
      age: 30, occupation: 'other', urban_or_rural: 'urban', has_aadhaar: true,
      has_bank_account: true, in_epf_esic_nps: false, pays_income_tax: false,
    }
    expect(next(p)).toEqual({ field: 'monthly_income', answer: 'number', readBack: true })
    expect(next(emptyProfile(), ['occupation', 'urban_or_rural', 'has_aadhaar', 'age'])?.readBack).toBe(false)
  })

  it('asks nothing when every scheme is settled', () => {
    const settled: Profile = {
      ...emptyProfile(),
      age: 32, occupation: 'street_vendor', urban_or_rural: 'urban', monthly_income: 10000,
      has_bank_account: true, has_aadhaar: true, in_epf_esic_nps: false, pays_income_tax: false,
      state: 'Telangana', place_name: 'Hyderabad', district: 'Hyderabad', worked_90_days_construction: false,
    }
    expect(next(settled)).toBeNull()
  })
})
