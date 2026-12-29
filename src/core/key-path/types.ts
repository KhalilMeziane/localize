/** Internal key representation — segments are literal object keys, not dot-split paths. */
export type KeyPath = readonly string[]

export function pathsEqual(a: KeyPath, b: KeyPath): boolean {
  if (a.length !== b.length) return false
  return a.every((seg, i) => seg === b[i])
}

export function pathToString(path: KeyPath): string {
  return path
    .map((seg) => (seg.includes('.') ? `"${seg.replace(/"/g, '\\"')}"` : seg))
    .join('.')
}

export function comparePaths(a: KeyPath, b: KeyPath): number {
  const len = Math.max(a.length, b.length)
  for (let i = 0; i < len; i++) {
    const sa = a[i] ?? ''
    const sb = b[i] ?? ''
    const c = sa.localeCompare(sb)
    if (c !== 0) return c
  }
  return a.length - b.length
}