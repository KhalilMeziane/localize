import { useNavigate } from 'react-router-dom'
import { trackEvent } from '@/analytics/ga'
import type { WorkspaceRecord } from '@/core/storage/workspaceDb'
import { stripShareHash } from '@/core/url-codec/hash'
import { useProjectStore } from '@/store/projectStore'

export function workspaceName(record: WorkspaceRecord): string {
  return record.project.name.trim() || 'Untitled workspace'
}

export function useWorkspaceActions() {
  const navigate = useNavigate()

  function confirmLeaveShare() {
    const { loadedFromShare, isDirty } = useProjectStore.getState()
    if (!loadedFromShare || !isDirty()) return true
    return window.confirm('Leave this shared project? Your unsaved edits will be lost.')
  }

  function open(id: string) {
    if (!confirmLeaveShare()) return
    if (!useProjectStore.getState().openWorkspace(id)) return
    trackEvent('continue_project')
    stripShareHash()
    navigate('/workspace')
  }

  function duplicate(id: string, openCopy = false) {
    const copyId = useProjectStore.getState().duplicateWorkspace(id)
    if (!copyId) return
    trackEvent('duplicate_workspace')
    if (openCopy) {
      useProjectStore.getState().openWorkspace(copyId)
      navigate('/workspace')
    }
  }

  function remove(id: string) {
    const state = useProjectStore.getState()
    const record = state.workspaces.find((w) => w.id === id)
    if (!record) return
    const ok = window.confirm(
      `Delete the workspace “${workspaceName(record)}” from this browser? This cannot be undone.`,
    )
    if (!ok) return
    const wasActive = state.activeWorkspaceId === id
    state.deleteWorkspace(id)
    trackEvent('reset_project')
    if (wasActive) navigate('/', { replace: true })
  }

  function createNew() {
    navigate('/')
  }

  function saveShared() {
    useProjectStore.getState().saveSharedAsWorkspace()
    stripShareHash()
    navigate(window.location.pathname, { replace: true })
    trackEvent('save_shared_workspace')
  }

  return { open, duplicate, remove, createNew, saveShared }
}
