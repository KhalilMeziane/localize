import { comparePaths, type KeyPath } from './types'

export type LeafValue = string | number | boolean | null

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** Collect all leaf paths (string leaves and scalar leaves). Nested objects are expanded. */
export function collectLeafPaths(root: Record<string, unknown>, prefix: KeyPath = []): KeyPath[] {
  const paths: KeyPath[] = []
  const keys = Object.keys(root).sort((a, b) => a.localeCompare(b))
  for (const key of keys) {
    const path = [...prefix, key]
    const value = root[key]
    if (isPlainObject(value)) {
      paths.push(...collectLeafPaths(value, path))
    } else if (Array.isArray(value)) {
      paths.push(path)
    } else {
      paths.push(path)
    }
  }
  return paths
}

export function unionKeyPaths(files: Record<string, unknown>[]): KeyPath[] {
  const seen = new Map<string, KeyPath>()
  for (const file of files) {
    for (const path of collectLeafPaths(file)) {
      seen.set(path.join('\0'), path)
    }
  }
  return [...seen.values()].sort(comparePaths)
}

export function getValueAtPath(root: Record<string, unknown>, path: KeyPath): unknown {
  let current: unknown = root
  for (const segment of path) {
    if (!isPlainObject(current)) return undefined
    current = current[segment]
  }
  return current
}

export function setValueAtPath(root: Record<string, unknown>, path: KeyPath, value: unknown): void {
  if (path.length === 0) return
  let current = root
  for (let i = 0; i < path.length - 1; i++) {
    const segment = path[i]!
    const next = current[segment]
    if (!isPlainObject(next)) {
      current[segment] = {}
    }
    current = current[segment] as Record<string, unknown>
  }
  current[path[path.length - 1]!] = value
}

export function deleteAtPath(root: Record<string, unknown>, path: KeyPath): void {
  if (path.length === 0) return
  if (path.length === 1) {
    delete root[path[0]!]
    return
  }
  let current: Record<string, unknown> | undefined = root
  for (let i = 0; i < path.length - 1; i++) {
    if (!isPlainObject(current)) return
    current = current[path[i]!] as Record<string, unknown> | undefined
  }
  if (isPlainObject(current)) {
    delete current[path[path.length - 1]!]
    pruneEmptyParents(root, path)
  }
}

function pruneEmptyParents(root: Record<string, unknown>, path: KeyPath): void {
  if (path.length <= 1) return
  let current: Record<string, unknown> = root
  const stack: { parent: Record<string, unknown>; key: string }[] = []
  for (let i = 0; i < path.length - 1; i++) {
    const key = path[i]!
    stack.push({ parent: current, key })
    const next = current[key]
    if (!isPlainObject(next)) return
    current = next
  }
  while (stack.length > 0) {
    const { parent, key } = stack.pop()!
    const node = parent[key]
    if (isPlainObject(node) && Object.keys(node).length === 0) {
      delete parent[key]
    } else {
      break
    }
  }
}

export function valueToEditableString(value: unknown): string {
  if (value === undefined || value === null) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') return String(value)
  try {
    return JSON.stringify(value)
  } catch {
    return ''
  }
}

export function parseEditableValue(
  text: string,
  previous: unknown,
): string | number | boolean | null | unknown[] | Record<string, unknown> {
  if (typeof previous === 'string' || previous === undefined) {
    return text
  }
  if (typeof previous === 'number') {
    const n = Number(text)
    return Number.isNaN(n) ? text : n
  }
  if (typeof previous === 'boolean') {
    if (text === 'true') return true
    if (text === 'false') return false
    return text
  }
  if (previous === null && text === '') return null
  try {
    return JSON.parse(text) as string | number | boolean | null | unknown[] | Record<string, unknown>
  } catch {
    return text
  }
}

export function isMissingValue(value: unknown): boolean {
  if (value === undefined) return true
  if (value === null) return false
  if (typeof value === 'string') return value.trim() === ''
  return false
}