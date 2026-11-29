import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('What exactly looks bad in footer?', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  
  console.log('\n🔍 FOOTER ISSUES CHECKLIST:')
  console.log('═══════════════════════════════════════')
  
  // 1. Button alignment
  console.log('\n1️⃣  BUTTONS:')
  const btn1 = page.locator('.lp-footer-ctas .lp-footer-btn').nth(0)
  const btn2 = page.locator('.lp-footer-ctas .lp-footer-btn').nth(1)
  const btn1Box = await btn1.boundingBox()
  const btn2Box = await btn2.boundingBox()
  
  if (btn1Box && btn2Box) {
    // Check if they're on same horizontal line
    const sameLine = Math.abs(btn1Box.y - btn2Box.y) < 2
    
    // Check if heights match
    const sameHeight = Math.abs(btn1Box.height - btn2Box.height) < 2
    
    // Check if widths are reasonable
    const widthDiff = Math.abs(btn1Box.width - btn2Box.width)
    
    console.log(`   Position: btn1 y=${Math.round(btn1Box.y)}, btn2 y=${Math.round(btn2Box.y)}`)
    console.log(`   ${sameLine ? '✅' : '❌'} Same baseline`)
    console.log(`   Heights: ${Math.round(btn1Box.height)}px vs ${Math.round(btn2Box.height)}px`)
    console.log(`   ${sameHeight ? '✅' : '❌'} Same height`)
    console.log(`   Widths: ${Math.round(btn1Box.width)}px vs ${Math.round(btn2Box.width)}px (diff: ${Math.round(widthDiff)}px)`)
    
    if (widthDiff > 20) {
      console.log(`   ⚠️  Button widths differ by ${Math.round(widthDiff)}px - could look unbalanced`)
    } else {
      console.log(`   ✅ Width difference acceptable`)
    }
  }
  
  await page.locator('.lp-footer-ctas').screenshot({ path: 'e2e/inspection/buttons-DETAIL.png' })
  
  // 2. Team member alignment
  console.log('\n2️⃣  TEAM MEMBER CARDS:')
  const members = page.locator('.lp-footer-members .lp-footer-member')
  
  for (let i = 0; i < 3; i++) {
    const box = await members.nth(i).boundingBox()
    const text = await members.nth(i).textContent()
    
    if (box) {
      console.log(`   Member ${i + 1} "${text?.trim()}":`)
      console.log(`     Width: ${Math.round(box.width)}px, Height: ${Math.round(box.height)}px`)
      console.log(`     Position: x=${Math.round(box.x)}, y=${Math.round(box.y)}`)
    }
  }
  
  // Check if they're all same width (they should be in single column)
  const boxes = []
  for (let i = 0; i < 3; i++) {
    boxes.push(await members.nth(i).boundingBox())
  }
  
  if (boxes[0] && boxes[1] && boxes[2]) {
    const widths = [boxes[0].width, boxes[1].width, boxes[2].width]
    const allSame = widths.every(w => Math.abs(w - widths[0]) < 5)
    
    console.log(`   ${allSame ? '✅' : '❌'} All cards same width`)
    
    // Check if they're vertically aligned (same x position)
    const xPositions = [boxes[0].x, boxes[1].x, boxes[2].x]
    const aligned = xPositions.every(x => Math.abs(x - xPositions[0]) < 5)
    
    console.log(`   ${aligned ? '✅' : '❌'} All cards aligned left`)
  }
  
  await page.locator('.lp-footer-members').screenshot({ path: 'e2e/inspection/team-cards-DETAIL.png' })
  
  // 3. Column alignment
  console.log('\n3️⃣  COLUMN LAYOUT:')
  const brand = await page.locator('.lp-footer-brand').boundingBox()
  const credit = await page.locator('.lp-footer-credit').boundingBox()
  const explore = await page.locator('.lp-footer-explore').boundingBox()
  
  if (brand && credit && explore) {
    console.log(`   Brand:   x=${Math.round(brand.x)}, w=${Math.round(brand.width)}, h=${Math.round(brand.height)}`)
    console.log(`   Credit:  x=${Math.round(credit.x)}, w=${Math.round(credit.width)}, h=${Math.round(credit.height)}`)
    console.log(`   Explore: x=${Math.round(explore.x)}, w=${Math.round(explore.width)}, h=${Math.round(explore.height)}`)
    
    // Check if they're top-aligned
    const topAligned = Math.abs(brand.y - credit.y) < 5 && Math.abs(credit.y - explore.y) < 5
    console.log(`   ${topAligned ? '✅' : '❌'} Top aligned`)
    
    // Check if columns 2 & 3 are same width
    const col23Same = Math.abs(credit.width - explore.width) < 5
    console.log(`   ${col23Same ? '✅' : '❌'} Columns 2 & 3 same width`)
  }
  
  // 4. Visual spacing
  console.log('\n4️⃣  SPACING:')
  const ctaSection = await page.locator('.lp-footer-ctas').boundingBox()
  const teamSection = await page.locator('.lp-footer-members').boundingBox()
  
  if (ctaSection && teamSection) {
    console.log(`   Button area: ${Math.round(ctaSection.width)}px wide`)
    console.log(`   Team cards:  ${Math.round(teamSection.width)}px wide`)
  }
  
  // Full footer capture
  await page.locator('.lp-footer').screenshot({ path: 'e2e/inspection/footer-ANNOTATED.png' })
  
  console.log('\n📸 Captured detailed screenshots for review')
})
