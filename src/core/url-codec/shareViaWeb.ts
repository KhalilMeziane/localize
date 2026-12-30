import { downloadTextFile } from '@/core/export/exportFile'

export async function shareOrDownloadFile(
  filename: string,
  text: string,
  mimeType = 'application/json',
): Promise<'shared' | 'downloaded'> {
  if (typeof navigator !== 'undefined' && typeof File !== 'undefined' && navigator.canShare) {
    const file = new File([text], filename, { type: mimeType })
    if (navigator.canShare({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: filename })
        return 'shared'
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          throw err
        }
      }
    }
  }
  downloadTextFile(filename, text, mimeType)
  return 'downloaded'
}