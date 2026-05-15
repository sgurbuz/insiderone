import { test, expect } from '@playwright/test'

test.describe('race flow', () => {
  test.use({ colorScheme: 'dark', reducedMotion: 'reduce' })

  test.beforeEach(async ({ page }) => {
    await page.goto('/?motion=reduce')
  })

  test('renders twenty horses in the roster sheet', async ({ page }) => {
    await page.getByRole('button', { name: /^Roster/i }).click()
    const dialog = page.getByRole('dialog', { name: /Horse Roster/i })
    await expect(dialog).toBeVisible()
    await expect(dialog.locator('.card')).toHaveCount(20)
  })

  test('generates a six-round program with the canonical distance sequence', async ({ page }) => {
    await page.getByRole('button', { name: /generate/i }).click()
    const tabs = page.getByRole('tab')
    await expect(tabs).toHaveCount(6)
    await expect(tabs.nth(0)).toContainText('R1')
    await expect(tabs.nth(0)).toContainText('1.2k')
    await expect(tabs.nth(5)).toContainText('R6')
    await expect(tabs.nth(5)).toContainText('2.2k')
  })

  test('completes all six rounds and reveals the podium', async ({ page }) => {
    await page.getByRole('button', { name: /generate/i }).click()
    await page.getByRole('button', { name: /Start Round 1/i }).click()
    for (let round = 1; round < 6; round++) {
      const summary = page.getByRole('dialog', { name: new RegExp(`Round ${round} Rankings`, 'i') })
      await expect(summary).toBeVisible({ timeout: 30_000 })
      await summary
        .getByRole('button', { name: new RegExp(`Start Round ${round + 1}`, 'i') })
        .click()
    }
    const podium = page.getByRole('dialog', { name: /Race podium/i })
    await expect(podium).toBeVisible({ timeout: 30_000 })
  })

  test('keyboard space launches round one, modal chain finishes the program', async ({ page }) => {
    await page.getByRole('button', { name: /generate/i }).click()
    await page.locator('body').click()
    await page.keyboard.press(' ')
    for (let round = 1; round < 6; round++) {
      const summary = page.getByRole('dialog', { name: new RegExp(`Round ${round} Rankings`, 'i') })
      await expect(summary).toBeVisible({ timeout: 30_000 })
      await summary
        .getByRole('button', { name: new RegExp(`Start Round ${round + 1}`, 'i') })
        .click()
    }
    const podium = page.getByRole('dialog', { name: /Race podium/i })
    await expect(podium).toBeVisible({ timeout: 30_000 })
  })
})
