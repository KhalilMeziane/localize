import { Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { computeProjectStats } from '@/core/statistics/projectStats'
import { useProjectStore } from '@/store/projectStore'

interface LanguageSheetProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LanguageSheet({ open, onOpenChange }: LanguageSheetProps) {
  const project = useProjectStore((s) => s.project)
  const updateFileMeta = useProjectStore((s) => s.updateFileMeta)
  const removeFile = useProjectStore((s) => s.removeFile)
  const addEmptyLanguage = useProjectStore((s) => s.addEmptyLanguage)
  const reorderFiles = useProjectStore((s) => s.reorderFiles)

  const stats = project ? computeProjectStats(project) : null

  if (!project) return null

  function handleAdd() {
    const n = project!.files.length + 1
    addEmptyLanguage(`lang-${n}`, `lang-${n}.json`, 'json')
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Languages</DialogTitle>
          <DialogDescription>Rename codes, filenames, reorder columns, or remove languages.</DialogDescription>
        </DialogHeader>
        <ul className="space-y-4">
          {project.files.map((file, index) => {
            const langStat = stats?.perLanguage.find((s) => s.fileId === file.id)
            return (
              <li key={file.id} className="space-y-2 rounded-lg border border-[hsl(var(--border))] p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className="lang-chip">{file.language}</span>
                    <Badge variant="chip">{file.format}</Badge>
                  </div>
                  {langStat && (
                    <span className="font-mono text-xs tabular-nums text-[hsl(var(--muted-foreground))]">
                      {langStat.completionPercent}% complete
                    </span>
                  )}
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <Label htmlFor={`lang-${file.id}`}>Language code</Label>
                    <Input
                      id={`lang-${file.id}`}
                      className="mt-1 font-mono"
                      value={file.language}
                      onChange={(e) => updateFileMeta(file.id, { language: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor={`file-${file.id}`}>Filename</Label>
                    <Input
                      id={`file-${file.id}`}
                      className="mt-1 font-mono"
                      value={file.filename}
                      onChange={(e) => updateFileMeta(file.id, { filename: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={index === 0}
                    onClick={() => reorderFiles(index, index - 1)}
                  >
                    Move left
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={index === project.files.length - 1}
                    onClick={() => reorderFiles(index, index + 1)}
                  >
                    Move right
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    className="ms-auto"
                    onClick={() => removeFile(file.id)}
                    disabled={project.files.length <= 1}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </li>
            )
          })}
        </ul>
        <Button variant="secondary" onClick={handleAdd}>
          Add language
        </Button>
      </DialogContent>
    </Dialog>
  )
}