import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useProjectStore } from '@/store/projectStore'

const DEFAULT_TITLE = 'Localize Privacy-first JSON & YAML translation workspace'

export function DocumentTitle() {
  const pathname = useLocation().pathname
  const projectName = useProjectStore((s) => s.project?.name)

  useEffect(() => {
    if (pathname === '/workspace' && projectName) {
      document.title = `${projectName} | Localize`
      return
    }
    if (pathname === '/workspace') {
      document.title = 'Workspace | Localize'
      return
    }
    if (pathname === '/compare') {
      document.title = 'Compare translations | Localize'
      return
    }
    if (pathname === '/privacy') {
      document.title = 'Privacy notice | Localize'
      return
    }
    document.title = DEFAULT_TITLE
  }, [pathname, projectName])

  return null
}
