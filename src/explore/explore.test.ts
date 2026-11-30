import { describe, expect, it } from 'vitest'
import { SCHEMES, buildSearchIndex, type MatchResult, type MatchStatus } from '../core'
import {
  EMPTY_FILTERS,
  activeFilterCount,
  buildFacets,
  eligibilityBucket,
  exploreSchemes,
  resultsById,
  type ExploreFilters,
} from './explore'

const index = buildSearchIndex(SCHEMES)
const ids = (filters: Partial<ExploreFilters>, extra: Parameters<typeof exploreSchemes>[1] = {}) =>
  exploreSchemes({ ...EMPTY_FILTERS, ...filters }, { schemes: SCHEMES, index, ...extra }).map((s) => s.id)

const result = (id: string, status: MatchStatus): MatchResult => ({ id, status }) as MatchResult

describe('explorer facets', () => {
  it('counts what the catalogue actually contains', () => {
    const facets = buildFacets(SCHEMES)
    expect(facets.total).toBe(7)
    expect(facets.central).toBe(6)
    expect(facets.stateSchemes).toBe(1)
    // The scope options are the catalogue's own geography: every central scheme,
    // then one entry per state that actually appears.
    expect(facets.scopes.map((s) => s.value)).toEqual(['central', 'Telangana'])
    expect(facets.categories.map((c) => c.value).sort()).toEqual([
      'entrepreneurship',
      'financial_inclusion',
      'insurance',
      'labour',
      'pension',
    ])
    expect(facets.groups.map((g) => g.value).sort()).toEqual(['business', 'household', 'individual', 'worker'])
    expect(facets.fullyVerified).toBe(5)
  })

  it('offers no eligibility facet until a profile has been evaluated', () => {
    expect(buildFacets(SCHEMES).eligibility).toEqual([])
  })

  it('counts eligibility buckets from the engine results', () => {
    const results = resultsById([
      result('eshram', 'needs_info'),
      result('pmsym', 'qualifies'),
      result('pmsby', 'needs_prerequisite'),
      result('pmjjby', 'does_not_qualify'),
      result('pmjdy', 'not_needed'),
      result('svanidhi', 'qualifies'),
    ])
    const buckets = buildFacets(SCHEMES, results).eligibility
    expect(buckets.find((b) => b.value === 'eligible')?.count).toBe(2)
    expect(buckets.find((b) => b.value === 'step')?.count).toBe(1)
    expect(buckets.find((b) => b.value === 'more')?.count).toBe(1)
    expect(buckets.find((b) => b.value === 'no')?.count).toBe(1)
  })
})

describe('active filter count', () => {
  it('counts one per chosen value and one for a narrowed scope', () => {
    expect(activeFilterCount(EMPTY_FILTERS)).toBe(0)
    expect(activeFilterCount({ ...EMPTY_FILTERS, categories: ['insurance'] })).toBe(1)
    expect(activeFilterCount({ ...EMPTY_FILTERS, categories: ['insurance'], scope: 'central' })).toBe(2)
    // The query is not a filter: it has its own clear button.
    expect(activeFilterCount({ ...EMPTY_FILTERS, query: 'pension' })).toBe(0)
  })
})

describe('eligibility buckets', () => {
  it('maps every engine status to one honest bucket', () => {
    expect(eligibilityBucket(undefined)).toBe('not_evaluated')
    expect(eligibilityBucket(result('x', 'qualifies'))).toBe('eligible')
    expect(eligibilityBucket(result('x', 'needs_prerequisite'))).toBe('step')
    expect(eligibilityBucket(result('x', 'needs_info'))).toBe('more')
    expect(eligibilityBucket(result('x', 'not_needed'))).toBe('not_needed')
    expect(eligibilityBucket(result('x', 'does_not_qualify'))).toBe('no')
    expect(eligibilityBucket(result('x', 'not_applicable'))).toBe('no')
  })
})

describe('exploreSchemes', () => {
  it('shows the whole catalogue when nothing is typed or filtered', () => {
    expect(ids({})).toHaveLength(SCHEMES.length)
  })

  it('searches names, aliases, categories and plain words', () => {
    expect(ids({ query: '  svanidhi ' })[0]).toBe('svanidhi')
    expect(ids({ query: 'insurance' }).slice(0, 2)).toEqual(['pmsby', 'pmjjby'])
    expect(ids({ query: 'thela' })).toContain('svanidhi')
    expect(ids({ query: 'farmer assistance' })).toEqual([])
  })

  it('filters by category, group and scope, together', () => {
    expect(ids({ categories: ['insurance'] }).sort()).toEqual(['pmjjby', 'pmsby'])
    expect(ids({ groups: ['business'] })).toEqual(['svanidhi'])
    expect(ids({ scope: 'central' })).toHaveLength(6)
    expect(ids({ scope: 'Telangana' })).toEqual(['telangana-bocwwb'])
    // Pension is its own category, so only e-Shram is both labour and for workers.
    expect(ids({ scope: 'central', categories: ['labour'], groups: ['worker'] })).toEqual(['eshram'])
  })

  it('combines search and filters', () => {
    expect(ids({ query: 'bima', categories: ['insurance'] }).sort()).toEqual(['pmjjby', 'pmsby'])
    expect(ids({ query: 'bima', categories: ['pension'] })).toEqual([])
  })

  it('filters by the evaluated eligibility bucket', () => {
    const results = resultsById([
      result('pmsym', 'qualifies'),
      result('pmsby', 'needs_prerequisite'),
      result('eshram', 'needs_info'),
      result('pmjjby', 'does_not_qualify'),
      result('pmjdy', 'not_needed'),
    ])
    expect(ids({ eligibility: ['eligible'] }, { results })).toEqual(['pmsym'])
    expect(ids({ eligibility: ['step'] }, { results })).toEqual(['pmsby'])
    expect(ids({ eligibility: ['more'] }, { results })).toEqual(['eshram'])
    // A scheme that was never evaluated (or that the citizen already has) is not
    // silently counted as a match.
    expect(ids({ eligibility: ['eligible', 'step', 'more', 'no'] }, { results })).not.toContain('svanidhi')
    expect(ids({ eligibility: ['eligible'] })).toEqual([])
  })

  it('returns an empty list rather than inventing schemes', () => {
    expect(ids({ query: 'student scholarship' })).toEqual([])
    expect(ids({ query: 'pension', scope: 'Telangana' })).toEqual([])
  })

  it('sorts by localised name and by category', () => {
    const nameOf = (s: (typeof SCHEMES)[number]) => s.name_en
    const byName = exploreSchemes({ ...EMPTY_FILTERS }, { schemes: SCHEMES, index, sort: 'name', nameOf }).map((s) => s.name_en)
    expect([...byName]).toEqual([...byName].sort((a, b) => a.localeCompare(b)))
    const byCategory = exploreSchemes({ ...EMPTY_FILTERS }, { schemes: SCHEMES, index, sort: 'category', nameOf })
    const categories = byCategory.map((s) => s.category ?? '')
    expect([...categories]).toEqual([...categories].sort((a, b) => a.localeCompare(b)))
  })

  it('puts the closest matches first when a profile exists and nothing is typed', () => {
    const results = resultsById([
      result('svanidhi', 'qualifies'),
      result('pmjdy', 'not_needed'),
      result('pmsym', 'qualifies'),
    ])
    const order = exploreSchemes({ ...EMPTY_FILTERS }, { schemes: SCHEMES, index, results }).map((s) => s.id)
    expect(order.slice(0, 3).sort()).toEqual(['pmsym', 'svanidhi', order[2]].sort())
    expect(order.indexOf('pmsym')).toBeLessThan(order.indexOf('telangana-bocwwb'))
  })
})
