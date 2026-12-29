const DEFAULT_KOFI = 'https://ko-fi.com/khalilmeziane'

function normalizeKofiUrl(value: string): string {
  const trimmed = value.trim()
  if (!trimmed) return DEFAULT_KOFI
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://ko-fi.com/${trimmed.replace(/^\/+/, '')}`
}

/** Full URL, or a Ko-fi username. Override with VITE_KOFI_URL. */
export function kofiUrl(): string {
  return normalizeKofiUrl(import.meta.env.VITE_KOFI_URL ?? '')
}

/** Ko-fi CTAs are hidden unless VITE_KOFI_SUPPORT=true. */
export function isKofiSupportVisible(): boolean {
  return import.meta.env.VITE_KOFI_SUPPORT === 'true'
}
