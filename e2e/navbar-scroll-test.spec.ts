import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('Navbar scroll positioning test', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  
  console.log('\n📍 Testing navbar scroll positioning:')
  console.log('═══════════════════════════════════════')
  
  const sections = [
    { name: 'Home', id: 'top' },
    { name: 'How it works', id: 'how' },
    { name: 'Languages', id: 'languages' },
    { name: 'Schemes', id: 'schemes' },
    { name: 'Why this wins', id: 'wins' }
  ]
  
  for (const section of sections) {
    // Click nav link
    const navButton = page.locator('.lp-nav button, .lp-nav a').filter({ hasText: section.name }).first()
    
    if (await navButton.isVisible()) {
      console.log(`\n📌 Clicking: ${section.name}`)
      await navButton.click()
      await page.waitForTimeout(800) // Wait for smooth scroll
      
      // Check scroll position
      const sectionEl = page.locator(`#${section.id}`).first()
      const sectionBox = await sectionEl.boundingBox()
      const viewportTop = await page.evaluate(() => window.scrollY)
      
      if (sectionBox) {
        const visibleTop = sectionBox.y
        console.log(`  Section top position: ${Math.round(visibleTop)}px from viewport top`)
        
        if (visibleTop < 0) {
          console.log(`  ❌ Section is ${Math.abs(Math.round(visibleTop))}px ABOVE viewport (hidden by navbar)`)
        } else if (visibleTop > 100) {
          console.log(`  ⚠️  Section is ${Math.round(visibleTop)}px BELOW navbar (too much gap)`)
        } else {
          console.log(`  ✅ Good positioning (${Math.round(visibleTop)}px clearance)`)
        }
      }
      
      await page.screenshot({ path: `e2e/inspection/scroll-${section.id}.png` })
    }
  }
  
  console.log('\n📸 Screenshots saved for each section scroll')
})
