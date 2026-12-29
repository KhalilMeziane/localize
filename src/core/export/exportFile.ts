import { getAdapter } from '@/core/adapters'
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

export function exportTranslationFile(
  file: TranslationFile,
  formatOverride?: 'json' | 'yaml',
): void {
  const format = formatOverride ?? file.format
  const content = serializeTranslationFile(file, format)
  const mime = format === 'json' ? 'application/json' : 'application/x-yaml'
  let filename = file.filename
  if (formatOverride && formatOverride !== file.format) {
    const base = file.filename.replace(/\.(json|ya?ml)$/i, '')
    filename = `${base}.${format === 'json' ? 'json' : 'yaml'}`
  }
  downloadTextFile(filename, content, mime)
}