import type { BrotliWasmType } from 'brotli-wasm'
import {
  InflateLimitError,
  fromBase64Url,
  pipe,
  toBase64Url,
} from './deflate'

/** Marks brotli payloads. `2.` is deflate; lz-string has no version dot prefix. */
export const BROTLI_PREFIX = '3.'

let wasmModule: Promise<BrotliWasmType> | undefined

function brotliWasm(): Promise<BrotliWasmType> {
  if (!wasmModule) wasmModule = import('brotli-wasm').then((m) => m.default as Promise<BrotliWasmType>)
  return wasmModule
}

export function supportsNativeBrotli(): boolean {
  if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') return false
  try {
    new CompressionStream('brotli')
    return true
  } catch {
    return false
  }
}

/** Brotli is available via native streams or WASM fallback. */
export function supportsBrotli(): boolean {
  return supportsNativeBrotli() || typeof WebAssembly !== 'undefined'
}

export async function brotliToUrl(text: string): Promise<string> {
  const input = new TextEncoder().encode(text)
  let compressed: Uint8Array
  if (supportsNativeBrotli()) {
    compressed = await pipe(input, new CompressionStream('brotli'))
  } else {
    const brotli = await brotliWasm()
    compressed = brotli.compress(input)
  }
  return BROTLI_PREFIX + toBase64Url(compressed)
}

/** Throws InflateLimitError once the output exceeds `maxChars`. */
export async function inflateBrotliFromUrl(encoded: string, maxChars: number): Promise<string> {
  const bytes = fromBase64Url(encoded.slice(BROTLI_PREFIX.length))
  const maxBytes = maxChars * 3
  let out: Uint8Array
  if (supportsNativeBrotli()) {
    out = await pipe(bytes, new DecompressionStream('brotli'), maxBytes)
  } else {
    out = (await brotliWasm()).decompress(bytes)
    if (out.byteLength > maxBytes) throw new InflateLimitError('Decompressed data is too large')
  }
  const text = new TextDecoder('utf-8', { fatal: true }).decode(out)
  if (text.length > maxChars) throw new InflateLimitError('Decompressed data is too large')
  return text
}