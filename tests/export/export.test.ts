import { describe, expect, it } from 'vitest'
import { getAdapter } from '@/core/adapters'
import { serializeTranslationFile } from '@/core/export/exportFile'
import { parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'

describe('export', () => {
  it('preserves JSON format', () => {
    const [file] = previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: '{"nested":{"x":"y"}}' }),
    ])
    const text = serializeTranslationFile(file!)
    const parsed = getAdapter('json').parse(text)
    expect(getAdapter('json').validate(parsed).ok).toBe(true)
  })

  it('preserves YAML format', () => {
    const [file] = previewsToTranslationFiles([
      parseFileContent({ filename: 'fr.yaml', text: 'hello: "Bonjour"\n' }),
    ])
    const text = serializeTranslationFile(file!)
    expect(text).toContain('hello')
  })
})