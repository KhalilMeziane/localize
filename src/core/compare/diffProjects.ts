import type { KeyPath } from '@/core/key-path/types'
import { comparePaths, pathToString } from '@/core/key-path/types'
import {
  collectLeafPaths,
  getValueAtPath,
  valueToEditableString,
} from '@/core/key-path/tree'
import type { TranslationFile, TranslationProject } from '@/core/models/translation'

export type ChangeKind = 'added' | 'removed' | 'modified' | 'unchanged' | 'missing'

export interface CellChange {
  kind: ChangeKind
  before?: string
  after?: string
}

export interface KeyDiffRow {
  path: KeyPath
  displayKey: string
  perFile: Record<string, CellChange>
}

export interface ProjectDiff {
  rows: KeyDiffRow[]
  fileLabels: { id: string; language: string }[]
}

function unionPathsFromProjects(a: TranslationProject, b: TranslationProject): KeyPath[] {
  const map = new Map<string, KeyPath>()
  for (const file of [...a.files, ...b.files]) {
    for (const p of collectLeafPaths(file.translations)) {
      map.set(p.join('\0'), p)
    }
  }
  return [...map.values()].sort(comparePaths)
}

function findFile(project: TranslationProject, language: string, filename: string): TranslationFile | undefined {
  return project.files.find((f) => f.language === language && f.filename === filename)
}

function filesByLanguage(project: TranslationProject): Map<string, TranslationFile> {
  const m = new Map<string, TranslationFile>()
  for (const f of project.files) {
    m.set(f.language, f)
  }
  return m
}

export function diffProjects(base: TranslationProject, other: TranslationProject): ProjectDiff {
  const paths = unionPathsFromProjects(base, other)
  const baseFiles = filesByLanguage(base)
  const otherFiles = filesByLanguage(other)
  const languages = new Set([...baseFiles.keys(), ...otherFiles.keys()])
  const fileLabels = [...languages].sort().map((language) => ({
    id: language,
    language,
  }))

  const rows: KeyDiffRow[] = paths.map((path) => {
    const perFile: Record<string, CellChange> = {}
    for (const language of languages) {
      const fBase = baseFiles.get(language)
      const fOther = otherFiles.get(language)
      const vBase = fBase ? getValueAtPath(fBase.translations, path) : undefined
      const vOther = fOther ? getValueAtPath(fOther.translations, path) : undefined

      if (vBase === undefined && vOther === undefined) continue
      if (vBase === undefined && vOther !== undefined) {
        perFile[language] = {
          kind: 'added',
          after: valueToEditableString(vOther),
        }
      } else if (vBase !== undefined && vOther === undefined) {
        perFile[language] = {
          kind: 'removed',
          before: valueToEditableString(vBase),
        }
      } else {
        const sBase = valueToEditableString(vBase)
        const sOther = valueToEditableString(vOther)
        if (sBase === sOther) {
          perFile[language] = { kind: 'unchanged', before: sBase, after: sOther }
        } else {
          perFile[language] = { kind: 'modified', before: sBase, after: sOther }
        }
      }
    }
    return { path, displayKey: pathToString(path), perFile }
  })

  return { rows, fileLabels }
}

export function diffSnapshotsSameStructure(
  base: TranslationProject,
  other: TranslationProject,
): ProjectDiff {
  return diffProjects(base, other)
}

void findFile