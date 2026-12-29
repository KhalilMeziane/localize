import type { FormatAdapter } from './types'

export const jsonAdapter: FormatAdapter = {
  format: 'json',
  parse(text: string): unknown {
    return JSON.parse(text)
  },
  validate(root: unknown) {
    if (typeof root !== 'object' || root === null || Array.isArray(root)) {
      return { ok: false, errors: ['JSON root must be an object'] }
    }
    return { ok: true, data: root as Record<string, unknown> }
  },
  serialize(data: Record<string, unknown>, options?: { pretty?: boolean }) {
    return options?.pretty !== false
      ? JSON.stringify(data, null, 2)
      : JSON.stringify(data)
  },
}