import { describe, expect, it } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { encodeProjectToFragment } from '@/core/url-codec/codec'
import { buildShareUrlPath, FULL_URL_COPY_MAX } from '@/core/url-codec/limits'

function projectWithKeys(count: number) {
  const blob = Object.fromEntries(
    Array.from({ length: count }, (_, i) => [`k_${i}`, `Sentence number ${i} for length testing.`]),
  )
  return createProject(
    'Length',
    previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: JSON.stringify(blob) }),
    ]),
  )
}

const HASH_SUFFIX_LEN = '/workspace#data='.length

/** Pad origin host so full URL length matches target (encoded length held fixed). */
function originForEncodedLength(encodedLen: number, targetFullUrl: number): string {
  const originLen = targetFullUrl - HASH_SUFFIX_LEN - encodedLen
  expect(originLen).toBeGreaterThanOrEqual(8)
  return `https://${'x'.repeat(Math.max(0, originLen - 8))}`
}

describe('full URL length policy', () => {
  it(
    'sets copyAllowed at 2000 and 1999 boundaries',
    async () => {
    const project = projectWithKeys(30)
    const probe = await encodeProjectToFragment(project, 'http://localhost')
    const encodedLen = probe.encodedLength

    const at1999 = originForEncodedLength(encodedLen, 1999)
    expect(buildShareUrlPath(at1999, probe.encoded).length).toBe(1999)
    const r1999 = await encodeProjectToFragment(project, at1999)
    expect(r1999.copyAllowed).toBe(true)

    const at2000 = originForEncodedLength(encodedLen, 2000)
    expect(buildShareUrlPath(at2000, probe.encoded).length).toBe(2000)
    const r2000 = await encodeProjectToFragment(project, at2000)
    expect(r2000.copyAllowed).toBe(true)

    const at2001 = originForEncodedLength(encodedLen, 2001)
    expect(buildShareUrlPath(at2001, probe.encoded).length).toBe(2001)
    const r2001 = await encodeProjectToFragment(project, at2001)
    expect(r2001.copyAllowed).toBe(false)
    expect(r2001.urlPath.length).toBeGreaterThan(FULL_URL_COPY_MAX)
  },
    60_000,
  )
})