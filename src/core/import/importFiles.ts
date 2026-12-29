import { nanoid } from 'nanoid'
import { formatFromFilename, getAdapter } from '@/core/adapters'
import { collectLeafPaths, getValueAtPath } from '@/core/key-path/tree'
import type { FileFormat, TranslationFile, TranslationProject } from '@/core/models/translation'
import { PROJECT_SCHEMA_VERSION } from '@/core/models/translation'
import { detectLanguageFromFilename, languageFromFolderName, splitPath } from './detectLanguage'

export interface ParsedFilePreview {
  id: string
  filename: string
  language: string
  format: FileFormat
  keyCount: number
  errors: string[]
  translations?: Record<string, unknown>
}

export interface ImportFileInput {
  filename: string
  text: string
  language?: string
}

/** A file chosen by the user. `path` includes the selected root folder when it came from a folder. */
export interface SourceFile {
  file: File
  path?: string
}

export function parseFileContent(input: ImportFileInput): ParsedFilePreview {
  const format = formatFromFilename(input.filename)
  if (!format) {
    return {
      id: nanoid(),
      filename: input.filename,
      language: input.language ?? detectLanguageFromFilename(input.filename),
      format: 'json',
      keyCount: 0,
      errors: ['Unsupported file extension. Use .json, .yaml, or .yml'],
    }
  }

  const adapter = getAdapter(format)
  const language = input.language ?? detectLanguageFromFilename(input.filename)

  try {
    const raw = adapter.parse(input.text)
    const validated = adapter.validate(raw)
    if (!validated.ok) {
      return {
        id: nanoid(),
        filename: input.filename,
        language,
        format,
        keyCount: 0,
        errors: validated.errors,
      }
    }
    const keyCount = collectLeafPaths(validated.data).length
    return {
      id: nanoid(),
      filename: input.filename,
      language,
      format,
      keyCount,
      errors: [],
      translations: validated.data,
    }
  } catch (e) {
    const message = e instanceof Error ? e.message : 'Parse error'
    return {
      id: nanoid(),
      filename: input.filename,
      language,
      format,
      keyCount: 0,
      errors: [message],
    }
  }
}

export function isValidPreview(p: ParsedFilePreview): boolean {
  return p.errors.length === 0 && !!p.translations
}

export function previewsToTranslationFiles(previews: ParsedFilePreview[]): TranslationFile[] {
  return previews
    .filter(isValidPreview)
    .map((p) => ({
      id: p.id,
      language: p.language.trim(),
      filename: p.filename,
      format: p.format,
      translations: structuredClone(p.translations!),
    }))
}

export function createProject(
  name: string,
  files: TranslationFile[],
): TranslationProject {
  return {
    id: nanoid(),
    name,
    files,
    schemaVersion: PROJECT_SCHEMA_VERSION,
  }
}

/**
 * True when the path alone tells files apart. A bare generic name such as
 * `translations.json` can belong to several languages.
 */
export function hasDistinctPath(filename: string): boolean {
  return splitPath(filename).length > 1 || detectLanguageFromFilename(filename) !== ''
}

type FileIdentity = Pick<TranslationFile, 'filename' | 'language'>

function sameLanguage(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}

export function filesConflict(a: FileIdentity, b: FileIdentity): boolean {
  if (a.filename !== b.filename) return false
  return hasDistinctPath(a.filename) || sameLanguage(a.language, b.language)
}

export type LanguageIssue = 'missing' | 'duplicate'

/** Checks that every valid preview has a language that doesn't clash with another file. */
export function findLanguageIssues(
  previews: ParsedFilePreview[],
  existing: FileIdentity[] = [],
): Map<string, LanguageIssue> {
  const issues = new Map<string, LanguageIssue>()
  const valid = previews.filter(isValidPreview)
  for (const p of valid) {
    if (!p.language.trim()) {
      issues.set(p.id, 'missing')
      continue
    }
    const clash =
      existing.some((f) => filesConflict(f, p)) ||
      valid.some((o) => o.id !== p.id && o.filename === p.filename && sameLanguage(o.language, p.language))
    if (clash) issues.set(p.id, 'duplicate')
  }
  return issues
}

/** Adds newly parsed files to the upload list, keeping same-named files that may be different languages. */
export function mergePreviews(prev: ParsedFilePreview[], next: ParsedFilePreview[]): ParsedFilePreview[] {
  const merged = [...prev]
  for (const p of next) {
    const index = merged.findIndex(
      (x) =>
        x.filename === p.filename &&
        (hasDistinctPath(p.filename) ||
          (JSON.stringify(x.translations) === JSON.stringify(p.translations) &&
            x.errors.join() === p.errors.join())),
    )
    if (index === -1) merged.push(p)
    else if (hasDistinctPath(p.filename)) merged[index] = p
  }
  return merged
}

/** A few translated strings, so users can recognize a file's language. */
export function sampleTranslations(translations: Record<string, unknown> | undefined, limit = 3): string[] {
  if (!translations) return []
  const samples: string[] = []
  for (const path of collectLeafPaths(translations)) {
    const value = getValueAtPath(translations, path)
    if (typeof value === 'string' && /\p{L}/u.test(value)) {
      const text = value.trim().replace(/\s+/g, ' ')
      samples.push(text.length > 40 ? `${text.slice(0, 40)}…` : text)
      if (samples.length === limit) break
    }
  }
  return samples
}

export function mergeFilesIntoProject(
  project: TranslationProject,
  newFiles: TranslationFile[],
): { project: TranslationProject; conflicts: string[] } {
  const conflicts: string[] = []
  const merged = [...project.files]
  for (const file of newFiles) {
    if (merged.some((f) => filesConflict(f, file))) {
      conflicts.push(`File "${file.filename}" already exists in the project`)
      continue
    }
    merged.push(file)
  }
  return {
    project: { ...project, files: merged },
    conflicts,
  }
}

const IGNORED_FOLDERS = new Set(['node_modules', '__MACOSX'])
const IGNORED_FILES = /^(package(-lock)?\.json|[jt]sconfig(\..+)?\.json|composer\.json|pnpm-(lock|workspace)\.yaml)$/i

export function isIgnoredFolder(name: string): boolean {
  return name.startsWith('.') || IGNORED_FOLDERS.has(name)
}

function isImportableInFolder(segments: string[]): boolean {
  const name = segments[segments.length - 1] ?? ''
  if (!formatFromFilename(name) || name.startsWith('.') || IGNORED_FILES.test(name)) return false
  return !segments.slice(1, -1).some(isIgnoredFolder)
}

export function sourcesFromFileList(fileList: FileList | File[]): SourceFile[] {
  return [...fileList].map((file) => ({ file, path: file.webkitRelativePath || undefined }))
}

export async function readFilesAsText(fileList: (File | SourceFile)[]): Promise<ImportFileInput[]> {
  const sources = fileList.map((f) => ('file' in f ? f : { file: f, path: f.webkitRelativePath || undefined }))
  const folderFiles = sources
    .filter((s) => s.path)
    .map((s) => ({ file: s.file, segments: splitPath(s.path!) }))
    .filter((s) => isImportableInFolder(s.segments))
    .sort((a, b) => a.segments.join('/').localeCompare(b.segments.join('/')))

  const roots = new Set(folderFiles.map((s) => s.segments[0]))
  const onlyRoot = roots.size === 1 ? [...roots][0]! : null
  const stripRoot = onlyRoot !== null && !languageFromFolderName(onlyRoot)

  const results: ImportFileInput[] = []
  for (const s of sources) {
    if (!s.path) results.push({ filename: s.file.name, text: await s.file.text() })
  }
  for (const { file, segments } of folderFiles) {
    results.push({
      filename: (stripRoot ? segments.slice(1) : segments).join('/'),
      text: await file.text(),
      language: detectLanguageFromFilename(segments.join('/')),
    })
  }
  return results
}
