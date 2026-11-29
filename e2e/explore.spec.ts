import { test, expect, type Page } from '@playwright/test'

// Real-browser tests for the Scheme Explorer. No speech mocks are needed: the
// explorer is pure UI over data/schemes.json, and the one journey test below runs
// in type mode on purpose.

const LANG_TITLE = {
  hi: 'हक़ बोलो की सभी योजनाएँ',
  te: 'హక్ బోలోకి తెలిసిన అన్ని పథకాలు',
  hinglish: 'Haq Bolo ki saari yojanaayein',
  en: 'Every scheme Haq Bolo knows',
} as const

const SWITCH = { hi: 'हिन्दी', te: 'తెలుగు', hinglish: 'Hinglish', en: 'English' } as const

async function openExplorer(page: Page) {
  await page.goto('/explore')
  await expect(page.locator('.explore-title')).toBeVisible()
  await expect(page.locator('.explore-card')).toHaveCount(7)
}

async function cardNames(page: Page) {
  return page.locator('.explore-card-name').allTextContents()
}

test.describe('scheme explorer: catalogue', () => {
  test('lists every scheme in the data set and computes the overview numbers', async ({ page }) => {
    await openExplorer(page)
    await expect(page.locator('.explore-count')).toHaveText('7 of 7 schemes')
    // The four numbers are derived from the catalogue, not written by hand.
    const stats = await page.locator('.explore-stats dd').allTextContents()
    expect(stats).toEqual(['7', '6', '1', '5'])
    await expect(page.locator('.explore-verified')).toContainText('5 of 7')
  })

  test('renders in all four languages and switches without reloading', async ({ page }) => {
    await openExplorer(page)
    for (const [lang, title] of Object.entries(LANG_TITLE)) {
      await page.locator('.language-switch-btn', { hasText: SWITCH[lang as keyof typeof SWITCH] }).click()
      await expect(page.locator('.explore-title')).toHaveText(title)
      await expect(page.locator('.explore-card')).toHaveCount(7)
      // The scheme names are the catalogue's own, never blank in any language.
      const names = await cardNames(page)
      expect(names.every((n) => n.trim().length > 3)).toBe(true)
    }
  })
})

test.describe('scheme explorer: search', () => {
  test('finds a scheme by name, by a plain word, and by a category', async ({ page }) => {
    await openExplorer(page)
    const search = page.locator('#explore-search')

    await search.fill('pension')
    await expect(page.locator('.explore-card')).toHaveCount(2)
    await expect(page.locator('.explore-card-name').first()).toContainText('PM Shram Yogi')

    await search.fill('thela')
    await expect(page.locator('.explore-card')).toHaveCount(1)
    await expect(page.locator('.explore-card-name')).toContainText('SVANidhi')

    await search.fill('insurance')
    await expect(page.locator('.explore-card')).toHaveCount(3)

    // Case and stray spaces do not matter.
    await search.fill('   INSURANCE  ')
    await expect(page.locator('.explore-card')).toHaveCount(3)
  })

  test('shows an honest empty state and recovers from it', async ({ page }) => {
    await openExplorer(page)
    await page.locator('#explore-search').fill('farmer assistance')
    await expect(page.locator('.explore-empty')).toBeVisible()
    await expect(page.locator('.explore-empty')).toContainText('7')
    await page.locator('.explore-empty .app-btn').click()
    await expect(page.locator('.explore-card')).toHaveCount(7)
    await expect(page.locator('#explore-search')).toHaveValue('')
  })
})

test.describe('scheme explorer: filters', () => {
  test('narrows by category, by state and by both together', async ({ page }) => {
    await openExplorer(page)
    const insurance = page.locator('.explore-check', { hasText: 'Insurance' }).locator('input')
    const telangana = page.locator('.explore-check', { hasText: 'Only in Telangana' }).locator('input')

    await insurance.check()
    await expect(page.locator('.explore-card')).toHaveCount(2)
    await expect(page.locator('.explore-filters-toggle')).toBeHidden() // desktop: filters are always shown

    await telangana.check()
    // Insurance is central-only, so this combination is empty rather than wrong.
    await expect(page.locator('.explore-empty')).toBeVisible()

    await insurance.uncheck()
    await expect(page.locator('.explore-card')).toHaveCount(1)
    await expect(page.locator('.explore-card-name')).toContainText('Telangana BOCW')

    await page.locator('.explore-filter-clear').click()
    await expect(page.locator('.explore-card')).toHaveCount(7)
  })

  test('search and filters work at the same time', async ({ page }) => {
    await openExplorer(page)
    await page.locator('.explore-check', { hasText: 'Insurance' }).locator('input').check()
    await page.locator('#explore-search').fill('life')
    await expect(page.locator('.explore-card')).toHaveCount(1)
    await expect(page.locator('.explore-card-name')).toContainText('Jeevan Jyoti')
  })
})

test.describe('scheme explorer: details', () => {
  test('opens a scheme with its rules, documents and official source', async ({ page }) => {
    await openExplorer(page)
    await page.locator('.explore-card', { hasText: 'Telangana BOCW' }).click()
    const dialog = page.locator('.explore-dialog')
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('h2')).toContainText('Telangana BOCW')
    await expect(dialog).toContainText('Who can get it')
    await expect(dialog).toContainText('Age 18 to 59')
    await expect(dialog).toContainText('What to carry')
    await expect(dialog).toContainText('How to apply')
    await expect(dialog).toContainText('MeeSeva')
    const source = dialog.locator('a.quiet-link')
    await expect(source).toHaveAttribute('href', /^https:\/\//)

    await page.keyboard.press('Escape')
    await expect(dialog).toBeHidden()
  })

  test('says plainly when a record has no application steps', async ({ page }) => {
    await openExplorer(page)
    await page.locator('.explore-card', { hasText: 'e-Shram' }).click()
    await expect(page.locator('.explore-dialog')).toContainText(
      'Our record does not have the application steps for this scheme yet.',
    )
    await page.locator('.explore-detail-close').click()
    await expect(page.locator('.explore-dialog')).toBeHidden()
  })

  test('can be opened with the keyboard alone', async ({ page }) => {
    await openExplorer(page)
    await page.locator('.explore-card').first().focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.explore-dialog')).toBeVisible()
    // Focus moves into the dialog, so Escape closes it without a mouse.
    await expect(page.locator('.explore-detail-close')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('.explore-dialog')).toBeHidden()
    // Closing puts focus back on the card that opened it, not on the page body.
    await expect(page.locator('.explore-card').first()).toBeFocused()
  })
})

test.describe('scheme explorer: phone layout', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('filters collapse behind one button and can be reopened', async ({ page }) => {
    await openExplorer(page)
    const toggle = page.locator('.explore-filters-toggle')
    const panel = page.locator('#explore-filters')
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await expect(panel).toBeHidden()
    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toBeVisible()
    await page.locator('.explore-check', { hasText: 'Only in Telangana' }).locator('input').check()
    await expect(page.locator('.explore-card')).toHaveCount(1)
    await expect(toggle).toContainText('(1)')
  })
})

test.describe('scheme explorer: from the personal result', () => {
  test('the result offers the whole catalogue and keeps the profile on the way back', async ({ page }) => {
    await page.goto('/start')
    await page.locator('.language-button', { hasText: 'English' }).click()
    await page.locator('.mode-option--type').click()
    await page.locator('.fallback-buttons .app-btn--secondary').click() // "Play a sample"

    // Answer whatever is asked until the results appear.
    let numbers = 0
    for (let i = 0; i < 25; i++) {
      if (await page.locator('.results-title').isVisible().catch(() => false)) break
      if (await page.locator('#number-answer').isVisible()) {
        numbers += 1
        await page.locator('#number-answer').fill(numbers === 1 ? '32' : '8000')
        await page.locator('.number-input-row .app-btn').click()
      } else if (await page.locator('#text-answer').isVisible()) {
        await page.locator('#text-answer').fill('Telangana')
        await page.locator('.open-input-row .app-btn').click()
      } else if (await page.locator('.yes-button').isVisible()) {
        await page.locator('.yes-button').click()
      }
    }
    await expect(page.locator('.results-title')).toBeVisible()

    const exploreCta = page.locator('.results-explore .app-btn')
    await expect(exploreCta).toContainText('Explore all 7 schemes')
    await exploreCta.click()

    // The explorer opens with this citizen's own results, not a generic list.
    await expect(page.locator('.explore-title')).toBeVisible()
    await expect(page.locator('.explore-card')).toHaveCount(7)
    await expect(page.locator('.explore-filter-group', { hasText: 'Your result' })).toBeVisible()
    await expect(page.locator('.explore-pill').first()).toBeVisible()

    // Opening a scheme explains the decision in words.
    await page.locator('.explore-card', { hasText: 'PM SVANidhi' }).click()
    await expect(page.locator('.explore-dialog')).toContainText('Your result')
    await page.locator('.explore-detail-close').click()

    // A named way back returns to the same result: nothing was thrown away.
    await page.locator('.explore-back').click()
    await expect(page.locator('.explore-title')).toBeHidden()
    await expect(page.locator('.results-title')).toBeVisible()
  })
})

test.describe('scheme explorer: layout', () => {
  for (const width of [320, 375, 430, 768, 1024, 1440, 1920]) {
    test(`no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      await openExplorer(page)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      )
      expect(overflow).toBeLessThanOrEqual(1)
      // A card is a real, large tap target at every width.
      const box = await page.locator('.explore-card').first().boundingBox()
      expect(box!.width).toBeGreaterThan(200)
      expect(box!.height).toBeGreaterThan(96)
    })
  }
})
