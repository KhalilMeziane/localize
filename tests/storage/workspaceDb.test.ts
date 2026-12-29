import { describe, expect, it } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import {
  LEGACY_LOCAL_STORAGE_KEYS,
  loadWorkspaces,
  putWorkspace,
  removeWorkspace,
  type WorkspaceRecord,
} from '@/core/storage/workspaceDb'

function sampleProject(name = 'Acme') {
  return createProject(
    name,
    previewsToTranslationFiles([
      parseFileContent({ filename: 'en.json', text: '{"hello":"Hello"}' }),
    ]),
  )
}

function record(id: string, name: string, savedAt = '2026-01-01T00:00:00.000Z'): WorkspaceRecord {
  return { version: 1, id, createdAt: savedAt, savedAt, project: sampleProject(name) }
}

describe('workspaceDb', () => {
  it('stores several workspaces and the active one', async () => {
    await putWorkspace(record('a', 'Marketing site'), 'a')
    await putWorkspace(record('b', 'Mobile app', '2026-02-01T00:00:00.000Z'))
    const { workspaces, activeWorkspaceId } = await loadWorkspaces()
    expect(workspaces.map((w) => w.project.name)).toEqual(['Mobile app', 'Marketing site'])
    expect(workspaces[1]?.project.files[0]?.filename).toBe('en.json')
    expect(activeWorkspaceId).toBe('a')
  })

  it('removes a workspace and clears it as active', async () => {
    await putWorkspace(record('a', 'A'), 'a')
    await removeWorkspace('a')
    expect(await loadWorkspaces()).toEqual({ workspaces: [], activeWorkspaceId: null })
  })

  it('skips invalid records', async () => {
    await putWorkspace({ id: 'bad' } as WorkspaceRecord)
    expect((await loadWorkspaces()).workspaces).toEqual([])
  })

  it('migrates a legacy localStorage project', async () => {
    const project = sampleProject('Legacy')
    localStorage.setItem(
      LEGACY_LOCAL_STORAGE_KEYS[0],
      JSON.stringify({ version: 1, savedAt: '2026-01-01T00:00:00.000Z', projectName: 'Legacy', project }),
    )
    const snapshot = await loadWorkspaces()
    expect(snapshot.workspaces.map((w) => w.project.name)).toEqual(['Legacy'])
    expect(snapshot.activeWorkspaceId).toBe(project.id)
    expect(localStorage.getItem(LEGACY_LOCAL_STORAGE_KEYS[0])).toBeNull()
    expect((await loadWorkspaces()).workspaces).toHaveLength(1)
  })

  it('ignores malformed legacy data', async () => {
    localStorage.setItem(LEGACY_LOCAL_STORAGE_KEYS[0], '{not json')
    expect((await loadWorkspaces()).workspaces).toEqual([])
  })
})
