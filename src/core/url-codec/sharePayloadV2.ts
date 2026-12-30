import { nanoid } from 'nanoid'
import { baseName } from '@/core/import/detectLanguage'
import { collectLeafPaths, getValueAtPath, setValueAtPath, unionKeyPaths } from '@/core/key-path/tree'
import { pathsEqual, type KeyPath } from '@/core/key-path/types'
import {
  PROJECT_SCHEMA_VERSION,
  type ShareScope,
  type TranslationFile,
  type TranslationProject,
} from '@/core/models/translation'

export interface SharePayloadV2Project {
  name: string
  schemaVersion: number
}

export interface ShareGroupMatrixV2 {
  filename: string
  format: 'json' | 'yaml'
  /** Full path per language when it differs (e.g. en/app.json). */
  paths?: Record<string, string>
  keys: KeyPath[]
  langs: Record<string, unknown[]>
}

export interface ShareGroupEntriesV2 {
  filename: string
  format: 'json' | 'yaml'
  entries: { language: string; translations: Record<string, unknown> }[]
}

export type ShareGroupV2 = ShareGroupMatrixV2 | ShareGroupEntriesV2

export function isMatrixGroup(group: ShareGroupV2): group is ShareGroupMatrixV2 {
  return 'keys' in group
}

export interface SharePayloadV2 {
  version: 2
  format: 'translation-project'
  project: SharePayloadV2Project
  scope?: ShareScope
  groups: ShareGroupV2[]
}

function groupKey(file: TranslationFile): string {
  return `${baseName(file.filename)}\0${file.format}`
}

function sameLeafSet(a: KeyPath[], b: KeyPath[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (!pathsEqual(a[i]!, b[i]!)) return false
  }
  return true
}

function filenamesVary(files: TranslationFile[]): boolean {
  const first = files[0]!.filename
  return files.some((f) => f.filename !== first)
}

function tryMatrixGroup(files: TranslationFile[]): ShareGroupMatrixV2 | null {
  if (files.length < 2) return null
  const union = unionKeyPaths(files.map((f) => f.translations))
  for (const file of files) {
    const paths = collectLeafPaths(file.translations)
    if (!sameLeafSet(paths, union)) return null
  }
  const langs: Record<string, unknown[]> = {}
  for (const file of files) {
    langs[file.language] = union.map((p) => getValueAtPath(file.translations, p))
  }
  const logical = baseName(files[0]!.filename)
  const paths = filenamesVary(files)
    ? Object.fromEntries(files.map((f) => [f.language, f.filename]))
    : undefined
  return {
    filename: logical,
    format: files[0]!.format,
    ...(paths ? { paths } : {}),
    keys: union.map((p) => [...p]),
    langs,
  }
}

export function compactToSharePayloadV2(
  project: TranslationProject,
  scope?: ShareScope,
): SharePayloadV2 {
  const byGroup = new Map<string, TranslationFile[]>()
  for (const file of project.files) {
    const key = groupKey(file)
    const list = byGroup.get(key) ?? []
    list.push(file)
    byGroup.set(key, list)
  }
  const groups: ShareGroupV2[] = []
  for (const files of byGroup.values()) {
    files.sort((a, b) => a.language.localeCompare(b.language))
    const matrix = tryMatrixGroup(files)
    if (matrix) {
      groups.push(matrix)
    } else {
      for (const file of files) {
        groups.push({
          filename: file.filename,
          format: file.format,
          entries: [{ language: file.language, translations: structuredClone(file.translations) }],
        })
      }
    }
  }
  groups.sort((a, b) => a.filename.localeCompare(b.filename) || a.format.localeCompare(b.format))
  return {
    version: 2,
    format: 'translation-project',
    project: { name: project.name, schemaVersion: project.schemaVersion },
    ...(scope ? { scope } : {}),
    groups,
  }
}

function resolveFilename(group: ShareGroupMatrixV2, language: string): string {
  return group.paths?.[language] ?? group.filename
}

function expandMatrixGroup(group: ShareGroupMatrixV2): TranslationFile[] {
  return Object.keys(group.langs)
    .sort((a, b) => a.localeCompare(b))
    .map((language) => {
      const values = group.langs[language]!
      const translations: Record<string, unknown> = {}
      for (let i = 0; i < group.keys.length; i++) {
        setValueAtPath(translations, group.keys[i]!, values[i])
      }
      return {
        id: nanoid(),
        language,
        filename: resolveFilename(group, language),
        format: group.format,
        translations,
      }
    })
}

function expandEntriesGroup(group: ShareGroupEntriesV2): TranslationFile[] {
  return group.entries.map((entry) => ({
    id: nanoid(),
    language: entry.language,
    filename: group.filename,
    format: group.format,
    translations: structuredClone(entry.translations),
  }))
}

export function expandSharePayloadV2(payload: SharePayloadV2): TranslationProject {
  const files: TranslationFile[] = []
  for (const group of payload.groups) {
    files.push(...(isMatrixGroup(group) ? expandMatrixGroup(group) : expandEntriesGroup(group)))
  }
  files.sort((a, b) => a.language.localeCompare(b.language) || a.filename.localeCompare(b.filename))
  return {
    id: nanoid(),
    name: payload.project.name,
    schemaVersion: payload.project.schemaVersion ?? PROJECT_SCHEMA_VERSION,
    files,
  }
}

export function canonicalSharePayloadV2String(payload: SharePayloadV2): string {
  return JSON.stringify(payload)
}