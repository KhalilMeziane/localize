import { describe, expect, it } from 'vitest'
import {
  createProject,
  mergeFilesIntoProject,
  parseFileContent,
  previewsToTranslationFiles,
} from '@/core/import/importFiles'
import { detectLanguageFromFilename } from '@/core/import/detectLanguage'

describe('detectLanguageFromFilename', () => {
  it('detects BCP 47 codes', () => {
    expect(detectLanguageFromFilename('en.json')).toBe('en')
    expect(detectLanguageFromFilename('pt-BR.yaml')).toBe('pt-BR')
    expect(detectLanguageFromFilename('zh-CN.json')).toBe('zh-CN')
  })
})

describe('importFiles', () => {
  it('imports mixed JSON and YAML', () => {
    const en = parseFileContent({
      filename: 'en.json',
      text: '{"common":{"save":"Save"}}',
    })
    const de = parseFileContent({
      filename: 'de.yaml',
      text: 'common:\n  save: Speichern\n',
    })
    expect(en.errors).toHaveLength(0)
    expect(de.errors).toHaveLength(0)
    const files = previewsToTranslationFiles([en, de])
    expect(files).toHaveLength(2)
    const project = createProject('Test', files)
    expect(project.files[0]?.format).toBe('json')
    expect(project.files[1]?.format).toBe('yaml')
  })

  it('reports invalid JSON', () => {
    const bad = parseFileContent({ filename: 'x.json', text: '{nope' })
    expect(bad.errors.length).toBeGreaterThan(0)
  })

  it('merges without overwriting', () => {
    const project = createProject('P', previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: '{}' }),
    ]))
    const extra = previewsToTranslationFiles([
      parseFileContent({ filename: 'de.json', text: '{}' }),
    ])
    const { project: merged, conflicts } = mergeFilesIntoProject(project, extra)
    expect(conflicts).toHaveLength(0)
    expect(merged.files).toHaveLength(2)
  })

  it('flags duplicate filenames', () => {
    const project = createProject('P', previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: '{}' }),
    ]))
    const dup = previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: '{"a":1}' }),
    ])
    const { conflicts } = mergeFilesIntoProject(project, dup)
    expect(conflicts.length).toBeGreaterThan(0)
  })
})