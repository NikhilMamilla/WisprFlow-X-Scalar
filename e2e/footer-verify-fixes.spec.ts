import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('Verify footer fixes', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  
  console.log('\n✅ FOOTER FIXES VERIFICATION:')
  console.log('═══════════════════════════════════════')
  
  // 1. Check logo and text are beside each other
  console.log('\n1️⃣  Logo beside text:')
  const logo = page.locator('.lp-footer-logo')
  const text = page.locator('.lp-footer-word')
  
  const logoBox = await logo.boundingBox()
  const textBox = await text.boundingBox()
  
  if (logoBox && textBox) {
    const sameLine = Math.abs(logoBox.y - textBox.y) < 20
    const logoBeforeText = logoBox.x < textBox.x
    
    console.log(`   Logo: x=${Math.round(logoBox.x)}, y=${Math.round(logoBox.y)}`)
    console.log(`   Text: x=${Math.round(textBox.x)}, y=${Math.round(textBox.y)}`)
    console.log(`   ${sameLine && logoBeforeText ? '✅' : '❌'} Logo beside text horizontally`)
  }
  
  // 2. Check buttons are stacked vertically
  console.log('\n2️⃣  Buttons stacked vertically:')
  const btn1 = page.locator('.lp-footer-ctas .lp-footer-btn').nth(0)
  const btn2 = page.locator('.lp-footer-ctas .lp-footer-btn').nth(1)
  
  const btn1Box = await btn1.boundingBox()
  const btn2Box = await btn2.boundingBox()
  
  if (btn1Box && btn2Box) {
    const stacked = btn2Box.y > btn1Box.y + btn1Box.height - 10
    const sameX = Math.abs(btn1Box.x - btn2Box.x) < 5
    
    console.log(`   Button 1: y=${Math.round(btn1Box.y)}, x=${Math.round(btn1Box.x)}`)
    console.log(`   Button 2: y=${Math.round(btn2Box.y)}, x=${Math.round(btn2Box.x)}`)
    console.log(`   ${stacked ? '✅' : '❌'} Buttons stacked vertically`)
    console.log(`   ${sameX ? '✅' : '❌'} Buttons aligned left`)
  }
  
  // 3. Check explore section alignment
  console.log('\n3️⃣  Explore column straight line:')
  const exploreHeading = page.locator('.lp-footer-explore .eyebrow')
  const exploreLinks = page.locator('.lp-footer-explore li button')
  
  const headingBox = await exploreHeading.boundingBox()
  const link1Box = await exploreLinks.nth(0).boundingBox()
  const link2Box = await exploreLinks.nth(1).boundingBox()
  
  if (headingBox && link1Box && link2Box) {
    const aligned = Math.abs(headingBox.x - link1Box.x) < 5 && 
                   Math.abs(link1Box.x - link2Box.x) < 5
    
    console.log(`   Heading: x=${Math.round(headingBox.x)}`)
    console.log(`   Link 1:  x=${Math.round(link1Box.x)}`)
    console.log(`   Link 2:  x=${Math.round(link2Box.x)}`)
    console.log(`   ${aligned ? '✅' : '❌'} All aligned vertically in straight line`)
  }
  
  // 4. Check no horizontal lines
  console.log('\n4️⃣  No horizontal lines in explore:')
  const listItem = page.locator('.lp-footer-explore li').first()
  const borderBottom = await listItem.evaluate(el => {
    return window.getComputedStyle(el).borderBottom
  })
  
  const noBorder = borderBottom === '0px none rgb(246, 246, 224)' || 
                   borderBottom.includes('0px')
  console.log(`   ${noBorder ? '✅' : '❌'} No horizontal borders`)
  
  // Capture final result
  await page.locator('.lp-footer').screenshot({ path: 'e2e/inspection/footer-VERIFIED.png' })
  console.log('\n📸 Final screenshot saved')
})
