import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { findLanguageIssues, previewsToTranslationFiles, type ParsedFilePreview } from '@/core/import/importFiles'
import type { TranslationFile } from '@/core/models/translation'
import { ImportPreviewTable } from './ImportPreviewTable'

export function AddFilesDialog({
  initial,
  existing,
  onConfirm,
  onClose,
}: {
  initial: ParsedFilePreview[]
  existing: TranslationFile[]
  onConfirm: (files: TranslationFile[]) => void
  onClose: () => void
}) {
  const [previews, setPreviews] = useState(initial)
  const issues = useMemo(() => findLanguageIssues(previews, existing), [previews, existing])

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Choose languages</DialogTitle>
          <DialogDescription>Set the language for each file before adding it to this workspace.</DialogDescription>
        </DialogHeader>
        <div className="min-w-0">
          <ImportPreviewTable
            previews={previews}
            issues={issues}
            onLanguageChange={(id, language) =>
              setPreviews((list) => list.map((p) => (p.id === id ? { ...p, language } : p)))
            }
            onRemove={(id) => {
              const rest = previews.filter((p) => p.id !== id)
              if (rest.length === 0) onClose()
              else setPreviews(rest)
            }}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button disabled={issues.size > 0} onClick={() => onConfirm(previewsToTranslationFiles(previews))}>
            Add to workspace
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}
