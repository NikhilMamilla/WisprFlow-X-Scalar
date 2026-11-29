// Catalogue search over the prebuilt index. Case-, spacing- and punctuation-
// insensitive, and local to the app: no network, no external service.
//
// Two things make this useful for someone who does not know official scheme
// names. First, multi-word queries are scored token by token instead of as one
// substring, so "pension for elderly" and "street vendor loan" both work.
// Second, a small synonym table maps everyday words ("thela", "bima", "khata")
// onto concepts that actually exist in the catalogue. The table can only widen
// what a query matches — it never invents a scheme.
import { findRegion } from './geo'
import type { Scheme } from './scheme'

export interface SearchEntry {
  scheme: Scheme
  name: string // normalised official name
  aliases: string[] // normalised aliases
  keys: string[] // normalised category, tags, beneficiary groups, states
  haystack: string // every searchable field, normalised
  words: ReadonlySet<string> // the same text, word by word
}

export interface SearchIndex {
  entries: SearchEntry[]
}

export function searchNormalize(value: string): string {
  return value
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[’'`".:;,()[\]{}/\\|_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

// Words that carry no signal on their own. Without this, "pension for the
// elderly" would only match a scheme whose text literally contains "for".
const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'at', 'be', 'by', 'can', 'do', 'does', 'for', 'from', 'get', 'how', 'i',
  'in', 'is', 'it', 'me', 'my', 'of', 'on', 'or', 'scheme', 'schemes', 'should', 'that', 'the',
  'there', 'this', 'to', 'what', 'which', 'who', 'with', 'yojana', 'yojna', 'sarkari', 'government',
  'govt', 'ka', 'ke', 'ki', 'ko', 'se', 'hai', 'hain', 'kya', 'kaun', 'kaunse', 'mein', 'me',
  'ke liye', 'liye', 'aur', 'ya', 'bhi', 'kab', 'kaise',
])

// Everyday words -> concepts in the catalogue. Keys and values are written the
// way searchNormalize leaves them (lowercase, underscores turned into spaces).
const SYNONYMS: Record<string, string[]> = {
  bima: ['insurance'],
  beema: ['insurance'],
  insurance: ['insurance'],
  jeevan: ['life'],
  pension: ['pension'],
  vridha: ['pension'],
  vriddha: ['pension'],
  budhape: ['pension'],
  loan: ['loan'],
  karz: ['loan'],
  karza: ['loan'],
  udhaar: ['loan'],
  credit: ['loan'],
  khata: ['bank account', 'financial inclusion'],
  account: ['bank account'],
  bank: ['bank account', 'financial inclusion'],
  khate: ['bank account'],
  thela: ['street vendors'],
  vendor: ['street vendors'],
  vendors: ['street vendors'],
  hawker: ['street vendors'],
  pheriwala: ['street vendors'],
  mazdoor: ['worker', 'unorganised workers'],
  mazdur: ['worker', 'unorganised workers'],
  labourer: ['worker', 'labour'],
  labour: ['worker', 'labour'],
  labor: ['worker', 'labour'],
  shramik: ['worker', 'unorganised workers'],
  shram: ['unorganised workers'],
  worker: ['worker'],
  construction: ['construction workers'],
  mistri: ['construction workers'],
  rajmistri: ['construction workers'],
  building: ['construction workers'],
  registration: ['registration'],
  register: ['registration'],
  aadhaar: ['aadhaar'],
  aadhar: ['aadhaar'],
  accident: ['accident'],
  durghatna: ['accident'],
  family: ['household'],
  ghar: ['household'],
  household: ['household'],
  business: ['business'],
  dukaan: ['business'],
  shop: ['business'],
}

function expand(token: string): string[] {
  return SYNONYMS[token] ?? []
}

function localized(scheme: Scheme): string[] {
  return [
    scheme.name_en,
    scheme.name_hi,
    scheme.name_te ?? '',
    scheme.benefit_en,
    scheme.benefit_hi,
    scheme.benefit_te ?? '',
    scheme.benefit_en_roman,
    scheme.verify_note ?? '',
  ]
}

export function buildSearchIndex(schemes: Scheme[]): SearchIndex {
  const entries = schemes.map((scheme) => {
    const keys = [
      scheme.category ?? '',
      ...(scheme.tags ?? []),
      ...(scheme.beneficiaryGroups ?? []),
      ...(scheme.geography.states ?? []),
    ]
    const haystack = searchNormalize(
      [...localized(scheme), ...(scheme.aliases ?? []), ...keys, scheme.id].join(' '),
    )
    return {
      scheme,
      name: searchNormalize(scheme.name_en),
      aliases: (scheme.aliases ?? []).map(searchNormalize),
      keys: keys.map(searchNormalize).filter(Boolean),
      haystack,
      words: new Set(haystack.split(' ')),
    }
  })
  return { entries }
}

export interface SearchOptions {
  limit?: number
}

export interface RankedMatch {
  scheme: Scheme
  score: number
}

// Whole-word test against an already tokenised field. Substring tests on short
// words match noise ("no" inside "no fee", "ts" inside "payments"), so a word
// only counts when it is a real word of the field.
function hasWord(value: string, words: ReadonlySet<string>, word: string): boolean {
  if (words.has(word)) return true
  // Multi-word keys such as "bank account" are matched as a phrase.
  return word.includes(' ') && value.includes(word)
}

// How well one word matches one scheme. Name beats alias beats category/tags
// beats free text, so "insurance" lists the insurance schemes before a scheme
// whose description happens to mention insurance.
function wordScore(entry: SearchEntry, word: string): number {
  if (entry.name === word) return 100
  if (entry.aliases.includes(word)) return 90
  if (entry.name.startsWith(word)) return 80
  if (hasWord(entry.name, entry.words, word) && entry.name.includes(word)) return 60
  if (entry.aliases.some((a) => a.startsWith(word))) return 55
  if (entry.aliases.some((a) => hasWord(a, entry.words, word) && a.includes(word))) return 45
  if (entry.keys.includes(word)) return 40
  if (entry.keys.some((k) => hasWord(k, entry.words, word) && k.includes(word))) return 30
  if (hasWord(entry.haystack, entry.words, word)) return 20
  return 0
}

function queryWords(query: string): string[] {
  const words = query.split(' ').filter(Boolean)
  // Two-letter words are only worth searching for on their own ("TS"); inside a
  // longer query they are usually noise.
  const long = words.filter((w) => w.length >= 3 && !STOPWORDS.has(w))
  if (long.length > 0) return long
    // Nothing but short words: search them only if they carry meaning, so "the
  // schemes" does not return the whole catalogue.
  return words.filter((w) => w.length > 1 && !STOPWORDS.has(w))
}

interface Scored {
  scheme: Scheme
  score: number
  order: number
  matched: number // how many query words this scheme matched
}

function rank(index: SearchIndex, query: string): Scored[] {
  const q = searchNormalize(query)
  if (!q) return []

  // "TS" or "orissa" should find a scheme that lists "Telangana" or "Odisha".
  const region = findRegion(q)
  const regionWords = region && searchNormalize(region.name) !== q ? searchNormalize(region.name).split(' ') : []
  const words = [...new Set([...queryWords(q), ...regionWords])]

  let scored: Scored[] = []
  index.entries.forEach((entry, order) => {
    let score = 0
    let matched = 0
    for (const word of words) {
      let best = wordScore(entry, word)
      for (const synonym of expand(word)) best = Math.max(best, wordScore(entry, synonym))
      if (best > 0) matched += 1
      score += best
    }
    if (score === 0) return
    // The whole phrase landing in the name or an alias is a strong signal that
    // survives tokenisation ("pm jan dhan", "jan dhan").
    if (q.includes(' ')) {
      if (entry.name.includes(q)) score += 40
      else if (entry.aliases.some((a) => a.includes(q))) score += 30
      else if (entry.haystack.includes(q)) score += 10
    }
    scored.push({ scheme: entry.scheme, score, order, matched })
  })
  scored.sort((a, b) => b.score - a.score || a.order - b.order)
  // A scheme that matches every word of the query is what the person meant
  // ("test scheme 1999" is one scheme, not all two thousand). Only when nothing
  // covers the whole query do we fall back to partial matches, so "pension for
  // elderly" still finds the pension rather than nothing.
  const complete = scored.filter((s) => s.matched === words.length)
  return complete.length > 0 ? complete : scored
}

// Every scheme that matches, best first. Used by the Scheme Explorer, which
// needs the whole catalogue rather than a top-N.
export function rankSchemes(index: SearchIndex, query: string): RankedMatch[] {
  return rank(index, query).map(({ scheme, score }) => ({ scheme, score }))
}

export function searchSchemes(index: SearchIndex, query: string, options: SearchOptions = {}): Scheme[] {
  const limit = options.limit ?? 20
  return rank(index, query)
    .slice(0, limit)
    .map((s) => s.scheme)
}
