import { parse, stringify } from 'yaml'
import type { FormatAdapter } from './types'

export const yamlAdapter: FormatAdapter = {
  format: 'yaml',
  parse(text: string): unknown {
    return parse(text)
  },
  validate(root: unknown) {
    if (root === undefined || root === null) {
      return { ok: true, data: {} }
    }
    if (typeof root !== 'object' || Array.isArray(root)) {
      return { ok: false, errors: ['YAML root must be a mapping (object)'] }
    }
    return { ok: true, data: root as Record<string, unknown> }
  },
  serialize(data: Record<string, unknown>, options?: { pretty?: boolean }) {
    return stringify(data, {
      indent: options?.pretty !== false ? 2 : 0,
    })
  },
}