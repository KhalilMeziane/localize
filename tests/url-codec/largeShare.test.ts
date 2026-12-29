import { compressToEncodedURIComponent } from 'lz-string'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { canonicalJsonString } from '@/core/url-codec/canonical'
import { buildSharePayload, decodeFragmentToProject, encodeProjectToFragment } from '@/core/url-codec/codec'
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
  it('round-trips and beats lz-string', async () => {
    const p = project()
    const encoded = await encodeProjectToFragment(p, 'http://localhost')
    expect(encoded.encoded.startsWith(DEFLATE_PREFIX)).toBe(true)
    expect(encoded.encoded).toMatch(/^2\.[A-Za-z0-9_-]+$/)
    const legacy = compressToEncodedURIComponent(canonicalJsonString(buildSharePayload(p)))
    expect(encoded.encodedLength).toBeLessThan(legacy.length)

    const decoded = await decodeFragmentToProject(encoded.encoded)
    if (!decoded.ok) throw new Error(decoded.message)
    for (const f of p.files) {
      expect(decoded.project.files.find((x) => x.id === f.id)?.translations).toEqual(f.translations)
    }
  })

  it('still opens lz-string links and falls back without CompressionStream', async () => {
    vi.stubGlobal('CompressionStream', undefined)
    const encoded = await encodeProjectToFragment(project(), 'http://localhost')
    vi.unstubAllGlobals()
    expect(encoded.encoded.startsWith(DEFLATE_PREFIX)).toBe(false)
    expect((await decodeFragmentToProject(encoded.encoded)).ok).toBe(true)
  })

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

describe('share files', () => {
  it('round-trips the project unchanged', async () => {
    const { p, filename, text } = await shareText()
    expect(filename).toBe('Big_ project.localize.json')
    const result = await detectShareFile(new File([text], filename))
    expect(result).toMatchObject({ ok: true, project: p })
    if (result?.ok) expect(result.project.files.map((f) => f.id)).toEqual(p.files.map((f) => f.id))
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
