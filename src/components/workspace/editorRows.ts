import type { KeyPath } from '@/core/key-path/types'
import { pathToString } from '@/core/key-path/types'
import {
  getValueAtPath,
  isMissingValue,
  unionKeyPaths,
  valueToEditableString,
} from '@/core/key-path/tree'
import type { TranslationProject } from '@/core/models/translation'
import { getBaselineCellValue } from '@/store/projectStore'

export interface EditorRow {
  path: KeyPath
  displayKey: string
  namespaceDepth: number
}

export function buildEditorRows(project: TranslationProject): EditorRow[] {
  const paths = unionKeyPaths(project.files.map((f) => f.translations))
  return paths.map((path) => {
    const depth = Math.max(0, path.length - 1)
    return {
      path,
      displayKey: pathToString(path),
      namespaceDepth: depth,
    }
  })
}

export interface EditorFilters {
  keyQuery: string
  valueQuery: string
  missingOnly: boolean
  modifiedOnly: boolean
  languageFilter: string | null
}

export function filterLeafPaths(
  paths: KeyPath[],
  project: TranslationProject,
  baseline: TranslationProject | null,
  filters: EditorFilters,
): KeyPath[] {
  const keyQ = filters.keyQuery.trim().toLowerCase()
  const valQ = filters.valueQuery.trim().toLowerCase()

  return paths.filter((path) => {
    const displayKey = pathToString(path)
    if (keyQ && !displayKey.toLowerCase().includes(keyQ)) return false

    if (valQ) {
      const match = project.files.some((file) => {
        if (filters.languageFilter && file.language !== filters.languageFilter) return false
        const v = valueToEditableString(getValueAtPath(file.translations, path))
        return v.toLowerCase().includes(valQ)
      })
      if (!match) return false
    }

    if (filters.missingOnly) {
      const hasMissing = project.files.some((file) => {
        if (filters.languageFilter && file.language !== filters.languageFilter) return false
        const v = getValueAtPath(file.translations, path)
        return v === undefined || isMissingValue(v)
      })
      if (!hasMissing) return false
    }

    if (filters.modifiedOnly && baseline) {
      const modified = project.files.some((file) => {
        if (filters.languageFilter && file.language !== filters.languageFilter) return false
        const current = valueToEditableString(getValueAtPath(file.translations, path))
        const base = getBaselineCellValue(baseline, file.id, path)
        return current !== base
      })
      if (!modified) return false
    }

    return true
  })
}

export function filterRows(
  rows: EditorRow[],
  project: TranslationProject,
  baseline: TranslationProject | null,
  filters: EditorFilters,
): EditorRow[] {
  const paths = filterLeafPaths(
    rows.map((r) => r.path),
    project,
    baseline,
    filters,
  )
  const set = new Set(paths.map((p) => p.join('\0')))
  return rows.filter((r) => set.has(r.path.join('\0')))
}

export function rowHasModified(
  path: KeyPath,
  project: TranslationProject,
  baseline: TranslationProject | null,
  fileId: string,
): boolean {
  if (!baseline) return false
  const current = valueToEditableString(
    getValueAtPath(
      project.files.find((f) => f.id === fileId)?.translations ?? {},
      path,
    ),
  )
  const base = getBaselineCellValue(baseline, fileId, path)
  return current !== base
}