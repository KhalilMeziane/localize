/** Full share URL length — offer copy link only at or below this (Slack, Discord, Messenger). */
export const FULL_URL_COPY_MAX = 2_000
/** Show truncation warning above this full URL length. */
export const FULL_URL_WARN_MAX = 32_000
/** UI: do not offer generating a new share link above this full URL length. */
export const FULL_URL_GENERATE_MAX = 32_000
/** Hard cap on encoded fragment length — decode only; old longer links still open. */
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

const SHARE_HASH_PREFIX = '/workspace#data='

export type SizeTier = 'ok' | 'warn' | 'blocked'

export function buildShareUrlPath(origin: string, encoded: string): string {
  return `${origin}${SHARE_HASH_PREFIX}${encoded}`
}

export function shareUrlOverhead(origin: string): number {
  return origin.length + SHARE_HASH_PREFIX.length
}

export function getUrlSizeTier(urlPathLength: number, encodedLength: number): SizeTier {
  if (encodedLength > MAX_ENCODED_CHARS) return 'blocked'
  if (urlPathLength > FULL_URL_WARN_MAX) return 'warn'
  if (urlPathLength > FULL_URL_COPY_MAX) return 'warn'
  return 'ok'
}

export function sizeTierMessage(tier: SizeTier, urlPathLength: number): string | null {
  switch (tier) {
    case 'blocked':
      return 'This project is too large to embed in a link. Share it as a file instead.'
    case 'warn':
      if (urlPathLength > FULL_URL_WARN_MAX) {
        return 'This URL is very long. Some apps may truncate it — a share file is safer.'
      }
      if (urlPathLength > FULL_URL_COPY_MAX) {
        return 'This project is too big for a chat link. Attach the share file to your message.'
      }
      return null
    default:
      return null
  }
}