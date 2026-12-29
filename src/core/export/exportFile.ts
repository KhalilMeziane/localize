import { getAdapter } from '@/core/adapters'
import { baseName, detectLanguageFromFilename, splitPath } from '@/core/import/detectLanguage'
import type { TranslationFile } from '@/core/models/translation'

export function serializeTranslationFile(
  file: TranslationFile,
  formatOverride?: 'json' | 'yaml',
): string {
  const format = formatOverride ?? file.format
  const adapter = getAdapter(format)
  return adapter.serialize(file.translations, { pretty: true })
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

/** Browsers drop folders from download names, so generic names get the language as a prefix. */
export function downloadNameFor(file: TranslationFile, siblings: TranslationFile[] = []): string {
  const name = baseName(file.filename)
  const language = file.language.trim().replace(/[<>:"/\\|?*]/g, '_')
  if (!language || detectLanguageFromFilename(name)) return name
  const inFolder = splitPath(file.filename).length > 1
  const shared = siblings.some((f) => f.id !== file.id && baseName(f.filename) === name)
  return inFolder || shared ? `${language}-${name}` : name
}

export function exportTranslationFile(
  file: TranslationFile,
  formatOverride?: 'json' | 'yaml',
  siblings: TranslationFile[] = [],
): void {
  const format = formatOverride ?? file.format
  const content = serializeTranslationFile(file, format)
  const mime = format === 'json' ? 'application/json' : 'application/x-yaml'
  let filename = downloadNameFor(file, siblings)
  if (formatOverride && formatOverride !== file.format) {
    const base = filename.replace(/\.(json|ya?ml)$/i, '')
    filename = `${base}.${format === 'json' ? 'json' : 'yaml'}`
  }
  downloadTextFile(filename, content, mime)
}