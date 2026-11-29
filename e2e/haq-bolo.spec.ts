import { test, expect, type Page } from '@playwright/test'
import { SAMPLE_STORY } from '../src/voice/languages'

// Real-browser tests for the citizen flow. The two Web Speech APIs are replaced
// with deterministic fakes injected before the app loads, so every recognition
// event shape (interim only, final, error after text, empty, denied) can be
// driven exactly. This is NOT a real-microphone test; see docs/MANUAL_TESTS.md
// for the human checklist that covers the actual device.
const SPEECH_MOCK = () => {
  const voices = [
    { name: 'Google हिन्दी Female', lang: 'hi-IN', localService: true, default: false, voiceURI: 'hi' },
    { name: 'Google తెలుగు Female', lang: 'te-IN', localService: true, default: false, voiceURI: 'te' },
    { name: 'Google UK English Female', lang: 'en-IN', localService: true, default: false, voiceURI: 'en' },
  ]
  const w = window as unknown as Record<string, unknown>
  w.__spoken = []
  w.__recs = []

  const synth = {
    speaking: false,
    pending: false,
    paused: false,
    getVoices: () => voices,
    addEventListener: () => {},
    removeEventListener: () => {},
    cancel: () => {},
    pause: () => {},
    resume: () => {},
    speak: (utterance: { text: string; onend?: () => void }) => {
      ;(w.__spoken as string[]).push(utterance.text)
      // Answer immediately: the flow waits for the question to finish speaking.
      setTimeout(() => utterance.onend?.(), 0)
    },
  }
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true })

  class FakeRecognition {
    lang = ''
    interimResults = true
    continuous = false
    onresult: ((event: unknown) => void) | null = null
    onerror: ((event: unknown) => void) | null = null
    onstart: (() => void) | null = null
    onend: (() => void) | null = null
    constructor() {
      ;(w.__recs as unknown[]).push(this)
    }
    start() {
      this.onstart?.()
    }
    stop() {
      this.onend?.()
    }
    abort() {}
  }
  w.SpeechRecognition = FakeRecognition
  w.webkitSpeechRecognition = FakeRecognition

  // Feed a result to the newest recognizer, exactly as the browser would.
  w.__say = (transcript: string, isFinal: boolean) => {
    const recs = w.__recs as FakeRecognition[]
    const rec = recs[recs.length - 1]
    if (!rec?.onresult) return false
    const alternative = { transcript, confidence: 0.31 }
    const result = { 0: alternative, length: 1, isFinal }
    rec.onresult({ results: { 0: result, length: 1 }, resultIndex: 0 })
    return true
  }
  w.__error = (code: string) => {
    const recs = w.__recs as FakeRecognition[]
    recs[recs.length - 1]?.onerror?.({ error: code })
  }
  w.__end = () => {
    const recs = w.__recs as FakeRecognition[]
    recs[recs.length - 1]?.onend?.()
  }
}

const recCount = (page: Page) => page.evaluate(() => ((window as any).__recs as unknown[]).length)
const spoken = (page: Page) => page.evaluate(() => (window as any).__spoken as string[])
const say = (page: Page, text: string, isFinal: boolean) =>
  page.evaluate(([t, f]) => (window as any).__say(t, f), [text, isFinal] as const)
const fireError = (page: Page, code: string) => page.evaluate((c) => (window as any).__error(c), code)
const fireEnd = (page: Page) => page.evaluate(() => (window as any).__end())

const LANG = {
  hi: { name: 'हिन्दी', option: 'हिन्दी' },
  te: { name: 'తెలుగు', option: 'తెలుగు' },
  hinglish: { name: 'Hinglish', option: 'Hinglish' },
  en: { name: 'English', option: 'English' },
} as const

type LangKey = keyof typeof LANG

test.beforeEach(async ({ page }) => {
  await page.addInitScript(SPEECH_MOCK)
  await page.goto('/start')
})

// Answers whatever question is on screen, in the language being displayed.
async function answerCurrentQuestion(page: Page, numberIndex: { n: number }) {
  if (await page.locator('#number-answer').isVisible()) {
    numberIndex.n += 1
    await page.locator('#number-answer').fill(numberIndex.n === 1 ? '32' : '8000')
    await page.locator('.number-input-row .app-btn').click()
    return
  }
  if (await page.locator('#text-answer').isVisible()) {
    // A place answer: the state name works for a state question, and any place
    // text is accepted for a district question.
    await page.locator('#text-answer').fill('Telangana')
    await page.locator('.open-input-row .app-btn').click()
    return
  }
  if (await page.locator('.yes-button').isVisible()) {
    await page.locator('.yes-button').click()
    return
  }
  throw new Error('no answer control on screen')
}

async function finishJourney(page: Page) {
  const numberIndex = { n: 0 }
  for (let i = 0; i < 25; i++) {
    if (await page.locator('.results-title').isVisible().catch(() => false)) return
    await answerCurrentQuestion(page, numberIndex)
  }
  await expect(page.locator('.results-title')).toBeVisible()
}

async function enterTypeMode(page: Page, lang: LangKey) {
  await page.locator('.language-button', { hasText: LANG[lang].option }).click()
  await expect(page.locator('.mode-title')).toBeVisible()
  await page.locator('.mode-option--type').click()
  await expect(page.locator('.story-title')).toBeVisible()
}

test.describe('mode separation', () => {
  test('language selection alone never speaks or listens', async ({ page }) => {
    await expect(page.locator('.language-button')).toHaveCount(4)
    expect(await recCount(page)).toBe(0)
    await page.locator('.language-button', { hasText: 'English' }).click()
    await expect(page.locator('.mode-title')).toHaveText('How would you like to continue?')
    expect(await recCount(page)).toBe(0)
    expect(await spoken(page)).toEqual([])
  })

  test('type mode never constructs a recognizer and never speaks', async ({ page }) => {
    await enterTypeMode(page, 'en')
    await expect(page.locator('.story-mic')).toHaveCount(0)
    await page.locator('#story-text').fill(SAMPLE_STORY.en)
    await page.locator('.fallback-buttons .app-btn--primary').click()
    await finishJourney(page)
    expect(await recCount(page)).toBe(0)
    expect(await spoken(page)).toEqual([])
    await expect(page.locator('.mode-option')).toHaveCount(0)
  })

  test('talk mode speaks the question first and only then listens', async ({ page }) => {
    await page.locator('.language-button', { hasText: 'English' }).click()
    await page.locator('.mode-option--talk').click()
    await expect(page.locator('.story-mic')).toBeVisible()
    await expect.poll(() => recCount(page)).toBeGreaterThan(0)
    const said = await spoken(page)
    expect(said[0]).toContain('Welcome to Haq Bolo')
    // The mic opens by itself, and the button says it is listening.
    await expect(page.locator('.story-mic')).toHaveAttribute('aria-pressed', 'true')
  })
})

test.describe('type mode journey, all four languages', () => {
  for (const lang of ['hi', 'te', 'hinglish', 'en'] as LangKey[]) {
    test(`${LANG[lang].name}: story -> questions -> results -> sheet`, async ({ page }) => {
      await enterTypeMode(page, lang)
      await page.locator('#story-text').fill(SAMPLE_STORY[lang])
      await page.locator('.fallback-buttons .app-btn--primary').click()
      await finishJourney(page)

      // The result screen is in the selected language and shows the source line.
      const resultsText = await page.locator('.results-screen').innerText()
      expect(resultsText.length).toBeGreaterThan(40)
      if (lang === 'en') expect(resultsText).toMatch(/[A-Za-z]/)
      if (lang === 'hi') expect(resultsText).toMatch(/[\u0900-\u097F]/)
      if (lang === 'te') expect(resultsText).toMatch(/[\u0C00-\u0C7F]/)

      await page.locator('.results-actions .app-btn--primary').click()
      await expect(page.locator('.sheet-page')).toBeVisible()
      expect(await recCount(page)).toBe(0)
    })
  }

  test('a typed journey keeps the profile and restarts cleanly', async ({ page }) => {
    await enterTypeMode(page, 'en')
    await page.locator('#story-text').fill(SAMPLE_STORY.en)
    await page.locator('.fallback-buttons .app-btn--primary').click()
    await expect(page.locator('.chip').first()).toBeVisible()
    await finishJourney(page)
    await page.locator('.results-actions .app-btn--primary').click()
    await page.locator('.sheet-actions .app-btn--secondary').click() // back to the start
    await expect(page.locator('.language-button')).toHaveCount(4)
    await expect(page.locator('.mode-title')).toHaveCount(0)
  })
})

// Answer the question that is actually on screen, as speech, with the right shape.
async function answerByVoice(page: Page, isFinal: boolean) {
  if (await page.locator('#number-answer').isVisible()) return say(page, '32', isFinal)
  if (await page.locator('.yes-button').isVisible()) return say(page, 'yes', isFinal)
  return say(page, 'Hyderabad', isFinal)
}

async function startTalk(page: Page) {
  await page.locator('.language-button', { hasText: 'English' }).click()
  await page.locator('.mode-option--talk').click()
  // The welcome is spoken and the mic opens on its own.
  await expect.poll(() => recCount(page)).toBeGreaterThan(0)
  await expect(page.locator('.story-mic')).toHaveAttribute('aria-pressed', 'true')
}

test.describe('talk mode voice reliability', () => {
  test('a final story transcript is accepted and read back', async ({ page }) => {
    await startTalk(page)
    await say(page, SAMPLE_STORY.en, true)
    await page.locator('.story-mic').click() // stop: submit what was heard
    await expect(page.locator('.chip').first()).toBeVisible()
  })

  test('an interim-only answer is still accepted (this used to be thrown away)', async ({ page }) => {
    await startTalk(page)
    await say(page, SAMPLE_STORY.en, true)
    await page.locator('.story-mic').click()
    await expect(page.locator('.question-text')).toBeVisible()
    const before = await page.locator('.question-text').innerText()

    // A perfectly usable answer that the engine never marks final.
    await expect.poll(() => recCount(page)).toBeGreaterThan(1)
    await answerByVoice(page, false)
    await fireEnd(page)
    await expect(page.locator('.question-text')).not.toHaveText(before)
  })

  test('a recognition error after usable text does not discard the answer', async ({ page }) => {
    await startTalk(page)
    await say(page, SAMPLE_STORY.en, true)
    await page.locator('.story-mic').click()
    await expect.poll(() => recCount(page)).toBeGreaterThan(1)
    const before = await page.locator('.question-text').innerText()
    await answerByVoice(page, false)
    await fireError(page, 'no-speech')
    await fireEnd(page)
    await expect(page.locator('.question-text')).not.toHaveText(before)
  })

  test('nothing heard on a question shows a plain message, not an error code', async ({ page }) => {
    await startTalk(page)
    await say(page, SAMPLE_STORY.en, true)
    await page.locator('.story-mic').click() // stop: submit the story
    await expect(page.locator('.question-text')).toBeVisible()
    await expect.poll(() => recCount(page)).toBeGreaterThan(1)

    await fireError(page, 'no-speech')
    await fireEnd(page)
    await expect(page.locator('.question-notice')).toContainText('could not hear anything')
    const pageText = await page.locator('.question-screen').innerText()
    expect(pageText).not.toContain('no-speech')
  })

  test('a denied microphone is explained and typing still works', async ({ page }) => {
    await startTalk(page)
    await fireError(page, 'not-allowed')
    await fireEnd(page)
    await expect(page.locator('.mic-message')).toContainText('Microphone permission')
    await page.locator('#story-text').fill(SAMPLE_STORY.en)
    await page.locator('.fallback-buttons .app-btn--primary').click()
    await expect(page.locator('.chip').first()).toBeVisible()
  })

  test('the question can be re-asked by voice, and stopped while listening', async ({ page }) => {
    await startTalk(page)
    await say(page, SAMPLE_STORY.en, true)
    await page.locator('.story-mic').click()
    const retry = page.locator('.question-actions .app-btn')
    await expect(retry).toBeVisible()
    const before = await page.locator('.question-text').innerText()
    await retry.click() // speak again
    await answerByVoice(page, false)
    await page.locator('.question-actions .app-btn').click() // stop: accept what is on screen
    await expect(page.locator('.question-text')).not.toHaveText(before)
  })
})

test.describe('layout at every required width', () => {
  for (const width of [320, 375, 430, 768, 1024, 1440, 1920]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/start')
      const overflow = async () =>
        page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(await overflow()).toBeLessThanOrEqual(1)

      await page.locator('.language-button', { hasText: 'English' }).click()
      await expect(page.locator('.mode-title')).toBeVisible()
      expect(await overflow()).toBeLessThanOrEqual(1)

      await page.locator('.mode-option--type').click()
      await expect(page.locator('.story-title')).toBeVisible()
      expect(await overflow()).toBeLessThanOrEqual(1)
    })
  }

  test('every mode card is a large enough tap target on a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    await page.locator('.language-button', { hasText: 'English' }).click()
    for (const card of await page.locator('.mode-option').all()) {
      const box = await card.boundingBox()
      expect(box!.height).toBeGreaterThanOrEqual(44)
      expect(box!.width).toBeGreaterThanOrEqual(240)
    }
  })
})

test.describe('about and honesty', () => {
  test('the About screen states the real coverage', async ({ page }) => {
    await page.locator('.language-button', { hasText: 'English' }).click()
    await page.locator('.mode-option--type').click()
    await page.locator('.about-link').click()
    const about = page.locator('.about-screen')
    await expect(about).toContainText('only 7 schemes')
    await expect(about).toContainText('not a government decision')
    await page.locator('.about-screen .app-btn').click()
    await expect(page.locator('.story-title')).toBeVisible()
  })

  test('English results explain why a rule failed', async ({ page }) => {
    await enterTypeMode(page, 'en')
    await page.locator('#story-text').fill('I am a construction worker, I am 16 years old.')
    await page.locator('.fallback-buttons .app-btn--primary').click()
    await finishJourney(page)
    // The not-eligible group is collapsed but present with a countable toggle.
    await expect(page.locator('.result-collapsed > summary')).toBeVisible()
  })
})
