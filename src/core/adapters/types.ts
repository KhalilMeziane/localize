import type { FileFormat } from '@/core/models/translation'

export interface FormatAdapter {
  format: FileFormat
  parse(text: string): unknown
  validate(
    root: unknown,
  ): { ok: true; data: Record<string, unknown> } | { ok: false; errors: string[] }
  serialize(data: Record<string, unknown>, options?: { pretty?: boolean }): string
}