import { describe, expect, it } from 'vitest'
import { buildTableTreeRows, collectNamespaceIds } from '@/components/workspace/keyTree'

describe('keyTree', () => {
  it('groups nested keys and keeps flat keys at root', () => {
    const paths = [
      ['home', 'body', 'title'],
      ['home', 'body', 'content'],
      ['word1'],
      ['word2'],
    ]
    const expanded = new Set(collectNamespaceIds(paths))
    const rows = buildTableTreeRows(paths, expanded)
    expect(rows.some((r) => r.kind === 'namespace' && r.segment === 'home')).toBe(true)
    expect(rows.filter((r) => r.kind === 'leaf' && r.label === 'word1')).toHaveLength(1)
    expect(rows.filter((r) => r.kind === 'leaf' && r.label === 'title')).toHaveLength(1)
  })

  it('hides children when namespace collapsed', () => {
    const paths = [['a', 'b', 'c']]
    const rows = buildTableTreeRows(paths, new Set())
    expect(rows.some((r) => r.kind === 'leaf')).toBe(false)
    expect(rows.some((r) => r.kind === 'namespace' && r.segment === 'a')).toBe(true)
  })
})