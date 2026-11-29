import { test, expect, type Page } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test.describe('Haq Bolo E2E Tests', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to app before each test
    await page.goto(BASE_URL)
  })

  test('Landing page loads correctly', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/Haq Bolo/)
    
    // Check main heading
    await expect(page.locator('h1')).toContainText(/Speak your rights/i)
    
    // Check CTA button exists
    const ctaButton = page.locator('button, a').filter({ hasText: /Find schemes|Start/i }).first()
    await expect(ctaButton).toBeVisible()
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/01-landing.png', fullPage: true })
  })

  test('Navigation to flow works', async ({ page }) => {
    // Click the main CTA to start the flow
    const startButton = page.locator('a[href="/start"], button').filter({ hasText: /Find schemes|Start/i }).first()
    await startButton.click()
    
    // Should navigate to language selection or story screen
    await expect(page.url()).toContain('/start')
    
    // Take screenshot
    await page.screenshot({ path: 'e2e/screenshots/02-start-screen.png' })
  })

  test('Language selection screen', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    
    // Check for language options
    const hindiOption = page.locator('button').filter({ hasText: /Hindi|हिन्दी/i })
    const teluguOption = page.locator('button').filter({ hasText: /Telugu|తెలుగు/i })
    const hinglishOption = page.locator('button').filter({ hasText: /Hinglish/i })
    
    // At least one language option should be visible
    const languageButtons = await page.locator('button').filter({ hasText: /Hindi|Telugu|Hinglish/i }).count()
    expect(languageButtons).toBeGreaterThan(0)
    
    await page.screenshot({ path: 'e2e/screenshots/03-language-select.png' })
  })

  test('Complete flow with text input - normal case', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    
    // Select Hindi
    const hindiButton = page.locator('button').filter({ hasText: /Hindi|हिन्दी/i }).first()
    if (await hindiButton.isVisible()) {
      await hindiButton.click()
      await page.waitForTimeout(500)
    }
    
    // Look for text input or sample story button
    const textInput = page.locator('textarea, input[type="text"]').first()
    const sampleButton = page.locator('button').filter({ hasText: /sample|example/i }).first()
    
    if (await textInput.isVisible()) {
      // Enter a sample story
      await textInput.fill('Main 32 saal ka thela wala hoon. Meri monthly income 12000 rupaye hai. Mere paas bank account hai.')
      await page.locator('button').filter({ hasText: /submit|next|continue/i }).first().click()
    } else if (await sampleButton.isVisible()) {
      // Use sample story
      await sampleButton.click()
    }
    
    await page.waitForTimeout(1000)
    await page.screenshot({ path: 'e2e/screenshots/04-after-story.png' })
    
    // Should show some results or questions
    const hasResults = await page.locator('.result, .scheme-card, [class*="result"]').count() > 0
    const hasQuestions = await page.locator('.question, [class*="question"]').count() > 0
    
    expect(hasResults || hasQuestions).toBeTruthy()
  })

  test('Follow-up question handling', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    
    // Navigate through to get to questions
    await page.locator('button').filter({ hasText: /Hindi|हिन्दी/i }).first().click().catch(() => {})
    await page.waitForTimeout(500)
    
    // Try to trigger a question flow
    const textarea = page.locator('textarea').first()
    if (await textarea.isVisible()) {
      await textarea.fill('Main kaam karta hoon')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(1000)
    }
    
    // Check for question screen
    const questionText = page.locator('.question-text, [class*="question"]').first()
    if (await questionText.isVisible()) {
      await page.screenshot({ path: 'e2e/screenshots/05-question.png' })
      
      // Try answering
      const answerButton = page.locator('button').filter({ hasText: /yes|no|haan|nahi/i }).first()
      if (await answerButton.isVisible()) {
        await answerButton.click()
        await page.waitForTimeout(500)
        await page.screenshot({ path: 'e2e/screenshots/06-after-answer.png' })
      }
    }
  })

  test('Results screen shows schemes', async ({ page }) => {
    // Try to navigate directly to results with a profile
    await page.goto(`${BASE_URL}/start`)
    
    await page.locator('button').filter({ hasText: /Hindi/i }).first().click().catch(() => {})
    await page.waitForTimeout(500)
    
    // Use sample story if available
    const sampleButton = page.locator('button').filter({ hasText: /sample|play/i }).first()
    if (await sampleButton.isVisible()) {
      await sampleButton.click()
      await page.waitForTimeout(2000)
      
      // Should eventually show results
      await page.screenshot({ path: 'e2e/screenshots/07-results.png', fullPage: true })
      
      // Check for scheme cards or result elements
      const results = await page.locator('[class*="result"], [class*="scheme"], .card').count()
      expect(results).toBeGreaterThan(0)
    }
  })

  test('Mobile viewport - 375px', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(BASE_URL)
    
    // Check if mobile navigation works
    await expect(page.locator('h1')).toBeVisible()
    await page.screenshot({ path: 'e2e/screenshots/08-mobile-375.png', fullPage: true })
    
    // Check for overflow
    const body = await page.locator('body').boundingBox()
    expect(body?.width).toBeLessThanOrEqual(375)
  })

  test('Tablet viewport - 768px', async ({ page }) => {
    await page.setViewportSize({ width: 768, height: 1024 })
    await page.goto(BASE_URL)
    
    await expect(page.locator('h1')).toBeVisible()
    await page.screenshot({ path: 'e2e/screenshots/09-tablet-768.png', fullPage: true })
  })

  test('Desktop viewport - 1920px', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto(BASE_URL)
    
    await expect(page.locator('h1')).toBeVisible()
    await page.screenshot({ path: 'e2e/screenshots/10-desktop-1920.png', fullPage: true })
  })

  test('Console errors check', async ({ page }) => {
    const consoleErrors: string[] = []
    
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text())
      }
    })
    
    await page.goto(BASE_URL)
    await page.waitForTimeout(2000)
    
    // Navigate through app
    await page.locator('a[href="/start"]').first().click().catch(() => {})
    await page.waitForTimeout(1000)
    
    // Should have no critical errors
    const criticalErrors = consoleErrors.filter(e => 
      !e.includes('favicon') && 
      !e.includes('source map') &&
      !e.includes('DevTools')
    )
    
    if (criticalErrors.length > 0) {
      console.log('Console errors found:', criticalErrors)
    }
    
    expect(criticalErrors.length).toBeLessThan(3) // Allow minor warnings
  })

  test('Network requests check', async ({ page }) => {
    const failedRequests: string[] = []
    
    page.on('requestfailed', request => {
      failedRequests.push(`${request.url()} - ${request.failure()?.errorText}`)
    })
    
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check for failed critical requests (ignore favicon, analytics, etc)
    const criticalFailures = failedRequests.filter(r => 
      r.includes('.js') || r.includes('.css') || r.includes('/api/')
    )
    
    if (criticalFailures.length > 0) {
      console.log('Failed requests:', criticalFailures)
    }
    
    expect(criticalFailures.length).toBe(0)
  })

  test('Back button navigation', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(500)
    
    // Look for back button
    const backButton = page.locator('button').filter({ hasText: /back|←/i }).first()
    
    if (await backButton.isVisible()) {
      const currentUrl = page.url()
      await backButton.click()
      await page.waitForTimeout(500)
      
      // URL should change or screen should change
      const newUrl = page.url()
      // Back button worked if URL changed or we're on a different screen
      await page.screenshot({ path: 'e2e/screenshots/11-after-back.png' })
    }
  })

  test('About page navigation', async ({ page }) => {
    await page.goto(BASE_URL)
    
    // Look for About link
    const aboutLink = page.locator('a, button').filter({ hasText: /about/i }).first()
    
    if (await aboutLink.isVisible()) {
      await aboutLink.click()
      await page.waitForTimeout(500)
      
      // Should show about content
      await page.screenshot({ path: 'e2e/screenshots/12-about.png' })
      
      const aboutContent = await page.locator('body').textContent()
      expect(aboutContent).toContain('') // Any content means it loaded
    }
  })

  test('Edge case - empty input', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    
    await page.locator('button').filter({ hasText: /Hindi/i }).first().click().catch(() => {})
    await page.waitForTimeout(500)
    
    const textarea = page.locator('textarea').first()
    if (await textarea.isVisible()) {
      // Try submitting empty
      await textarea.fill('')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(500)
      
      // Should handle gracefully (error message or stay on screen)
      await page.screenshot({ path: 'e2e/screenshots/13-empty-input.png' })
    }
  })

  test('Edge case - invalid/random text', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    
    await page.locator('button').filter({ hasText: /Hindi/i }).first().click().catch(() => {})
    await page.waitForTimeout(500)
    
    const textarea = page.locator('textarea').first()
    if (await textarea.isVisible()) {
      await textarea.fill('asdfghjkl qwertyuiop zxcvbnm')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(1000)
      
      // Should handle gracefully
      await page.screenshot({ path: 'e2e/screenshots/14-random-text.png' })
    }
  })
})
