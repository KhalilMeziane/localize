export function hashHasShareData(hash = typeof window !== 'undefined' ? window.location.hash : ''): boolean {
  return hash.includes('data=')
}

export function stripShareHash() {
  if (typeof window === 'undefined' || !hashHasShareData()) return
  window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`)
}
