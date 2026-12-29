/** Marks deflate payloads. lz-string's URL alphabet never contains a dot. */
export const DEFLATE_PREFIX = '2.'

export class InflateLimitError extends Error {}

export function supportsDeflate(): boolean {
  if (typeof CompressionStream === 'undefined' || typeof DecompressionStream === 'undefined') return false
  try {
    new CompressionStream('deflate-raw')
    return true
  } catch {
    return false
  }
}

export async function pipe(
  input: Uint8Array<ArrayBuffer>,
  transform: CompressionStream | DecompressionStream,
  maxBytes = Infinity,
): Promise<Uint8Array> {
  const writer = transform.writable.getWriter()
  // Errors from bad input surface on the reader side.
  writer.write(input).catch(() => {})
  writer.close().catch(() => {})

  const reader = transform.readable.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > maxBytes) {
      reader.cancel().catch(() => {})
      throw new InflateLimitError('Decompressed data is too large')
    }
    chunks.push(value)
  }
  const out = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.byteLength
  }
  return out
}

export function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  if (!/^[A-Za-z0-9_-]+$/.test(text)) throw new Error('Invalid base64url')
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export async function deflateToUrl(text: string): Promise<string> {
  const bytes = await pipe(new TextEncoder().encode(text), new CompressionStream('deflate-raw'))
  return DEFLATE_PREFIX + toBase64Url(bytes)
}

/** Throws InflateLimitError once the output exceeds `maxChars`. */
export async function inflateFromUrl(encoded: string, maxChars: number): Promise<string> {
  const bytes = fromBase64Url(encoded.slice(DEFLATE_PREFIX.length))
  // One UTF-16 code unit takes at most 3 UTF-8 bytes.
  const out = await pipe(bytes, new DecompressionStream('deflate-raw'), maxChars * 3)
  const text = new TextDecoder('utf-8', { fatal: true }).decode(out)
  if (text.length > maxChars) throw new InflateLimitError('Decompressed data is too large')
  return text
}
