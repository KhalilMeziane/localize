import { describe, expect, it } from 'vitest'
import { sliceProject } from '@/core/url-codec/shareSlice'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { canonicalJsonString } from '@/core/url-codec/canonical'
import {
  buildSharePayload,
  decodeFragmentToProject,
  encodeProjectToFragment,
} from '@/core/url-codec/codec'
import {
  compactToSharePayloadV2,
  expandSharePayloadV2,
  isMatrixGroup,
} from '@/core/url-codec/sharePayloadV2'

function multiLocaleProject() {
  const keys = Object.fromEntries(
    Array.from({ length: 40 }, (_, i) => [`key_${i}`, `Value ${i}`]),
  )
  const locales = ['en', 'de', 'fr']
  return createProject(
    'V2 test',
    previewsToTranslationFiles(
      locales.map((lang) =>
        parseFileContent({ filename: `${lang}/app.json`, text: JSON.stringify(keys) }),
      ),
    ),
  )
}

function largeMultiLocale() {
  const keys = Object.fromEntries(
    Array.from({ length: 120 }, (_, i) => [`key_${i}`, `Value ${i} with padding text.`]),
  )
  const locales = ['en', 'de', 'fr', 'es', 'it']
  return createProject(
    'Large v2',
    previewsToTranslationFiles(
      locales.map((lang) =>
        parseFileContent({ filename: `${lang}/messages.json`, text: JSON.stringify(keys) }),
      ),
    ),
  )
}

describe('share payload v2', () => {
  it('round-trips through expand', () => {
    const project = multiLocaleProject()
    const v2 = compactToSharePayloadV2(project)
    expect(v2.version).toBe(2)
    expect(v2.groups[0]).toMatchObject({ filename: 'app.json', format: 'json' })
    expect(isMatrixGroup(v2.groups[0]!)).toBe(true)
    const expanded = expandSharePayloadV2(v2)
    expect(expanded.name).toBe(project.name)
    expect(expanded.files).toHaveLength(3)
    for (const lang of ['en', 'de', 'fr']) {
      const orig = project.files.find((f) => f.language === lang)!
      const got = expanded.files.find((f) => f.language === lang)!
      expect(got.translations).toEqual(orig.translations)
    }
  })

  it('round-trips through URL codec', async () => {
    const project = multiLocaleProject()
    const encoded = await encodeProjectToFragment(project, 'http://localhost')
    const restored = await decodeFragmentToProject(encoded.encoded)
    expect(restored.ok).toBe(true)
    if (restored.ok) {
      expect(restored.project.files).toHaveLength(3)
      for (const file of project.files) {
        const r = restored.project.files.find((f) => f.language === file.language)!
        expect(r.translations).toEqual(file.translations)
      }
    }
  })

  it('prefers v2 when smaller than v1', async () => {
    const project = multiLocaleProject()
    const jsonV1 = canonicalJsonString(buildSharePayload(project))
    const jsonV2 = JSON.stringify(compactToSharePayloadV2(project))
    expect(jsonV2.length).toBeLessThan(jsonV1.length)
    const encoded = await encodeProjectToFragment(project, 'http://localhost')
    expect(encoded.payloadVersion).toBe(2)
  })

  it('handles Unicode RTL and empty string values', async () => {
    const project = createProject(
      'Unicode',
      previewsToTranslationFiles([
        parseFileContent({
          filename: 'ar.json',
          text: JSON.stringify({ greeting: 'مرحبا', empty: '' }),
        }),
        parseFileContent({
          filename: 'en.json',
          text: JSON.stringify({ greeting: 'Hello', empty: '' }),
        }),
      ]),
    )
    const encoded = await encodeProjectToFragment(project, 'http://localhost')
    const restored = await decodeFragmentToProject(encoded.encoded)
    expect(restored.ok).toBe(true)
    if (restored.ok) {
      const ar = restored.project.files.find((f) => f.language === 'ar')!
      expect(ar.translations).toEqual({ greeting: 'مرحبا', empty: '' })
    }
  })

  it('restores partial scope metadata', async () => {
    const project = multiLocaleProject()
    const en = project.files.find((f) => f.language === 'en')!
    const { project: sliced, scope } = sliceProject(project, {
      languageCodes: ['en'],
      fileIds: [en.id],
    })
    const encoded = await encodeProjectToFragment(sliced, 'http://localhost', { scope })
    const restored = await decodeFragmentToProject(encoded.encoded)
    expect(restored.ok).toBe(true)
    if (restored.ok) {
      expect(restored.scope).toEqual(scope)
      expect(restored.project.files).toHaveLength(1)
    }
  })

  it('reports smaller JSON on multi-locale fixture', () => {
    const project = largeMultiLocale()
    const v1 = canonicalJsonString(buildSharePayload(project)).length
    const v2 = JSON.stringify(compactToSharePayloadV2(project)).length
    expect(v2).toBeLessThan(v1)
  })
})