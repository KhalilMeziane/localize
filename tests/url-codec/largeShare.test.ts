import { compressToEncodedURIComponent } from 'lz-string'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { canonicalJsonString } from '@/core/url-codec/canonical'
import { buildSharePayload, decodeFragmentToProject, encodeProjectToFragment } from '@/core/url-codec/codec'
import {
  BROTLI_PREFIX,
  brotliToUrl,
  inflateBrotliFromUrl,
  supportsBrotli,
} from '@/core/url-codec/brotli'
import { CRUSH_PREFIX, crushToUrl, uncrushFromUrl } from '@/core/url-codec/jsonCrushCodec'
import { LZMA_PREFIX, inflateLzmaFromUrl, lzmaToUrl } from '@/core/url-codec/jsonUrlLzma'
import { DEFLATE_PREFIX, InflateLimitError, deflateToUrl, inflateFromUrl } from '@/core/url-codec/deflate'
import { MAX_DECOMPRESSED_CHARS, MAX_ENCODED_CHARS, MAX_SHARE_FILE_BYTES } from '@/core/url-codec/limits'
import { createShareFile, detectShareFile, findShareFile, readShareFile } from '@/core/url-codec/shareFile'

function project(extra: Record<string, unknown> = {}) {
  const many = Object.fromEntries(
    Array.from({ length: 200 }, (_, i) => [`key_${i}`, `Welcome back to your account, item ${i}`]),
  )
  return createProject(
    'Big: project',
    previewsToTranslationFiles([
      parseFileContent({
        filename: 'ar/common.json',
        text: JSON.stringify({ zeta: 'مرحبا بالعالم', alpha: 'こんにちは 🙂', n: 3, list: ['a'], ...extra }),
      }),
      parseFileContent({ filename: 'en/common.json', text: JSON.stringify(many) }),
      parseFileContent({ filename: 'de/common.yaml', text: 'hello: Hallo\n' }),
    ]),
  )
}

async function shareText() {
  const p = project()
  const result = await createShareFile(p)
  if (!result.ok) throw new Error(result.message)
  return { p, ...result }
}

afterEach(() => vi.unstubAllGlobals())

describe('deflate links', () => {
  it(
    'round-trips and beats lz-string',
    async () => {
    const p = project()
    const encoded = await encodeProjectToFragment(p, 'http://localhost')
    expect(/^([2345]\.|[\w!@$*()\-_.])/.test(encoded.encoded)).toBe(true)
    expect(encoded.encoded).toMatch(/^(2|3|4|5)\./)
    const legacy = compressToEncodedURIComponent(canonicalJsonString(buildSharePayload(p)))
    expect(encoded.encodedLength).toBeLessThan(legacy.length)

    const decoded = await decodeFragmentToProject(encoded.encoded)
    if (!decoded.ok) throw new Error(decoded.message)
    for (const f of p.files) {
      const match = decoded.project.files.find(
        (x) => x.language === f.language && x.filename === f.filename,
      )
      expect(match?.translations).toEqual(f.translations)
    }
  },
    60_000,
  )

  it(
    'still opens lz-string links and falls back without CompressionStream',
    async () => {
    vi.stubGlobal('CompressionStream', undefined)
    vi.stubGlobal('DecompressionStream', undefined)
    const encoded = await encodeProjectToFragment(project(), 'http://localhost')
    vi.unstubAllGlobals()
    expect(encoded.encoded).toMatch(/^(2|3|4|5)\./)
    expect((await decodeFragmentToProject(encoded.encoded)).ok).toBe(true)
  },
    60_000,
  )

  it('rejects corrupt deflate data', async () => {
    for (const bad of ['2.', '2.!!!', '2.________']) {
      expect(await decodeFragmentToProject(bad)).toMatchObject({ ok: false, code: 'decompress_failed' })
    }
  })

  it('stops decompressing oversized data', async () => {
    await expect(inflateFromUrl(await deflateToUrl('a'.repeat(100_000)), 1_000)).rejects.toBeInstanceOf(
      InflateLimitError,
    )
    const bomb = await deflateToUrl('a'.repeat(MAX_DECOMPRESSED_CHARS + 1))
    expect(bomb.length).toBeLessThan(MAX_ENCODED_CHARS)
    expect(await decodeFragmentToProject(bomb)).toMatchObject({ ok: false, code: 'too_large' })
  })
})

describe('brotli links', () => {
  it('round-trips and beats deflate', async () => {
    expect(supportsBrotli()).toBe(true)
    const p = project()
    const json = canonicalJsonString(buildSharePayload(p))
    const encoded = await encodeProjectToFragment(p, 'http://localhost')
    const deflated = await deflateToUrl(json)
    expect(encoded.encodedLength).toBeLessThan(deflated.length)

    const decoded = await decodeFragmentToProject(encoded.encoded)
    if (!decoded.ok) throw new Error(decoded.message)
    for (const f of p.files) {
      const match = decoded.project.files.find(
        (x) => x.language === f.language && x.filename === f.filename,
      )
      expect(match?.translations).toEqual(f.translations)
    }
  })

  it('rejects corrupt brotli data', async () => {
    for (const bad of ['3.', '3.!!!', '3.________']) {
      expect(await decodeFragmentToProject(bad)).toMatchObject({ ok: false, code: 'decompress_failed' })
    }
  })

  it('stops decompressing oversized brotli data', async () => {
    await expect(
      inflateBrotliFromUrl(await brotliToUrl('a'.repeat(100_000)), 1_000),
    ).rejects.toBeInstanceOf(InflateLimitError)
    const bomb = await brotliToUrl('a'.repeat(MAX_DECOMPRESSED_CHARS + 1))
    expect(bomb.length).toBeLessThan(MAX_ENCODED_CHARS)
    expect(await decodeFragmentToProject(bomb)).toMatchObject({ ok: false, code: 'too_large' })
  })
})

describe('json-url lzma links', () => {
  it('round-trips through the share codec', async () => {
    const p = project()
    const json = canonicalJsonString(buildSharePayload(p))
    const encoded = await encodeProjectToFragment(p, 'http://localhost')
    const lzma = await lzmaToUrl(json)
    expect((await decodeFragmentToProject(lzma)).ok).toBe(true)
    expect(encoded.encodedLength).toBeLessThanOrEqual(lzma.length)

    const decoded = await decodeFragmentToProject(encoded.encoded)
    if (!decoded.ok) throw new Error(decoded.message)
    expect(decoded.project.files).toHaveLength(p.files.length)
  })

  it('rejects corrupt lzma payloads', async () => {
    for (const bad of ['4.', '4.!!!']) {
      expect(await decodeFragmentToProject(bad)).toMatchObject({ ok: false, code: 'decompress_failed' })
    }
  })

  it('honors inflate limits', async () => {
    const padded = canonicalJsonString(buildSharePayload(project({ pad: 'a'.repeat(50_000) })))
    await expect(inflateLzmaFromUrl(await lzmaToUrl(padded), 1_000)).rejects.toBeInstanceOf(InflateLimitError)
  })
})

describe('jsoncrush links', () => {
  it('round-trips small payloads', async () => {
    const p = project()
    const json = canonicalJsonString(buildSharePayload(p))
    const crushed = crushToUrl(json)
    expect(crushed.startsWith(CRUSH_PREFIX)).toBe(true)
    expect(uncrushFromUrl(crushed, json.length + 1)).toBe(json)
    expect((await decodeFragmentToProject(crushed)).ok).toBe(true)
  })

  it('rejects corrupt crush payloads', async () => {
    const bad = await decodeFragmentToProject('5.!!!')
    expect(bad.ok).toBe(false)
    if (!bad.ok) expect(['decompress_failed', 'parse_failed']).toContain(bad.code)
  })
})

describe('share files', () => {
  it('round-trips the project unchanged', async () => {
    const { p, filename, text } = await shareText()
    expect(filename).toBe('Big_ project.localize.json')
    const result = await detectShareFile(new File([text], filename))
    expect(result?.ok).toBe(true)
    if (result?.ok) {
      for (const f of p.files) {
        const match = result.project.files.find(
          (x) => x.language === f.language && x.filename === f.filename,
        )
        expect(match?.translations).toEqual(f.translations)
      }
    }
  })

  it('recognizes renamed files and ignores ordinary ones', async () => {
    const { text } = await shareText()
    expect((await detectShareFile(new File([text], 'renamed.json')))?.ok).toBe(true)
    expect(await detectShareFile(new File(['{"format":"translation-project"}'], 'en.json'))).toBeNull()
    expect(await detectShareFile(new File(['{nope'], 'en.json'))).toBeNull()
    expect(await findShareFile([{ file: new File([text], 'a.json'), path: 'dir/a.json' }])).toBeNull()
    expect(await readShareFile(new File(['{"a":"b"}'], 'en.json'))).toMatchObject({ code: 'schema_invalid' })
  })

  it('reports damaged files', async () => {
    const { text } = await shareText()
    expect(await detectShareFile(new File([text.slice(0, 200)], 'cut.json'))).toMatchObject({ code: 'parse_failed' })
    const tampered = text.replace('Hallo', 'Hacked')
    expect(await readShareFile(new File([tampered], 't.json'))).toMatchObject({ code: 'checksum_mismatch' })
  })

  it('enforces the size limit', async () => {
    const { text } = await shareText()
    const big = new File([text], 'big.json')
    Object.defineProperty(big, 'size', { value: MAX_SHARE_FILE_BYTES + 1 })
    expect(await readShareFile(big)).toMatchObject({ code: 'too_large' })
    expect(await detectShareFile(big)).toMatchObject({ code: 'too_large' })
    const huge = project({ blob: 'x'.repeat(MAX_SHARE_FILE_BYTES) })
    expect(await createShareFile(huge)).toMatchObject({ code: 'too_large' })
  })
})
