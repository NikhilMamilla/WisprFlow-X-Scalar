// Everything the Scheme Explorer needs to turn the catalogue into a browsable
// list: facets computed from the real data, filters, sorting and the mapping
// between engine statuses and the plain states a citizen can filter by.
//
// No scheme information lives here. Every filter option is derived from
// data/schemes.json at runtime, so a filter can never offer a value no scheme
// has and a statistic can never drift from the catalogue.
import type { MatchResult, Scheme } from '../core'
import { buildSearchIndex, rankSchemes, type SearchIndex } from '../core'

export type ExploreSort = 'relevance' | 'name' | 'category'

// The engine has more statuses than a filter needs. These four are what people
// actually ask themselves, and each one maps to a real engine state.
export type EligibilityBucket = 'eligible' | 'step' | 'more' | 'no'

// Every scheme ends up in exactly one of these once a profile is evaluated.
// 'not_evaluated' means we never asked; 'not_needed' means the citizen already has
// it. Neither is ever counted as a match by a filter.
export type BucketState = EligibilityBucket | 'not_evaluated' | 'not_needed'

export interface ExploreFilters {
  query: string
  categories: string[]
  groups: string[]
  scope: string // 'all', 'central', or a state name
  eligibility: EligibilityBucket[]
}

export const EMPTY_FILTERS: ExploreFilters = {
  query: '',
  categories: [],
  groups: [],
  scope: 'all',
  eligibility: [],
}

export interface Option {
  value: string
  count: number
}

export interface Facets {
  total: number
  central: number
  stateSchemes: number
  categories: Option[]
  groups: Option[]
  scopes: Option[] // 'central' plus one entry per state that actually appears
  eligibility: Option[] // present only when a profile has been evaluated
  fullyVerified: number
}

function countOptions(values: string[]): Option[] {
  const counts = new Map<string, number>()
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1)
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .map(([value, count]) => ({ value, count }))
}

export function eligibilityBucket(result: MatchResult | undefined): BucketState {
  if (!result) return 'not_evaluated'
  switch (result.status) {
    case 'qualifies':
      return 'eligible'
    case 'needs_prerequisite':
      return 'step'
    case 'needs_info':
      return 'more'
    case 'not_needed':
      return 'not_needed'
    case 'does_not_qualify':
    case 'not_applicable':
      return 'no'
    default:
      return 'not_evaluated'
  }
}

function bucketsOf(schemes: Scheme[], results: ReadonlyMap<string, MatchResult>): EligibilityBucket[] {
  return schemes
    .map((s) => eligibilityBucket(results.get(s.id)))
    .filter((b): b is EligibilityBucket => b === 'eligible' || b === 'step' || b === 'more' || b === 'no')
}

export function buildFacets(schemes: Scheme[], results: ReadonlyMap<string, MatchResult> = new Map()): Facets {
  const states = [...new Set(schemes.flatMap((s) => s.geography.states ?? []))].sort()
  const central = schemes.filter((s) => s.geography.scope === 'central').length
  return {
    total: schemes.length,
    central,
    stateSchemes: schemes.length - central,
    categories: countOptions(schemes.map((s) => s.category).filter((c): c is string => Boolean(c))),
    groups: countOptions(schemes.flatMap((s) => s.beneficiaryGroups ?? [])),
    scopes: [
      { value: 'central', count: central },
      ...states.map((state) => ({ value: state, count: schemes.filter((s) => s.geography.states?.includes(state)).length })),
    ].filter((option) => option.count > 0),
    eligibility: countOptions(bucketsOf(schemes, results)),
    fullyVerified: schemes.filter((s) => s.verification.status === 'VERIFIED').length,
  }
}

function matchesScope(scheme: Scheme, scope: ExploreFilters['scope']): boolean {
  if (scope === 'all') return true
  if (scope === 'central') return scheme.geography.scope === 'central'
  return scheme.geography.states?.includes(scope) ?? false
}

export function activeFilterCount(filters: ExploreFilters): number {
  return (
    filters.categories.length +
    filters.groups.length +
    (filters.scope === 'all' ? 0 : 1) +
    filters.eligibility.length
  )
}

// Search, then filter, then sort. Search first so that the ranking the index
// produces is what "relevance" means; the filters only remove from that list.
export function exploreSchemes(
  filters: ExploreFilters,
  options: {
    schemes?: Scheme[]
    results?: ReadonlyMap<string, MatchResult>
    index?: SearchIndex
    sort?: ExploreSort
    nameOf?: (scheme: Scheme) => string
  } = {},
): Scheme[] {
  const schemes = options.schemes ?? []
  const results = options.results ?? new Map<string, MatchResult>()
  const sort = options.sort ?? 'relevance'
  const nameOf = options.nameOf ?? ((s: Scheme) => s.name_en)

  let list: Scheme[]
  const query = filters.query.trim()
  if (query) {
    const index = options.index ?? buildSearchIndex(schemes)
    list = rankSchemes(index, query).map((r) => r.scheme)
  } else {
    list = [...schemes]
  }

  list = list.filter((scheme) => {
    if (filters.categories.length > 0 && !filters.categories.includes(scheme.category ?? '')) return false
    if (filters.groups.length > 0 && !(scheme.beneficiaryGroups ?? []).some((g) => filters.groups.includes(g))) return false
    if (!matchesScope(scheme, filters.scope)) return false
    if (filters.eligibility.length > 0) {
      const bucket = eligibilityBucket(results.get(scheme.id))
      if (bucket === 'not_evaluated' || bucket === 'not_needed') return false
      if (!filters.eligibility.includes(bucket)) return false
    }
    return true
  })

  if (sort === 'name') {
    list.sort((a, b) => nameOf(a).localeCompare(nameOf(b)))
  } else if (sort === 'category') {
    list.sort((a, b) => (a.category ?? '').localeCompare(b.category ?? '') || nameOf(a).localeCompare(nameOf(b)))
  } else if (!query && results.size > 0) {
    // With no query, the ranking is the engine's: closest matches first. A query
    // already left the list in relevance order, and filtering kept that order.
    const order: Record<string, number> = { eligible: 0, step: 1, more: 2, not_needed: 3, no: 4, not_evaluated: 5 }
    list.sort((a, b) => {
      const ra = order[eligibilityBucket(results.get(a.id))] ?? 9
      const rb = order[eligibilityBucket(results.get(b.id))] ?? 9
      return ra - rb || nameOf(a).localeCompare(nameOf(b))
    })
  }

  return list
}

export function resultsById(results: MatchResult[]): Map<string, MatchResult> {
  return new Map(results.map((r) => [r.id, r]))
}
