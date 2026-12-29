import { beforeEach, describe, expect, it } from 'vitest'
import { createProject, parseFileContent, previewsToTranslationFiles } from '@/core/import/importFiles'
import { flushWorkspaceWrites, loadWorkspaces } from '@/core/storage/workspaceDb'
import { useProjectStore } from '@/store/projectStore'

describe('projectStore', () => {
  beforeEach(() => {
    useProjectStore.getState().resetProject()
  })

  it('tracks dirty state on edit', () => {
    const project = createProject(
      'P',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"k":"v"}' }),
      ]),
    )
    useProjectStore.getState().setProject(project)
    expect(useProjectStore.getState().isDirty()).toBe(false)
    const fileId = project.files[0]!.id
    useProjectStore.getState().setTranslationValue(fileId, ['k'], 'changed')
    expect(useProjectStore.getState().isDirty()).toBe(true)
  })

  it('renames a key in every language and keeps each value', () => {
    const project = createProject(
      'P',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"auth":{"login":"Login"}}' }),
        parseFileContent({ filename: 'de.json', text: '{"auth":{"login":"Anmelden"}}' }),
      ]),
    )
    useProjectStore.getState().setProject(project)
    expect(useProjectStore.getState().renameTranslationKey(['auth', 'login'], ['auth', 'signIn'])).toBe('ok')
    const updated = useProjectStore.getState().project!
    expect(updated.files.map((f) => f.translations)).toEqual([
      { auth: { signIn: 'Login' } },
      { auth: { signIn: 'Anmelden' } },
    ])
  })

  it('refuses a rename when the destination already has a different value', () => {
    const project = createProject(
      'P',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"a":"one","b":"two"}' }),
      ]),
    )
    useProjectStore.getState().setProject(project)
    expect(useProjectStore.getState().renameTranslationKey(['a'], ['b'])).toBe('collision')
    expect(useProjectStore.getState().project!.files[0]!.translations).toEqual({ a: 'one', b: 'two' })
  })

  it('adds keys across languages', () => {
    const project = createProject(
      'P',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{}' }),
        parseFileContent({ filename: 'de.json', text: '{}' }),
      ]),
    )
    useProjectStore.getState().setProject(project)
    useProjectStore.getState().addTranslationKey(['new'], 'x')
    const updated = useProjectStore.getState().project!
    expect(updated.files.every((f) => f.translations.new === 'x')).toBe(true)
  })

  it('persists local projects and keeps them when a share is opened', async () => {
    const local = createProject(
      'Local app',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"k":"local"}' }),
      ]),
    )
    const shared = createProject(
      'Shared app',
      previewsToTranslationFiles([
        parseFileContent({ filename: 'en.json', text: '{"k":"shared"}' }),
      ]),
    )
    const store = () => useProjectStore.getState()
    store().setProject(local)
    const localId = store().activeWorkspaceId!
    await flushWorkspaceWrites()
    expect((await loadWorkspaces()).workspaces[0]?.project.name).toBe('Local app')

    store().setProject(shared, { fromShare: true })
    store().setProjectName('Edited share')
    expect(store().project?.name).toBe('Edited share')
    await flushWorkspaceWrites()
    expect((await loadWorkspaces()).workspaces.map((w) => w.project.name)).toEqual(['Local app'])

    expect(store().openWorkspace(localId)).toBe(true)
    expect(store().project?.name).toBe('Local app')
    expect(store().loadedFromShare).toBe(false)
  })

  it('keeps multiple workspaces independent', async () => {
    const store = () => useProjectStore.getState()
    const make = (name: string) =>
      createProject(name, previewsToTranslationFiles([parseFileContent({ filename: 'en.json', text: '{"k":"v"}' })]))

    store().setProject(make('One'))
    const one = store().activeWorkspaceId!
    store().setProjectName('One edited')

    store().setProject(make('Two'))
    const two = store().activeWorkspaceId!
    expect(two).not.toBe(one)

    store().openWorkspace(one)
    expect(store().project?.name).toBe('One edited')

    const copy = store().duplicateWorkspace(two)!
    expect(store().workspaces.find((w) => w.id === copy)?.project.name).toBe('Two copy')
    expect(store().activeWorkspaceId).toBe(one)

    await flushWorkspaceWrites()
    const saved = await loadWorkspaces()
    expect(saved.workspaces).toHaveLength(3)
    expect(saved.activeWorkspaceId).toBe(one)
    expect(saved.workspaces.find((w) => w.id === one)?.project.name).toBe('One edited')

    store().deleteWorkspace(one)
    expect(store().project).toBeNull()
    await flushWorkspaceWrites()
    expect((await loadWorkspaces()).workspaces).toHaveLength(2)
  })

  it('saves a shared project as a new workspace without overwriting the original', async () => {
    const store = () => useProjectStore.getState()
    const project = createProject(
      'Original',
      previewsToTranslationFiles([parseFileContent({ filename: 'en.json', text: '{"k":"v"}' })]),
    )
    store().setProject(project)
    store().setProject({ ...project, name: 'From share' }, { fromShare: true })
    store().saveSharedAsWorkspace()
    expect(store().loadedFromShare).toBe(false)
    store().setProjectName('Saved share')

    await flushWorkspaceWrites()
    const names = (await loadWorkspaces()).workspaces.map((w) => w.project.name).sort()
    expect(names).toEqual(['Original', 'Saved share'])
  })

  it('restores the active workspace on hydrate', async () => {
    const store = () => useProjectStore.getState()
    store().setProject(createProject('Persisted', []))
    const id = store().activeWorkspaceId
    await flushWorkspaceWrites()
    useProjectStore.setState({ workspaces: [], activeWorkspaceId: null, project: null, baselineProject: null })

    await store().hydrate()
    expect(store().hydrated).toBe(true)
    expect(store().activeWorkspaceId).toBe(id)
    expect(store().project?.name).toBe('Persisted')
  })
})
