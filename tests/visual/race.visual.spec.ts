import { test, expect } from '@playwright/test'

test.describe('@visual race regression', () => {
  test.use({ reducedMotion: 'reduce' })

  test('idle state @visual', async ({ page }) => {
    await page.goto('/?motion=reduce#s=42')
    await page.evaluate(() => document.fonts.ready)
    await expect(page).toHaveScreenshot('idle-light.png', { fullPage: true })
  })

  test('after program is generated @visual', async ({ page }) => {
    await page.goto('/?motion=reduce#s=42')
    await page.getByRole('button', { name: /^generate$/i }).click()
    await page.evaluate(() => document.fonts.ready)
    await expect(page).toHaveScreenshot('program-light.png', { fullPage: true })
  })

  test('after full program completes @visual', async ({ page }) => {
    await page.goto('/?motion=reduce#s=42')
    await page.getByRole('button', { name: /^generate$/i }).click()
    await page.getByRole('button', { name: /Start Round 1/i }).click()
    for (let round = 1; round < 6; round++) {
      const summary = page.getByRole('dialog', { name: new RegExp(`Round ${round} Rankings`, 'i') })
      await expect(summary).toBeVisible({ timeout: 30_000 })
      await summary
        .getByRole('button', { name: new RegExp(`Start Round ${round + 1}`, 'i') })
        .click()
    }
    await expect(page.getByRole('dialog', { name: /Race podium/i })).toBeVisible({
      timeout: 30_000,
    })
    await page.evaluate(() => document.fonts.ready)
    await expect(page).toHaveScreenshot('podium.png', { fullPage: true })
  })
})
