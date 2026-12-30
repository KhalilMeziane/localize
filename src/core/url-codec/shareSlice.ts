import type { ShareScope, TranslationFile, TranslationProject } from '@/core/models/translation'

export interface ShareSelection {
  languageCodes: string[]
  fileIds: string[]
}

export interface SliceResult {
  project: TranslationProject
  scope?: ShareScope
}

export function isFullSelection(project: TranslationProject, selection: ShareSelection): boolean {
  const langs = new Set(project.files.map((f) => f.language))
  const selectedLangs = new Set(selection.languageCodes)
  if (selectedLangs.size !== langs.size) return false
  for (const l of langs) {
    if (!selectedLangs.has(l)) return false
  }
  if (selection.fileIds.length !== project.files.length) return false
  const ids = new Set(project.files.map((f) => f.id))
  for (const id of selection.fileIds) {
    if (!ids.has(id)) return false
  }
  return true
}

export function sliceProject(project: TranslationProject, selection: ShareSelection): SliceResult {
  const langSet = new Set(selection.languageCodes)
  const fileIdSet = new Set(selection.fileIds)
  const files = project.files.filter((f) => langSet.has(f.language) && fileIdSet.has(f.id))
  const sliced: TranslationProject = {
    ...project,
    files: files.map((f) => ({ ...f, translations: structuredClone(f.translations) })),
  }
  if (isFullSelection(project, selection)) {
    return { project: sliced }
  }
  const scope: ShareScope = {
    languages: [...new Set(files.map((f) => f.language))].sort((a, b) => a.localeCompare(b)),
    filenames: [...new Set(files.map((f) => f.filename))].sort((a, b) => a.localeCompare(b)),
  }
  return { project: sliced, scope }
}

export function defaultSelection(project: TranslationProject): ShareSelection {
  return {
    languageCodes: [...new Set(project.files.map((f) => f.language))],
    fileIds: project.files.map((f) => f.id),
  }
}

export function describeScope(scope: ShareScope, allFiles: TranslationFile[]): string {
  const totalLangs = new Set(allFiles.map((f) => f.language)).size
  const parts: string[] = []
  if (scope.languages.length < totalLangs) {
    parts.push(`${scope.languages.length} of ${totalLangs} languages`)
  }
  if (scope.filenames.length < new Set(allFiles.map((f) => f.filename)).size) {
    parts.push(`${scope.filenames.length} file(s)`)
  } else if (scope.languages.length < totalLangs) {
    parts.push(`${scope.filenames.length} file(s)`)
  }
  if (parts.length === 0) {
    return `${scope.languages.join(', ')} · ${scope.filenames.join(', ')}`
  }
  return parts.join(', ')
}