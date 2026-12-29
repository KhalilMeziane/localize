import { nanoid } from 'nanoid'
import { formatFromFilename, getAdapter } from '@/core/adapters'
import { collectLeafPaths } from '@/core/key-path/tree'
import type { FileFormat, TranslationFile, TranslationProject } from '@/core/models/translation'
import { PROJECT_SCHEMA_VERSION } from '@/core/models/translation'
import { detectLanguageFromFilename } from './detectLanguage'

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

export function previewsToTranslationFiles(previews: ParsedFilePreview[]): TranslationFile[] {
  return previews
    .filter((p) => p.errors.length === 0 && p.translations)
    .map((p) => ({
      id: p.id,
      language: p.language,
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

export function mergeFilesIntoProject(
  project: TranslationProject,
  newFiles: TranslationFile[],
): { project: TranslationProject; conflicts: string[] } {
  const conflicts: string[] = []
  const existingIds = new Set(project.files.map((f) => f.filename))
  const merged = [...project.files]
  for (const file of newFiles) {
    if (existingIds.has(file.filename)) {
      conflicts.push(`File "${file.filename}" already exists in the project`)
      continue
    }
    merged.push(file)
    existingIds.add(file.filename)
  }
  return {
    project: { ...project, files: merged },
    conflicts,
  }
}

export async function readFilesAsText(fileList: File[]): Promise<ImportFileInput[]> {
  const results: ImportFileInput[] = []
  for (const file of fileList) {
    const text = await file.text()
    results.push({ filename: file.name, text })
  }
  return results
}