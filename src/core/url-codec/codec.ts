import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import type { SharePayloadV1, ShareScope, TranslationProject } from '@/core/models/translation'
import { canonicalJsonString, canonicalizePayload, sha256Hex } from './canonical'
import { BROTLI_PREFIX, brotliToUrl, inflateBrotliFromUrl, supportsBrotli } from './brotli'
import { DEFLATE_PREFIX, InflateLimitError, deflateToUrl, inflateFromUrl, supportsDeflate } from './deflate'
import { CRUSH_PREFIX, crushToUrl, supportsJsonCrush, uncrushFromUrl } from './jsonCrushCodec'
import { LZMA_PREFIX, inflateLzmaFromUrl, lzmaToUrl, supportsJsonUrlLzma } from './jsonUrlLzma'
import {
  buildShareUrlPath,
  CRUSH_MAX_JSON_CHARS,
  FULL_URL_COPY_MAX,
  FULL_URL_GENERATE_MAX,
  LZMA_ENCODE_TIMEOUT_MS,
  LZMA_MAX_JSON_CHARS,
  MAX_DECOMPRESSED_CHARS,
  MAX_ENCODED_CHARS,
  getUrlSizeTier,
  type SizeTier,
} from './limits'
import {
  canonicalSharePayloadV2String,
  compactToSharePayloadV2,
  expandSharePayloadV2,
  type SharePayloadV2,
} from './sharePayloadV2'
import { sharePayloadV1Schema, sharePayloadV2Schema, translationProjectSchema } from './schema'

const FRAGMENT_PREFIX = 'data='
/** lz-string can only beat deflate on small inputs and is slow on large ones. */
const LZ_COMPARE_MAX_CHARS = 20_000
const TOO_LARGE_MESSAGE = 'Decompressed project exceeds size limit (possible decompression bomb).'

function shortest(...candidates: string[]): string {
  return candidates.reduce((a, b) => (b.length < a.length ? b : a))
}

function withTimeout(promise: Promise<string>, ms: number): Promise<string | null> {
  return Promise.race([
    promise,
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), ms)
    }),
  ]).catch(() => null)
}

/** Runs on the main thread; a Web Worker is unnecessary for typical projects (<2s). */
export async function compressShareJson(json: string): Promise<string> {
  const pending: Promise<string | null>[] = []
  const len = json.length
  if (supportsBrotli()) pending.push(brotliToUrl(json).catch(() => null))
  if (supportsDeflate()) pending.push(deflateToUrl(json).catch(() => null))
  if (supportsJsonUrlLzma() && len <= LZMA_MAX_JSON_CHARS) {
    pending.push(withTimeout(lzmaToUrl(json), LZMA_ENCODE_TIMEOUT_MS))
  }
  if (supportsJsonCrush() && len <= CRUSH_MAX_JSON_CHARS) {
    pending.push(Promise.resolve(crushToUrl(json)))
  }

  const candidates = (await Promise.all(pending)).filter((c): c is string => c !== null)
  if (candidates.length === 0) return compressToEncodedURIComponent(json)
  if (json.length <= LZ_COMPARE_MAX_CHARS) {
    candidates.push(compressToEncodedURIComponent(json))
  }
  return shortest(...candidates)
}

export interface EncodeResult {
  encoded: string
  fragment: string
  urlPath: string
  encodedLength: number
  decompressedLength: number
  tier: SizeTier
  copyAllowed: boolean
  linkOffered: boolean
  payloadVersion: 1 | 2
  error?: string
}

export type DecodedSharePayload = SharePayloadV1 | SharePayloadV2

export interface DecodeResult {
  ok: true
  project: TranslationProject
  payload: DecodedSharePayload
  scope?: ShareScope
}

export interface DecodeError {
  ok: false
  code:
    | 'missing'
    | 'too_large'
    | 'decompress_failed'
    | 'parse_failed'
    | 'schema_invalid'
    | 'unsupported_version'
    | 'checksum_mismatch'
  message: string
}

export function buildSharePayload(project: TranslationProject, scope?: ShareScope): SharePayloadV1 {
  return {
    version: 1,
    format: 'translation-project',
    project,
    ...(scope ? { scope } : {}),
  }
}

async function pickCompressedSharePayload(
  project: TranslationProject,
  scope?: ShareScope,
): Promise<{ encoded: string; payloadVersion: 1 | 2; decompressedLength: number }> {
  const jsonV1 = canonicalJsonString(buildSharePayload(project, scope))
  const jsonV2 = canonicalSharePayloadV2String(compactToSharePayloadV2(project, scope))
  // Skip v2 compression when canonical JSON is already smaller (v2 cannot win on wire).
  if (jsonV2.length >= jsonV1.length) {
    const encV1 = await compressShareJson(jsonV1)
    return { encoded: encV1, payloadVersion: 1, decompressedLength: jsonV1.length }
  }
  const [encV1, encV2] = await Promise.all([compressShareJson(jsonV1), compressShareJson(jsonV2)])
  if (encV2.length < encV1.length) {
    return { encoded: encV2, payloadVersion: 2, decompressedLength: jsonV2.length }
  }
  return { encoded: encV1, payloadVersion: 1, decompressedLength: jsonV1.length }
}

export async function encodeProjectToFragment(
  project: TranslationProject,
  origin: string,
  options?: { scope?: ShareScope; includeChecksum?: boolean },
): Promise<EncodeResult> {
  void options?.includeChecksum
  const scope = options?.scope
  const { encoded, payloadVersion, decompressedLength } = await pickCompressedSharePayload(project, scope)
  const encodedLength = encoded.length
  const urlPath = buildShareUrlPath(origin, encoded)
  const tier = getUrlSizeTier(urlPath.length, encodedLength)
  const copyAllowed = urlPath.length <= FULL_URL_COPY_MAX
  const linkOffered =
    encodedLength <= MAX_ENCODED_CHARS && urlPath.length <= FULL_URL_GENERATE_MAX

  if (tier === 'blocked') {
    return {
      encoded,
      fragment: `${FRAGMENT_PREFIX}${encoded}`,
      urlPath,
      encodedLength,
      decompressedLength,
      tier,
      copyAllowed: false,
      linkOffered: false,
      payloadVersion,
      error: `Encoded payload exceeds maximum (${MAX_ENCODED_CHARS} characters).`,
    }
  }

  return {
    encoded,
    fragment: `${FRAGMENT_PREFIX}${encoded}`,
    urlPath: linkOffered ? urlPath : urlPath,
    encodedLength,
    decompressedLength,
    tier,
    copyAllowed,
    linkOffered,
    payloadVersion,
  }
}

export function parseHashFragment(hash: string): string | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash
  if (!raw.startsWith(FRAGMENT_PREFIX)) return null
  return raw.slice(FRAGMENT_PREFIX.length)
}

export async function decodeFragmentToProject(encoded: string): Promise<DecodeResult | DecodeError> {
  if (!encoded) {
    return { ok: false, code: 'missing', message: 'No project data in URL.' }
  }
  if (encoded.length > MAX_ENCODED_CHARS) {
    return {
      ok: false,
      code: 'too_large',
      message: 'Encoded payload exceeds the maximum allowed size.',
    }
  }

  let decompressed: string | null
  try {
    if (encoded.startsWith(CRUSH_PREFIX)) {
      decompressed = uncrushFromUrl(encoded, MAX_DECOMPRESSED_CHARS)
    } else if (encoded.startsWith(LZMA_PREFIX)) {
      decompressed = await inflateLzmaFromUrl(encoded, MAX_DECOMPRESSED_CHARS)
    } else if (encoded.startsWith(BROTLI_PREFIX)) {
      decompressed = await inflateBrotliFromUrl(encoded, MAX_DECOMPRESSED_CHARS)
    } else if (encoded.startsWith(DEFLATE_PREFIX)) {
      decompressed = await inflateFromUrl(encoded, MAX_DECOMPRESSED_CHARS)
    } else {
      decompressed = decompressFromEncodedURIComponent(encoded)
    }
  } catch (e) {
    if (e instanceof InflateLimitError) return { ok: false, code: 'too_large', message: TOO_LARGE_MESSAGE }
    decompressed = null
  }
  if (decompressed === null || decompressed === '') {
    return {
      ok: false,
      code: 'decompress_failed',
      message: 'Could not decompress project data. The link may be corrupted or truncated.',
    }
  }

  if (decompressed.length > MAX_DECOMPRESSED_CHARS) {
    return {
      ok: false,
      code: 'too_large',
      message: TOO_LARGE_MESSAGE,
    }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(decompressed)
  } catch {
    return { ok: false, code: 'parse_failed', message: 'Project data is not valid JSON.' }
  }
  return validateSharePayload(parsed)
}

/** Validates a parsed share payload from a link or a share file. */
export async function validateSharePayload(parsed: unknown): Promise<DecodeResult | DecodeError> {
  const version = (parsed as { version?: number })?.version

  if (version === 2) {
    const validated = sharePayloadV2Schema.safeParse(parsed)
    if (!validated.success) {
      return { ok: false, code: 'schema_invalid', message: 'Project data failed validation.' }
    }
    const payload = validated.data as SharePayloadV2
    const expanded = expandSharePayloadV2(payload)
    const projectCheck = translationProjectSchema.safeParse(expanded)
    if (!projectCheck.success) {
      return { ok: false, code: 'schema_invalid', message: 'Project data failed validation.' }
    }
    const project = structuredClone(expanded)
    return { ok: true, project, payload, scope: payload.scope }
  }

  if (version !== undefined && version !== 1) {
    return {
      ok: false,
      code: 'unsupported_version',
      message: `Unsupported share format version: ${version}.`,
    }
  }

  const validated = sharePayloadV1Schema.safeParse(parsed)
  if (!validated.success) {
    return {
      ok: false,
      code: 'schema_invalid',
      message: 'Project data failed validation.',
    }
  }

  const payload = validated.data as SharePayloadV1
  if (payload.checksum) {
    const jsonForChecksum = canonicalJsonString({ ...payload, checksum: undefined })
    const expected = await sha256Hex(jsonForChecksum)
    if (expected && expected !== payload.checksum) {
      return {
        ok: false,
        code: 'checksum_mismatch',
        message: 'Project data integrity check failed. The data may be corrupted.',
      }
    }
  }

  const project = structuredClone(canonicalizePayload(payload).project)
  return { ok: true, project, payload, scope: payload.scope }
}

export function decodeHashToProject(hash: string): Promise<DecodeResult | DecodeError> {
  const encoded = parseHashFragment(hash)
  if (!encoded) {
    return Promise.resolve({ ok: false, code: 'missing', message: 'No share data found in URL hash.' })
  }
  return decodeFragmentToProject(encoded).then(async (result) => {
    if (result.ok) return result
    try {
      const decoded = decodeURIComponent(encoded)
      if (decoded !== encoded) return decodeFragmentToProject(decoded)
    } catch {
      /* keep the original error when the fragment is not URI-encoded */
    }
    return result
  })
}