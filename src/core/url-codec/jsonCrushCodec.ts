import JSONCrush from 'jsoncrush'
import { InflateLimitError } from './deflate'

/** Marks JSONCrush payloads. */
export const CRUSH_PREFIX = '5.'

export function supportsJsonCrush(): boolean {
  return typeof JSONCrush?.crush === 'function'
}

export function crushToUrl(json: string): string {
  return CRUSH_PREFIX + JSONCrush.crush(json)
}

/** Throws InflateLimitError once the output exceeds `maxChars`. */
export function uncrushFromUrl(encoded: string, maxChars: number): string {
  const text = JSONCrush.uncrush(encoded.slice(CRUSH_PREFIX.length))
  if (text.length > maxChars) throw new InflateLimitError('Decompressed data is too large')
  return text
}