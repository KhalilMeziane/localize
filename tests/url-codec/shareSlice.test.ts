import { describe, expect, it } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { defaultSelection, isFullSelection, sliceProject } from '@/core/url-codec/shareSlice'

function sample() {
  return createProject(
    'Slice test',
    previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: '{"a":1}' }),
      parseFileContent({ filename: 'de.json', text: '{"a":2}' }),
    ]),
  )
}

describe('shareSlice', () => {
  it('returns full project without scope when nothing excluded', () => {
    const project = sample()
    const sel = defaultSelection(project)
    const { project: sliced, scope } = sliceProject(project, sel)
    expect(scope).toBeUndefined()
    expect(sliced.files).toHaveLength(2)
    expect(isFullSelection(project, sel)).toBe(true)
  })

  it('slices files and records scope', () => {
    const project = sample()
    const enOnly = project.files.find((f) => f.language === 'en')!
    const { project: sliced, scope } = sliceProject(project, {
      languageCodes: ['en'],
      fileIds: [enOnly.id],
    })
    expect(sliced.files).toHaveLength(1)
    expect(sliced.files[0]?.language).toBe('en')
    expect(scope).toEqual({ languages: ['en'], filenames: ['en.json'] })
  })
})