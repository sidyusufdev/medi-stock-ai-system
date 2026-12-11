import { expect, test } from '@playwright/test'

test('visitors can open sign-up and return to sign-in', async ({ page }) => {
  await page.goto('/sign-in')
  await page.getByRole('link', { name: 'Sign up' }).click()
  await expect(page).toHaveURL(/\/sign-up$/)
  await expect(page.getByRole('heading', { name: 'Sign Up' })).toBeVisible()
  await expect(page.getByLabel('Name')).toBeVisible()
  await page.getByRole('link', { name: 'Sign in' }).click()
  await expect(page).toHaveURL(/\/sign-in$/)
  await expect(page.getByRole('heading', { name: 'Sign In' })).toBeVisible()
})
