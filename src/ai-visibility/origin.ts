export function resolveSiteOrigin(fallback = ''): string {
  const fromEnv =
    process.env.VITE_SITE_URL ||
    process.env.SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '')
  return fromEnv.replace(/\/$/, '') || fallback
}

export function originFromRequest(host: string | undefined): string {
  const hostname = host ?? 'localhost:5173'
  const proto = hostname.includes('localhost') || hostname.startsWith('127.') ? 'http' : 'https'
  return resolveSiteOrigin(`${proto}://${hostname}`)
}
