import type { FileFormat } from '@/core/models/translation'
import { jsonAdapter } from './json'
import type { FormatAdapter } from './types'
import { yamlAdapter } from './yaml'

const adapters: Record<FileFormat, FormatAdapter> = {
  json: jsonAdapter,
  yaml: yamlAdapter,
}

export function getAdapter(format: FileFormat): FormatAdapter {
  return adapters[format]
}

export function formatFromFilename(filename: string): FileFormat | null {
  const lower = filename.toLowerCase()
  if (lower.endsWith('.json')) return 'json'
  if (lower.endsWith('.yaml') || lower.endsWith('.yml')) return 'yaml'
  return null
}