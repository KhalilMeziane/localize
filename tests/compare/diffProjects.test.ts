import { describe, expect, it } from 'vitest'
import { diffProjects } from '@/core/compare/diffProjects'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'

describe('diffProjects', () => {
  it('detects modified values', () => {
    const a = createProject(
      'A',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"k":"one"}' }),
      ]),
    )
    const b = createProject(
      'B',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"k":"two"}' }),
      ]),
    )
    const diff = diffProjects(a, b)
    const row = diff.rows.find((r) => r.displayKey === 'k')
    expect(row?.perFile.en?.kind).toBe('modified')
  })
})