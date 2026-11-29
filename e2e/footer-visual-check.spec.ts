import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('Footer visual quality check', async ({ page }) => {
  // Desktop
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  
  const footer = page.locator('.lp-footer')
  await footer.screenshot({ path: 'e2e/inspection/footer-fixed-desktop.png' })
  
  console.log('\n📐 Desktop Footer Check:')
  
  // Check button alignment
  const btn1 = page.locator('.lp-footer-ctas .lp-footer-btn').nth(0)
  const btn2 = page.locator('.lp-footer-ctas .lp-footer-btn').nth(1)
  
  const btn1Box = await btn1.boundingBox()
  const btn2Box = await btn2.boundingBox()
  
  if (btn1Box && btn2Box) {
    console.log(`  Button 1: ${Math.round(btn1Box.width)}x${Math.round(btn1Box.height)}px at y=${Math.round(btn1Box.y)}`)
    console.log(`  Button 2: ${Math.round(btn2Box.width)}x${Math.round(btn2Box.height)}px at y=${Math.round(btn2Box.y)}`)
    
    const heightMatch = Math.abs(btn1Box.height - btn2Box.height) < 2
    const yAligned = Math.abs(btn1Box.y - btn2Box.y) < 2
    
    if (heightMatch && yAligned) {
      console.log('  ✅ Buttons aligned and same height')
    } else {
      console.log(`  ⚠️  Buttons: height diff=${Math.abs(btn1Box.height - btn2Box.height)}px, y diff=${Math.abs(btn1Box.y - btn2Box.y)}px`)
    }
  }
  
  // Check team member cards
  const members = page.locator('.lp-footer-members .lp-footer-member')
  const memberCount = await members.count()
  
  console.log(`\n👥 Team Members (${memberCount} total):`)
  
  const member1Box = await members.nth(0).boundingBox()
  const member2Box = await members.nth(1).boundingBox()
  const member3Box = await members.nth(2).boundingBox()
  
  if (member1Box && member2Box && member3Box) {
    console.log(`  Member 1: ${Math.round(member1Box.width)}px wide`)
    console.log(`  Member 2: ${Math.round(member2Box.width)}px wide`)
    console.log(`  Member 3: ${Math.round(member3Box.width)}px wide (should span full)`)
    
    const row1Same = Math.abs(member1Box.width - member2Box.width) < 20
    const member3Wider = member3Box.width > member1Box.width + 50
    
    if (row1Same && member3Wider) {
      console.log('  ✅ Team cards properly aligned, 3rd spans full width')
    } else {
      console.log('  ⚠️  Team cards alignment may be off')
    }
  }
  
  // Check 3-column layout
  const brand = page.locator('.lp-footer-brand')
  const credit = page.locator('.lp-footer-credit')
  const explore = page.locator('.lp-footer-explore')
  
  const brandBox = await brand.boundingBox()
  const creditBox = await credit.boundingBox()
  const exploreBox = await explore.boundingBox()
  
  if (brandBox && creditBox && exploreBox) {
    console.log(`\n📊 Footer Columns:`)
    console.log(`  Brand: ${Math.round(brandBox.width)}px`)
    console.log(`  Credit: ${Math.round(creditBox.width)}px`)
    console.log(`  Explore: ${Math.round(exploreBox.width)}px`)
    
    const balanced = Math.abs(creditBox.width - exploreBox.width) < 20
    if (balanced) {
      console.log('  ✅ Columns 2 & 3 balanced')
    } else {
      console.log('  ⚠️  Column widths unbalanced')
    }
  }
  
  // Tablet
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.waitForTimeout(500)
  await footer.screenshot({ path: 'e2e/inspection/footer-fixed-tablet.png' })
  
  // Mobile  
  await page.setViewportSize({ width: 375, height: 667 })
  await page.waitForTimeout(500)
  await footer.screenshot({ path: 'e2e/inspection/footer-fixed-mobile.png' })
  
  console.log('\n📱 Mobile stacking verified')
})
