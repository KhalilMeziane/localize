import { PUBLIC_PAGES } from '@/ai-visibility/pages'

export type AnalyticsParam = string | number | boolean
export type AnalyticsParams = Record<string, AnalyticsParam | undefined>

const PAGE_TITLES: Record<string, string> = {
  '/': 'Upload',
  '/workspace': 'Workspace',
  '/compare': 'Compare',
}

for (const page of PUBLIC_PAGES) {
  if (page.path !== '/') PAGE_TITLES[page.path] = page.navLabel
}

let started = false

function measurementId(): string {
  return import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() ?? ''
}

export function isAnalyticsEnabled(): boolean {
  return /^G-[A-Z0-9]+$/.test(measurementId())
}

export function sanitizePath(pathname: string): string {
  const stripped = pathname.split('#')[0]?.split('?')[0] ?? '/'
  if (!stripped || stripped === '') return '/'
  return stripped.startsWith('/') ? stripped : `/${stripped}`
}

function compact(params?: AnalyticsParams): Record<string, AnalyticsParam> | undefined {
  if (!params) return undefined
  const out: Record<string, AnalyticsParam> = {}
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) out[key] = value
  }
  return Object.keys(out).length > 0 ? out : undefined
}

function gtag(...args: unknown[]): void {
  if (typeof window === 'undefined') return
  window.dataLayer = window.dataLayer ?? []
  if (!window.gtag) {
    window.gtag = function gtagQueue() {
      // Queue as Arguments so gtag.js can replay the same records the snippet uses.
      window.dataLayer!.push(arguments)
    }
  }
  window.gtag(...args)
}

export function initAnalytics(): void {
  if (started || typeof window === 'undefined' || !isAnalyticsEnabled()) return
  started = true

  const id = measurementId()
  gtag('js', new Date())
  gtag('config', id, {
    send_page_view: false,
    anonymize_ip: true,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  })

  const script = document.createElement('script')
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`
  document.head.appendChild(script)
}

export function trackPageView(pathname: string): void {
  if (!isAnalyticsEnabled()) return
  initAnalytics()
  const pagePath = sanitizePath(pathname)
  gtag('event', 'page_view', {
    page_path: pagePath,
    page_location: `${window.location.origin}${pagePath}`,
    page_title: PAGE_TITLES[pagePath] ?? 'Localize',
  })
}

export function trackEvent(name: string, params?: AnalyticsParams): void {
  if (!isAnalyticsEnabled()) return
  initAnalytics()
  const payload = compact(params)
  if (payload) gtag('event', name, payload)
  else gtag('event', name)
}

/** Test-only: clear init flag so cases can re-run against a stubbed env. */
export function resetAnalyticsForTests(): void {
  started = false
}

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}
