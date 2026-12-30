import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { trackEvent } from '@/analytics/ga'
import { decodeHashToProject, type DecodeError } from '@/core/url-codec/codec'
import { hashHasShareData } from '@/core/url-codec/hash'
import { useProjectStore } from '@/store/projectStore'

export function useShareRestore() {
  const navigate = useNavigate()
  const setProject = useProjectStore((s) => s.setProject)
  const [loading, setLoading] = useState(() => hashHasShareData())
  const [error, setError] = useState<DecodeError | null>(null)

  useEffect(() => {
    if (!hashHasShareData()) {
      setLoading(false)
      return
    }

    const { project, loadedFromShare } = useProjectStore.getState()
    if (loadedFromShare && project) {
      setLoading(false)
      if (window.location.pathname !== '/workspace') {
        navigate('/workspace', { replace: true })
      }
      return
    }

    let cancelled = false

    decodeHashToProject(window.location.hash)
      .then((result) => {
        if (cancelled) return
        setLoading(false)
        if (result.ok) {
          setProject(result.project, { fromShare: true, shareScope: result.scope })
          trackEvent('restore_share', { file_count: result.project.files.length })
          if (window.location.pathname !== '/workspace') {
            navigate('/workspace', { replace: true })
          }
        } else {
          setError(result)
        }
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setLoading(false)
        setError({
          ok: false,
          code: 'parse_failed',
          message: err instanceof Error ? err.message : 'Failed to restore shared project.',
        })
      })

    return () => {
      cancelled = true
    }
  }, [navigate, setProject])

  return { loading, error, clearError: () => setError(null) }
}