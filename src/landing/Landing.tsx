import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { SCHEMES } from '../core'
import Button from '../components/Button'
import GooeyNav, { type GooeyNavItem } from '../components/GooeyNav'
import { schemeBenefit, schemeName } from '../screens/localize'
import { navigate } from '../router'
import ScrollStack, { ScrollStackItem } from '../components/ScrollStack'
import './Landing.css'

// No `href` on any item: clicking scrolls via JS (see scrollToId), so the
// URL never picks up a #fragment the way a real anchor link would.
const NAV_ITEMS: GooeyNavItem[] = [
  { label: 'Home' },
  { label: 'How it works' },
  { label: 'Languages' },
  { label: 'Schemes' },
  { label: 'Why this wins' },
  { label: 'Proof' },
  { label: 'Trust' },
  { label: 'Roadmap' },
]

const SECTION_IDS = [
  'top',
  'how',
  'languages',
  'schemes-title',
  'innovation-title',
  'proof-title',
  'trust-title',
  'roadmap-title',
]

function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

// Keeps the link a real, working <a href="/start"> (so it still navigates
// with JS disabled or on a long-press/open-in-new-tab) while avoiding a full
// page reload for the common case: push the path and let App's popstate
// listener swap in the Flow screens.
function goToStart(event: MouseEvent) {
  event.preventDefault()
  navigate('/start')
}

// Same treatment for the Scheme Explorer: a real link that stays a full page
// load on a new tab, but swaps the screen in place when clicked normally.
function goToExplore(event: MouseEvent) {
  event.preventDefault()
  navigate('/explore')
}

// Drives the floating navbar: hides it after 3s of no scroll/pointer activity
// or when scrolling down past the hero (scrolling up or reaching the very top
// always brings it back), and tracks which section is in view so the GooeyNav
// pill follows scrolling, not just clicks. A click suppresses both the hide
// logic and the scroll-spy briefly so the gooey transition is visible instead
// of the navbar instantly vanishing underneath it.
function useNavBehavior() {
  const [hidden, setHidden] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const lastY = useRef(0)
  const idleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const suppressUntil = useRef(0)

  useEffect(() => {
    const computeActive = () => {
      let idx = 0
      for (let i = 0; i < SECTION_IDS.length; i++) {
        const el = document.getElementById(SECTION_IDS[i])
        if (el && el.getBoundingClientRect().top <= 140) idx = i
      }
      setActiveIndex(idx)
    }
    const scheduleIdleHide = () => {
      clearTimeout(idleTimer.current)
      idleTimer.current = setTimeout(() => {
        if (Date.now() >= suppressUntil.current && window.scrollY > 10) setHidden(true)
      }, 3000)
    }
    const onScroll = () => {
      const y = window.scrollY
      if (Date.now() >= suppressUntil.current) {
        if (y < 10) setHidden(false)
        else if (y > lastY.current) setHidden(true) // scrolling down
        else if (y < lastY.current) setHidden(false) // scrolling up
        computeActive()
      }
      lastY.current = y
      scheduleIdleHide()
    }
    const onActivity = () => {
      if (Date.now() >= suppressUntil.current) setHidden(false)
      scheduleIdleHide()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('mousemove', onActivity, { passive: true })
    window.addEventListener('touchstart', onActivity, { passive: true })
    window.addEventListener('keydown', onActivity)
    computeActive()
    scheduleIdleHide()
    return () => {
      clearTimeout(idleTimer.current)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('mousemove', onActivity)
      window.removeEventListener('touchstart', onActivity)
      window.removeEventListener('keydown', onActivity)
    }
  }, [])

  const onNavChange = (index: number) => {
    setActiveIndex(index)
    setHidden(false)
    suppressUntil.current = Date.now() + 1200 // let the gooey transition play before scroll-hide/scroll-spy resume
    scrollToId(SECTION_IDS[index])
  }

  return { hidden, activeIndex, onNavChange }
}

// Drives the schemes carousel as paged state (not native scrolling): each
// page holds `perPage` cards, prev/next just change a page index, and a CSS
// transform slides the track — simpler and more reliable than measuring
// scroll offsets. Auto-advances every 4.5s, pausing after manual use.
function useCarousel(total: number) {
  const [perPage, setPerPage] = useState(4)
  const [page, setPage] = useState(0)
  const pausedUntil = useRef(0)

  useEffect(() => {
    const compute = () => setPerPage(window.innerWidth >= 1024 ? 3 : window.innerWidth >= 640 ? 2 : 1)
    compute()
    window.addEventListener('resize', compute)
    return () => window.removeEventListener('resize', compute)
  }, [])

  const pageCount = Math.max(1, Math.ceil(total / perPage))

  useEffect(() => {
    setPage((p) => Math.min(p, pageCount - 1))
  }, [pageCount])

  useEffect(() => {
    const id = setInterval(() => {
      if (Date.now() < pausedUntil.current) setPage((p) => p)
      else setPage((p) => (p + 1) % pageCount)
    }, 4500)
    return () => clearInterval(id)
  }, [pageCount])

  const pause = () => {
    pausedUntil.current = Date.now() + 6000
  }
  const next = () => {
    setPage((p) => (p + 1) % pageCount)
    pause()
  }
  const prev = () => {
    setPage((p) => (p - 1 + pageCount) % pageCount)
    pause()
  }

  return { page, perPage, pageCount, next, prev, pause }
}

function chunk<T>(items: T[], size: number): T[][] {
  const groups: T[][] = []
  for (let i = 0; i < items.length; i += size) groups.push(items.slice(i, i + size))
  return groups
}

const LANGUAGE_TABLE: { label: string; lang: string; recognition: string; speech: string; text: string }[] = [
  { label: 'हिन्दी', lang: 'hi', recognition: 'hi-IN', speech: 'hi-IN', text: 'Devanagari Hindi' },
  { label: 'తెలుగు', lang: 'te', recognition: 'te-IN', speech: 'te-IN when a Telugu voice exists, else text only', text: 'Telugu script' },
  { label: 'Hinglish', lang: 'hi-Latn', recognition: 'hi-IN (Hinglish speech is mostly Hindi words)', speech: 'hi-IN when available', text: 'Roman Hindi' },
  { label: 'English', lang: 'en', recognition: 'en-IN', speech: 'en-IN when an English voice exists', text: 'English' },
]

const STEPS = [
  {
    title: 'Say it your way, or type it',
    body: 'Choose Talk and speak about your life the way you would to a person — or choose Type and write the same thing. Your age, your work, where you live, who depends on you. Skip anything you are unsure of; nothing is guessed on your behalf. No microphone? Type it, or play a sample story to see the app work.',
  },
  {
    title: 'Plain code checks the written rules',
    body: 'Every scheme result comes from matching your answers against a hand-checked rule set — never from an AI model deciding. You see exactly why a scheme applies to you (in your own words), which rule it failed on, or what is still missing before an answer is possible.',
  },
  {
    title: 'Take a list to the office',
    body: 'Results are grouped by what to do first, what you already qualify for, and what needs more information. A printable sheet lists the documents to carry — it says clearly that it is guidance, not an application.',
  },
]

const STATUS_LABEL: Record<string, string> = {
  VERIFIED: 'Rules checked against an official source',
  PARTIALLY_VERIFIED: 'Partly checked',
  PARTIAL: 'Partly checked',
  UNVERIFIED: 'Not yet checked',
}

const TRUST_POINTS = [
  {
    title: 'No LLM decides eligibility',
    body: 'Matching is plain TypeScript over a JSON rule file. An AI model, where used at all, only helps turn speech into a draft profile — it never decides whether you qualify.',
  },
  {
    title: 'Every result is traceable',
    body: 'Each scheme card shows the exact rule that passed or failed, the official source link, and whether that scheme’s rules have been checked against a government document or are still unverified.',
  },
  {
    title: 'Nothing is kept',
    body: 'No accounts, no local storage, no cookies, no analytics. Your story and answers live only in your browser tab for this session.',
  },
  {
    title: 'Honest about its limits',
    body: 'This prototype covers seven hand-built schemes, not every scheme that exists. Two of the seven are only partially verified, and the About screen inside the app says so plainly before you rely on any result.',
  },
]

const TECH_POINTS = [
  {
    title: 'Deterministic rule engine compiled once per scheme',
    body: 'The eligibility matcher is pure TypeScript in src/core that compiles rule checks from the JSON catalogue once at registry build time, caches them in a WeakMap, and reuses those compiled checks for every profile match. No rules are re-parsed per user, and compiled checks are frozen objects so callers cannot corrupt them. The same decision code runs in the browser, in the automated test suite, and in the CLI validation tooling - React never sees it.',
  },
  {
    title: 'Zero-setup deployment with no secrets required',
    body: 'Run docker compose up with no .env file, no API key, and no account signup. The optional LLM_API_KEY only powers a draft-extraction shortcut that returns 501 when missing - the entire voice flow, follow-ups, matching, results and print sheet work fully without it. The built dist/ can be served by any static host or by the included Express server that adds GET /healthz.',
  },
  {
    title: 'Catalogue validation catches errors before they ship',
    body: 'Every scheme in data/schemes.json is validated on import against a strict schema that checks geography scope matches state/district lists, required documents exist, verification status needs a check date, duplicate IDs or aliases are rejected, and rule keys are recognized operators. One invalid scheme fails the whole batch atomically and leaves the live catalogue untouched. The test suite covers the rule compiler, geography matching, localization fallbacks and catalogue constraints.',
  },
  {
    title: 'Hand-verified data with explicit trust metadata',
    body: 'Each of the seven bundled schemes carries verification.status (VERIFIED / PARTIALLY_VERIFIED / UNVERIFIED), a checkedOn date, source URLs, and optional expiresOn / effectiveOn timestamps. The app shows unverified schemes clearly in results and About screen. The research register in data/research/ tracks 60+ discovered Telangana schemes through DISCOVERED -> SOURCE_IDENTIFIED -> OFFICIALLY_VERIFIED -> READY_FOR_IMPORT stages, with explicit relationship links (STATE_IMPLEMENTATION_OF, DUPLICATE_RECORD) so nothing merges because names look alike.',
  },
  {
    title: 'Profile extraction never guesses - null means not said',
    body: 'The extractor in src/core/extractor.ts returns Profile fields as string | number | boolean | null, where null explicitly means "user did not say this" - never a default, never a guess, never an assumption. The dialog layer reads those nulls to generate follow-up questions, one at a time, and matcher.ts treats missing data as "cannot decide yet" instead of a rejection. If a worker skips income, schemes that need it show as "needs more info" rather than auto-disqualifying.',
  },
  {
    title: 'Geography matching respects real administrative boundaries',
    body: 'src/core/geo.ts defines canonical state names, district lists per state, and urban/rural classification. Central schemes never ask location; state schemes ask state once in the user language and accept "don\'t know"; district schemes ask both state and district with fuzzy matching against the canonical list. The matcher checks geography.scope (central/state/district) and geography.states/districts against the profile, and treats missing location as "unknown eligibility" for state schemes rather than a hard no.',
  },
]

const INNOVATION_POINTS = [
  {
    title: 'Not another chatbot wrapper',
    body: 'The decision that matters — do you qualify — is plain, auditable code over a rule file, not a model’s guess. An AI model, where used at all, only helps hear you; it never decides for you.',
  },
  {
    title: 'Built for the literacy gap portals assume away',
    body: 'Government portals assume a user who can read forms confidently in English. Haq Bolo starts by asking whether you want to talk or type, in Hindi, Telugu, Hinglish or English, with a sample story as a fallback so a missing microphone never blocks the flow.',
  },
  {
    title: 'A real, undersolved problem',
    body: 'India’s e-Shram portal already lists millions of informal workers who rarely claim the schemes they are linked to — the gap is not information, it is a usable way to reach it in a language and format that actually works for them.',
  },
]

const PROOF_POINTS = [
  {
    title: 'A real test suite, not a demo-only build',
    body: 'The eligibility engine, geography matching, catalogue validation, localization and the voice answer loop all have a dedicated test suite that runs on every change — this is checked software, not a one-shot script.',
  },
  {
    title: 'Verified on a real phone, not assumed',
    body: 'The entire voice flow — recognition, follow-ups, read-back, results, the print sheet — has actually been run and confirmed on a real Android phone and a laptop, with the results recorded in the repo.',
  },
  {
    title: 'Judged exactly as a worker would run it',
    body: 'docker compose up, no .env file, no API key, no account. What a judge runs locally is the same zero-setup experience a worker gets.',
  },
]

const ROADMAP_POINTS = [
  'A research register already holds dozens of researched Telangana programmes beyond the seven live schemes, ready to extend the catalogue state by state once verified.',
  'The same deterministic engine scales to a new state or scheme as data, not as new code — no rule logic has to be rewritten to add a scheme.',
  'Next: close the native Telugu review, run the pilot with real workers, and grow the catalogue from seven schemes toward full state coverage.',
]

const ACCESSIBILITY_POINTS = [
  'Body text is 20px on every screen, with 4.5:1 contrast checked by hand against the design tokens.',
  'Every touch target is at least 48px tall with 8px of breathing room, and focus is always visible.',
  'No microphone? A typed box and a "Play sample" story complete the entire flow without one.',
  'Recognition fails twice in a row → the app falls back to large Haan/Nahi buttons automatically.',
]

const LIMITATIONS = [
  'Seven hand-built schemes only — not a comprehensive directory of every scheme that exists.',
  'Voice recognition is the browser’s own; Chrome and Edge support it, Firefox does not. Type mode works everywhere.',
  'Two of the seven (e-Shram, PM SVANidhi) are explicitly only partially verified against an official source.',
  'Only one state scheme is in the catalogue (Telangana); the state/district question only appears when a scheme actually needs it.',
  'Telugu screen text is written but still needs native review before it should be called finished.',
  'There is no pilot data yet — the numbers below are targets the team set for itself, not measured results.',
]

const TEAM_MEMBERS = [
  { name: 'Nikhil Mamilla', initials: 'NM', color: 'var(--blue)' },
  { name: 'Yagna Sri Hasa', initials: 'YS', color: 'var(--orange)' },
  { name: 'Dubasi Mukundh', initials: 'DM', color: 'var(--green)' },
]

function levelTag(scope: string, states?: string[]): string {
  if (scope === 'central') return 'All India'
  return states && states.length > 0 ? states.join(', ') : 'State'
}

export default function Landing() {
  const { hidden: navHidden, activeIndex, onNavChange } = useNavBehavior()
  const [mobileOpen, setMobileOpen] = useState(false)
  const schemeCarousel = useCarousel(SCHEMES.length + 1) // +1 for "More coming soon" card
  const schemePages = chunk(SCHEMES, schemeCarousel.perPage)

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileOpen])

  return (
    <div className="lp">
      <a className="lp-skip" href="#main">
        Skip to main content
      </a>

      <header className={navHidden ? 'lp-nav lp-nav--hidden' : 'lp-nav'}>
        <div className="lp-nav-inner">
          <button type="button" className="lp-brand" aria-label="Haq Bolo home" onClick={() => scrollToId('top')}>
            <img className="lp-mark" src="/Logo.png" alt="" />
            <strong>Haq Bolo</strong>
          </button>
          <div className="lp-nav-links">
            <GooeyNav
              items={NAV_ITEMS}
              theme="light"
              size="sm"
              frame={false}
              activeIndex={activeIndex}
              onChange={onNavChange}
              className="lp-gooey"
            />
          </div>
          <Button variant="primary" href="/start" onClick={goToStart} className="lp-cta-small">
            Find schemes
          </Button>
          <button
            type="button"
            className="lp-hamburger"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            aria-controls="lp-mobile-menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
        {mobileOpen && (
          <nav id="lp-mobile-menu" className="lp-mobile-menu" aria-label="Page sections">
            {NAV_ITEMS.map((item, index) => (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onNavChange(index)
                  setMobileOpen(false)
                }}
              >
                {item.label}
              </button>
            ))}
            <Button
              variant="primary"
              href="/start"
              className="lp-mobile-cta"
              onClick={(event) => {
                goToStart(event)
                setMobileOpen(false)
              }}
            >
              Find schemes
            </Button>
          </nav>
        )}
      </header>

      <main id="main">
        <section className="lp-hero theme-night" id="top">
          <div className="lp-container lp-hero-grid">
            <div className="lp-hero-copy">
              <h1>
                Speak your rights, find your <span className="accent">schemes</span>.
              </h1>
              <p className="lp-lede">
                Haq Bolo listens to a street vendor, construction worker or delivery rider in Hindi, Telugu,
                Hinglish or English — or lets them type instead — checks real government rules with plain code,
                never a guess, and says exactly which schemes to chase first.
              </p>
              <Button variant="primary" href="/start" onClick={goToStart} className="lp-cta">
                Find schemes for me
              </Button>
            </div>
            <div className="lp-hero-art">
              <img src="/Landing-Hero.png" alt="A worker checking their eligibility for health insurance, worker welfare and pension support on their phone" />
            </div>
          </div>
        </section>

        <section className="lp-band lp-band-cream lp-how" aria-label="How it works">
          <div className="lp-container lp-how-inner" id="how">
            <span className="eyebrow">How it works</span>
            <h2 className="lp-how-title">
              Three steps. No form to fill in.
            </h2>
            <ol className="lp-steps">
              {STEPS.map((step, index) => (
                <li key={step.title} className="lp-step">
                  <span className="lp-step-ghost" aria-hidden="true">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="lp-step-n" aria-hidden="true">
                    {index + 1}
                  </span>
                  <strong>{step.title}</strong>
                  <p className="lp-step-body">{step.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-band lp-band-night lp-lang" aria-label="Built for how people actually speak">
          <div className="lp-container" id="languages">
            <span className="eyebrow lp-lang-eyebrow">Languages</span>
            <h2>Built for how people actually speak</h2>
            <p className="lp-section-lede">
              People mix languages mid-sentence, correct themselves, and pronounce things differently. Haq Bolo meets
              that directly in four supported languages, each handled differently end to end:
            </p>
            <ul className="lp-lang-grid">
              {LANGUAGE_TABLE.map((row) => (
                <li key={row.label} className="lp-lang-card">
                  <strong className="lp-lang-word" lang={row.lang}>
                    {row.label}
                  </strong>
                  <dl className="lp-lang-facts">
                    <div>
                      <dt>Recognition</dt>
                      <dd>{row.recognition}</dd>
                    </div>
                    <div>
                      <dt>Speech output</dt>
                      <dd>{row.speech}</dd>
                    </div>
                    <div>
                      <dt>Screen text</dt>
                      <dd>{row.text}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
            <p className="lp-note">
              Telugu screen text is written but still needs native review &mdash; the app marks this itself rather
              than presenting it as finished.
            </p>
          </div>
        </section>

        <section className="lp-band lp-band-cream lp-schemes" aria-label="Seven schemes, fully explained">
          <div className="lp-container" id="schemes-title">
            <div className="lp-schemes-head">
              <h2>Seven schemes, fully explained</h2>
              <p className="lp-section-lede">
                Nothing here decides your eligibility until you answer a few questions. Each scheme is traced to its
                government authority, with its verification status marked plainly.
              </p>
              <a className="lp-explore-link" href="/explore" onClick={goToExplore}>
                Search and compare all seven in the app
              </a>
            </div>
            <div className="lp-scheme-viewport" onPointerDown={schemeCarousel.pause} onWheel={schemeCarousel.pause}>
              <div
                className="lp-scheme-track"
                style={{ transform: `translateX(calc(${-schemeCarousel.page} * (100% + var(--sp-3))))` }}
              >
                {schemePages.map((group, pageIndex) => {
                  const isLastPage = pageIndex === schemePages.length - 1
                  return (
                    <div
                      className="lp-scheme-page"
                      key={pageIndex}
                      style={{ gridTemplateColumns: `repeat(${schemeCarousel.perPage}, 1fr)` }}
                    >
                      {group.map((scheme, i) => {
                        const index = pageIndex * schemeCarousel.perPage + i
                        return (
                          <article key={scheme.id} className="lp-scheme-card">
                            <div className="lp-scheme-card-header">
                              <span className="lp-tag">{levelTag(scheme.geography.scope, scheme.geography.states)}</span>
                              <span className="lp-scheme-index" aria-hidden="true">
                                {String(index + 1).padStart(2, '0')}
                              </span>
                            </div>
                            <div className="lp-scheme-card-body">
                              <h3>{schemeName(scheme, 'en')}</h3>
                              <p className="lp-scheme-benefit">{schemeBenefit(scheme, 'en')}</p>
                              <div className="lp-scheme-footer">
                                <span className="lp-scheme-status">
                                  {STATUS_LABEL[scheme.verification.status] ?? 'Not yet checked'}
                                </span>
                              </div>
                            </div>
                          </article>
                        )
                      })}
                      {isLastPage && (
                        <article className="lp-scheme-card lp-scheme-card-coming-soon">
                          <div className="lp-scheme-card-header">
                            <span className="lp-tag">Coming Soon</span>
                            <span className="lp-scheme-index" aria-hidden="true">
                              +
                            </span>
                          </div>
                          <div className="lp-scheme-card-body">
                            <h3>More schemes coming soon</h3>
                            <p className="lp-scheme-benefit">
                              We're actively researching and verifying more schemes across states. Check back soon for expanded coverage.
                            </p>
                            <div className="lp-scheme-footer">
                              <span className="lp-scheme-status">In Progress</span>
                            </div>
                          </div>
                        </article>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="lp-scheme-nav">
              <button
                type="button"
                className="lp-scheme-btn"
                aria-label="Previous schemes"
                onClick={schemeCarousel.prev}
              >
                Previous
              </button>
              <div className="lp-scheme-dots" aria-hidden="true">
                {schemePages.map((_, i) => (
                  <span key={i} className={i === schemeCarousel.page ? 'lp-scheme-dot lp-scheme-dot--active' : 'lp-scheme-dot'} />
                ))}
              </div>
              <button
                type="button"
                className="lp-scheme-btn"
                aria-label="Next schemes"
                onClick={schemeCarousel.next}
              >
                Next
              </button>
            </div>
          </div>
        </section>

        <section className="lp-band lp-band-night lp-wins" aria-label="Why this wins">
          <div className="lp-container" id="innovation-title">
            <span className="eyebrow lp-wins-eyebrow">The case</span>
            <h2 className="lp-wins-title">
              Why this <span className="accent">wins</span>
            </h2>
            <p className="lp-section-lede lp-wins-lede">What makes this more than another scheme directory.</p>
            <div className="lp-wins-grid">
              {INNOVATION_POINTS.map((point, i) => (
                <article key={point.title} className="lp-wins-card">
                  <div className="lp-wins-card-header">
                    <span className="lp-wins-number" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <div className="lp-wins-card-content">
                    <h3>{point.title}</h3>
                    <p>{point.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="lp-band lp-band-cream lp-tech" aria-labelledby="tech-title">
          <div className="lp-container">
            <h2 id="tech-title">Under the hood</h2>
            <p className="lp-section-lede">What the code actually does, not just what the screen shows.</p>
          </div>
          <div style={{ height: 600 }}>
            <ScrollStack
              // itemDistance must cover the card's own height (20rem/320px) minus the
              // stack offset, or the next card pins before the previous one finishes
              // covering — leaving several cards' text visibly overlapping mid-scroll.
              // itemStackDistance and dimAmount both need to be large enough that a
              // covered card actually reads as "behind", not as cross-talking text.
              itemDistance={340}
              itemStackDistance={40}
              stackPosition={60}
              baseScale={0.85}
              dimAmount={0.75}
              smoothScroll={false}
            >
              {TECH_POINTS.map((point) => (
                <ScrollStackItem key={point.title}>
                  <strong className="lp-tech-title">{point.title}</strong>
                  <p className="lp-tech-body">{point.body}</p>
                </ScrollStackItem>
              ))}
            </ScrollStack>
          </div>
        </section>

        <section className="lp-band lp-band-night lp-proof" id="proof-title" aria-label="Proof, not promises">
          <div className="lp-container">
            <h2>Proof, not promises</h2>
            <p className="lp-section-lede">An idea is cheap. Here is what was actually verified.</p>
            <ol className="lp-proof-rail">
              {PROOF_POINTS.map((point, i) => (
                <li key={point.title} className="lp-proof-step">
                  <span className="lp-proof-n">{String(i + 1).padStart(2, '0')}</span>
                  <div className="lp-proof-content">
                    <strong>{point.title}</strong>
                    <p>{point.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-band lp-band-cream" id="trust-title" aria-label="Why you can trust the answer">
          <div className="lp-container">
            <h2>Why you can trust the answer</h2>
            <p className="lp-section-lede">Four guarantees, checked against the actual code — not marketing claims.</p>
            <ul className="lp-verified">
              {TRUST_POINTS.map((point) => (
                <li key={point.title} className="lp-verified-row">
                  <span className="lp-verified-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24">
                      <path
                        d="M4 12.5l5 5L20 6.5"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                  <div>
                    <strong>{point.title}</strong>
                    <p>{point.body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="lp-band lp-band-night lp-specs" aria-labelledby="access-title">
          <div className="lp-container">
            <h2 id="access-title">Built to actually be usable</h2>
            <p className="lp-section-lede">
              The people this is for may have limited literacy, an older phone, or no microphone at all. The design
              answers that directly:
            </p>
            <ol className="lp-specs-list">
              {ACCESSIBILITY_POINTS.map((point, i) => (
                <li key={point}>
                  <span className="lp-specs-n" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <span>{point}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-band lp-band-cream" aria-labelledby="pilot-title">
          <div className="lp-container lp-pilot">
            <h2 id="pilot-title">Who this is for</h2>
            <p className="lp-section-lede">
              The first pilot target is about 200 street vendors and construction workers across two or three markets
              and labour adda points in Hyderabad, using the Telugu and Hindi voice flow. These are targets the team
              has set for itself, not results already measured &mdash; there is no pilot data yet.
            </p>
            <div className="lp-stat-row">
              <div className="lp-stat">
                <span className="lp-stat-n">80%</span>
                <p>of sessions finish without needing help from another person.</p>
              </div>
              <div className="lp-stat">
                <span className="lp-stat-n">95%</span>
                <p>of 50 sampled sessions, a CSC operator agrees with the result reviewed by hand.</p>
              </div>
              <div className="lp-stat">
                <span className="lp-stat-n">40%</span>
                <p>of workers contacted again after 30 days have enrolled in one scheme.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="lp-band lp-band-night" id="roadmap-title" aria-label="Where this goes next">
          <div className="lp-container">
            <h2>Where this goes next</h2>
            <p className="lp-section-lede">A hackathon prototype with a real path to scale, not a dead end.</p>
            <ol className="lp-path">
              {ROADMAP_POINTS.map((point) => (
                <li key={point} className="lp-path-stop">
                  <span className="lp-path-marker" aria-hidden="true" />
                  <p>{point}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-band lp-band-cream lp-limits" aria-labelledby="limits-title">
          <div className="lp-container">
            <h2 id="limits-title">Said plainly: what this isn&rsquo;t yet</h2>
            <p className="lp-section-lede">
              A prototype that hides its limits is more dangerous than one that states them.
            </p>
            <div className="lp-term">
              <div className="lp-term-bar">
                <span className="lp-term-dot lp-term-dot--red" aria-hidden="true" />
                <span className="lp-term-dot lp-term-dot--yellow" aria-hidden="true" />
                <span className="lp-term-dot lp-term-dot--green" aria-hidden="true" />
                <span className="lp-term-title">haqbolo &mdash; limitations</span>
              </div>
              <div className="lp-term-body">
                <p className="lp-term-line">
                  <span className="lp-term-chevron" aria-hidden="true">
                    &rsaquo;
                  </span>{' '}
                  team-abhyudaya ~
                </p>
                <p className="lp-term-line">
                  <span className="lp-term-prompt" aria-hidden="true">
                    $
                  </span>{' '}
                  cat limitations.txt
                </p>
                <ul className="lp-term-output">
                  {LIMITATIONS.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
                <p className="lp-term-line lp-term-cursor">
                  <span className="lp-term-chevron" aria-hidden="true">
                    &rsaquo;
                  </span>{' '}
                  <span className="lp-term-caret" aria-hidden="true" />
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <div className="lp-container">
          <div className="lp-footer-top-row">
            <div className="lp-footer-brand">
              <img src="/Logo.png" alt="Haq Bolo" className="lp-footer-logo" />
              <span className="lp-footer-word">Haq Bolo</span>
              <span className="lp-footer-rule" aria-hidden="true" />
              <p>Building scheme access as a voice-first flow. A hackathon prototype with draft eligibility rules.</p>
              <div className="lp-footer-ctas">
                <Button variant="primary" href="/start" onClick={goToStart} className="lp-footer-btn">
                  Find schemes
                </Button>
                <button type="button" className="btn btn-secondary lp-footer-btn" onClick={() => scrollToId('top')}>
                  Try a sample
                </button>
              </div>
              <a
                href="/about"
                className="quiet-link lp-footer-about"
                onClick={(event) => {
                  event.preventDefault()
                  navigate('/about')
                }}
              >
                About this prototype
              </a>
            </div>

            <div className="lp-footer-credit">
              <span className="eyebrow">Built by</span>
              <strong className="lp-footer-team">Team Abhyudaya</strong>
              <p className="lp-footer-event">
                Scaler &times; Wispr Flow &ldquo;India Runs on Voice&rdquo;, Round 2
              </p>
              <ul className="lp-footer-members">
                {TEAM_MEMBERS.map((member) => (
                  <li key={member.name} className="lp-footer-member">
                    <span className="lp-footer-avatar" style={{ background: member.color }} aria-hidden="true">
                      {member.initials}
                    </span>
                    <span>{member.name}</span>
                  </li>
                ))}
              </ul>
            </div>

            <nav className="lp-footer-explore" aria-label="Page sections">
              <span className="eyebrow">Explore</span>
              <ul>
                {NAV_ITEMS.map((item, index) => (
                  <li key={item.label}>
                    <button type="button" onClick={() => scrollToId(SECTION_IDS[index])}>
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          </div>

          <div className="lp-footer-fineprint">
            <p>
              A research prototype: eligibility rules are hand-built and cover seven schemes, not reviewed by a
              government body &mdash; read every result as a lead to check, not an approval.
            </p>
            <p>
              Public GitHub repo. <code>docker compose up</code> starts it with no API key and no secret keys
              required.
            </p>
            <p>
              Guidance only, not a government decision, and not an official government service. Voice is
              processed by your browser&rsquo;s own speech service.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
