import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('Hunt down mobile overflow culprit', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 667 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  
  // Find all elements that overflow
  const overflowingElements = await page.evaluate(() => {
    const viewport = 375
    const elements = Array.from(document.querySelectorAll('*'))
    const problems: Array<{selector: string, width: number, scrollWidth: number}> = []
    
    elements.forEach(el => {
      const rect = el.getBoundingClientRect()
      const scrollWidth = el.scrollWidth
      const className = el.className || ''
      const id = el.id || ''
      const tag = el.tagName.toLowerCase()
      
      // Build a simple selector
      let selector = tag
      if (id) selector += `#${id}`
      if (className && typeof className === 'string') {
        const classes = className.split(' ').slice(0, 2).join('.')
        if (classes) selector += `.${classes}`
      }
      
      // Check if this element is wider than viewport
      if (rect.width > viewport || scrollWidth > viewport) {
        problems.push({
          selector,
          width: Math.round(rect.width),
          scrollWidth: Math.round(scrollWidth)
        })
      }
    })
    
    return problems
  })
  
  console.log('\n🔍 Elements wider than 375px viewport:')
  console.log('═══════════════════════════════════════')
  
  // Sort by width descending
  overflowingElements
    .sort((a, b) => b.width - a.width)
    .slice(0, 15) // Top 15 culprits
    .forEach(item => {
      console.log(`${item.selector}`)
      console.log(`  Width: ${item.width}px, ScrollWidth: ${item.scrollWidth}px`)
    })
  
  console.log('═══════════════════════════════════════\n')
  
  // Check specific suspects
  const suspects = [
    '.lp-nav',
    '.lp-nav-inner',
    '.lp-hero',
    '.lp-container',
    '.lp-hero-grid',
    'body',
    'html'
  ]
  
  for (const selector of suspects) {
    const el = page.locator(selector).first()
    if (await el.isVisible()) {
      const box = await el.boundingBox()
      const scrollWidth = await el.evaluate(e => e.scrollWidth)
      if (box) {
        console.log(`${selector}: width=${Math.round(box.width)}px, scrollWidth=${scrollWidth}px`)
      }
    }
  }
  
  await page.screenshot({ path: 'e2e/inspection/mobile-overflow-hunt.png', fullPage: false })
})
