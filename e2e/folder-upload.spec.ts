import { expect, test } from '@playwright/test'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import JSZip from 'jszip'

const json = (text: string) => JSON.stringify({ greeting: text })
const loose = (text: string) => ({
  name: 'translations.json',
  mimeType: 'application/json',
  buffer: Buffer.from(json(text)),
})

test('imports a folder with one subfolder per language', async ({ page }) => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'localize-'))
  const root = path.join(tmp, 'locales')
  for (const [lang, text] of [['en', 'Hello'], ['de', 'Hallo']]) {
    fs.mkdirSync(path.join(root, lang!), { recursive: true })
    fs.writeFileSync(path.join(root, lang!, 'translations.json'), json(text!))
  }
  fs.writeFileSync(path.join(root, 'README.md'), 'ignore me')

  try {
    await page.goto('/')
    await page.getByTestId('folder-input').setInputFiles(root)
    await expect(page.getByLabel('Language for de/translations.json')).toHaveValue('de')
    await expect(page.getByLabel('Language for en/translations.json')).toHaveValue('en')
    await page.getByRole('button', { name: 'Open workspace' }).click()
    await expect(page.getByTitle('de/translations.json')).toBeVisible()

    await page.getByRole('button', { name: 'Export' }).click()
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('button', { name: /Download all files/ }).click(),
    ])
    const zip = await JSZip.loadAsync(fs.readFileSync(await download.path()))
    const names = Object.values(zip.files).filter((f) => !f.dir).map((f) => f.name).sort()
    expect(names).toEqual(['de/translations.json', 'en/translations.json'])
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test('accepts same-named loose files with manual languages', async ({ page }) => {
  await page.goto('/')
  const input = page.locator('input[type=file]').first()
  await input.setInputFiles(loose('Hello'))
  await expect(page.getByText('Hello')).toBeVisible()
  await input.setInputFiles(loose('Hallo'))
  await expect(page.getByText('Hallo')).toBeVisible()

  const open = page.getByRole('button', { name: 'Open workspace' })
  await expect(open).toBeDisabled()
  const fields = page.getByLabel(/Language for translations.json/)
  await fields.nth(0).fill('en')
  await fields.nth(1).fill('en')
  await expect(page.getByText('Duplicate').first()).toBeVisible()
  await expect(open).toBeDisabled()
  await fields.nth(1).fill('de')
  await open.click()
  await expect(page.getByText('2 files')).toBeVisible()

  await page.locator('input[type=file]').first().setInputFiles(loose('Bonjour'))
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Bonjour')).toBeVisible()
  await dialog.getByLabel(/Language for/).fill('fr')
  await dialog.getByRole('button', { name: 'Add to workspace' }).click()
  await expect(page.getByText('3 files')).toBeVisible()
})
