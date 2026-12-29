import { describe, expect, it } from 'vitest'
import { pathToString } from '@/core/key-path/types'
import {
  collectLeafPaths,
  deleteAtPath,
  getValueAtPath,
  setValueAtPath,
  unionKeyPaths,
} from '@/core/key-path/tree'

describe('key-path tree', () => {
  const en = { auth: { login: 'Login' }, 'weird.key': { inner: 'x' } }
  const de = { auth: { login: 'Anmelden' } }

  it('unions asymmetric keys', () => {
    const paths = unionKeyPaths([en, de])
    expect(paths.length).toBeGreaterThanOrEqual(2)
  })

  it('displays dots in segment names', () => {
    expect(pathToString(['weird.key', 'inner'])).toContain('"weird.key"')
  })

  it('sets and deletes nested values', () => {
    const root: Record<string, unknown> = {}
    setValueAtPath(root, ['a', 'b'], 'v')
    expect(getValueAtPath(root, ['a', 'b'])).toBe('v')
    deleteAtPath(root, ['a', 'b'])
    expect(collectLeafPaths(root as Record<string, unknown>)).toHaveLength(0)
  })
})