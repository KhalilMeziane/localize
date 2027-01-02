function readEnv(name: string): string {
  const fromProcess =
    typeof process !== 'undefined' && process.env ? process.env[name] : undefined
  if (fromProcess) return fromProcess

  if (name === 'VITE_SITE_URL') {
    const fromMeta = (import.meta as ImportMeta & { env?: { VITE_SITE_URL?: string } }).env
      ?.VITE_SITE_URL
    return fromMeta ?? ''
  }

  return ''
}

export function resolveSiteOrigin(fallback = ''): string {
  const fromEnv =
    readEnv('VITE_SITE_URL') ||
    readEnv('SITE_URL') ||
    (readEnv('VERCEL_PROJECT_PRODUCTION_URL')
      ? `https://${readEnv('VERCEL_PROJECT_PRODUCTION_URL')}`
      : '')
  return fromEnv.replace(/\/$/, '') || fallback
}

export function originFromRequest(host: string | undefined): string {
  const hostname = host ?? 'localhost:5173'
  const proto = hostname.includes('localhost') || hostname.startsWith('127.') ? 'http' : 'https'
  return resolveSiteOrigin(`${proto}://${hostname}`)
}
