import { FileJson, Upload } from 'lucide-react'
import { useCallback, useMemo, useState, type DragEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  createProject,
  findLanguageIssues,
  mergePreviews,
  parseFileContent,
  previewsToTranslationFiles,
  readFilesAsText,
  sourcesFromFileList,
  type ParsedFilePreview,
  type SourceFile,
} from '@/core/import/importFiles'
import { sourcesFromDrop } from '@/core/import/droppedFiles'
import { FolderPicker } from '@/components/import/FolderPicker'
import { ImportPreviewTable } from '@/components/import/ImportPreviewTable'
import { WorkspaceList } from '@/components/workspace/WorkspaceList'
import { stripShareHash } from '@/core/url-codec/hash'
import { findShareFile } from '@/core/url-codec/shareFile'
import { useProjectStore } from '@/store/projectStore'
import { trackEvent } from '@/analytics/ga'
import { HomeSections } from '@/components/seo/HomeSections'
import { HOME_H1, PRODUCT_DESCRIPTION } from '@/ai-visibility/facts'
import { cn } from '@/lib/utils'

export function UploadPage() {
  const navigate = useNavigate()
  const setProject = useProjectStore((s) => s.setProject)
  const [projectName, setProjectName] = useState('Translation project')
  const [previews, setPreviews] = useState<ParsedFilePreview[]>([])
  const [dragOver, setDragOver] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const processFiles = useCallback(
    async (load: () => Promise<{ sources: SourceFile[]; hadFolder: boolean }>) => {
      setUploadError(null)
      try {
        const { sources, hadFolder } = await load()
        const shared = await findShareFile(sources)
        if (shared) {
          if (sources.length > 1) {
            setUploadError('Open a share file on its own, without other files.')
          } else if (!shared.ok) {
            setUploadError(shared.message)
          } else {
            setProject(shared.project)
            trackEvent('open_share_file', { file_count: shared.project.files.length })
            stripShareHash()
            navigate('/workspace')
          }
          return
        }
        const inputs = await readFilesAsText(sources)
        if (inputs.length === 0) {
          if (hadFolder) setUploadError('No JSON or YAML files found in that folder.')
          return
        }
        const parsed = inputs.map((input) => parseFileContent(input))
        trackEvent('upload_files', {
          file_count: parsed.length,
          format_json: parsed.filter((p) => p.format === 'json').length,
          format_yaml: parsed.filter((p) => p.format === 'yaml').length,
        })
        setPreviews((prev) => mergePreviews(prev, parsed))
      } catch {
        setUploadError('Could not read those files. Please try again.')
      }
    },
    [navigate, setProject],
  )

  const issues = useMemo(() => findLanguageIssues(previews), [previews])
  const validFiles = useMemo(() => previewsToTranslationFiles(previews), [previews])
  const canCreate = validFiles.length > 0 && issues.size === 0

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
      <div className="mb-8 space-y-3 text-center">
        <h1 className="text-2xl font-semibold tracking-tight">{HOME_H1}</h1>
        <p className="text-[14px] leading-relaxed text-[hsl(var(--muted-foreground))]">
          {PRODUCT_DESCRIPTION}
        </p>
        <div className="flex justify-center gap-1.5 pt-1">
          <Badge variant="chip">.json</Badge>
          <Badge variant="chip">.yaml</Badge>
          <Badge variant="chip">.yml</Badge>
        </div>
        <p className="text-[13px]">
          <a href="#formats" className="text-[hsl(var(--ring))] underline-offset-2 hover:underline">
            Supported formats
          </a>
          {' · '}
          <Link
            to="/docs/getting-started"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            Getting started
          </Link>
          {' · '}
          <Link
            to="/docs/i18n-best-practices"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            i18n best practices for developers
          </Link>
          {' · '}
          <Link
            to="/docs/i18n-skill"
            className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
          >
            Copy i18n AI skill
          </Link>
        </p>
      </div>

      <div id="upload">
      <UploadDropzone
        dragOver={dragOver}
        onDragOver={(e) => {
          e.preventDefault()
          setDragOver(true)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragOver(false)
        }}
        onDrop={(e) => {
          e.preventDefault()
          setDragOver(false)
          const dropped = sourcesFromDrop(e.dataTransfer)
          void processFiles(() => dropped)
        }}
        onFiles={(sources, hadFolder) => void processFiles(async () => ({ sources, hadFolder }))}
      />
      </div>
      {uploadError && (
        <p role="alert" className="mt-2 text-center text-[13px] text-rose-700 dark:text-rose-400">
          {uploadError}
        </p>
      )}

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
          <ImportPreviewTable
            previews={previews}
            issues={issues}
            onLanguageChange={(id, language) =>
              setPreviews((list) => list.map((x) => (x.id === id ? { ...x, language } : x)))
            }
            onRemove={(id) => setPreviews((list) => list.filter((x) => x.id !== id))}
          />
        )}

        <Button className="w-full" disabled={!canCreate} onClick={createWorkspace}>
          Open workspace
        </Button>
      </div>

      <HomeSections />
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
  onDragLeave: (e: DragEvent) => void
  onDrop: (e: DragEvent) => void
  onFiles: (files: SourceFile[], hadFolder: boolean) => void
}) {
  return (
    <div
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={cn(
        'flex flex-col items-center rounded-lg border border-dashed bg-[hsl(var(--card))] pb-8 transition-colors',
        dragOver
          ? 'border-[hsl(var(--ring))] bg-[hsl(var(--muted))]'
          : 'border-[hsl(var(--border))] hover:border-[hsl(var(--foreground))]/30 hover:bg-[hsl(var(--muted))]',
      )}
    >
      <label className="flex w-full cursor-pointer flex-col items-center justify-center gap-2 px-6 pb-4 pt-10">
        <input
          type="file"
          className="sr-only"
          multiple
          accept=".json,.yaml,.yml,application/json"
          onChange={(e) => {
            const sources = sourcesFromFileList(e.target.files ?? [])
            e.target.value = ''
            onFiles(sources, false)
          }}
        />
        <Upload className="h-4 w-4 text-[hsl(var(--muted-foreground))]" />
        <div className="text-center">
          <p className="text-[13px] font-medium">Drop files or a folder here, or click to browse</p>
          <p className="mt-1 flex items-center justify-center gap-1 text-xs text-[hsl(var(--muted-foreground))]">
            <FileJson className="h-3.5 w-3.5" />
            JSON / YAML files and Localize share files supported
          </p>
        </div>
      </label>
      <FolderPicker label="Upload folder" onFiles={(files) => onFiles(files, true)} />
      <p className="mt-2 px-6 text-center text-xs text-[hsl(var(--muted-foreground))]">
        Folder names set the language, for example <span className="font-mono">de/translations.json</span>
      </p>
    </div>
  )
}
