import { chromium } from '@playwright/test'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const publicDir = path.join(root, 'public')
const faviconSvg = fs.readFileSync(path.join(publicDir, 'favicon.svg'), 'utf8')
const mark = faviconSvg
  .replace(/^[\s\S]*?<rect[^/]*\/>/, '')
  .replace(/<\/svg>\s*$/, '')
  .trim()

function svgIcon({ size, rounded, pad }) {
  const radius = rounded ? 14 : 0
  const inner = 64 - pad * 2
  const scale = inner / 64
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="${radius}" fill="#FA5D19"/>
  <g transform="translate(${pad} ${pad}) scale(${scale})">${mark}</g>
</svg>`
}

async function renderPng(page, svg, size, outPath) {
  await page.setViewportSize({ width: size, height: size })
  await page.setContent(
    `<!doctype html><html><body style="margin:0;background:transparent">${svg}</body></html>`,
    { waitUntil: 'load' },
  )
  await page.screenshot({ path: outPath, omitBackground: true })
}

function pngSize(buf) {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) }
}

function buildIco(pngBuffers) {
  const count = pngBuffers.length
  const headerSize = 6 + count * 16
  let offset = headerSize
  const entries = pngBuffers.map((buf) => {
    const { width, height } = pngSize(buf)
    const entry = { width, height, size: buf.length, offset, buf }
    offset += buf.length
    return entry
  })
  const out = Buffer.alloc(offset)
  out.writeUInt16LE(0, 0)
  out.writeUInt16LE(1, 2)
  out.writeUInt16LE(count, 4)
  entries.forEach((entry, i) => {
    const o = 6 + i * 16
    out.writeUInt8(entry.width >= 256 ? 0 : entry.width, o)
    out.writeUInt8(entry.height >= 256 ? 0 : entry.height, o + 1)
    out.writeUInt8(0, o + 2)
    out.writeUInt8(0, o + 3)
    out.writeUInt16LE(1, o + 4)
    out.writeUInt16LE(32, o + 6)
    out.writeUInt32LE(entry.size, o + 8)
    out.writeUInt32LE(entry.offset, o + 12)
    entry.buf.copy(out, entry.offset)
  })
  return out
}

const browser = await chromium.launch()
const page = await browser.newPage({ deviceScaleFactor: 1 })

const jobs = [
  { file: 'favicon-16x16.png', size: 16, rounded: true, pad: 0 },
  { file: 'favicon-32x32.png', size: 32, rounded: true, pad: 0 },
  { file: 'favicon-48x48.png', size: 48, rounded: true, pad: 0 },
  { file: 'apple-touch-icon.png', size: 180, rounded: false, pad: 0 },
  { file: 'pwa-192x192.png', size: 192, rounded: false, pad: 0 },
  { file: 'pwa-512x512.png', size: 512, rounded: false, pad: 0 },
  { file: 'pwa-512x512-maskable.png', size: 512, rounded: false, pad: 10 },
]

for (const job of jobs) {
  await renderPng(page, svgIcon(job), job.size, path.join(publicDir, job.file))
}

const icoPngs = ['favicon-16x16.png', 'favicon-32x32.png', 'favicon-48x48.png'].map((file) =>
  fs.readFileSync(path.join(publicDir, file)),
)
fs.writeFileSync(path.join(publicDir, 'favicon.ico'), buildIco(icoPngs))

await browser.close()
console.log('icons rendered')
