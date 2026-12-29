import JSZip from 'jszip'
import type { TranslationProject } from '@/core/models/translation'
import { serializeTranslationFile } from './exportFile'

export async function exportProjectAsZip(project: TranslationProject): Promise<void> {
  const zip = new JSZip()
  for (const file of project.files) {
    const content = serializeTranslationFile(file)
    zip.file(file.filename, content)
  }
  const blob = await zip.generateAsync({ type: 'blob' })
  const name = `${sanitizeFilename(project.name) || 'translations'}.zip`
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

function sanitizeFilename(name: string): string {
  return name.replace(/[<>:"/\\|?*]/g, '_').trim()
}