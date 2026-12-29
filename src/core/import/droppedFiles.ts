import { formatFromFilename } from '@/core/adapters'
import { isIgnoredFolder, type SourceFile } from './importFiles'

function readEntryFile(entry: FileSystemFileEntry): Promise<File> {
  return new Promise((resolve, reject) => entry.file(resolve, reject))
}

async function readDirectory(entry: FileSystemDirectoryEntry): Promise<FileSystemEntry[]> {
  const reader = entry.createReader()
  const all: FileSystemEntry[] = []
  // Browsers return directory contents in batches until an empty batch arrives.
  for (;;) {
    const batch = await new Promise<FileSystemEntry[]>((resolve, reject) => reader.readEntries(resolve, reject))
    if (batch.length === 0) return all
    all.push(...batch)
  }
}

async function walk(entry: FileSystemEntry, parent: string, out: SourceFile[]): Promise<void> {
  const path = `${parent}/${entry.name}`
  if (entry.isDirectory) {
    if (isIgnoredFolder(entry.name)) return
    for (const child of await readDirectory(entry as FileSystemDirectoryEntry)) await walk(child, path, out)
  } else if (formatFromFilename(entry.name)) {
    out.push({ file: await readEntryFile(entry as FileSystemFileEntry), path })
  }
}

/** Collects dropped files, expanding folders. Must be called synchronously inside the drop handler. */
export async function sourcesFromDrop(data: DataTransfer): Promise<{ sources: SourceFile[]; hadFolder: boolean }> {
  const files = [...data.files]
  const entries = [...(data.items ?? [])]
    .filter((item) => item.kind === 'file')
    .map((item) => item.webkitGetAsEntry?.() ?? null)

  const hadFolder = entries.some((e) => e?.isDirectory)
  if (!hadFolder || entries.some((e) => !e)) {
    return { sources: files.map((file) => ({ file })), hadFolder: false }
  }

  const sources: SourceFile[] = []
  for (const entry of entries as FileSystemEntry[]) {
    if (entry.isDirectory) {
      for (const child of await readDirectory(entry as FileSystemDirectoryEntry)) {
        await walk(child, entry.name, sources)
      }
    } else {
      sources.push({ file: await readEntryFile(entry as FileSystemFileEntry) })
    }
  }
  return { sources, hadFolder }
}
