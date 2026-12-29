/**
 * Compare share-payload size and round-trip for alternative encodings.
 * Run: npm run test:codecs
 */
import { createRequire } from 'node:module'
import JSONCrush from 'jsoncrush'
import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import { describe, expect, it } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { canonicalJsonString } from '@/core/url-codec/canonical'
import { buildSharePayload } from '@/core/url-codec/codec'
import { brotliToUrl, inflateBrotliFromUrl } from '@/core/url-codec/brotli'
import { deflateToUrl, inflateFromUrl } from '@/core/url-codec/deflate'
/** Slack / Discord often truncate above ~4k characters */
const CHAT_MAX = 4_000

const require = createRequire(import.meta.url)
const createJsonUrlClient = require('json-url') as (
  algorithm: 'lzma' | 'lzstring' | 'lzw' | 'pack',
) => {
  compress: (json: unknown) => Promise<string>
  decompress: (encoded: string) => Promise<unknown>
}
function smallShareJson() {
  const project = createProject(
    'Bench small',
    previewsToTranslationFiles([
      parseFileContent({
        filename: 'en.json',
        text: JSON.stringify({ auth: { login: 'Login' }, emoji: '🙂' }),
      }),
      parseFileContent({
        filename: 'de.yaml',
        text: 'auth:\n  login: Anmelden\n',
      }),
    ]),
  )
  return canonicalJsonString(buildSharePayload(project))
}

function largeShareJson() {
  const many = Object.fromEntries(
    Array.from({ length: 200 }, (_, i) => [`key_${i}`, `Welcome back to your account, item ${i}`]),
  )
  const project = createProject(
    'Big: project',
    previewsToTranslationFiles([
      parseFileContent({
        filename: 'ar/common.json',
        text: JSON.stringify({ zeta: 'مرحبا بالعالم', alpha: 'こんにちは 🙂', n: 3, list: ['a'] }),
      }),
      parseFileContent({ filename: 'en/common.json', text: JSON.stringify(many) }),
      parseFileContent({ filename: 'de/common.yaml', text: 'hello: Hallo\n' }),
    ]),
  )
  return canonicalJsonString(buildSharePayload(project))
}

/** ~200k+ chars JSON, similar to multi-locale projects that break chat paste */
function massiveShareJson() {
  const blob: Record<string, string> = { a_greeting: 'Hello from a big project' }
  for (let i = 0; i < 300; i++) blob[`key_${i}`] = `payload-${i}-${'x'.repeat(580)}`
  const project = createProject(
    'Huge bench',
    previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: JSON.stringify(blob) }),
      parseFileContent({ filename: 'fr.json', text: JSON.stringify(blob) }),
      parseFileContent({ filename: 'de.json', text: JSON.stringify(blob) }),
    ]),
  )
  return canonicalJsonString(buildSharePayload(project))
}

interface CodecRow {
  name: string
  chars: number
  roundTrip: boolean
  note?: string
}

async function measure(json: string): Promise<CodecRow[]> {
  const payload = JSON.parse(json) as unknown
  const rows: CodecRow[] = []

  rows.push({
    name: '(raw canonical JSON)',
    chars: json.length,
    roundTrip: true,
  })

  const brotli = await brotliToUrl(json)
  rows.push({
    name: 'Localize brotli (3.)',
    chars: brotli.length,
    roundTrip: (await inflateBrotliFromUrl(brotli, json.length + 1_000_000)) === json,
  })

  const deflate = await deflateToUrl(json)
  rows.push({
    name: 'Localize deflate (2.)',
    chars: deflate.length,
    roundTrip: (await inflateFromUrl(deflate, json.length + 1_000_000)) === json,
  })

  const lz = compressToEncodedURIComponent(json)
  rows.push({
    name: 'lz-string (legacy)',
    chars: lz.length,
    roundTrip: decompressFromEncodedURIComponent(lz) === json,
  })

  try {
    const crushed = JSONCrush.crush(json)
    rows.push({
      name: 'JSONCrush',
      chars: crushed.length,
      roundTrip: JSONCrush.uncrush(crushed) === json,
      note: `encodeURIComponent: ${encodeURIComponent(crushed).length}`,
    })
  } catch (e) {
    rows.push({
      name: 'JSONCrush',
      chars: -1,
      roundTrip: false,
      note: e instanceof Error ? e.message : 'failed',
    })
  }

  const jsonUrlLzma = createJsonUrlClient('lzma')
  try {
    const encoded = await jsonUrlLzma.compress(payload)
    const restored = await jsonUrlLzma.decompress(encoded)
    rows.push({
      name: 'json-url (LZMA)',
      chars: encoded.length,
      roundTrip: canonicalJsonString(restored as ReturnType<typeof buildSharePayload>) === json,
    })
  } catch (e) {
    rows.push({
      name: 'json-url (LZMA)',
      chars: -1,
      roundTrip: false,
      note: e instanceof Error ? e.message : 'failed',
    })
  }

  return rows
}

function printTable(label: string, json: string, rows: CodecRow[]) {
  const sorted = [...rows].filter((r) => r.chars >= 0 && r.name !== '(raw canonical JSON)').sort((a, b) => a.chars - b.chars)
  const best = sorted[0]
  const lines = [
    '',
    `=== ${label} ===`,
    `JSON: ${json.length.toLocaleString()} chars | chat-safe target: ≤${CHAT_MAX.toLocaleString()}`,
    '',
    'Codec                          | Chars      | vs JSON | Slack? | OK',
    '-------------------------------|------------|---------|--------|----',
  ]
  for (const r of rows) {
    if (r.chars < 0) {
      lines.push(`${r.name.padEnd(30)} | —          | —       | —      | ${r.note ?? 'err'}`)
      continue
    }
    const vs = `${((r.chars / json.length) * 100).toFixed(1)}%`
    const slack = r.chars <= CHAT_MAX ? 'yes' : 'no'
    const ok = r.roundTrip ? 'yes' : 'NO'
    lines.push(
      `${r.name.padEnd(30)} | ${r.chars.toLocaleString().padStart(10)} | ${vs.padStart(7)} | ${slack.padEnd(6)} | ${ok}${r.note ? ` (${r.note})` : ''}`,
    )
  }
  if (best) {
    lines.push('')
    lines.push(`Smallest compressor here: ${best.name} (${best.chars.toLocaleString()} chars)`)
  }
  // eslint-disable-next-line no-console -- intentional benchmark output
  console.log(lines.join('\n'))
}

describe('alternative share codecs (benchmark)', () => {
  it('small project', async () => {
    const json = smallShareJson()
    const rows = await measure(json)
    printTable('Small share payload', json, rows)
    for (const r of rows) {
      if (r.chars >= 0 && r.name.startsWith('Localize')) expect(r.roundTrip).toBe(true)
    }
  }, 60_000)

  it('large project (typical long URL)', async () => {
    const json = largeShareJson()
    const rows = await measure(json)
    printTable('Large share payload', json, rows)
    for (const r of rows) {
      if (r.chars >= 0 && r.name.startsWith('Localize')) expect(r.roundTrip).toBe(true)
    }
    expect(rows.find((r) => r.name === 'JSONCrush')?.roundTrip).toBe(true)
    expect(rows.find((r) => r.name === 'json-url (LZMA)')?.roundTrip).toBe(true)
  }, 120_000)

  it('massive project (~Slack-scale problem)', async () => {
    const json = massiveShareJson()
    const rows = await measure(json)
    printTable('Massive share payload', json, rows)
    expect(rows.find((r) => r.name === 'Localize brotli (3.)')?.roundTrip).toBe(true)
    expect(rows.find((r) => r.name === 'json-url (LZMA)')?.roundTrip).toBe(true)
    expect(rows.find((r) => r.name === 'JSONCrush')?.roundTrip).toBe(true)
    const codecs = rows.filter((r) => r.chars > 0 && !r.name.startsWith('('))
    const underChat = codecs.filter((r) => r.chars <= CHAT_MAX).map((r) => r.name)
    // eslint-disable-next-line no-console -- benchmark summary
    console.log(`Under ${CHAT_MAX} chars on this fixture: ${underChat.join(', ') || '(none)'}`)
    expect(codecs.some((r) => r.roundTrip)).toBe(true)
  }, 300_000)
})