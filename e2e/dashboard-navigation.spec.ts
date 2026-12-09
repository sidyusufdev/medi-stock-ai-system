import { expect, test } from '@playwright/test'

test('user navigates through the main dashboard sections', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Dashboard', level: 2 })).toBeVisible()

  await page.getByRole('button', { name: 'Medicines' }).click()
  await expect(page.getByRole('heading', { name: 'Medicines', level: 2 })).toBeVisible()
  await expect(page.getByText(/^Inventory \(\d+\)$/)).toBeVisible()

  await page.getByRole('button', { name: 'Inventory', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Inventory Tracking' })).toBeVisible()

  await page.getByRole('button', { name: 'Expiry Alerts' }).click()
  await expect(page.getByRole('heading', { name: 'Expiry Management' })).toBeVisible()
})
