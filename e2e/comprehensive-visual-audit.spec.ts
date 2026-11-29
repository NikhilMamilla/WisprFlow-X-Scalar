import { test, expect } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test.describe('Comprehensive Visual Quality Audit', () => {
  
  test('Broken images and missing assets', async ({ page }) => {
    const failedResources: string[] = []
    
    page.on('response', response => {
      if (response.status() >= 400 && (
        response.url().match(/\.(png|jpg|jpeg|gif|svg|webp|ico)$/i) ||
        response.url().match(/\.(woff|woff2|ttf|otf)$/i)
      )) {
        failedResources.push(`${response.status()} - ${response.url()}`)
      }
    })
    
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    if (failedResources.length > 0) {
      console.log('❌ Failed to load resources:')
      failedResources.forEach(r => console.log(`  ${r}`))
    } else {
      console.log('✅ All images and fonts loaded successfully')
    }
  })
  
  test('Console errors and warnings', async ({ page }) => {
    const errors: string[] = []
    const warnings: string[] = []
    
    page.on('console', msg => {
      if (msg.type() === 'error') errors.push(msg.text())
      if (msg.type() === 'warning') warnings.push(msg.text())
    })
    
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Scroll through page to trigger lazy-loaded content
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight / 2))
    await page.waitForTimeout(500)
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
    await page.waitForTimeout(500)
    
    console.log(`📊 Console errors: ${errors.length}, warnings: ${warnings.length}`)
    if (errors.length > 0) {
      console.log('❌ Console errors found:')
      errors.slice(0, 5).forEach(e => console.log(`  ${e}`))
    }
    if (warnings.length > 0 && warnings.length < 10) {
      console.log('⚠️  Console warnings:')
      warnings.forEach(w => console.log(`  ${w}`))
    }
    
    if (errors.length === 0) {
      console.log('✅ No console errors')
    }
  })
  
  test('Button click areas - are they accessible?', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    
    // Check if buttons are large enough for touch (min 44x44px)
    const buttons = page.locator('button').filter({ hasText: /Hindi|Telugu|Hinglish/i })
    const count = await buttons.count()
    
    console.log('🔘 Button touch target sizes:')
    for (let i = 0; i < count; i++) {
      const box = await buttons.nth(i).boundingBox()
      if (box) {
        const meets = box.height >= 44 && box.width >= 44
        const status = meets ? '✅' : '❌'
        console.log(`  ${status} Button ${i}: ${Math.round(box.width)}x${Math.round(box.height)}px`)
      }
    }
  })
  
  test('Focus indicators visible', async ({ page }) => {
    await page.goto(`${BASE_URL}/start`)
    await page.waitForTimeout(1000)
    
    // Tab through interactive elements and check focus is visible
    const hindiBtn = page.locator('button').filter({ hasText: /Hindi|हिन्दी/i }).first()
    
    await hindiBtn.focus()
    await page.waitForTimeout(200)
    await page.screenshot({ path: 'e2e/inspection/focus-indicator.png' })
    
    // Check if outline or other focus indicator exists
    const outline = await hindiBtn.evaluate(el => {
      const style = window.getComputedStyle(el)
      return {
        outline: style.outline,
        outlineWidth: style.outlineWidth,
        outlineStyle: style.outlineStyle,
        boxShadow: style.boxShadow
      }
    })
    
    const hasFocusIndicator = 
      outline.outlineWidth !== '0px' || 
      outline.boxShadow !== 'none'
    
    if (hasFocusIndicator) {
      console.log('✅ Focus indicators present')
    } else {
      console.log('❌ PROBLEM: No visible focus indicator')
    }
  })
  
  test('Empty states - do pages handle no data gracefully?', async ({ page }) => {
    // This would test empty results, but requires backend
    console.log('ℹ️  Empty state testing requires backend simulation')
  })
  
  test('Animation performance - no jank on scroll', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Measure layout shifts during scroll
    const cls = await page.evaluate(() => {
      return new Promise<number>(resolve => {
        let cumulativeScore = 0
        const observer = new PerformanceObserver(list => {
          for (const entry of list.getEntries()) {
            if (entry.entryType === 'layout-shift' && !(entry as any).hadRecentInput) {
              cumulativeScore += (entry as any).value
            }
          }
        })
        observer.observe({ entryTypes: ['layout-shift'] })
        
        // Scroll to trigger any layout shifts
        window.scrollTo(0, 500)
        window.scrollTo(0, 1000)
        window.scrollTo(0, 1500)
        
        setTimeout(() => {
          observer.disconnect()
          resolve(cumulativeScore)
        }, 1500)
      })
    })
    
    console.log(`📊 Cumulative Layout Shift: ${cls.toFixed(4)}`)
    if (cls > 0.1) {
      console.log('⚠️  High layout shift detected')
    } else {
      console.log('✅ Minimal layout shift')
    }
  })
  
  test('Text readability - check color contrast', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Sample a few text elements and their backgrounds
    const samples = [
      { selector: '.lp-hero h1', name: 'Hero heading' },
      { selector: '.lp-lede', name: 'Hero lede' },
      { selector: '.lp-band-cream p', name: 'Body text on cream' }
    ]
    
    console.log('🎨 Text color samples:')
    for (const sample of samples) {
      const el = page.locator(sample.selector).first()
      if (await el.isVisible()) {
        const color = await el.evaluate(e => window.getComputedStyle(e).color)
        console.log(`  ${sample.name}: ${color}`)
      }
    }
  })
  
  test('Responsive images - proper sizing', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check if hero image loads and has proper dimensions
    const heroImg = page.locator('.lp-hero-art img').first()
    
    if (await heroImg.isVisible()) {
      const box = await heroImg.boundingBox()
      const naturalSize = await heroImg.evaluate((img: HTMLImageElement) => ({
        natural: { width: img.naturalWidth, height: img.naturalHeight },
        displayed: { width: img.width, height: img.height }
      }))
      
      console.log('🖼️  Hero image:')
      console.log(`  Natural: ${naturalSize.natural.width}x${naturalSize.natural.height}px`)
      console.log(`  Displayed: ${naturalSize.displayed.width}x${naturalSize.displayed.height}px`)
      
      if (naturalSize.displayed.width < naturalSize.natural.width * 0.5) {
        console.log('  ✅ Image properly scaled down')
      }
    }
  })
  
  test('Whitespace distribution - awkward gaps', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check padding/margins on major sections
    const hero = page.locator('.lp-hero')
    const heroBox = await hero.boundingBox()
    
    if (heroBox) {
      const padding = await hero.evaluate(el => {
        const style = window.getComputedStyle(el)
        return {
          top: style.paddingTop,
          bottom: style.paddingBottom,
          left: style.paddingLeft,
          right: style.paddingRight
        }
      })
      
      console.log('📐 Hero section padding:')
      console.log(`  Top: ${padding.top}, Bottom: ${padding.bottom}`)
      console.log(`  Left: ${padding.left}, Right: ${padding.right}`)
    }
  })
  
  test('Mobile navigation - hamburger menu works', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    const hamburger = page.locator('.lp-hamburger')
    
    if (await hamburger.isVisible()) {
      console.log('✅ Hamburger menu visible on mobile')
      
      await hamburger.click()
      await page.waitForTimeout(300)
      
      const menu = page.locator('.lp-mobile-menu')
      if (await menu.isVisible()) {
        console.log('✅ Mobile menu opens')
      } else {
        console.log('❌ PROBLEM: Mobile menu does not open')
      }
    } else {
      console.log('⚠️  Hamburger not visible on mobile - check viewport breakpoint')
    }
  })
  
  test('Link destinations - all links go somewhere', async ({ page }) => {
    await page.goto(BASE_URL)
    await page.waitForLoadState('networkidle')
    
    // Check all links have href
    const links = page.locator('a[href]')
    const count = await links.count()
    const emptyHrefs: number[] = []
    const hashOnly: number[] = []
    
    for (let i = 0; i < Math.min(count, 20); i++) {
      const href = await links.nth(i).getAttribute('href')
      if (!href || href === '') {
        emptyHrefs.push(i)
      } else if (href === '#') {
        hashOnly.push(i)
      }
    }
    
    console.log(`🔗 Found ${count} links`)
    if (emptyHrefs.length > 0) {
      console.log(`❌ ${emptyHrefs.length} links with empty href`)
    }
    if (hashOnly.length > 0) {
      console.log(`⚠️  ${hashOnly.length} links with href="#" (may be intentional for scroll)`)
    }
    if (emptyHrefs.length === 0) {
      console.log('✅ All links have destinations')
    }
  })
})
