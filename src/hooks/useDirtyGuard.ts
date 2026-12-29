import { useEffect } from 'react'
import { useProjectStore } from '@/store/projectStore'

export function useDirtyGuard() {
  const isDirty = useProjectStore((s) => s.isDirty)

  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (isDirty()) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [isDirty])
}