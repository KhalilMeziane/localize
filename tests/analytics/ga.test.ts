import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { initAnalytics, resetAnalyticsForTests, sanitizePath, trackEvent, trackPageView } from '@/analytics/ga'

function asList(row: unknown): unknown[] {
  if (Array.isArray(row)) return row
  if (row && typeof row === 'object' && 'length' in row) {
    return Array.from(row as ArrayLike<unknown>)
  }
  return []
}

function lastEventName(): string | undefined {
  const layer = window.dataLayer ?? []
  for (let i = layer.length - 1; i >= 0; i--) {
    const row = asList(layer[i])
    if (row[0] === 'event') return String(row[1])
  }
  return undefined
}

function lastEventParams(): Record<string, unknown> | undefined {
  const layer = window.dataLayer ?? []
  for (let i = layer.length - 1; i >= 0; i--) {
    const row = asList(layer[i])
    if (row[0] === 'event') return row[2] as Record<string, unknown> | undefined
  }
  return undefined
}

describe('analytics', () => {
  beforeEach(() => {
    resetAnalyticsForTests()
    window.dataLayer = []
    delete window.gtag
    document.head.querySelectorAll('script[src*="googletagmanager.com"]').forEach((el) => el.remove())
    vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TESTID01')
  })

  afterEach(() => {
    resetAnalyticsForTests()
    vi.unstubAllEnvs()
  })

  it('strips hashes and query strings from page paths', () => {
    expect(sanitizePath('/workspace#data=SECRET')).toBe('/workspace')
    expect(sanitizePath('/compare?x=1#data=no')).toBe('/compare')
    expect(sanitizePath('')).toBe('/')
  })

  it('does not load gtag without a measurement id', () => {
    vi.stubEnv('VITE_GA_MEASUREMENT_ID', '')
    initAnalytics()
    trackPageView('/workspace#data=leak')
    trackEvent('open_workspace', { file_count: 2 })
    expect(window.dataLayer).toEqual([])
    expect(document.head.querySelector('script[src*="googletagmanager.com"]')).toBeNull()
  })

  it('sends page_view without the URL hash or project titles', () => {
    window.history.replaceState({}, '', '/workspace#data=payload')
    trackPageView('/workspace#data=payload')
    expect(lastEventName()).toBe('page_view')
    const params = lastEventParams()
    expect(params?.page_path).toBe('/workspace')
    expect(String(params?.page_location)).not.toContain('#')
    expect(String(params?.page_location)).not.toContain('data=')
    expect(params?.page_title).toBe('Workspace')
  })

  it('sends feature events with counts only', () => {
    trackEvent('upload_files', { file_count: 3, format_json: 2, format_yaml: 1 })
    expect(lastEventName()).toBe('upload_files')
    expect(lastEventParams()).toEqual({
      file_count: 3,
      format_json: 2,
      format_yaml: 1,
    })
    const serialized = JSON.stringify(window.dataLayer)
    expect(serialized).not.toContain('en.json')
    expect(serialized).not.toContain('#data=')
  })
})
