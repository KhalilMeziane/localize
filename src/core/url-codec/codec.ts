import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from 'lz-string'
import type { SharePayloadV1, TranslationProject } from '@/core/models/translation'
import { canonicalJsonString, canonicalizePayload, sha256Hex } from './canonical'
import {
  MAX_DECOMPRESSED_CHARS,
  MAX_ENCODED_CHARS,
  getSizeTier,
  type SizeTier,
} from './limits'
import { sharePayloadV1Schema } from './schema'

const FRAGMENT_PREFIX = 'data='

export interface EncodeResult {
  encoded: string
  fragment: string
  urlPath: string
  encodedLength: number
  decompressedLength: number
  tier: SizeTier
  error?: string
}

export interface DecodeResult {
  ok: true
  project: TranslationProject
  payload: SharePayloadV1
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

export function buildSharePayload(project: TranslationProject): SharePayloadV1 {
  const base: SharePayloadV1 = {
    version: 1,
    format: 'translation-project',
    project,
  }
  return base
}

export async function encodeProjectToFragment(
  project: TranslationProject,
  origin: string,
  options?: { includeChecksum?: boolean },
): Promise<EncodeResult> {
  let payload = buildSharePayload(project)
  const includeChecksum = options?.includeChecksum !== false
  let jsonForChecksum = canonicalJsonString(payload)
  if (includeChecksum) {
    const checksum = await sha256Hex(jsonForChecksum)
    payload = { ...payload, checksum }
    jsonForChecksum = canonicalJsonString(payload)
  }
  const decompressedLength = jsonForChecksum.length
  const encoded = compressToEncodedURIComponent(jsonForChecksum)
  const encodedLength = encoded.length
  const tier = getSizeTier(encodedLength)

  if (tier === 'blocked') {
    return {
      encoded,
      fragment: `${FRAGMENT_PREFIX}${encoded}`,
      urlPath: `${origin}/workspace`,
      encodedLength,
      decompressedLength,
      tier,
      error: `Encoded payload exceeds maximum (${MAX_ENCODED_CHARS} characters).`,
    }
  }

  return {
    encoded,
    fragment: `${FRAGMENT_PREFIX}${encoded}`,
    urlPath: `${origin}/workspace#${FRAGMENT_PREFIX}${encoded}`,
    encodedLength,
    decompressedLength,
    tier,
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

  const decompressed = decompressFromEncodedURIComponent(encoded)
  if (decompressed === null || decompressed === '') {
    return {
      ok: false,
      code: 'decompress_failed',
      message: 'Could not decompress project data. The link may be corrupted.',
    }
  }

  if (decompressed.length > MAX_DECOMPRESSED_CHARS) {
    return {
      ok: false,
      code: 'too_large',
      message: 'Decompressed project exceeds size limit (possible decompression bomb).',
    }
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(decompressed)
  } catch {
    return { ok: false, code: 'parse_failed', message: 'Project data is not valid JSON.' }
  }

  const version = (parsed as { version?: number })?.version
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
        message: 'Project data integrity check failed. The link may be corrupted.',
      }
    }
  }

  const project = structuredClone(canonicalizePayload(payload).project)
  return { ok: true, project, payload }
}

export function decodeHashToProject(hash: string): Promise<DecodeResult | DecodeError> {
  const encoded = parseHashFragment(hash)
  if (!encoded) {
    return Promise.resolve({ ok: false, code: 'missing', message: 'No share data found in URL hash.' })
  }
  return decodeFragmentToProject(encoded)
}