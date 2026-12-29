import 'fake-indexeddb/auto'
import '@testing-library/jest-dom/vitest'
import { beforeEach } from 'vitest'
import { flushWorkspaceWrites } from '@/core/storage/workspaceDb'
import { useProjectStore } from '@/store/projectStore'

beforeEach(async () => {
  useProjectStore.getState().resetProject()
  await flushWorkspaceWrites()
})
