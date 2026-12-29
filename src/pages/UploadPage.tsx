import { FileJson, Upload } from 'lucide-react'
import { useCallback, useState, type DragEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createProject,
  parseFileContent,
  previewsToTranslationFiles,
  readFilesAsText,
  type ParsedFilePreview,
} from '@/core/import/importFiles'
import { WorkspaceList } from '@/components/workspace/WorkspaceList'
import { stripShareHash } from '@/core/url-codec/hash'
import { useProjectStore } from '@/store/projectStore'
import { trackEvent } from '@/analytics/ga'
import { ProductFaq } from '@/components/seo/ProductFaq'
import { cn } from '@/lib/utils'

export function UploadPage() {
  const navigate = useNavigate()
  const setProject = useProjectStore((s) => s.setProject)
  const [projectName, setProjectName] = useState('Translation project')
  const [previews, setPreviews] = useState<ParsedFilePreview[]>([])
  const [dragOver, setDragOver] = useState(false)

  const processFiles = useCallback(async (files: FileList | File[]) => {
    const inputs = await readFilesAsText([...files])
    const parsed = inputs.map((input) => parseFileContent(input))
    trackEvent('upload_files', {
      file_count: parsed.length,
      format_json: parsed.filter((p) => p.format === 'json').length,
      format_yaml: parsed.filter((p) => p.format === 'yaml').length,
    })
    setPreviews((prev) => {
      const byName = new Map(prev.map((p) => [p.filename, p]))
      for (const p of parsed) {
        byName.set(p.filename, p)
      }
      return [...byName.values()]
    })
  }, [])

  const validFiles = previewsToTranslationFiles(previews)
  const canCreate = validFiles.length > 0

  function createWorkspace() {
    const next = createProject(projectName.trim() || 'Translation project', validFiles)
    setProject(next)
    trackEvent('open_workspace', { file_count: validFiles.length })
    stripShareHash()
    navigate('/workspace')
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <WorkspaceList />
      <div className="mb-8 space-y-2 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">Upload translation files</h1>
        <p className="text-[14px] leading-relaxed text-[hsl(var(--muted-foreground))]">
          JSON and YAML stay in your browser. Share a snapshot with a URL. Nothing is stored on a
          server.
        </p>
        <div className="flex justify-center gap-1.5 pt-1">
          <Badge variant="chip">.json</Badge>
          <Badge variant="chip">.yaml</Badge>
          <Badge variant="chip">.yml</Badge>
        </div>
      </div>

      <UploadDropzone
        dragOver={dragOver}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          void processFiles(e.dataTransfer.files)
        }}
        onFiles={(f) => void processFiles(f)}
      />

      <div className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="project-name" className="section-label">Project name</Label>
          <Input
            id="project-name"
            className="bg-[hsl(var(--card))]"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
          />
        </div>

        {previews.length > 0 && (
          <div className="overflow-hidden rounded-lg border border-[hsl(var(--border))]">
            <table className="w-full text-[13px]">
              <thead className="bg-[hsl(var(--muted))] text-start">
                <tr>
                  <th className="section-label px-3 py-2">File</th>
                  <th className="section-label px-3 py-2">Language</th>
                  <th className="section-label px-3 py-2">Format</th>
                  <th className="section-label px-3 py-2">Keys</th>
                  <th className="section-label px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {previews.map((p) => (
                  <tr key={p.filename} className="border-t border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/50">
                    <td className="px-3 py-2 font-mono text-xs">{p.filename}</td>
                    <td className="px-3 py-2">
                      <Input
                        className="h-7 w-24 font-mono text-xs"
                        value={p.language}
                        onChange={(e) =>
                          setPreviews((list) =>
                            list.map((x) =>
                              x.filename === p.filename ? { ...x, language: e.target.value } : x,
                            ),
                          )
                        }
                      />
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant="chip">.{p.format}</Badge>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs tabular-nums">{p.keyCount}</td>
                    <td className="px-3 py-2">
                      {p.errors.length === 0 ? (
                        <Badge variant="success">Ready</Badge>
                      ) : (
                        <Badge variant="danger" title={p.errors.join(', ')}>
                          Error
                        </Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <Button className="w-full" disabled={!canCreate} onClick={createWorkspace}>
          Open workspace
        </Button>
      </div>

      <ProductFaq />
    </div>
  )
}

function UploadDropzone({
  dragOver,
  onDragOver,
  onDragLeave,
  onDrop,
  onFiles,
}: {
  dragOver: boolean
  onDragOver: (e: DragEvent) => void
  onDragLeave: () => void
  onDrop: (e: DragEvent) => void
  onFiles: (files: FileList) => void
}) {
  return (
    <label
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border border-dashed bg-[hsl(var(--card))] px-6 py-10 transition-colors',
        dragOver
          ? 'border-[hsl(var(--ring))] bg-[hsl(var(--muted))]'
          : 'border-[hsl(var(--border))] hover:border-[hsl(var(--foreground))]/30 hover:bg-[hsl(var(--muted))]',
      )}
    >
      <input
        type="file"
        className="sr-only"
        multiple
        accept=".json,.yaml,.yml,application/json"
        onChange={(e) => e.target.files && onFiles(e.target.files)}
      />
      <Upload className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
      <div className="text-center">
        <p className="text-[13px] font-medium">Drop files here or click to browse</p>
        <p className="mt-1 flex items-center justify-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
          <FileJson className="h-3.5 w-3.5" />
          Multiple JSON / YAML files supported
        </p>
      </div>
    </label>
  )
}
