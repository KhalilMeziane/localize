const BCP47_LOOSE = /^[a-zA-Z]{2,3}(-[a-zA-Z0-9]{2,8})*$/

export function detectLanguageFromFilename(filename: string): string {
  const base = filename.replace(/\.(json|ya?ml)$/i, '')
  if (BCP47_LOOSE.test(base)) {
    return base
  }
  const parts = base.split(/[._-]/)
  const candidate = parts[parts.length - 1] ?? base
  if (BCP47_LOOSE.test(candidate)) {
    return candidate
  }
  return candidate || 'und'
}