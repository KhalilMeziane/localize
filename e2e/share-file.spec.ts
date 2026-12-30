import { expect, test } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import fs from 'node:fs'

test('shares an oversized project as a file', async ({ page, browser }) => {
  const data: Record<string, string> = { a_greeting: 'Hello from a big project' }
  for (let i = 0; i < 300; i++) data[`key_${i}`] = randomBytes(600).toString('base64')

  await page.goto('/')
  await page.locator('input[type=file]').first().setInputFiles({
    name: 'en.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(data)),
  })
  await page.getByLabel('Project name').fill('Huge')
  await page.getByRole('button', { name: 'Open workspace' }).click()

  await page.getByRole('button', { name: 'Share' }).click()
  await page.getByRole('button', { name: 'Generate shareable link' }).click()
  await expect(page.getByText('This project is too large for a link')).toBeVisible()

  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download share file' }).click(),
  ])
  expect(download.suggestedFilename()).toBe('Huge.localize.json')
  const buffer = fs.readFileSync(await download.path())
  const file = { name: 'Huge.localize.json', mimeType: 'application/json', buffer }

  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Share' }).click()
  await expect(page.getByRole('button', { name: 'Generate shareable link' })).toBeVisible()

  const other = await (await browser.newContext()).newPage()
  await other.goto('/')
  const input = other.locator('input[type=file]').first()
  await input.setInputFiles({ ...file, buffer: buffer.subarray(0, 300) })
  await expect(other.getByRole('alert')).toContainText('damaged')

  await input.setInputFiles(file)
  await expect(other.getByRole('button', { name: 'Switch workspace, current: Huge' })).toBeVisible()
  await other.reload()
  await expect(other.getByRole('button', { name: 'Switch workspace, current: Huge' })).toBeVisible()

  const changed = JSON.parse(buffer.toString())
  delete changed.checksum
  changed.project.files[0].translations.a_greeting = 'Changed greeting'
  await other.getByRole('link', { name: 'Compare', exact: true }).click()
  await other.getByTestId('compare-file-input').setInputFiles({ ...file, buffer: Buffer.from(JSON.stringify(changed)) })
  await expect(other.getByText('Loaded Huge.localize.json')).toBeVisible()
  await expect(other.getByText('Changed greeting')).toBeVisible()
  await other.context().close()
})
