import { sanitizeFilename } from '@/core/export/exportProjectZip'
import type { ShareScope, TranslationProject } from '@/core/models/translation'
import { canonicalJsonString, sha256Hex } from './canonical'
import { buildSharePayload, validateSharePayload, type DecodeError, type DecodeResult } from './codec'
import { MAX_SHARE_FILE_BYTES, MAX_SHARE_FILE_MB } from './limits'

const SHARE_FORMAT = 'translation-project'
const SHARE_SUFFIX = '.localize.json'
const SNIFF_BYTES = 512
const HEADER = /^\uFEFF?\s*\{\s*"version"\s*:\s*\d+\s*,\s*"format"\s*:\s*"translation-project"/

type ShareFileResult = DecodeResult | DecodeError

function tooLarge(message: string): DecodeError {
  return { ok: false, code: 'too_large', message }
}

export async function createShareFile(
  project: TranslationProject,
  scope?: ShareScope,
): Promise<{ ok: true; filename: string; text: string } | DecodeError> {
  const payload = buildSharePayload(project, scope)
  const checksum = await sha256Hex(canonicalJsonString(payload))
  const text = JSON.stringify(checksum ? { ...payload, checksum } : payload)
  if (new TextEncoder().encode(text).byteLength > MAX_SHARE_FILE_BYTES) {
    return tooLarge(
      `This project is larger than the ${MAX_SHARE_FILE_MB} MB limit for share files. Export the files as a ZIP instead.`,
    )
  }
  return { ok: true, filename: `${sanitizeFilename(project.name) || 'project'}${SHARE_SUFFIX}`, text }
}

function isSharePayload(value: unknown): boolean {
  if (typeof value !== 'object' || value === null) return false
  const { format, version } = value as { format?: unknown; version?: unknown }
  return format === SHARE_FORMAT && typeof version === 'number'
}

function parseJson(text: string): { ok: true; value: unknown } | { ok: false } {
  try {
    return { ok: true, value: JSON.parse(text.replace(/^\uFEFF/, '')) }
  } catch {
    return { ok: false }
  }
}

async function fromParsed(parsed: ReturnType<typeof parseJson>): Promise<ShareFileResult> {
  if (!parsed.ok) {
    return { ok: false, code: 'parse_failed', message: 'This share file is damaged or incomplete.' }
  }
  if (!isSharePayload(parsed.value)) {
    return { ok: false, code: 'schema_invalid', message: 'This is not a Localize share file.' }
  }
  const result = await validateSharePayload(parsed.value)
  if (!result.ok) return result
  // Validation sorts files and keys; a file can keep the sender's order.
  return { ...result, project: structuredClone(result.project) }
}

const FILE_TOO_LARGE = `This share file is larger than the ${MAX_SHARE_FILE_MB} MB limit.`

/** Reads a file the user picked as a share file. */
export async function readShareFile(file: File): Promise<ShareFileResult> {
  if (file.size > MAX_SHARE_FILE_BYTES) return tooLarge(FILE_TOO_LARGE)
  return fromParsed(parseJson(await file.text()))
}

/** Returns null when the file is an ordinary translation file. */
export async function detectShareFile(file: File): Promise<ShareFileResult | null> {
  const name = file.name.toLowerCase()
  if (!name.endsWith('.json')) return null
  const named = name.endsWith(SHARE_SUFFIX)

  if (file.size > MAX_SHARE_FILE_BYTES) {
    const head = await file.slice(0, SNIFF_BYTES).text()
    return named || HEADER.test(head) ? tooLarge(FILE_TOO_LARGE) : null
  }

  const text = await file.text()
  if (!named && !text.includes(SHARE_FORMAT)) return null
  const parsed = parseJson(text)
  const looksLikeShare = parsed.ok ? isSharePayload(parsed.value) : named || HEADER.test(text)
  return looksLikeShare ? fromParsed(parsed) : null
}

/** Finds the first share file among loose files, ignoring files inside folders. */
export async function findShareFile(
  sources: { file: File; path?: string }[],
): Promise<ShareFileResult | null> {
  for (const source of sources) {
    if (source.path) continue
    const result = await detectShareFile(source.file)
    if (result) return result
  }
  return null
}
