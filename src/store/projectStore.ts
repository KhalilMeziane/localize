import { nanoid } from 'nanoid'
import { create } from 'zustand'
import { immer } from 'zustand/middleware/immer'
import { filesConflict } from '@/core/import/importFiles'
import { pathsEqual, type KeyPath } from '@/core/key-path/types'
import {
  deleteAtPath,
  getValueAtPath,
  parseEditableValue,
  setValueAtPath,
  valueToEditableString,
} from '@/core/key-path/tree'
import {
  clearWorkspaces,
  loadWorkspaces,
  putWorkspace,
  removeWorkspace,
  setActiveWorkspace,
  sortWorkspaces,
  type WorkspaceRecord,
} from '@/core/storage/workspaceDb'
import type { ShareScope, TranslationFile, TranslationProject } from '@/core/models/translation'
import { PROJECT_SCHEMA_VERSION } from '@/core/models/translation'
import { hashHasShareData } from '@/core/url-codec/hash'

function cloneProject(project: TranslationProject): TranslationProject {
  return structuredClone(project)
}

function isPathPrefix(prefix: KeyPath, path: KeyPath): boolean {
  if (prefix.length >= path.length) return false
  return prefix.every((segment, index) => segment === path[index])
}

function sameTranslationValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

function projectsEqual(a: TranslationProject | null, b: TranslationProject | null): boolean {
  if (!a || !b) return a === b
  return JSON.stringify(a) === JSON.stringify(b)
}

export interface ProjectState {
  project: TranslationProject | null
  baselineProject: TranslationProject | null
  loadedFromShare: boolean
  shareScope: ShareScope | null
  shareBannerDismissed: boolean
  workspaces: WorkspaceRecord[]
  activeWorkspaceId: string | null
  viewSession: number
  hydrated: boolean
  storageError: boolean
  hydrate: () => Promise<void>
  setProject: (project: TranslationProject, options?: { fromShare?: boolean; shareScope?: ShareScope }) => void
  openWorkspace: (id: string) => boolean
  duplicateWorkspace: (id: string) => string | null
  deleteWorkspace: (id: string) => void
  saveSharedAsWorkspace: () => void
  dismissShareBanner: () => void
  resetProject: () => void
  setProjectName: (name: string) => void
  updateFileMeta: (
    fileId: string,
    patch: Partial<Pick<TranslationFile, 'language' | 'filename'>>,
  ) => void
  removeFile: (fileId: string) => void
  addEmptyLanguage: (language: string, filename: string, format: 'json' | 'yaml') => void
  reorderFiles: (fromIndex: number, toIndex: number) => void
  appendFiles: (files: TranslationFile[]) => void
  setTranslationValue: (fileId: string, path: KeyPath, rawText: string) => void
  addTranslationKey: (path: KeyPath, defaultValue?: string) => void
  removeTranslationKey: (path: KeyPath) => void
  renameTranslationKey: (from: KeyPath, to: KeyPath) => 'ok' | 'collision' | 'invalid'
  isDirty: () => boolean
  markBaseline: () => void
}

function newWorkspace(project: TranslationProject): WorkspaceRecord {
  const now = new Date().toISOString()
  return { version: 1, id: nanoid(), createdAt: now, savedAt: now, project }
}

let hydration: Promise<void> | null = null

export const useProjectStore = create<ProjectState>()(
  immer((set, get) => {
    function persist(write: Promise<void>) {
      write.then(
        () => {
          if (get().storageError) set({ storageError: false })
        },
        () => {
          if (!get().storageError) set({ storageError: true })
        },
      )
    }

    function activate(record: WorkspaceRecord, isNew: boolean) {
      const clone = cloneProject(record.project)
      set((s) => {
        if (isNew) s.workspaces.unshift(record)
        s.activeWorkspaceId = record.id
        s.viewSession += 1
        s.project = clone
        s.baselineProject = cloneProject(clone)
        s.loadedFromShare = false
        s.shareScope = null
        s.shareBannerDismissed = false
      })
      persist(isNew ? putWorkspace(record, record.id) : setActiveWorkspace(record.id))
    }

    return {
      project: null,
      baselineProject: null,
      loadedFromShare: false,
      shareScope: null,
      shareBannerDismissed: false,
      workspaces: [],
      activeWorkspaceId: null,
      viewSession: 0,
      hydrated: false,
      storageError: false,

      hydrate() {
        hydration ??= loadWorkspaces()
          .then(({ workspaces, activeWorkspaceId }) => {
            const active = hashHasShareData()
              ? undefined
              : workspaces.find((w) => w.id === activeWorkspaceId)
            set((s) => {
              s.workspaces = workspaces
              s.hydrated = true
              s.storageError = false
              if (active) {
                s.activeWorkspaceId = active.id
                s.project = cloneProject(active.project)
                s.baselineProject = cloneProject(active.project)
              }
            })
          })
          .catch(() => {
            set({ hydrated: true, storageError: true })
          })
        return hydration
      },

      setProject(project, options) {
        if (options?.fromShare) {
          const clone = cloneProject(project)
          set((s) => {
            s.activeWorkspaceId = null
            s.viewSession += 1
            s.project = clone
            s.baselineProject = cloneProject(clone)
            s.loadedFromShare = true
            s.shareScope = options.shareScope ?? null
            s.shareBannerDismissed = false
          })
          return
        }
        activate(newWorkspace(cloneProject(project)), true)
      },

      openWorkspace(id) {
        const record = get().workspaces.find((w) => w.id === id)
        if (!record) return false
        if (get().activeWorkspaceId !== id) activate(record, false)
        return true
      },

      duplicateWorkspace(id) {
        const source = get().workspaces.find((w) => w.id === id)
        if (!source) return null
        const copy = cloneProject(source.project)
        copy.id = nanoid()
        copy.name = `${source.project.name || 'Untitled workspace'} copy`
        const record = newWorkspace(copy)
        set((s) => {
          s.workspaces.unshift(record)
        })
        persist(putWorkspace(record))
        return record.id
      },

      deleteWorkspace(id) {
        const wasActive = get().activeWorkspaceId === id
        set((s) => {
          s.workspaces = s.workspaces.filter((w) => w.id !== id)
          if (wasActive) {
            s.activeWorkspaceId = null
            s.project = null
            s.baselineProject = null
            s.loadedFromShare = false
            s.shareScope = null
            s.shareBannerDismissed = false
          }
        })
        persist(removeWorkspace(id))
      },

      saveSharedAsWorkspace() {
        const { project, loadedFromShare } = get()
        if (!project || !loadedFromShare) return
        const record = newWorkspace(cloneProject(project))
        set((s) => {
          s.workspaces.unshift(record)
          s.activeWorkspaceId = record.id
          s.loadedFromShare = false
          s.shareScope = null
          s.shareBannerDismissed = false
        })
        persist(putWorkspace(record, record.id))
      },

      resetProject() {
        hydration = null
        persist(clearWorkspaces())
        set((s) => {
          s.workspaces = []
          s.activeWorkspaceId = null
          s.project = null
          s.baselineProject = null
          s.loadedFromShare = false
          s.shareScope = null
          s.shareBannerDismissed = false
          s.storageError = false
        })
      },

      dismissShareBanner() {
        set((s) => {
          s.shareBannerDismissed = true
        })
      },

      setProjectName(name) {
        set((s) => {
          if (s.project) s.project.name = name
        })
      },

      updateFileMeta(fileId, patch) {
        set((s) => {
          const file = s.project?.files.find((f) => f.id === fileId)
          if (file) {
            Object.assign(file, patch)
          }
        })
      },

      removeFile(fileId) {
        set((s) => {
          if (!s.project) return
          s.project.files = s.project.files.filter((f) => f.id !== fileId)
        })
      },

      addEmptyLanguage(language, filename, format) {
        set((s) => {
          if (!s.project) return
          s.project.files.push({
            id: nanoid(),
            language,
            filename,
            format,
            translations: {},
          })
        })
      },

      reorderFiles(fromIndex, toIndex) {
        set((s) => {
          if (!s.project) return
          const files = s.project.files
          const [item] = files.splice(fromIndex, 1)
          if (item) files.splice(toIndex, 0, item)
        })
      },

      appendFiles(files) {
        set((s) => {
          if (!s.project) return
          for (const f of files) {
            if (!s.project.files.some((x) => filesConflict(x, f))) {
              s.project.files.push(structuredClone(f))
            }
          }
        })
      },

      setTranslationValue(fileId, path, rawText) {
        set((s) => {
          const file = s.project?.files.find((f) => f.id === fileId)
          if (!file) return
          const prev = getValueAtPath(file.translations, path)
          const next = parseEditableValue(rawText, prev)
          setValueAtPath(file.translations, path, next)
        })
      },

      addTranslationKey(path, defaultValue = '') {
        set((s) => {
          if (!s.project) return
          for (const file of s.project.files) {
            if (getValueAtPath(file.translations, path) === undefined) {
              setValueAtPath(file.translations, path, defaultValue)
            }
          }
        })
      },

      removeTranslationKey(path) {
        set((s) => {
          if (!s.project) return
          for (const file of s.project.files) {
            deleteAtPath(file.translations, path)
          }
        })
      },

      renameTranslationKey(from, to) {
        const project = get().project
        if (!project || from.length === 0 || to.length === 0) return 'invalid'
        if (pathsEqual(from, to)) return 'ok'
        if (isPathPrefix(from, to) || isPathPrefix(to, from)) return 'invalid'

        for (const file of project.files) {
          const dest = getValueAtPath(file.translations, to)
          if (dest === undefined) continue
          const src = getValueAtPath(file.translations, from)
          if (!sameTranslationValue(dest, src)) return 'collision'
        }

        set((s) => {
          if (!s.project) return
          for (const file of s.project.files) {
            const src = getValueAtPath(file.translations, from)
            const dest = getValueAtPath(file.translations, to)
            if (dest === undefined && src !== undefined) {
              setValueAtPath(file.translations, to, src)
            }
            if (src !== undefined) {
              deleteAtPath(file.translations, from)
            }
          }
        })
        return 'ok'
      },

      isDirty() {
        const { project, baselineProject } = get()
        return !projectsEqual(project, baselineProject)
      },

      markBaseline() {
        const { project } = get()
        if (project) {
          set((s) => {
            s.baselineProject = cloneProject(project)
          })
        }
      },
    }
  }),
)

useProjectStore.subscribe((state, prev) => {
  const { project, activeWorkspaceId } = state
  if (!project || !activeWorkspaceId || state.loadedFromShare) return
  if (project === prev.project || activeWorkspaceId !== prev.activeWorkspaceId) return
  const current = state.workspaces.find((w) => w.id === activeWorkspaceId)
  if (!current) return
  const record: WorkspaceRecord = {
    ...current,
    savedAt: new Date().toISOString(),
    project,
  }
  useProjectStore.setState({
    workspaces: sortWorkspaces(state.workspaces.map((w) => (w.id === record.id ? record : w))),
  })
  putWorkspace(record).then(
    () => {
      if (useProjectStore.getState().storageError) useProjectStore.setState({ storageError: false })
    },
    () => {
      if (!useProjectStore.getState().storageError) useProjectStore.setState({ storageError: true })
    },
  )
})

export function getBaselineCellValue(
  baseline: TranslationProject | null,
  fileId: string,
  path: KeyPath,
): string {
  if (!baseline) return ''
  const file = baseline.files.find((f) => f.id === fileId)
  if (!file) return ''
  return valueToEditableString(getValueAtPath(file.translations, path))
}

export function createEmptyProject(name: string): TranslationProject {
  return {
    id: nanoid(),
    name,
    files: [],
    schemaVersion: PROJECT_SCHEMA_VERSION,
  }
}