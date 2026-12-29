import type { KeyPath } from '@/core/key-path/types'
import { pathToString } from '@/core/key-path/types'

export function pathPrefixId(prefix: KeyPath): string {
  return prefix.join('\0')
}

interface TrieNode {
  children: Map<string, TrieNode>
  leafPath?: KeyPath
}

function insertPath(root: TrieNode, path: KeyPath): void {
  let node = root
  for (const segment of path) {
    if (!node.children.has(segment)) {
      node.children.set(segment, { children: new Map() })
    }
    node = node.children.get(segment)!
  }
  node.leafPath = path
}

/** Namespace prefix ids (every segment except the leaf segment of each path). */
export function collectNamespaceIds(paths: KeyPath[]): string[] {
  const ids = new Set<string>()
  for (const path of paths) {
    for (let i = 1; i < path.length; i++) {
      ids.add(pathPrefixId(path.slice(0, i)))
    }
  }
  return [...ids]
}

/** Prefix ids required to reveal the given leaf paths. */
export function collectAncestorNamespaceIds(paths: KeyPath[]): string[] {
  return collectNamespaceIds(paths)
}

export type TableTreeRow =
  | {
      kind: 'namespace'
      id: string
      segment: string
      depth: number
      pathPrefix: KeyPath
    }
  | {
      kind: 'leaf'
      id: string
      path: KeyPath
      displayKey: string
      label: string
      depth: number
    }

export function buildTableTreeRows(
  paths: KeyPath[],
  expanded: ReadonlySet<string>,
): TableTreeRow[] {
  const root: TrieNode = { children: new Map() }
  for (const path of paths) {
    insertPath(root, path)
  }

  const rows: TableTreeRow[] = []

  function walk(node: TrieNode, prefix: KeyPath, depth: number): void {
    const entries = [...node.children.entries()].sort((a, b) => a[0].localeCompare(b[0]))

    for (const [segment, child] of entries) {
      const pathPrefix = [...prefix, segment]
      const id = pathPrefixId(pathPrefix)
      const hasChildren = child.children.size > 0
      const isSingleSegmentLeaf = child.leafPath !== undefined && !hasChildren

      if (isSingleSegmentLeaf) {
        const path = child.leafPath!
        rows.push({
          kind: 'leaf',
          id: pathPrefixId(path),
          path,
          displayKey: pathToString(path),
          label: segment,
          depth,
        })
        continue
      }

      rows.push({
        kind: 'namespace',
        id,
        segment,
        depth,
        pathPrefix,
      })

      if (!expanded.has(id)) continue

      walk(child, pathPrefix, depth + 1)

      if (child.leafPath !== undefined && hasChildren) {
        rows.push({
          kind: 'leaf',
          id: `${id}\0__leaf__`,
          path: child.leafPath,
          displayKey: pathToString(child.leafPath),
          label: segment,
          depth: depth + 1,
        })
      }
    }
  }

  walk(root, [], 0)
  return rows
}