import { expect, test } from '@playwright/test'
import path from 'node:path'

test('keeps uploaded project after refresh', async ({ page }) => {
  await page.goto('/')

  const enPath = path.join(process.cwd(), 'tests', 'fixtures', 'en.json')
  await page.locator('input[type=file]').first().setInputFiles(enPath)

  await expect(page.getByText('Ready', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Open workspace' }).click()
  await expect(page.getByPlaceholder('auth.login')).toBeVisible({ timeout: 10000 })

  await page.reload()
  await expect(page.getByPlaceholder('auth.login')).toBeVisible({ timeout: 10000 })
  await expect(page.getByRole('button', { name: /Switch workspace/ })).toBeVisible()
})

test('keeps several workspaces', async ({ page }) => {
  const enPath = path.join(process.cwd(), 'tests', 'fixtures', 'en.json')
  for (const name of ['Alpha', 'Beta']) {
    await page.goto('/')
    await page.locator('input[type=file]').first().setInputFiles(enPath)
    await expect(page.getByText('Ready', { exact: true })).toBeVisible()
    await page.getByLabel('Project name').fill(name)
    await page.getByRole('button', { name: 'Open workspace', exact: true }).click()
    await expect(page.getByPlaceholder('auth.login')).toBeVisible({ timeout: 10000 })
  }

  await page.getByRole('button', { name: /Switch workspace/ }).click()
  await page.getByRole('menuitem', { name: 'Alpha' }).click()
  await expect(page.getByRole('button', { name: 'Switch workspace, current: Alpha' })).toBeVisible()

  await page.reload()
  await expect(page.getByRole('button', { name: 'Switch workspace, current: Alpha' })).toBeVisible({
    timeout: 10000,
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Saved workspaces (2)' })).toBeVisible()
})

test('upload, share, reopen snapshot', async ({ page, context }) => {
  await page.goto('/')

  const enPath = path.join(process.cwd(), 'tests', 'fixtures', 'en.json')
  await page.locator('input[type=file]').first().setInputFiles(enPath)

  await expect(page.getByText('Ready', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Open workspace' }).click()

  await expect(page.getByPlaceholder('auth.login')).toBeVisible({ timeout: 10000 })

  await page.getByRole('button', { name: 'Share' }).click()
  await page.getByRole('button', { name: 'Generate shareable link' }).click()

  const urlInput = page.getByRole('dialog').locator('input[readonly]')
  await expect(urlInput).not.toHaveValue('', { timeout: 15000 })
  const shareUrl = await urlInput.inputValue()
  expect(shareUrl).toContain('#data=')

  const page2 = await context.newPage()
  await page2.goto(shareUrl)
  await expect(page2.getByText('Login').first()).toBeVisible({ timeout: 15000 })
  await expect(page2.getByText(/loaded from a shared link/i)).toBeVisible()
})