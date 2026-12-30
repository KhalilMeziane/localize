import type { SharePayloadV1 } from '@/core/models/translation'

function sortValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortValue)
  }
  if (value !== null && typeof value === 'object') {
    const obj = value as Record<string, unknown>
    const sorted: Record<string, unknown> = {}
    for (const key of Object.keys(obj).sort()) {
      sorted[key] = sortValue(obj[key])
    }
    return sorted
  }
  return value
}

export function canonicalizePayload(payload: SharePayloadV1): SharePayloadV1 {
  const sortedFiles = [...payload.project.files].sort((a, b) => a.id.localeCompare(b.id))
  const project = {
    ...payload.project,
    files: sortedFiles.map((f) => ({
      ...f,
      translations: sortValue(f.translations) as Record<string, unknown>,
    })),
  }
  return {
    version: payload.version,
    format: payload.format,
    project,
    ...(payload.scope ? { scope: payload.scope } : {}),
    ...(payload.checksum ? { checksum: payload.checksum } : {}),
  }
}

export function canonicalJsonString(payload: SharePayloadV1): string {
  const canonical = canonicalizePayload({ ...payload, checksum: undefined })
  const { checksum: _, ...withoutChecksum } = canonical
  void _
  return JSON.stringify(withoutChecksum)
}

export async function sha256Hex(text: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    return ''
  }
  const data = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}