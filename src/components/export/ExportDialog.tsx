import { Download, FileArchive } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { trackEvent } from '@/analytics/ga'
import { exportTranslationFile } from '@/core/export/exportFile'
import { exportProjectAsZip } from '@/core/export/exportProjectZip'
import { useProjectStore } from '@/store/projectStore'

interface ExportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ExportDialog({ open, onOpenChange }: ExportDialogProps) {
  const project = useProjectStore((s) => s.project)
  const [zipping, setZipping] = useState(false)

  async function downloadAll() {
    if (!project) return
    setZipping(true)
    try {
      await exportProjectAsZip(project)
      trackEvent('export_zip', { file_count: project.files.length })
    } finally {
      setZipping(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export translations</DialogTitle>
          <DialogDescription>
            Downloads preserve each file&apos;s original format. Exported files contain only translation
            data.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <Button className="w-full justify-start" onClick={downloadAll} disabled={zipping}>
            <FileArchive />
            {zipping ? 'Building ZIP…' : 'Download all files (ZIP)'}
          </Button>
          <ul className="max-h-64 space-y-1.5 overflow-y-auto">
            {project?.files.map((file) => (
              <li key={file.id}>
                <Button
                  variant="outline"
                  className="w-full justify-between font-normal"
                  onClick={() => {
                    exportTranslationFile(file, undefined, project.files)
                    trackEvent('export_file', { file_format: file.format })
                  }}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span className="lang-chip shrink-0">{file.language}</span>
                    <span className="truncate font-mono text-xs">{file.filename}</span>
                  </span>
                  <Download className="shrink-0" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      </DialogContent>
    </Dialog>
  )
}