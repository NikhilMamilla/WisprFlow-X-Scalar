import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test.describe('Real Visual Problems - Honest Assessment', () => {
  
  test('Landing page - desktop layout width inspection', async ({ page }) => {
    await page.setViewportSize({ width: 1920, height: 1080 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check container max-width
    const container = page.locator('.lp-container').first()
    const containerBox = await container.boundingBox()
    
    if (containerBox) {
      console.log(`📐 Container width: ${containerBox.width}px`)
      
      // Should be around 1200px max, not 1600px
      if (containerBox.width > 1300) {
        console.log('❌ PROBLEM: Container too wide for comfortable reading')
      } else if (containerBox.width > 1200 && containerBox.width <= 1300) {
        console.log('⚠️  Container width acceptable but on the edge')
      } else {
        console.log('✅ Container width comfortable for reading')
      }
    }
    
    // Check if text lines are too long
    const heroText = page.locator('.lp-lede').first()
    const heroBox = await heroText.boundingBox()
    if (heroBox) {
      console.log(`📐 Hero text width: ${heroBox.width}px`)
      // Optimal line length is 50-75 characters, roughly 600-900px at body size
      if (heroBox.width > 900) {
        console.log('❌ PROBLEM: Text lines too long, hard to read')
      } else {
        console.log('✅ Text line length comfortable')
      }
    }
    
    await page.screenshot({ path: 'e2e/inspection/desktop-layout-check.png', fullPage: false })
  })
  
  test('Landing page - hero section alignment', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check if hero content and image are properly aligned
    const heroCopy = page.locator('.lp-hero-copy').first()
    const heroArt = page.locator('.lp-hero-art').first()
    
    const copyBox = await heroCopy.boundingBox()
    const artBox = await heroArt.boundingBox()
    
    if (copyBox && artBox) {
      console.log(`📐 Hero copy top: ${copyBox.y}px, Hero art top: ${artBox.y}px`)
      
      const verticalGap = Math.abs(copyBox.y - artBox.y)
      if (verticalGap > 50) {
        console.log('⚠️  Hero elements may not be vertically centered together')
      } else {
        console.log('✅ Hero elements aligned')
      }
    }
  })
  
  test('Landing page - navbar on scroll', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    const nav = page.locator('.lp-nav')
    
    // Check initial state
    await page.screenshot({ path: 'e2e/inspection/nav-top.png' })
    
    // Scroll down
    await page.evaluate(() => window.scrollTo(0, 500))
    await page.waitForTimeout(500)
    await page.screenshot({ path: 'e2e/inspection/nav-scrolled.png' })
    
    // Check if nav is still visible
    const isVisible = await nav.isVisible()
    if (!isVisible) {
      console.log('❌ PROBLEM: Navbar disappears on scroll')
    } else {
      console.log('✅ Navbar remains visible')
    }
  })
  
  test('Flow screens - button sizing consistency', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    
    // Check all language buttons have consistent height
    const buttons = page.locator('.language-choices button')
    const count = await buttons.count()
    const heights: number[] = []
    
    for (let i = 0; i < count; i++) {
      const box = await buttons.nth(i).boundingBox()
      if (box) heights.push(box.height)
    }
    
    console.log(`🔲 Button heights: ${heights.join(', ')}px`)
    
    const allSame = heights.every(h => h === heights[0])
    if (!allSame) {
      console.log('⚠️  Button heights not consistent')
    } else {
      console.log('✅ Buttons have consistent height')
    }
  })
  
  test('Flow screens - spacing consistency between elements', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    
    // Click Hindi to go to story screen
    const hindiBtn = page.locator('button').filter({ hasText: /Hindi|हिन्दी/i }).first()
    if (await hindiBtn.isVisible()) {
      await hindiBtn.click()
      await page.waitForTimeout(1000)
    }
    
    // Check spacing between elements
    const storyText = page.locator('.story-text')
    const micButton = page.locator('.story-mic, .mic-wrap')
    
    const textBox = await storyText.boundingBox()
    const micBox = await micButton.boundingBox()
    
    if (textBox && micBox) {
      const gap = micBox.y - (textBox.y + textBox.height)
      console.log(`📐 Gap between text and mic: ${gap}px`)
      
      if (gap < 8) {
        console.log('❌ PROBLEM: Elements too close together')
      } else if (gap > 100) {
        console.log('⚠️  Elements too far apart, awkward whitespace')
      } else {
        console.log('✅ Spacing looks good')
      }
    }
    
    await page.screenshot({ path: 'e2e/inspection/story-spacing.png' })
  })
  
  test('Mobile - viewport overflow check', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check for horizontal overflow
    const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth)
    const bodyClientWidth = await page.evaluate(() => document.body.clientWidth)
    
    console.log(`📱 Mobile body scroll width: ${bodyScrollWidth}px, client width: ${bodyClientWidth}px`)
    
    if (bodyScrollWidth > bodyClientWidth) {
      console.log('❌ PROBLEM: Horizontal overflow on mobile')
    } else {
      console.log('✅ No horizontal overflow')
    }
    
    // Check all sections
    const sections = ['hero', 'how', 'lang', 'schemes', 'wins']
    for (const section of sections) {
      const el = page.locator(`[class*="${section}"]`).first()
      if (await el.isVisible()) {
        const box = await el.boundingBox()
        if (box && box.width > 375) {
          console.log(`⚠️  Section ${section} wider than viewport: ${box.width}px`)
        }
      }
    }
  })
  
  test('Typography - font size hierarchy check', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check font size hierarchy
    const h1 = page.locator('h1').first()
    const h2 = page.locator('h2').first()
    const h3 = page.locator('h3').first()
    const body = page.locator('p').first()
    
    const h1Size = await h1.evaluate(el => window.getComputedStyle(el).fontSize)
    const h2Size = await h2.evaluate(el => window.getComputedStyle(el).fontSize)
    const h3Size = await h3.evaluate(el => window.getComputedStyle(el).fontSize)
    const bodySize = await body.evaluate(el => window.getComputedStyle(el).fontSize)
    
    console.log(`📝 Typography scale: H1=${h1Size}, H2=${h2Size}, H3=${h3Size}, Body=${bodySize}`)
    
    const h1Px = parseFloat(h1Size)
    const h2Px = parseFloat(h2Size)
    const h3Px = parseFloat(h3Size)
    const bodyPx = parseFloat(bodySize)
    
    if (h1Px <= h2Px || h2Px <= h3Px || h3Px <= bodyPx) {
      console.log('❌ PROBLEM: Typography hierarchy broken')
    } else {
      console.log('✅ Typography hierarchy clear')
    }
  })
  
  test('Color contrast - readability check', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check hero text on night background
    const heroH1 = page.locator('.lp-hero h1').first()
    const heroSection = page.locator('.lp-hero').first()
    
    const textColor = await heroH1.evaluate(el => window.getComputedStyle(el).color)
    const bgColor = await heroSection.evaluate(el => window.getComputedStyle(el).backgroundColor)
    
    console.log(`🎨 Hero text color: ${textColor} on background: ${bgColor}`)
    
    // Simple check: cream text on night background should have high contrast
    if (textColor.includes('246') && bgColor.includes('26')) {
      console.log('✅ Good contrast between text and background')
    }
  })
  
  test('Interactive elements - hover state visibility', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Find the main CTA button
    const cta = page.locator('.lp-cta, .btn').first()
    
    // Capture normal state
    await cta.screenshot({ path: 'e2e/inspection/cta-state-normal.png' })
    
    // Hover and capture
    await cta.hover()
    await page.waitForTimeout(300)
    await cta.screenshot({ path: 'e2e/inspection/cta-state-hover.png' })
    
    console.log('✅ Hover states captured for manual review')
  })
  
  test('Landing page - section visual weight balance', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Scroll through major sections and check heights
    const sections = [
      { name: 'Hero', selector: '.lp-hero' },
      { name: 'How it works', selector: '.lp-how' },
      { name: 'Languages', selector: '.lp-lang' },
      { name: 'Schemes', selector: '.lp-schemes' },
      { name: 'Why this wins', selector: '.lp-wins' }
    ]
    
    console.log('📊 Section heights:')
    for (const section of sections) {
      const el = page.locator(section.selector).first()
      if (await el.isVisible()) {
        const box = await el.boundingBox()
        if (box) {
          console.log(`  ${section.name}: ${box.height}px`)
        }
      }
    }
  })
})
