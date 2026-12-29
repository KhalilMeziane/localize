import type { KeyPath } from '@/core/key-path/types'
import { collectLeafPaths, getValueAtPath, isMissingValue } from '@/core/key-path/tree'
import type { TranslationProject } from '@/core/models/translation'

export interface LanguageStats {
  fileId: string
  language: string
  totalKeysInUnion: number
  presentKeys: number
  missingKeys: number
  completionPercent: number
}

export interface ProjectStats {
  fileCount: number
  languageCount: number
  uniqueKeys: number
  completedTranslations: number
  missingTranslations: number
  completionPercent: number
  perLanguage: LanguageStats[]
}

export function computeProjectStats(project: TranslationProject): ProjectStats {
  const translations = project.files.map((f) => f.translations)
  const allPaths: KeyPath[] = []
  const pathSet = new Map<string, KeyPath>()
  for (const t of translations) {
    for (const p of collectLeafPaths(t)) {
      pathSet.set(p.join('\0'), p)
    }
  }
  allPaths.push(...pathSet.values())
  const uniqueKeys = allPaths.length

  let completedTranslations = 0
  let missingTranslations = 0

  const perLanguage: LanguageStats[] = project.files.map((file) => {
    let presentKeys = 0
    let missingKeys = 0
    for (const path of allPaths) {
      const value = getValueAtPath(file.translations, path)
      if (value === undefined || isMissingValue(value)) {
        missingKeys++
        missingTranslations++
      } else {
        presentKeys++
        completedTranslations++
      }
    }
    const completionPercent =
      uniqueKeys === 0 ? 100 : Math.round((presentKeys / uniqueKeys) * 1000) / 10
    return {
      fileId: file.id,
      language: file.language,
      totalKeysInUnion: uniqueKeys,
      presentKeys,
      missingKeys,
      completionPercent,
    }
  })

  const totalCells = uniqueKeys * project.files.length
  const completionPercent =
    totalCells === 0 ? 100 : Math.round((completedTranslations / totalCells) * 1000) / 10

  return {
    fileCount: project.files.length,
    languageCount: project.files.length,
    uniqueKeys,
    completedTranslations,
    missingTranslations,
    completionPercent,
    perLanguage,
  }
}