import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('Footer final visual check - all viewports', async ({ page }) => {
  // Desktop 1440px
  console.log('\n📐 DESKTOP (1440px):')
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  
  const footer = page.locator('.lp-footer')
  await footer.screenshot({ path: 'e2e/inspection/footer-FINAL-desktop-1440.png' })
  
  // Check if team members are stacked vertically
  const members = page.locator('.lp-footer-members .lp-footer-member')
  const member1 = await members.nth(0).boundingBox()
  const member2 = await members.nth(1).boundingBox()
  const member3 = await members.nth(2).boundingBox()
  
  if (member1 && member2 && member3) {
    const stacked = (member2.y > member1.y + member1.height - 10) && 
                    (member3.y > member2.y + member2.height - 10)
    
    console.log(`Team Members:`)
    console.log(`  Member 1: y=${Math.round(member1.y)}`)
    console.log(`  Member 2: y=${Math.round(member2.y)}`)
    console.log(`  Member 3: y=${Math.round(member3.y)}`)
    console.log(`  ${stacked ? '✅ Vertically stacked' : '❌ Not stacked properly'}`)
  }
  
  // Desktop 1920px (large screen)
  console.log('\n📐 DESKTOP (1920px):')
  await page.setViewportSize({ width: 1920, height: 1080 })
  await page.waitForTimeout(300)
  await footer.screenshot({ path: 'e2e/inspection/footer-FINAL-desktop-1920.png' })
  
  // Tablet
  console.log('\n📐 TABLET (768px):')
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.waitForTimeout(300)
  await footer.screenshot({ path: 'e2e/inspection/footer-FINAL-tablet.png' })
  
  const tablet = await page.locator('.lp-footer-top-row').evaluate(el => {
    const style = window.getComputedStyle(el)
    return style.gridTemplateColumns
  })
  console.log(`  Grid: ${tablet}`)
  
  // Mobile
  console.log('\n📐 MOBILE (375px):')
  await page.setViewportSize({ width: 375, height: 667 })
  await page.waitForTimeout(300)
  await footer.screenshot({ path: 'e2e/inspection/footer-FINAL-mobile.png' })
  
  const mobile = await page.locator('.lp-footer-top-row').evaluate(el => {
    const style = window.getComputedStyle(el)
    return style.gridTemplateColumns
  })
  console.log(`  Grid: ${mobile}`)
  
  console.log('\n✅ All viewport screenshots captured')
})
