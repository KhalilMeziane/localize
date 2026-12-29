import { describe, expect, it } from 'vitest'
import { jsonAdapter } from '@/core/adapters/json'

describe('jsonAdapter', () => {
  it('parses valid nested JSON', () => {
    const root = jsonAdapter.parse('{"auth":{"login":"Login"}}')
    const v = jsonAdapter.validate(root)
    expect(v.ok).toBe(true)
    if (v.ok) expect(v.data.auth).toEqual({ login: 'Login' })
  })

  it('rejects non-object root', () => {
    const v = jsonAdapter.validate([])
    expect(v.ok).toBe(false)
  })

  it('preserves unicode', () => {
    const text = jsonAdapter.serialize({ greeting: 'مرحبا' })
    expect(text).toContain('مرحبا')
  })

  it('handles empty object', () => {
    const v = jsonAdapter.validate({})
    expect(v.ok).toBe(true)
  })
})