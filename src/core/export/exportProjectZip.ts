import JSZip from 'jszip'
import { splitPath } from '@/core/import/detectLanguage'
import type { TranslationFile, TranslationProject } from '@/core/models/translation'
import { serializeTranslationFile } from './exportFile'

function safePath(path: string, fallback: string): string {
  const segments = splitPath(path)
    .map((s) => sanitizeFilename(s))
    .filter((s) => s && s !== '.' && s !== '..')
  return segments.join('/') || fallback
}

/** Picks a unique ZIP path per file, keeping folders and grouping same-named files by language. */
export function zipEntryPaths(files: TranslationFile[]): string[] {
  const paths = files.map((f) => safePath(f.filename, `translations.${f.format}`))
  const counts = new Map<string, number>()
  for (const p of paths) counts.set(p.toLowerCase(), (counts.get(p.toLowerCase()) ?? 0) + 1)

  const used = new Set<string>()
  return files.map((file, i) => {
    let path = paths[i]!
    if (counts.get(path.toLowerCase())! > 1) {
      path = `${safePath(file.language.replace(/[/\\]/g, '_'), 'und')}/${path}`
    }
    let unique = path
    for (let n = 2; used.has(unique.toLowerCase()); n++) {
      unique = /(\.[^./]+)$/.test(path) ? path.replace(/(\.[^./]+)$/, `-${n}$1`) : `${path}-${n}`
    }
    used.add(unique.toLowerCase())
    return unique
  })
}

export async function exportProjectAsZip(project: TranslationProject): Promise<void> {
  const zip = new JSZip()
  const paths = zipEntryPaths(project.files)
  project.files.forEach((file, i) => {
    zip.file(paths[i]!, serializeTranslationFile(file))
  })
  const blob = await zip.generateAsync({ type: 'blob' })
  const name = `${sanitizeFilename(project.name) || 'translations'}.zip`
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, '_').trim()
}
