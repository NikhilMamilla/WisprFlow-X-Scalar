import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('Footer detailed inspection', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  
  // Scroll to footer
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  
  // Capture full footer
  const footer = page.locator('.lp-footer')
  await footer.screenshot({ path: 'e2e/inspection/footer-full.png' })
  
  // Check button alignment
  const footerBtns = page.locator('.lp-footer-ctas .lp-footer-btn')
  const btnCount = await footerBtns.count()
  
  console.log('\n🔘 Footer Buttons:')
  for (let i = 0; i < btnCount; i++) {
    const box = await footerBtns.nth(i).boundingBox()
    if (box) {
      console.log(`  Button ${i}: x=${Math.round(box.x)}px, y=${Math.round(box.y)}px, w=${Math.round(box.width)}px, h=${Math.round(box.height)}px`)
    }
  }
  
  // Check team members alignment
  const members = page.locator('.lp-footer-members .lp-footer-member')
  const memberCount = await members.count()
  
  console.log('\n👥 Team Member Cards:')
  for (let i = 0; i < memberCount; i++) {
    const box = await members.nth(i).boundingBox()
    if (box) {
      console.log(`  Member ${i}: x=${Math.round(box.x)}px, y=${Math.round(box.y)}px, w=${Math.round(box.width)}px, h=${Math.round(box.height)}px`)
    }
  }
  
  // Capture individual sections
  await page.locator('.lp-footer-brand').screenshot({ path: 'e2e/inspection/footer-brand.png' })
  await page.locator('.lp-footer-credit').screenshot({ path: 'e2e/inspection/footer-credit.png' })
  await page.locator('.lp-footer-explore').screenshot({ path: 'e2e/inspection/footer-explore.png' })
  
  // Check grid alignment in footer-top-row
  const topRow = page.locator('.lp-footer-top-row')
  const topRowStyle = await topRow.evaluate(el => {
    const style = window.getComputedStyle(el)
    return {
      display: style.display,
      gridTemplateColumns: style.gridTemplateColumns,
      gap: style.gap
    }
  })
  
  console.log('\n📐 Footer Top Row Grid:')
  console.log(`  Display: ${topRowStyle.display}`)
  console.log(`  Template: ${topRowStyle.gridTemplateColumns}`)
  console.log(`  Gap: ${topRowStyle.gap}`)
  
  // Mobile view
  await page.setViewportSize({ width: 375, height: 667 })
  await page.waitForTimeout(300)
  await footer.screenshot({ path: 'e2e/inspection/footer-mobile.png' })
  
  console.log('\n📱 Mobile Footer Check:')
  const mobileBtns = await page.locator('.lp-footer-ctas .lp-footer-btn').count()
  const mobileMembers = await page.locator('.lp-footer-members .lp-footer-member').count()
  console.log(`  Buttons: ${mobileBtns}`)
  console.log(`  Members: ${mobileMembers}`)
})
