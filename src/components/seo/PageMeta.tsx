import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getPublicPage, markdownPathFor } from '@/ai-visibility/pages'
import { useProjectStore } from '@/store/projectStore'

function upsertMeta(selector: string, attrs: Record<string, string>, content: string) {
  let el = document.head.querySelector(selector) as HTMLMetaElement | null
  if (!el) {
    el = document.createElement('meta')
    for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertLink(rel: string, href: string, extra?: Record<string, string>) {
  const extraKey = extra
    ? Object.entries(extra)
        .map(([k, v]) => `[${k}="${v}"]`)
        .join('')
    : ''
  let el = document.head.querySelector(`link[rel="${rel}"]${extraKey}`) as HTMLLinkElement | null
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    if (extra) {
      for (const [key, value] of Object.entries(extra)) el.setAttribute(key, value)
    }
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

export function PageMeta() {
  const pathname = useLocation().pathname
  const projectName = useProjectStore((s) => s.project?.name)

  useEffect(() => {
    const origin = window.location.origin
    const page = getPublicPage(pathname)

    if (pathname === '/workspace' || pathname === '/compare') {
      upsertMeta('meta[name="robots"]', { name: 'robots' }, 'noindex, follow')
      if (pathname === '/workspace' && projectName) {
        document.title = `${projectName} | Localize`
        return
      }
      document.title = pathname === '/compare' ? 'Compare translations | Localize' : 'Workspace | Localize'
      return
    }

    if (!page) {
      document.title = 'Page not found | Localize'
      upsertMeta('meta[name="robots"]', { name: 'robots' }, 'noindex, follow')
      return
    }

    document.title = page.title
    upsertMeta('meta[name="description"]', { name: 'description' }, page.description)
    upsertMeta('meta[name="robots"]', { name: 'robots' }, 'index, follow')
    upsertMeta('meta[property="og:title"]', { property: 'og:title' }, page.title)
    upsertMeta('meta[property="og:description"]', { property: 'og:description' }, page.description)
    upsertMeta('meta[property="og:url"]', { property: 'og:url' }, `${origin}${page.path === '/' ? '/' : page.path}`)
    upsertMeta('meta[name="twitter:title"]', { name: 'twitter:title' }, page.title)
    upsertMeta('meta[name="twitter:description"]', { name: 'twitter:description' }, page.description)
    upsertLink('canonical', `${origin}${page.path === '/' ? '/' : page.path}`)
    upsertLink('alternate', `${origin}${markdownPathFor(page.path)}`, {
      type: 'text/markdown',
    })
  }, [pathname, projectName])

  return null
}
