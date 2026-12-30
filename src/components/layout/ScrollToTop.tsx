import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

function scrollToHash(hash: string) {
  if (!hash || hash.startsWith('#data=')) return false
  let id = hash.slice(1)
  try {
    id = decodeURIComponent(id)
  } catch {
    return false
  }
  document.getElementById(id)?.scrollIntoView()
  return true
}

export function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    const hash = window.location.hash
    if (scrollToHash(hash)) {
      const timer = window.setTimeout(() => scrollToHash(window.location.hash), 50)
      return () => window.clearTimeout(timer)
    }
    if (hash.startsWith('#data=')) return
    window.scrollTo(0, 0)
  }, [pathname])

  useEffect(() => {
    const onHash = () => {
      scrollToHash(window.location.hash)
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  return null
}
