import type { SharePayloadV1 } from '@/core/models/translation'
import { canonicalJsonString } from './canonical'
import { InflateLimitError } from './deflate'

/** Marks json-url LZMA payloads. */
export const LZMA_PREFIX = '4.'

type JsonUrlClient = {
  compress: (json: unknown) => Promise<string>
  decompress: (encoded: string) => Promise<unknown>
}

let client: Promise<JsonUrlClient> | undefined

function lzmaClient(): Promise<JsonUrlClient> {
  if (!client) {
    client = import('json-url').then((mod) => {
      const createClient = (mod as { default: (algorithm: string) => JsonUrlClient }).default
      return createClient('lzma')
    })
  }
  return client
}

export function supportsJsonUrlLzma(): boolean {
  return typeof WebAssembly !== 'undefined' || typeof process !== 'undefined'
}

export async function lzmaToUrl(json: string): Promise<string> {
  const payload = JSON.parse(json) as SharePayloadV1
  const encoded = await (await lzmaClient()).compress(payload)
  return LZMA_PREFIX + encoded
}

/** Throws InflateLimitError once the output exceeds `maxChars`. */
export async function inflateLzmaFromUrl(encoded: string, maxChars: number): Promise<string> {
  const body = encoded.slice(LZMA_PREFIX.length)
  const restored = await (await lzmaClient()).decompress(body)
  const version = (restored as { version?: number })?.version
  const text =
    version === 2 ? JSON.stringify(restored) : canonicalJsonString(restored as SharePayloadV1)
  if (text.length > maxChars) throw new InflateLimitError('Decompressed data is too large')
  return text
}