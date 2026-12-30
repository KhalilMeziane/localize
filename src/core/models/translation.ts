export type FileFormat = 'json' | 'yaml'

export interface TranslationFile {
  id: string
  language: string
  filename: string
  format: FileFormat
  translations: Record<string, unknown>
}

export interface TranslationProject {
  id: string
  name: string
  files: TranslationFile[]
  schemaVersion: number
}

export const PROJECT_SCHEMA_VERSION = 1

export interface ShareScope {
  languages: string[]
  filenames: string[]
}

export interface SharePayloadV1 {
  version: 1
  format: 'translation-project'
  project: TranslationProject
  scope?: ShareScope
  checksum?: string
}