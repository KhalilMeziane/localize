import { describe, expect, it } from 'vitest'
import { createProject, previewsToTranslationFiles, parseFileContent } from '@/core/import/importFiles'
import { computeProjectStats } from '@/core/statistics/projectStats'

describe('projectStats', () => {
  it('counts missing across languages', () => {
    const files = previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: '{"a":"1","b":"2"}' }),
      parseFileContent({ filename: 'de.json', text: '{"a":"1"}' }),
    ])
    const stats = computeProjectStats(createProject('P', files))
    expect(stats.uniqueKeys).toBe(2)
    expect(stats.missingTranslations).toBeGreaterThan(0)
  })
})