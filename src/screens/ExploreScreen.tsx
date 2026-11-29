import { useEffect, useMemo, useRef, useState } from 'react'
import {
  SCHEMES,
  buildSearchIndex,
  type BooleanField,
  type MatchResult,
  type Scheme,
} from '../core'
import {
  EMPTY_FILTERS,
  buildFacets,
  eligibilityBucket,
  exploreSchemes,
  resultsById,
  type EligibilityBucket,
  type ExploreFilters,
  type ExploreSort,
} from '../explore/explore'
import { t, type StringLang } from '../i18n/strings'
import Button from '../components/Button'
import { documentNames, formatCheckedOn, occupationLabel, schemeBenefit, schemeName } from './localize'
import { textIn, type TextLang } from '../core/localization'
import './ExploreScreen.css'

const CATEGORY_KEY: Record<string, string> = {
  labour: 'explore_label_category_labour',
  pension: 'explore_label_category_pension',
  insurance: 'explore_label_category_insurance',
  entrepreneurship: 'explore_label_category_entrepreneurship',
  financial_inclusion: 'explore_label_category_financial_inclusion',
}

const GROUP_KEY: Record<string, string> = {
  individual: 'explore_label_group_individual',
  worker: 'explore_label_group_worker',
  business: 'explore_label_group_business',
  household: 'explore_label_group_household',
}

const BUCKET_KEY: Record<EligibilityBucket | 'not_evaluated' | 'not_needed', string> = {
  eligible: 'explore_status_eligible',
  step: 'explore_status_step',
  more: 'explore_status_more',
  no: 'explore_status_no',
  not_needed: 'explore_status_not_needed',
  not_evaluated: 'explore_status_not_checked',
}

function categoryLabel(lang: StringLang, category: string | undefined): string {
  const key = category ? CATEGORY_KEY[category] : undefined
  return key ? t(lang, key) : (category ?? '')
}

function groupLabel(lang: StringLang, group: string): string {
  const key = GROUP_KEY[group]
  return key ? t(lang, key) : group
}

// Same rule: Telugu falls back to Hindi never to English, Hinglish reads the
// Roman-script catalogue fields.
function schemeTextLang(lang: StringLang): TextLang {
  return lang === 'hinglish' ? 'en' : lang
}

function rulesText(scheme: Scheme, lang: StringLang): string[] {
  const rules = scheme.rules
  const lines: string[] = []
  if (rules.age_min !== undefined && rules.age_min !== null && rules.age_max !== undefined && rules.age_max !== null) {
    lines.push(t(lang, 'detail_age_range', { min: rules.age_min, max: rules.age_max }))
  } else if (rules.age_min !== undefined && rules.age_min !== null) {
    lines.push(t(lang, 'detail_age_min', { min: rules.age_min }))
  } else if (rules.age_max !== undefined && rules.age_max !== null) {
    lines.push(t(lang, 'detail_age_max', { max: rules.age_max }))
  }
  if (rules.income_max_monthly) lines.push(t(lang, 'detail_income', { max: rules.income_max_monthly }))
  if (rules.occupation_in && rules.occupation_in.length > 0) {
    lines.push(t(lang, 'detail_occupation', { list: rules.occupation_in.map((o) => occupationLabel(o, lang)).join(', ') }))
  }
  if (rules.urban_only) lines.push(t(lang, 'detail_city_only'))
  for (const field of rules.requires ?? []) {
    const key = `detail_req_${field}`
    const text = t(lang, key)
    lines.push(text === key ? t(lang, 'detail_req_generic', { field: t(lang, `field_${field}`) }) : text)
  }
  return lines
}

function exclusionText(scheme: Scheme, lang: StringLang): string[] {
  return (scheme.rules.not ?? []).map((field: BooleanField) => {
    const key = `detail_excl_${field}`
    const text = t(lang, key)
    return text === key ? t(lang, 'detail_excl_generic', { field: t(lang, `field_${field}`) }) : text
  })
}

function failureText(result: MatchResult, lang: StringLang): string[] {
  return result.failed.map((f) =>
    t(lang, `rule_${f.ruleId.replace(':', '_')}`, {
      actual: String(f.detail.actual),
      expected: Array.isArray(f.detail.expected) ? f.detail.expected.join(', ') : String(f.detail.expected),
    }),
  )
}

function StatusPill({ lang, result }: { lang: StringLang; result: MatchResult | undefined }) {
  const bucket = eligibilityBucket(result)
  if (bucket === 'not_evaluated') return null
  const tone =
    bucket === 'eligible' ? 'is-eligible' : bucket === 'step' ? 'is-step' : bucket === 'more' ? 'is-more' : bucket === 'not_needed' ? 'is-have' : 'is-no'
  return (
    <span className={`explore-pill ${tone}`}>
      {result?.status === 'qualifies' && !result.rules_verified
        ? t(lang, 'status_possible_confirm')
        : t(lang, BUCKET_KEY[bucket])}
    </span>
  )
}

function SchemeCard({
  scheme,
  lang,
  result,
  onOpen,
}: {
  scheme: Scheme
  lang: StringLang
  result: MatchResult | undefined
  onOpen: () => void
}) {
  return (
    <li className="explore-card-item">
      <button type="button" className="explore-card" onClick={onOpen}>
        <span className="explore-card-top">
          <span className="explore-card-cat">{categoryLabel(lang, scheme.category)}</span>
          {result && <StatusPill lang={lang} result={result} />}
        </span>
        <strong className="explore-card-name">{schemeName(scheme, lang)}</strong>
        <span className="explore-card-benefit">{schemeBenefit(scheme, lang)}</span>
        <span className="explore-card-foot">
          <span className="explore-card-scope">
            {scheme.geography.scope === 'central'
              ? t(lang, 'detail_where_central')
              : t(lang, 'detail_where_state', { state: (scheme.geography.states ?? []).join(', ') })}
          </span>
          <span className="explore-card-more" aria-hidden="true">
            {t(lang, 'explore_card_details')} →
          </span>
        </span>
      </button>
    </li>
  )
}

function DetailSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="detail-section">
      <h3>{title}</h3>
      {children}
    </section>
  )
}

function SchemeDetail({
  scheme,
  lang,
  result,
  onClose,
  onStartCheck,
}: {
  scheme: Scheme
  lang: StringLang
  result: MatchResult | undefined
  onClose: () => void
  onStartCheck?: () => void
}) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (!dialog.open) dialog.showModal()
    closeRef.current?.focus()
  }, [])

  const rules = rulesText(scheme, lang)
  const exclusions = exclusionText(scheme, lang)
  const steps = (scheme.application?.steps ?? []).map((step) =>
    textIn(step, schemeTextLang(lang), { roman: lang === 'hinglish' }),
  )
  const bucket = eligibilityBucket(result)
  const verdictNote =
    result?.status === 'needs_prerequisite' && result.unlocked_by
      ? t(lang, 'needs_prerequisite_reason', {
          scheme: schemeName(SCHEMES.find((s) => s.id === result.unlocked_by)!, lang),
        })
      : result?.status === 'needs_info' && result.missing.length > 0
        ? t(lang, 'needs_info_reason', { fields: result.missing.map((f) => t(lang, `field_${f}`)).join(', ') })
        : null

  return (
    <dialog
      ref={dialogRef}
      className="explore-dialog"
      aria-labelledby="detail-title"
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop (the dialog box itself, outside the panel) closes it.
        if (event.target === dialogRef.current) onClose()
      }}
    >
      <div className="explore-detail">
        <div className="explore-detail-top">
          <span className="explore-card-cat">{categoryLabel(lang, scheme.category)}</span>
          <button ref={closeRef} type="button" className="explore-detail-close" onClick={onClose}>
            {t(lang, 'detail_close')}
          </button>
        </div>

        <h2 id="detail-title">{schemeName(scheme, lang)}</h2>

        {bucket !== 'not_evaluated' && result && (
          <section className={`detail-verdict ${bucket === 'eligible' ? 'is-eligible' : bucket === 'no' ? 'is-no' : 'is-soft'}`}>
            <h3>{t(lang, 'detail_your_result')}</h3>
            <p className="detail-verdict-line">
              <StatusPill lang={lang} result={result} />
            </p>
            {bucket === 'no' && (
              <>
                <p className="detail-small">{t(lang, 'detail_why_no')}</p>
                <ul className="detail-list">
                  {failureText(result, lang).map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </>
            )}
            {verdictNote && <p className="detail-small">{verdictNote}</p>}
            {result.status === 'qualifies' && <p className="detail-small">{t(lang, 'detail_why_yes')}</p>}
          </section>
        )}

        <p className="detail-overview">{schemeBenefit(scheme, lang)}</p>

        {rules.length > 0 && (
          <DetailSection title={t(lang, 'detail_who')}>
            <ul className="detail-list">
              {rules.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </DetailSection>
        )}

        {exclusions.length > 0 && (
          <DetailSection title={t(lang, 'detail_why_no')}>
            <ul className="detail-list">
              {exclusions.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </DetailSection>
        )}

        <DetailSection title={t(lang, 'detail_documents')}>
          <ul className="detail-list">
            {documentNames(scheme, lang).map((doc) => (
              <li key={doc}>{doc}</li>
            ))}
          </ul>
        </DetailSection>

        <DetailSection title={t(lang, 'detail_apply')}>
          {steps.length > 0 ? (
            <ol className="detail-list">
              {steps.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          ) : (
            <p className="detail-small detail-missing">{t(lang, 'detail_apply_missing')}</p>
          )}
        </DetailSection>

        <dl className="detail-facts">
          <div>
            <dt>{t(lang, 'detail_where')}</dt>
            <dd>
              {scheme.geography.scope === 'central'
                ? t(lang, 'detail_where_central')
                : t(lang, 'detail_where_state', { state: (scheme.geography.states ?? []).join(', ') })}
            </dd>
          </div>
          <div>
            <dt>{t(lang, 'detail_category')}</dt>
            <dd>{categoryLabel(lang, scheme.category)}</dd>
          </div>
          {(scheme.beneficiaryGroups ?? []).length > 0 && (
            <div>
              <dt>{t(lang, 'explore_filter_who')}</dt>
              <dd>{(scheme.beneficiaryGroups ?? []).map((group) => groupLabel(lang, group)).join(', ')}</dd>
            </div>
          )}
          {scheme.geography.authority && (
            <div>
              <dt>{t(lang, 'detail_department')}</dt>
              <dd>{scheme.geography.authority}</dd>
            </div>
          )}
          <div>
            <dt>{t(lang, 'detail_checked')}</dt>
            <dd>{formatCheckedOn(scheme.verification.checkedOn)}</dd>
          </div>
        </dl>

        {scheme.verify_note && (
          <DetailSection title={t(lang, 'detail_note')}>
            <p className="detail-small">{scheme.verify_note}</p>
          </DetailSection>
        )}

        {!scheme.rules_verified && <p className="detail-badge">{t(lang, 'badge_unverified')}</p>}

        <p className="detail-source">
          <a className="quiet-link" href={scheme.source_url} target="_blank" rel="noreferrer">
            {t(lang, 'detail_source')}
          </a>
        </p>

        {bucket === 'not_evaluated' && onStartCheck && (
          <div className="explore-detail-start">
            <Button variant="primary" onClick={onStartCheck}>
              {t(lang, 'detail_check_cta')}
            </Button>
          </div>
        )}
      </div>
    </dialog>
  )
}

export default function ExploreScreen({
  lang,
  results = [],
  onStartCheck,
  onBack,
}: {
  lang: StringLang
  results?: MatchResult[]
  onStartCheck?: () => void
  // Only set when the explorer is opened over a result, so the way back is named.
  onBack?: () => void
}) {
  const resultsMap = useMemo(() => resultsById(results), [results])
  const facets = useMemo(() => buildFacets(SCHEMES, resultsMap), [resultsMap])
  const index = useMemo(() => buildSearchIndex(SCHEMES), [])
  const [filters, setFilters] = useState<ExploreFilters>(EMPTY_FILTERS)
  const [sort, setSort] = useState<ExploreSort>('relevance')
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [openId, setOpenId] = useState<string | null>(null)
  // Remember the card that opened the dialog so closing it returns focus there.
  const lastTrigger = useRef<HTMLElement | null>(null)

  const visible = useMemo(
    () =>
      exploreSchemes(filters, {
        schemes: SCHEMES,
        results: resultsMap,
        index,
        sort,
        nameOf: (scheme) => schemeName(scheme, lang),
      }),
    [filters, resultsMap, index, sort, lang],
  )

  const activeCount =
    filters.categories.length + filters.groups.length + (filters.scope === 'all' ? 0 : 1) + filters.eligibility.length
  const evaluated = results.length > 0
  const openScheme = openId ? SCHEMES.find((s) => s.id === openId) : undefined

  function toggle<T extends string>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value]
  }

  function clearAll() {
    setFilters(EMPTY_FILTERS)
  }

  function openDetail(id: string) {
    lastTrigger.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setOpenId(id)
  }

  function closeDetail() {
    setOpenId(null)
    const trigger = lastTrigger.current
    window.requestAnimationFrame(() => trigger?.focus())
  }

  return (
    <div className="explore-screen">
      {onBack && (
        <button type="button" className="explore-back" onClick={onBack}>
          {t(lang, 'explore_back_results')}
        </button>
      )}
      <span className="eyebrow">{t(lang, 'explore_eyebrow')}</span>
      <h1 className="explore-title">{t(lang, 'explore_title')}</h1>
      <p className="explore-intro">{t(lang, 'explore_intro', { total: facets.total })}</p>

      <dl className="explore-stats">
        <div>
          <dt>{t(lang, 'explore_stat_total')}</dt>
          <dd>{facets.total}</dd>
        </div>
        <div>
          <dt>{t(lang, 'explore_stat_central')}</dt>
          <dd>{facets.central}</dd>
        </div>
        <div>
          <dt>{t(lang, 'explore_stat_state')}</dt>
          <dd>{facets.stateSchemes}</dd>
        </div>
        <div>
          <dt>{t(lang, 'explore_stat_categories')}</dt>
          <dd>{facets.categories.length}</dd>
        </div>
      </dl>

      <div className="explore-search">
        <label htmlFor="explore-search">{t(lang, 'explore_search_label')}</label>
        <div className="explore-search-row">
          <input
            id="explore-search"
            type="search"
            value={filters.query}
            placeholder={t(lang, 'explore_search_placeholder')}
            onChange={(event) => setFilters({ ...filters, query: event.target.value })}
          />
          {filters.query && (
            <button
              type="button"
              className="explore-search-clear"
              onClick={() => setFilters({ ...filters, query: '' })}
            >
              {t(lang, 'explore_search_clear')}
            </button>
          )}
        </div>
      </div>

      <div className="explore-toolbar">
        <button
          type="button"
          className="explore-filters-toggle"
          aria-expanded={filtersOpen}
          aria-controls="explore-filters"
          onClick={() => setFiltersOpen((v) => !v)}
        >
          {activeCount > 0 ? t(lang, 'explore_filter_count', { n: activeCount }) : t(lang, 'explore_filter_title')}
        </button>
        <p className="explore-count" aria-live="polite">
          {t(lang, 'explore_count', { shown: visible.length, total: facets.total })}
        </p>
        <label className="explore-sort">
          <span>{t(lang, 'explore_sort_label')}</span>
          <select value={sort} onChange={(event) => setSort(event.target.value as ExploreSort)}>
            <option value="relevance">{t(lang, 'explore_sort_relevance')}</option>
            <option value="name">{t(lang, 'explore_sort_name')}</option>
            <option value="category">{t(lang, 'explore_sort_category')}</option>
          </select>
        </label>
      </div>

      <div className="explore-body">
        <div id="explore-filters" className={filtersOpen ? 'explore-filters is-open' : 'explore-filters'}>
          <div className="explore-filter-head">
            <h2>{t(lang, 'explore_filter_title')}</h2>
            {activeCount > 0 && (
              <button type="button" className="explore-filter-clear" onClick={clearAll}>
                {t(lang, 'explore_clear_all')}
              </button>
            )}
          </div>

          {evaluated && (
            <fieldset className="explore-filter-group">
              <legend>{t(lang, 'explore_filter_result')}</legend>
              {(['eligible', 'step', 'more', 'no'] as EligibilityBucket[]).map((bucket) => {
                const count = facets.eligibility.find((o) => o.value === bucket)?.count ?? 0
                if (count === 0) return null
                return (
                  <label key={bucket} className="explore-check">
                    <input
                      type="checkbox"
                      checked={filters.eligibility.includes(bucket)}
                      onChange={() => setFilters({ ...filters, eligibility: toggle(filters.eligibility, bucket) })}
                    />
                    <span>
                      {t(lang, BUCKET_KEY[bucket])} <em>{count}</em>
                    </span>
                  </label>
                )
              })}
            </fieldset>
          )}

          <fieldset className="explore-filter-group">
            <legend>{t(lang, 'explore_filter_where')}</legend>
            {facets.scopes.map((option) => (
              <label key={option.value} className="explore-check">
                <input
                  type="radio"
                  name="explore-scope"
                  checked={filters.scope === option.value}
                  onChange={() => setFilters({ ...filters, scope: option.value })}
                />
                <span>
                  {option.value === 'central'
                    ? t(lang, 'explore_filter_scope_central')
                    : t(lang, 'explore_filter_scope_state', { state: option.value })}{' '}
                  <em>{option.count}</em>
                </span>
              </label>
            ))}
            <label className="explore-check">
              <input
                type="radio"
                name="explore-scope"
                checked={filters.scope === 'all'}
                onChange={() => setFilters({ ...filters, scope: 'all' })}
              />
              <span>
                {t(lang, 'explore_filter_scope_all')} <em>{facets.total}</em>
              </span>
            </label>
          </fieldset>

          <fieldset className="explore-filter-group">
            <legend>{t(lang, 'explore_filter_kind')}</legend>
            {facets.categories.map((option) => (
              <label key={option.value} className="explore-check">
                <input
                  type="checkbox"
                  checked={filters.categories.includes(option.value)}
                  onChange={() => setFilters({ ...filters, categories: toggle(filters.categories, option.value) })}
                />
                <span>
                  {categoryLabel(lang, option.value)} <em>{option.count}</em>
                </span>
              </label>
            ))}
          </fieldset>

          <fieldset className="explore-filter-group">
            <legend>{t(lang, 'explore_filter_who')}</legend>
            {facets.groups.map((option) => (
              <label key={option.value} className="explore-check">
                <input
                  type="checkbox"
                  checked={filters.groups.includes(option.value)}
                  onChange={() => setFilters({ ...filters, groups: toggle(filters.groups, option.value) })}
                />
                <span>
                  {groupLabel(lang, option.value)} <em>{option.count}</em>
                </span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="explore-results">
          {visible.length === 0 ? (
            <div className="explore-empty">
              <h2>{t(lang, 'explore_none_title')}</h2>
              <p>{t(lang, 'explore_none_body', { total: facets.total })}</p>
              <Button variant="secondary" onClick={clearAll}>
                {t(lang, 'explore_clear_all')}
              </Button>
            </div>
          ) : (
            <ul className="explore-grid">
              {visible.map((scheme) => (
                <SchemeCard
                  key={scheme.id}
                  scheme={scheme}
                  lang={lang}
                  result={resultsMap.get(scheme.id)}
                  onOpen={() => openDetail(scheme.id)}
                />
              ))}
            </ul>
          )}

          <p className="explore-verified">{t(lang, 'explore_verified_note', { verified: facets.fullyVerified, total: facets.total })}</p>
        </div>
      </div>

      {openScheme && (
        <SchemeDetail
          scheme={openScheme}
          lang={lang}
          result={resultsMap.get(openScheme.id)}
          onClose={closeDetail}
          onStartCheck={onStartCheck}
        />
      )}
    </div>
  )
}
