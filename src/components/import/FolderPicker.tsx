import { FolderOpen } from 'lucide-react'
import { useRef } from 'react'
import { Button } from '@/components/ui/button'
import { sourcesFromFileList, type SourceFile } from '@/core/import/importFiles'

export function FolderPicker({ label, onFiles }: { label: string; onFiles: (files: SourceFile[]) => void }) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => inputRef.current?.click()}>
        <FolderOpen />
        {label}
      </Button>
      <input
        ref={(el) => {
          inputRef.current = el
          el?.setAttribute('webkitdirectory', '')
        }}
        type="file"
        hidden
        aria-label={label}
        data-testid="folder-input"
        onChange={(e) => {
          const sources = sourcesFromFileList(e.target.files ?? [])
          e.target.value = ''
          if (sources.length) onFiles(sources)
        }}
      />
    </>
  )
}
