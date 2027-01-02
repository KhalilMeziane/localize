type ViteEnv = { VITE_SITE_URL?: string }

function viteEnv(): ViteEnv | undefined {
  return (import.meta as ImportMeta & { env?: ViteEnv }).env
}

function readViteSiteUrl(): string {
  const fromMeta = viteEnv()?.VITE_SITE_URL
  return fromMeta ? String(fromMeta).trim() : ''
}

function browserOrigin(): string {
  const location = (globalThis as { location?: { origin?: string } }).location
  return typeof location?.origin === 'string' ? location.origin : ''
}

/** Public site origin from `VITE_SITE_URL`, without a trailing slash. */
export function getSiteOrigin(): string {
  return readViteSiteUrl().replace(/\/$/, '')
}

/** Hostname for analytics/UTM fallbacks when `window` is unavailable. */
export function getSiteHostname(fallback = 'localhost'): string {
  const origin = getSiteOrigin()
  if (!origin) return fallback
  try {
    return new URL(origin).hostname || fallback
  } catch {
    return origin.replace(/^https?:\/\//, '').split('/')[0] || fallback
  }
}

/** Homepage URL for prose, or a generic phrase when the env var is unset. */
export function getSiteHomeUrl(origin = getSiteOrigin()): string {
  const resolved = origin.replace(/\/$/, '')
  if (resolved) return `${resolved}/`
  const fromBrowser = browserOrigin()
  if (fromBrowser) return `${fromBrowser}/`
  return 'the Localize homepage'
}

/** Replace `{{SITE_HOME}}` with the configured public homepage URL. */
export function applySiteTokens(text: string, origin = getSiteOrigin()): string {
  return text.replaceAll('{{SITE_HOME}}', getSiteHomeUrl(origin))
}
