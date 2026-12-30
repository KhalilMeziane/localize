import { ChevronsDown, ChevronsUp, Download, Languages, ListTree, Plus, Share2, Table2 } from 'lucide-react'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { ExportDialog } from '@/components/export/ExportDialog'
import { ShareDialog } from '@/components/share/ShareDialog'
import { KeyOutline } from '@/components/workspace/KeyOutline'
import { LanguageSheet } from '@/components/workspace/LanguageSheet'
import { TranslationTable } from '@/components/workspace/TranslationTable'
import type { EditorFilters } from '@/components/workspace/editorRows'
import { collectNamespaceIds } from '@/components/workspace/keyTree'
import { unionKeyPaths } from '@/core/key-path/tree'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AddFilesDialog } from '@/components/import/AddFilesDialog'
import { FolderPicker } from '@/components/import/FolderPicker'
import { baseName } from '@/core/import/detectLanguage'
import {
  isValidPreview,
  mergeFilesIntoProject,
  parseFileContent,
  previewsToTranslationFiles,
  readFilesAsText,
  sourcesFromFileList,
  type ParsedFilePreview,
  type SourceFile,
} from '@/core/import/importFiles'
import type { TranslationFile } from '@/core/models/translation'
import { findShareFile } from '@/core/url-codec/shareFile'
import { computeProjectStats } from '@/core/statistics/projectStats'
import { trackEvent } from '@/analytics/ga'
import { useProjectStore } from '@/store/projectStore'
import { useDirtyGuard } from '@/hooks/useDirtyGuard'
import { useWorkspaceActions } from '@/hooks/useWorkspaceActions'

const selectClass =
  'flex h-8 w-full min-w-[120px] rounded-md border border-[hsl(var(--input))] bg-[hsl(var(--card))] px-2.5 text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--ring))]'

export function WorkspacePage() {
  const project = useProjectStore((s) => s.project)
  const loadedFromShare = useProjectStore((s) => s.loadedFromShare)
  const shareScope = useProjectStore((s) => s.shareScope)
  const shareBannerDismissed = useProjectStore((s) => s.shareBannerDismissed)
  const dismissShareBanner = useProjectStore((s) => s.dismissShareBanner)
  const setProjectName = useProjectStore((s) => s.setProjectName)
  const appendFiles = useProjectStore((s) => s.appendFiles)
  const [shareOpen, setShareOpen] = useState(false)
  const [exportOpen, setExportOpen] = useState(false)
  const [langOpen, setLangOpen] = useState(false)
  const [pendingFiles, setPendingFiles] = useState<ParsedFilePreview[] | null>(null)
  const [editorView, setEditorView] = useState<'table' | 'outline'>('table')
  const [filters, setFilters] = useState<EditorFilters>({
    keyQuery: '',
    valueQuery: '',
    missingOnly: false,
    modifiedOnly: false,
    languageFilter: null,
  })

  const { saveShared } = useWorkspaceActions()

  useDirtyGuard()

  const stats = useMemo(() => (project ? computeProjectStats(project) : null), [project])

  const allPaths = useMemo(
    () => unionKeyPaths(project?.files.map((f) => f.translations) ?? []),
    [project],
  )
  const pathSignature = useMemo(
    () => allPaths.map((p) => p.join('\0')).sort().join('|'),
    [allPaths],
  )
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    setExpandedIds(new Set(collectNamespaceIds(allPaths)))
    // eslint-disable-next-line react-hooks/exhaustive-deps -- pathSignature tracks the key set
  }, [pathSignature])

  if (!project) {
    return <Navigate to="/" replace />
  }

  const languages = [...new Set(project.files.map((f) => f.language))]
  const statLabels = new Map(
    project.files.map((f) => [
      f.id,
      project.files.some((o) => o.id !== f.id && o.language === f.language)
        ? `${f.language} · ${baseName(f.filename)}`
        : f.language,
    ]),
  )

  function addFiles(newFiles: TranslationFile[]) {
    const current = useProjectStore.getState().project
    if (!current) return
    const { conflicts } = mergeFilesIntoProject(current, newFiles)
    if (conflicts.length) {
      alert(conflicts.join('\n'))
      return
    }
    appendFiles(newFiles)
    trackEvent('add_files', { file_count: newFiles.length })
  }

  async function onAddFiles(files: SourceFile[], hadFolder = false) {
    if (files.length === 0) return
    let previews: ParsedFilePreview[]
    try {
      if (await findShareFile(files)) {
        alert('This is a Localize share file. Open it from the upload page to load the whole project.')
        return
      }
      previews = (await readFilesAsText(files)).map((i) => parseFileContent(i))
    } catch {
      alert('Could not read those files. Please try again.')
      return
    }
    if (hadFolder && previews.length === 0) {
      alert('No JSON or YAML files found in that folder.')
      return
    }
    const valid = previews.filter(isValidPreview)
    if (valid.some((p) => !p.language)) {
      setPendingFiles(valid)
      return
    }
    addFiles(previewsToTranslationFiles(valid))
  }

  return (
    <div className="mx-auto max-w-[1600px] space-y-4 px-4 py-4">
      {loadedFromShare && !shareBannerDismissed && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--muted))] px-3 py-2 text-[13px]">
          <span>
            {shareScope
              ? `Shared subset: ${shareScope.languages.join(', ')} · ${shareScope.filenames.join(', ')}. Not every language or file may be included.`
              : 'Project loaded from a share. You can edit and generate a new link anytime.'}
          </span>
          <div className="flex shrink-0 gap-2">
            <Button size="sm" variant="ghost" onClick={dismissShareBanner}>
              Dismiss
            </Button>
            <Button size="sm" variant="outline" onClick={saveShared}>
              Save as workspace
            </Button>
          </div>
        </div>
      )}

      <ProjectStatsHeader
        projectName={project.name}
        onNameChange={setProjectName}
        stats={stats!}
        labels={statLabels}
      />

      <div className="flex flex-wrap items-end gap-3 rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-3">
        <FilterField label="Search keys">
          <Input
            placeholder="auth.login"
            className="font-mono"
            value={filters.keyQuery}
            onChange={(e) => setFilters((f) => ({ ...f, keyQuery: e.target.value }))}
          />
        </FilterField>
        <FilterField label="Search values">
          <Input
            placeholder="Login"
            value={filters.valueQuery}
            onChange={(e) => setFilters((f) => ({ ...f, valueQuery: e.target.value }))}
          />
        </FilterField>
        <FilterField label="Language">
          <select
            className={selectClass}
            value={filters.languageFilter ?? ''}
            onChange={(e) =>
              setFilters((f) => ({
                ...f,
                languageFilter: e.target.value || null,
              }))
            }
          >
            <option value="">All</option>
            {languages.map((language) => (
              <option key={language} value={language}>
                {language}
              </option>
            ))}
          </select>
        </FilterField>
        <label className="flex items-center gap-2 pb-1.5 text-[13px]">
          <input
            type="checkbox"
            checked={filters.missingOnly}
            onChange={(e) => setFilters((f) => ({ ...f, missingOnly: e.target.checked }))}
          />
          Missing only
        </label>
        <label className="flex items-center gap-2 pb-1.5 text-[13px]">
          <input
            type="checkbox"
            checked={filters.modifiedOnly}
            onChange={(e) => setFilters((f) => ({ ...f, modifiedOnly: e.target.checked }))}
          />
          Modified only
        </label>
        <div className="ms-auto flex flex-wrap gap-1.5">
          <Button variant="outline" size="sm" onClick={() => setLangOpen(true)}>
            <Languages />
            Languages
          </Button>
          <label>
            <Button variant="outline" size="sm" asChild>
              <span>
                <Plus />
                Add files
              </span>
            </Button>
            <input
              type="file"
              className="sr-only"
              multiple
              accept=".json,.yaml,.yml"
              onChange={(e) => {
                const sources = sourcesFromFileList(e.target.files ?? [])
                e.target.value = ''
                void onAddFiles(sources)
              }}
            />
          </label>
          <FolderPicker label="Add folder" onFiles={(files) => void onAddFiles(files, true)} />
          <Button variant="outline" size="sm" onClick={() => setShareOpen(true)}>
            <Share2 />
            Share
          </Button>
          <Button size="sm" onClick={() => setExportOpen(true)}>
            <Download />
            Export
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--card))] p-0.5">
          <Button
            type="button"
            size="sm"
            variant={editorView === 'table' ? 'secondary' : 'ghost'}
            onClick={() => setEditorView('table')}
            aria-pressed={editorView === 'table'}
          >
            <Table2 />
            Table
          </Button>
          <Button
            type="button"
            size="sm"
            variant={editorView === 'outline' ? 'secondary' : 'ghost'}
            onClick={() => setEditorView('outline')}
            aria-pressed={editorView === 'outline'}
          >
            <ListTree />
            Outline
          </Button>
        </div>
        <div className="flex gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => setExpandedIds(new Set(collectNamespaceIds(allPaths)))}
          >
            <ChevronsDown />
            Expand all
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-7 text-xs"
            onClick={() => setExpandedIds(new Set())}
          >
            <ChevronsUp />
            Collapse all
          </Button>
        </div>
      </div>

      {editorView === 'table' ? (
        <TranslationTable filters={filters} expandedIds={expandedIds} onExpandedIdsChange={setExpandedIds} />
      ) : (
        <KeyOutline filters={filters} expandedIds={expandedIds} onExpandedIdsChange={setExpandedIds} />
      )}

      <ShareDialog open={shareOpen} onOpenChange={setShareOpen} />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
      <LanguageSheet open={langOpen} onOpenChange={setLangOpen} />
      {pendingFiles && (
        <AddFilesDialog
          initial={pendingFiles}
          existing={project.files}
          onClose={() => setPendingFiles(null)}
          onConfirm={(files) => {
            setPendingFiles(null)
            addFiles(files)
          }}
        />
      )}
    </div>
  )
}

function FilterField({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-[140px] flex-1 space-y-1">
      <Label className="section-label">{label}</Label>
      {children}
    </div>
  )
}

function ProjectStatsHeader({
  projectName,
  onNameChange,
  stats,
  labels,
}: {
  projectName: string
  onNameChange: (n: string) => void
  stats: ReturnType<typeof computeProjectStats>
  labels: Map<string, string>
}) {
  return (
    <StatsGrid>
      <div className="col-span-full flex flex-wrap items-center justify-between gap-3">
        <Input
          value={projectName}
          onChange={(e) => onNameChange(e.target.value)}
          className="max-w-md bg-[hsl(var(--card))] px-2 text-[15px] font-semibold tracking-tight shadow-none"
        />
        <div className="flex flex-wrap gap-1.5">
          <Badge variant="chip">{stats.fileCount} files</Badge>
          <Badge variant="chip">{stats.uniqueKeys} keys</Badge>
          <Badge variant="outline" className="font-mono tabular-nums">
            {stats.completionPercent}% complete
          </Badge>
        </div>
      </div>
      <StatCard label="Completed" value={String(stats.completedTranslations)} tone="added" />
      <StatCard label="Missing" value={String(stats.missingTranslations)} tone="missing" />
      {stats.perLanguage.map((l) => (
        <StatCard key={l.fileId} label={labels.get(l.fileId) ?? l.language} value={`${l.completionPercent}%`} monoLabel />
      ))}
    </StatsGrid>
  )
}

function StatsGrid({ children }: { children: ReactNode }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">{children}</div>
  )
}

function StatCard({
  label,
  value,
  tone,
  monoLabel,
}: {
  label: string
  value: string
  tone?: 'added' | 'missing'
  monoLabel?: boolean
}) {
  return (
    <div className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-3 py-2.5">
      <p className="section-label">
        {monoLabel ? <span className="font-mono normal-case tracking-normal">{label}</span> : label}
      </p>
      <p
        className={
          tone === 'added'
            ? 'mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-700 dark:text-emerald-400'
            : tone === 'missing'
              ? 'mt-1 font-mono text-lg font-semibold tabular-nums text-rose-700 dark:text-rose-400'
              : 'mt-1 font-mono text-lg font-semibold tabular-nums'
        }
      >
        {value}
      </p>
    </div>
  )
}
