import { describe, expect, it } from 'vitest'
import { detectLanguageFromFilename } from '@/core/import/detectLanguage'
import { sourcesFromDrop } from '@/core/import/droppedFiles'
import {
  createProject,
  findLanguageIssues,
  mergeFilesIntoProject,
  mergePreviews,
  parseFileContent,
  previewsToTranslationFiles,
  readFilesAsText,
  sampleTranslations,
  type SourceFile,
} from '@/core/import/importFiles'
import { downloadNameFor } from '@/core/export/exportFile'
import { zipEntryPaths } from '@/core/export/exportProjectZip'
import { diffProjects } from '@/core/compare/diffProjects'
import { useProjectStore } from '@/store/projectStore'

function source(path: string, text = '{"hello":"Hi"}'): SourceFile {
  const file = new File([text], path.split('/').pop()!)
  Object.defineProperty(file, 'text', { value: async () => text })
  return { file, path }
}

const parse = (filename: string, text = '{"hello":"Hi"}', language?: string) =>
  parseFileContent({ filename, text, language })

describe('language detection', () => {
  it.each([
    ['de/translations.json', 'de'],
    ['locales/en/common.json', 'en'],
    ['locales/en/id.json', 'en'],
    ['locales/fr/pages/home.json', 'fr'],
    ['src/locales/es.json', 'es'],
    ['pt_BR.json', 'pt-BR'],
    ['zh-Hant-TW.json', 'zh-Hant-TW'],
    ['messages_it.json', 'it'],
    ['messages.pt-BR.json', 'pt-BR'],
    ['en.messages.json', 'en'],
    ['German/strings.json', 'de'],
    ['translations.json', ''],
    ['app.json', ''],
    ['src/common.json', ''],
    ['my-data.json', ''],
  ])('%s -> %s', (path, expected) => {
    expect(detectLanguageFromFilename(path)).toBe(expected)
  })
})

describe('folder import', () => {
  it('keeps language folders and skips unrelated files', async () => {
    const inputs = await readFilesAsText([
      source('locales/en/translations.json'),
      source('locales/de/translations.json'),
      source('locales/README.md'),
      source('locales/package.json'),
      source('locales/.git/x.json'),
      source('locales/node_modules/a/b.json'),
    ])
    expect(inputs.map((i) => [i.filename, i.language])).toEqual([
      ['de/translations.json', 'de'],
      ['en/translations.json', 'en'],
    ])
  })

  it('keeps the root folder when it names a language', async () => {
    const [input] = await readFilesAsText([source('de/translations.json')])
    expect(input).toMatchObject({ filename: 'de/translations.json', language: 'de' })
  })

  it('flattens a folder of per-language files', async () => {
    const inputs = await readFilesAsText([source('locales/en.json'), source('locales/fr.json')])
    expect(inputs.map((i) => i.filename)).toEqual(['en.json', 'fr.json'])
  })

  it('expands dropped folders across batches', async () => {
    const fileEntry = (name: string) => ({
      isDirectory: false,
      name,
      file: (ok: (f: File) => void) => ok(new File(['{}'], name)),
    })
    const dir = (name: string, batches: unknown[][]) => ({
      isDirectory: true,
      name,
      createReader: () => {
        const queue = [...batches, []]
        return { readEntries: (ok: (e: unknown[]) => void) => ok(queue.shift() ?? []) }
      },
    })
    const root = dir('locales', [[dir('en', [[fileEntry('t.json')]])], [dir('de', [[fileEntry('t.json')]])]])
    const data = { files: [], items: [{ kind: 'file', webkitGetAsEntry: () => root }] }
    const result = await sourcesFromDrop(data as unknown as DataTransfer)
    expect(result.hadFolder).toBe(true)
    expect(result.sources.map((s) => s.path)).toEqual(['locales/en/t.json', 'locales/de/t.json'])
  })
})

describe('same-named loose files', () => {
  const en = () => parse('translations.json', '{"hello":"Hello"}')
  const de = () => parse('translations.json', '{"hello":"Hallo"}')

  it('keeps both unless the content is identical', () => {
    expect(mergePreviews([en()], [de(), en()])).toHaveLength(2)
  })

  it('still replaces files identified by their path', () => {
    const merged = mergePreviews([parse('en.json')], [parse('en.json', '{"a":"b"}')])
    expect(merged).toHaveLength(1)
    expect(merged[0]!.translations).toEqual({ a: 'b' })
  })

  it('requires distinct languages', () => {
    const a = en()
    const b = de()
    expect([...findLanguageIssues([a, b]).values()]).toEqual(['missing', 'missing'])
    expect(findLanguageIssues([{ ...a, language: 'en' }, { ...b, language: 'EN' }]).size).toBe(2)
    expect(findLanguageIssues([{ ...a, language: 'en' }, { ...b, language: 'de' }]).size).toBe(0)
    expect(findLanguageIssues([{ ...b, language: 'en' }], [{ filename: a.filename, language: 'en' }]).size).toBe(1)
  })

  it('allows several files per language in different paths', () => {
    expect(findLanguageIssues([parse('en/a.json'), parse('en/b.json')]).size).toBe(0)
  })

  it('adds a same-named file with another language to a project', () => {
    const project = createProject('P', previewsToTranslationFiles([{ ...en(), language: 'en' }]))
    const extra = previewsToTranslationFiles([{ ...de(), language: 'de' }])
    expect(mergeFilesIntoProject(project, extra).conflicts).toHaveLength(0)
    useProjectStore.getState().setProject(project)
    useProjectStore.getState().appendFiles(extra)
    expect(useProjectStore.getState().project!.files).toHaveLength(2)
  })

  it('samples readable text', () => {
    expect(sampleTranslations({ a: 1, b: '', c: { d: 'Hallo' } })).toEqual(['Hallo'])
  })
})

describe('export and compare with folders', () => {
  it('builds unique, safe ZIP paths', () => {
    const files = previewsToTranslationFiles([
      parse('de/t.json'),
      parse('t.json', '{}', 'en'),
      parse('t.json', '{}', 'fr'),
      parse('../../x.json', '{}', 'es'),
    ])
    expect(zipEntryPaths(files)).toEqual(['de/t.json', 'en/t.json', 'fr/t.json', 'x.json'])
  })

  it('names single downloads', () => {
    const [folder, plain, a, b] = previewsToTranslationFiles([
      parse('de/t.json'),
      parse('en.json'),
      parse('m.json', '{}', 'fr'),
      parse('m.json', '{}', 'es'),
    ])
    expect(downloadNameFor(folder!)).toBe('de-t.json')
    expect(downloadNameFor(plain!)).toBe('en.json')
    expect(downloadNameFor(a!)).toBe('m.json')
    expect(downloadNameFor(a!, [a!, b!])).toBe('fr-m.json')
  })

  it('compares each file when a language has several', () => {
    const make = (v: string) =>
      createProject('P', previewsToTranslationFiles([parse('en/a.json', `{"k":"${v}"}`), parse('en/b.json', '{"k":"same"}')]))
    const row = diffProjects(make('one'), make('two')).rows[0]!
    expect(row.perFile['en · en/a.json']?.kind).toBe('modified')
    expect(row.perFile['en · en/b.json']?.kind).toBe('unchanged')
  })
})
