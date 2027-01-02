import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'

const out = path.join(process.cwd(), 'public', 'images')
fs.mkdirSync(out, { recursive: true })

function readSiteOrigin() {
  if (process.env.VITE_SITE_URL) return process.env.VITE_SITE_URL.replace(/\/$/, '')
  const envPath = path.join(process.cwd(), '.env')
  if (!fs.existsSync(envPath)) return ''
  const match = fs.readFileSync(envPath, 'utf8').match(/^VITE_SITE_URL=(.*)$/m)
  return match?.[1]?.trim().replace(/\/$/, '') ?? ''
}

const siteOrigin = readSiteOrigin()

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
await page.emulateMedia({ colorScheme: 'dark' })
await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle' })

const enPath = path.join(process.cwd(), 'tests', 'fixtures', 'en.json')
const frPath = path.join(process.cwd(), 'tests', 'fixtures', 'fr.json')
await page.locator('input[type=file]').first().setInputFiles([enPath, frPath])
await page.getByRole('button', { name: 'Open workspace', exact: true }).click()
await page.getByPlaceholder('auth.login').waitFor({ timeout: 15000 })
await page.waitForTimeout(400)
await page.screenshot({
  path: path.join(out, 'workspace-editor.png'),
  clip: { x: 0, y: 0, width: 1280, height: 720 },
})

await page.getByRole('button', { name: 'Share' }).click()
await page.getByRole('button', { name: 'Generate shareable link' }).click()
const urlInput = page.locator('input[readonly]').first()
await urlInput.waitFor({ timeout: 20000 })
await page.waitForFunction(
  (el) => el instanceof HTMLInputElement && el.value.includes('#data='),
  await urlInput.elementHandle(),
  { timeout: 20000 },
)
const shareUrl = await urlInput.inputValue()
await urlInput.evaluate(
  (el, origin) => {
    if (el instanceof HTMLInputElement && origin) {
      el.value = el.value.replace(/http:\/\/127\.0\.0\.1:\d+/, origin)
    }
  },
  siteOrigin,
)
await page.waitForTimeout(200)
await page.screenshot({
  path: path.join(out, 'share-project.png'),
  clip: { x: 0, y: 0, width: 1280, height: 720 },
})
await page.keyboard.press('Escape')

await page.locator('input[value="Login"]').first().fill('Sign in')
await page.locator('header').getByRole('link', { name: 'Compare' }).click()
await page.getByRole('heading', { name: 'Compare versions' }).waitFor()
await page.locator('textarea').fill(shareUrl)
await page.getByRole('button', { name: 'Load snapshot B' }).click()
await page.getByText(/modified|Sign in|Login/i).first().waitFor({ timeout: 10000 })
await page.waitForTimeout(400)
await page.screenshot({
  path: path.join(out, 'compare-translations.png'),
  clip: { x: 0, y: 0, width: 1280, height: 720 },
})

await browser.close()
console.log('wrote', fs.readdirSync(out).join(', '))
