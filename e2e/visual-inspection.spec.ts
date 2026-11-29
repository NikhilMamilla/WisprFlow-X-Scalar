import { test, expect, type Page } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test.describe('Comprehensive Visual Inspection', () => {
  
  test('Landing page - detailed visual inspection', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Capture full page
    await page.screenshot({ path: 'e2e/inspection/landing-full.png', fullPage: true })
    
    // Check hero section
    const hero = page.locator('section, .hero, .landing, [class*="hero"]').first()
    if (await hero.isVisible()) {
      await hero.screenshot({ path: 'e2e/inspection/landing-hero.png' })
    }
    
    // Check navigation
    const nav = page.locator('nav, header').first()
    if (await nav.isVisible()) {
      await nav.screenshot({ path: 'e2e/inspection/landing-nav.png' })
    }
    
    // Scroll through page and capture sections
    await page.evaluate(() => window.scrollTo(0, 500))
    await page.screenshot({ path: 'e2e/inspection/landing-middle.png' })
    
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(500)
    await page.screenshot({ path: 'e2e/inspection/landing-footer.png' })
    
    // Check for console errors
    const logs: string[] = []
    page.on('console', msg => {
      if (msg.type() === 'error') logs.push(msg.text())
    })
    
    console.log('Landing page console errors:', logs)
  })

  test('Language selection screen - detailed inspection', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForLoadState('networkidle')
    await page.waitForTimeout(1000)
    
    await page.screenshot({ path: 'e2e/inspection/language-screen.png', fullPage: true })
    
    // Check language buttons
    const buttons = page.locator('button').filter({ hasText: /Hindi|Telugu|Hinglish/i })
    const count = await buttons.count()
    
    for (let i = 0; i < count; i++) {
      const button = buttons.nth(i)
      await button.screenshot({ path: `e2e/inspection/language-button-${i}.png` })
    }
    
    // Check if any text is cut off or overlapping
    const bodyBox = await page.locator('body').boundingBox()
    console.log('Language screen body dimensions:', bodyBox)
  })

  test('Complete user flow with visual verification', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    
    // Step 1: Select Hindi
    const hindiBtn = page.locator('button').filter({ hasText: /Hindi|हिन्दी/i }).first()
    if (await hindiBtn.isVisible()) {
      await page.screenshot({ path: 'e2e/inspection/step1-language-selection.png' })
      await hindiBtn.click()
      await page.waitForTimeout(1000)
    }
    
    // Step 2: Story screen
    await page.screenshot({ path: 'e2e/inspection/step2-story-screen.png', fullPage: true })
    
    // Check mic button if visible
    const micButton = page.locator('button').filter({ hasText: /mic|माइक/i }).first()
    if (await micButton.isVisible()) {
      await micButton.screenshot({ path: 'e2e/inspection/mic-button.png' })
    }
    
    // Check for sample button
    const sampleBtn = page.locator('button').filter({ hasText: /sample|play|नमूना/i }).first()
    if (await sampleBtn.isVisible()) {
      await sampleBtn.screenshot({ path: 'e2e/inspection/sample-button.png' })
      await sampleBtn.click()
      await page.waitForTimeout(2000)
      
      // After sample plays
      await page.screenshot({ path: 'e2e/inspection/step3-after-sample.png', fullPage: true })
    }
    
    // Check for question screen
    await page.waitForTimeout(2000)
    const questionText = page.locator('[class*="question"], .question-text').first()
    if (await questionText.isVisible()) {
      await page.screenshot({ path: 'e2e/inspection/step4-question.png', fullPage: true })
      
      // Try answering
      const yesBtn = page.locator('button').filter({ hasText: /yes|haan|हाँ/i }).first()
      if (await yesBtn.isVisible()) {
        await yesBtn.click()
        await page.waitForTimeout(1500)
        await page.screenshot({ path: 'e2e/inspection/step5-after-answer.png', fullPage: true })
      }
    }
    
    // Keep progressing through flow
    for (let i = 0; i < 5; i++) {
      const nextQuestion = page.locator('[class*="question"]').first()
      if (await nextQuestion.isVisible()) {
        const anyButton = page.locator('button').filter({ hasText: /yes|no|haan|nahi|skip/i }).first()
        if (await anyButton.isVisible()) {
          await anyButton.click()
          await page.waitForTimeout(1000)
          await page.screenshot({ path: `e2e/inspection/flow-step-${i + 6}.png`, fullPage: true })
        } else {
          break
        }
      } else {
        break
      }
    }
    
    // Check if we reached results
    const results = page.locator('[class*="result"], [class*="scheme"], .card, [class*="card"]')
    const resultCount = await results.count()
    
    if (resultCount > 0) {
      await page.screenshot({ path: 'e2e/inspection/final-results.png', fullPage: true })
      
      // Capture individual result cards
      for (let i = 0; i < Math.min(resultCount, 7); i++) {
        try {
          await results.nth(i).screenshot({ path: `e2e/inspection/result-card-${i}.png` })
        } catch (e) {
          console.log(`Could not capture result card ${i}`)
        }
      }
    }
  })

  test('Mobile 375px - detailed inspection', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    await page.screenshot({ path: 'e2e/inspection/mobile-375-landing.png', fullPage: true })
    
    // Navigate to flow
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    await page.screenshot({ path: 'e2e/inspection/mobile-375-start.png', fullPage: true })
    
    // Check for horizontal overflow
    const bodyWidth = await page.evaluate(() => document.body.scrollWidth)
    console.log('Mobile body scroll width:', bodyWidth)
    
    if (bodyWidth > 375) {
      console.log('⚠️ HORIZONTAL OVERFLOW DETECTED on mobile!')
    }
  })

  test('Desktop 1920px - layout inspection', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    await page.screenshot({ path: 'e2e/inspection/desktop-1920-landing.png', fullPage: true })
    
    // Check if content is centered and not stretched
    const main = page.locator('main, [role="main"], .main-content').first()
    if (await main.isVisible()) {
      const box = await main.boundingBox()
      console.log('Desktop main content width:', box?.width)
      
      if (box && box.width > 1600) {
        console.log('⚠️ Content may be stretched too wide on desktop')
      }
    }
    
    // Navigate to flow
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    await page.screenshot({ path: 'e2e/inspection/desktop-1920-start.png', fullPage: true })
  })

  test('Typography and spacing inspection', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check heading hierarchy
    const h1 = page.locator('h1').first()
    const h2 = page.locator('h2').first()
    const h3 = page.locator('h3').first()
    
    if (await h1.isVisible()) {
      const h1Style = await h1.evaluate((el) => {
        const computed = window.getComputedStyle(el)
        return {
          fontSize: computed.fontSize,
          lineHeight: computed.lineHeight,
          fontWeight: computed.fontWeight,
          marginBottom: computed.marginBottom,
        }
      })
      console.log('H1 styles:', h1Style)
    }
    
    // Check button styles
    const buttons = page.locator('button').filter({ hasText: /.+/ })
    const buttonCount = await buttons.count()
    
    console.log(`Found ${buttonCount} buttons on landing page`)
    
    // Capture a few buttons for style consistency check
    for (let i = 0; i < Math.min(buttonCount, 3); i++) {
      try {
        await buttons.nth(i).screenshot({ path: `e2e/inspection/button-${i}.png` })
      } catch (e) {
        // Skip if not visible
      }
    }
  })

  test('Interaction states - hover, focus, active', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForTimeout(1000)
    
    // Find main CTA
    const cta = page.locator('button, a').filter({ hasText: /Find schemes|Start|शुरू/i }).first()
    
    if (await cta.isVisible()) {
      // Normal state
      await cta.screenshot({ path: 'e2e/inspection/cta-normal.png' })
      
      // Hover state
      await cta.hover()
      await page.waitForTimeout(300)
      await cta.screenshot({ path: 'e2e/inspection/cta-hover.png' })
      
      // Focus state
      await cta.focus()
      await page.waitForTimeout(300)
      await cta.screenshot({ path: 'e2e/inspection/cta-focus.png' })
    }
  })

  test('Check for empty states and loading states', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(500)
    
    // Look for any loading indicators
    const spinner = page.locator('[class*="load"], [class*="spin"], .loading')
    if (await spinner.isVisible()) {
      await spinner.screenshot({ path: 'e2e/inspection/loading-state.png' })
    }
    
    // Check if there are any empty state messages
    const emptyText = await page.locator('body').textContent()
    if (emptyText?.toLowerCase().includes('no results') || 
        emptyText?.toLowerCase().includes('nothing found') ||
        emptyText?.toLowerCase().includes('कोई परिणाम नहीं')) {
      await page.screenshot({ path: 'e2e/inspection/empty-state.png' })
    }
  })

  test('Form validation and error messages', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    
    // Try to submit empty or invalid data
    const textarea = page.locator('textarea').first()
    if (await textarea.isVisible()) {
      await textarea.fill('')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(500)
      
      // Check for error message
      await page.screenshot({ path: 'e2e/inspection/validation-empty.png' })
      
      // Try invalid input
      await textarea.fill('123456789')
      await page.keyboard.press('Enter')
      await page.waitForTimeout(500)
      await page.screenshot({ path: 'e2e/inspection/validation-invalid.png' })
    }
  })

  test('Check all navigation links work', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForTimeout(1000)
    
    // Find all links
    const links = page.locator('a[href]')
    const linkCount = await links.count()
    
    console.log(`Found ${linkCount} links on landing page`)
    
    // Test a few key links
    for (let i = 0; i < Math.min(linkCount, 5); i++) {
      const link = links.nth(i)
      const href = await link.getAttribute('href')
      const text = await link.textContent()
      
      console.log(`Link ${i}: "${text?.trim()}" -> ${href}`)
      
      if (href && !href.startsWith('http') && !href.startsWith('#')) {
        // Internal link - try navigating
        try {
          await link.click()
          await page.waitForTimeout(500)
          await page.screenshot({ path: `e2e/inspection/link-${i}-destination.png` })
          
          // Go back
          await page.goBack()
          await page.waitForTimeout(500)
        } catch (e) {
          console.log(`Could not navigate via link ${i}:`, e)
        }
      }
    }
  })
})
