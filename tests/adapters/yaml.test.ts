import { describe, expect, it } from 'vitest'
import { yamlAdapter } from '@/core/adapters/yaml'

describe('yamlAdapter', () => {
  it('parses valid YAML', () => {
    const root = yamlAdapter.parse('auth:\n  login: Anmelden\n')
    const v = yamlAdapter.validate(root)
    expect(v.ok).toBe(true)
  })

  it('rejects array root', () => {
    const v = yamlAdapter.validate([1, 2])
    expect(v.ok).toBe(false)
  })

  it('handles empty document', () => {
    const v = yamlAdapter.validate(undefined)
    expect(v.ok).toBe(true)
  })

  it('round-trips nested unicode', () => {
    const data = { common: { save: 'حفظ' } }
    const text = yamlAdapter.serialize(data)
    const parsed = yamlAdapter.parse(text)
    const v = yamlAdapter.validate(parsed)
    expect(v.ok).toBe(true)
    if (v.ok) expect(v.data.common).toEqual({ save: 'حفظ' })
  })
})