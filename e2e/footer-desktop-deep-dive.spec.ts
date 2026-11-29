import { test } from '@playwright/test'

const BASE_URL = 'http://localhost:5173'

test('Footer desktop layout deep dive', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto(BASE_URL)
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await page.waitForTimeout(500)
  
  // Capture full footer with more context
  await page.screenshot({ 
    path: 'e2e/inspection/footer-desktop-full-context.png',
    fullPage: false 
  })
  
  // Check detailed layout of each section
  const brand = page.locator('.lp-footer-brand')
  const credit = page.locator('.lp-footer-credit')
  const explore = page.locator('.lp-footer-explore')
  
  console.log('\n🔍 Desktop Footer Column Analysis:')
  console.log('═══════════════════════════════════════')
  
  // Brand column
  const brandBox = await brand.boundingBox()
  if (brandBox) {
    console.log('\n📦 Brand Column:')
    console.log(`  Width: ${Math.round(brandBox.width)}px`)
    console.log(`  Height: ${Math.round(brandBox.height)}px`)
    console.log(`  X: ${Math.round(brandBox.x)}px`)
    
    await brand.screenshot({ path: 'e2e/inspection/footer-brand-column.png' })
  }
  
  // Credit column (team)
  const creditBox = await credit.boundingBox()
  if (creditBox) {
    console.log('\n👥 Credit Column:')
    console.log(`  Width: ${Math.round(creditBox.width)}px`)
    console.log(`  Height: ${Math.round(creditBox.height)}px`)
    console.log(`  X: ${Math.round(creditBox.x)}px`)
    
    await credit.screenshot({ path: 'e2e/inspection/footer-credit-column.png' })
    
    // Check if content is actually centered
    const teamText = page.locator('.lp-footer-team')
    const teamBox = await teamText.boundingBox()
    if (teamBox && creditBox) {
      const teamCenterX = teamBox.x + teamBox.width / 2
      const columnCenterX = creditBox.x + creditBox.width / 2
      const offset = Math.abs(teamCenterX - columnCenterX)
      
      console.log(`  Team text center: ${Math.round(teamCenterX)}px`)
      console.log(`  Column center: ${Math.round(columnCenterX)}px`)
      console.log(`  Offset: ${Math.round(offset)}px`)
      
      if (offset < 5) {
        console.log('  ✅ Team text centered')
      } else {
        console.log('  ❌ Team text NOT centered')
      }
    }
    
    // Check member cards alignment
    const members = page.locator('.lp-footer-members')
    const membersBox = await members.boundingBox()
    if (membersBox && creditBox) {
      const membersCenterX = membersBox.x + membersBox.width / 2
      const columnCenterX = creditBox.x + creditBox.width / 2
      const offset = Math.abs(membersCenterX - columnCenterX)
      
      console.log(`  Members grid center: ${Math.round(membersCenterX)}px`)
      console.log(`  Column center: ${Math.round(columnCenterX)}px`)
      console.log(`  Offset: ${Math.round(offset)}px`)
      
      if (offset < 5) {
        console.log('  ✅ Member cards centered')
      } else {
        console.log('  ❌ Member cards NOT centered')
      }
    }
  }
  
  // Explore column
  const exploreBox = await explore.boundingBox()
  if (exploreBox) {
    console.log('\n🗺️  Explore Column:')
    console.log(`  Width: ${Math.round(exploreBox.width)}px`)
    console.log(`  Height: ${Math.round(exploreBox.height)}px`)
    console.log(`  X: ${Math.round(exploreBox.x)}px`)
    
    await explore.screenshot({ path: 'e2e/inspection/footer-explore-column.png' })
  }
  
  // Check button visual quality
  console.log('\n🔘 Button Analysis:')
  const btns = page.locator('.lp-footer-ctas .lp-footer-btn')
  const btnCount = await btns.count()
  
  for (let i = 0; i < btnCount; i++) {
    const box = await btns.nth(i).boundingBox()
    const text = await btns.nth(i).textContent()
    if (box) {
      console.log(`  Button "${text?.trim()}": ${Math.round(box.width)}x${Math.round(box.height)}px`)
    }
  }
  
  // Check if buttons look consistent
  await page.locator('.lp-footer-ctas').screenshot({ path: 'e2e/inspection/footer-buttons-close.png' })
  
  // Check spacing issues
  const topRow = page.locator('.lp-footer-top-row')
  const computed = await topRow.evaluate(el => {
    const style = window.getComputedStyle(el)
    return {
      display: style.display,
      gridTemplateColumns: style.gridTemplateColumns,
      gap: style.gap,
      alignItems: style.alignItems
    }
  })
  
  console.log('\n📐 Grid Layout:')
  console.log(`  Display: ${computed.display}`)
  console.log(`  Columns: ${computed.gridTemplateColumns}`)
  console.log(`  Gap: ${computed.gap}`)
  console.log(`  Align: ${computed.alignItems}`)
})
