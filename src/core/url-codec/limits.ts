/** Encoded payload length (chars after compression) — chat/email safe tier */
export const SIZE_INFO_MAX = 2_000
export const SIZE_WARN_MAX = 32_000
export const SIZE_STRONG_WARN_MAX = 80_000
/** Hard refusal to generate share URL */
export const MAX_ENCODED_CHARS = 100_000
/** Max decompressed JSON string length (UTF-16 code units, approximation) */
export const MAX_DECOMPRESSED_CHARS = 10 * 1024 * 1024
/** Max size of a downloaded or opened share file */
export const MAX_SHARE_FILE_MB = 25
export const MAX_SHARE_FILE_BYTES = MAX_SHARE_FILE_MB * 1024 * 1024

/** JSONCrush runs synchronously — only try on small canonical JSON */
export const CRUSH_MAX_JSON_CHARS = 15_000
/** json-url LZMA is slow on large inputs — skip above this (Brotli/deflate still run) */
export const LZMA_MAX_JSON_CHARS = 25_000
/** Give LZMA at most this long so Generate link does not freeze the tab */
export const LZMA_ENCODE_TIMEOUT_MS = 12_000

export type SizeTier = 'ok' | 'warn' | 'strong-warn' | 'blocked'

export function getSizeTier(encodedLength: number): SizeTier {
  if (encodedLength > MAX_ENCODED_CHARS) return 'blocked'
  if (encodedLength > SIZE_STRONG_WARN_MAX) return 'strong-warn'
  if (encodedLength > SIZE_WARN_MAX) return 'warn'
  if (encodedLength > SIZE_INFO_MAX) return 'warn'
  return 'ok'
}

export function sizeTierMessage(tier: SizeTier, encodedLength: number): string | null {
  switch (tier) {
    case 'blocked':
      return `Payload is too large (${encodedLength.toLocaleString()} encoded characters). Maximum is ${MAX_ENCODED_CHARS.toLocaleString()}. Share it as a file instead.`
    case 'strong-warn':
      return 'This URL may exceed limits in some browsers. A share file is safer for very large projects.'
    case 'warn':
      if (encodedLength > SIZE_WARN_MAX) {
        return 'Long URL some chat apps may truncate links.'
      }
      return 'URL may be truncated in email or Slack. Works in most modern browsers.'
    default:
      return null
  }
}