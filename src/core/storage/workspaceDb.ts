import { z } from 'zod'
import type { TranslationProject } from '@/core/models/translation'
import { translationProjectSchema } from '@/core/url-codec/schema'

const DB_NAME = 'localize'
const DB_VERSION = 1
const WORKSPACES = 'workspaces'
const META = 'meta'
const ACTIVE_KEY = 'activeWorkspaceId'

export const LEGACY_LOCAL_STORAGE_KEYS = ['localize.project.v1', 'translay.project.v1'] as const

const workspaceSchema = z.object({
  version: z.literal(1),
  id: z.string(),
  createdAt: z.string(),
  savedAt: z.string(),
  project: translationProjectSchema,
})

const legacySnapshotSchema = z.object({
  version: z.literal(1),
  savedAt: z.string(),
  projectName: z.string(),
  project: translationProjectSchema,
})

export interface WorkspaceRecord {
  version: 1
  id: string
  createdAt: string
  savedAt: string
  project: TranslationProject
}

export interface WorkspaceSnapshot {
  workspaces: WorkspaceRecord[]
  activeWorkspaceId: string | null
}

let db: IDBDatabase | null = null
let opening: Promise<IDBDatabase> | null = null
const pending = new Set<Promise<unknown>>()
let waiting: Array<{ start: (database: IDBDatabase) => void; fail: (error: unknown) => void }> = []

function drainWaiting(database: IDBDatabase | null, error?: unknown) {
  const queue = waiting
  waiting = []
  for (const item of queue) {
    if (database) item.start(database)
    else item.fail(error)
  }
}

function openDb(): Promise<IDBDatabase> {
  if (db) return Promise.resolve(db)
  if (opening) return opening
  opening = new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not available in this browser.'))
      return
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(WORKSPACES)) {
        database.createObjectStore(WORKSPACES, { keyPath: 'id' })
      }
      if (!database.objectStoreNames.contains(META)) {
        database.createObjectStore(META)
      }
    }
    request.onsuccess = () => {
      const database = request.result
      database.onversionchange = () => {
        database.close()
        db = null
        opening = null
      }
      db = database
      drainWaiting(database)
      resolve(database)
    }
    request.onerror = () => reject(request.error ?? new Error('Could not open IndexedDB.'))
    request.onblocked = () => reject(new Error('IndexedDB is blocked by another tab.'))
  }).catch((error: unknown) => {
    opening = null
    drainWaiting(null, error)
    throw error
  })
  return opening
}

function transact<T>(
  mode: IDBTransactionMode,
  run: (tx: IDBTransaction) => () => T,
): Promise<T> {
  const execute = (database: IDBDatabase) =>
    new Promise<T>((resolve, reject) => {
      const tx = database.transaction([WORKSPACES, META], mode)
      let result: () => T
      try {
        result = run(tx)
      } catch (error) {
        tx.abort()
        reject(error)
        return
      }
      tx.oncomplete = () => resolve(result())
      tx.onerror = () => reject(tx.error ?? new Error('IndexedDB transaction failed.'))
      tx.onabort = () => reject(tx.error ?? new Error('IndexedDB transaction was aborted.'))
    })

  // Start synchronously when the connection is open so writes keep their order
  // and are dispatched before a reload.
  const promise = new Promise<T>((resolve, reject) => {
    const start = (database: IDBDatabase) => {
      try {
        execute(database).then(resolve, reject)
      } catch (error) {
        reject(error)
      }
    }
    if (db) {
      start(db)
      return
    }
    waiting.push({ start, fail: reject })
    openDb().catch(() => undefined)
  })
  pending.add(promise)
  const done = () => pending.delete(promise)
  promise.then(done, done)
  return promise
}

export async function flushWorkspaceWrites(): Promise<void> {
  while (pending.size > 0) {
    await Promise.allSettled([...pending])
  }
}

export function sortWorkspaces(workspaces: WorkspaceRecord[]): WorkspaceRecord[] {
  return [...workspaces].sort((a, b) => b.savedAt.localeCompare(a.savedAt))
}

function readLegacySnapshot() {
  try {
    for (const key of LEGACY_LOCAL_STORAGE_KEYS) {
      const raw = window.localStorage.getItem(key)
      if (!raw) continue
      try {
        const parsed = legacySnapshotSchema.safeParse(JSON.parse(raw))
        if (parsed.success) return parsed.data
      } catch {
        // Ignore malformed legacy data.
      }
    }
  } catch {
    // localStorage may be unavailable.
  }
  return null
}

function clearLegacySnapshots() {
  try {
    for (const key of LEGACY_LOCAL_STORAGE_KEYS) window.localStorage.removeItem(key)
  } catch {
    // localStorage may be unavailable.
  }
}

export async function loadWorkspaces(): Promise<WorkspaceSnapshot> {
  const snapshot = await transact('readonly', (tx) => {
    const all = tx.objectStore(WORKSPACES).getAll()
    const active = tx.objectStore(META).get(ACTIVE_KEY)
    return () => {
      const workspaces: WorkspaceRecord[] = []
      for (const raw of all.result as unknown[]) {
        const parsed = workspaceSchema.safeParse(raw)
        if (parsed.success) workspaces.push(parsed.data)
      }
      const activeId = typeof active.result === 'string' ? active.result : null
      return {
        workspaces: sortWorkspaces(workspaces),
        activeWorkspaceId: workspaces.some((w) => w.id === activeId) ? activeId : null,
      }
    }
  })

  const legacy = readLegacySnapshot()
  if (!legacy) {
    clearLegacySnapshots()
    return snapshot
  }

  const id = legacy.project.id
  if (!snapshot.workspaces.some((w) => w.id === id)) {
    const record: WorkspaceRecord = {
      version: 1,
      id,
      createdAt: legacy.savedAt,
      savedAt: legacy.savedAt,
      project: legacy.project,
    }
    const activeWorkspaceId = snapshot.activeWorkspaceId ?? id
    await putWorkspace(record, activeWorkspaceId)
    snapshot.workspaces = sortWorkspaces([...snapshot.workspaces, record])
    snapshot.activeWorkspaceId = activeWorkspaceId
  }
  clearLegacySnapshots()
  return snapshot
}

export function putWorkspace(record: WorkspaceRecord, activeWorkspaceId?: string): Promise<void> {
  return transact('readwrite', (tx) => {
    tx.objectStore(WORKSPACES).put(record)
    if (activeWorkspaceId !== undefined) tx.objectStore(META).put(activeWorkspaceId, ACTIVE_KEY)
    return () => undefined
  })
}

export function removeWorkspace(id: string): Promise<void> {
  return transact('readwrite', (tx) => {
    tx.objectStore(WORKSPACES).delete(id)
    const meta = tx.objectStore(META)
    const active = meta.get(ACTIVE_KEY)
    active.onsuccess = () => {
      if (active.result === id) meta.delete(ACTIVE_KEY)
    }
    return () => undefined
  })
}

export function setActiveWorkspace(id: string): Promise<void> {
  return transact('readwrite', (tx) => {
    tx.objectStore(META).put(id, ACTIVE_KEY)
    return () => undefined
  })
}

export function clearWorkspaces(): Promise<void> {
  clearLegacySnapshots()
  return transact('readwrite', (tx) => {
    tx.objectStore(WORKSPACES).clear()
    tx.objectStore(META).clear()
    return () => undefined
  })
}
