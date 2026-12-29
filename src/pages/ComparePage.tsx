import { Upload } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { diffProjects } from '@/core/compare/diffProjects'
import { decodeFragmentToProject, parseHashFragment } from '@/core/url-codec/codec'
import { readShareFile } from '@/core/url-codec/shareFile'
import { trackEvent } from '@/analytics/ga'
import { useProjectStore } from '@/store/projectStore'
import type { TranslationProject } from '@/core/models/translation'
import { cn } from '@/lib/utils'

const selectClass =
  'h-8 rounded-md border border-[hsl(var(--input))] bg-transparent px-2.5 text-[13px] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--ring))]'

export function ComparePage() {
  const current = useProjectStore((s) => s.project)
  const [urlB, setUrlB] = useState('')
  const [projectB, setProjectB] = useState<TranslationProject | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [kindFilter, setKindFilter] = useState<string>('all')
  const [langFilter, setLangFilter] = useState<string>('all')

  const [fileName, setFileName] = useState<string | null>(null)
  const fileInput = useRef<HTMLInputElement>(null)

  async function loadFile(file: File) {
    setError(null)
    setFileName(null)
    try {
      const result = await readShareFile(file)
      if (!result.ok) throw new Error(result.message)
      setProjectB(result.project)
      setFileName(file.name)
      setUrlB('')
      setLangFilter('all')
      trackEvent('compare_snapshots', { file_count: result.project.files.length })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load share file')
      setProjectB(null)
    }
  }

  async function loadB() {
    setError(null)
    setFileName(null)
    let fragment = urlB.trim()
    try {
      if (fragment.includes('#')) {
        const hash = fragment.slice(fragment.indexOf('#'))
        const encoded = parseHashFragment(hash)
        if (!encoded) throw new Error('No data= payload in URL')
        const result = await decodeFragmentToProject(encoded)
        if (!result.ok) throw new Error(result.message)
        setProjectB(result.project)
        trackEvent('compare_snapshots', { file_count: result.project.files.length })
        return
      }
      const result = await decodeFragmentToProject(fragment)
      if (!result.ok) throw new Error(result.message)
      setProjectB(result.project)
      trackEvent('compare_snapshots', { file_count: result.project.files.length })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load snapshot')
      setProjectB(null)
    }
  }

  const diff = useMemo(() => {
    if (!current || !projectB) return null
    return diffProjects(current, projectB)
  }, [current, projectB])

  const filteredRows = useMemo(() => {
    if (!diff) return []
    return diff.rows.filter((row) => {
      const changes = Object.entries(row.perFile)
      if (langFilter !== 'all') {
        const c = row.perFile[langFilter]
        if (!c) return false
        if (kindFilter !== 'all' && c.kind !== kindFilter) return false
        return kindFilter === 'all' || c.kind === kindFilter
      }
      if (kindFilter === 'all') return changes.some(([, c]) => c.kind !== 'unchanged')
      return changes.some(([, c]) => c.kind === kindFilter)
    })
  }, [diff, kindFilter, langFilter])

  return (
    <div className="mx-auto max-w-6xl space-y-4 px-4 py-6">
      <CompareHeader />
      {!current && (
        <p className="rounded-md border border-amber-500/20 bg-amber-500/10 p-3 text-[13px] text-amber-700 dark:text-amber-400">
          Open a workspace first, or paste two full share URLs below. Base snapshot uses your current
          workspace when available.
        </p>
      )}
      <div className="space-y-1.5">
        <Label>Second snapshot (share URL or encoded fragment)</Label>
        <Textarea
          value={urlB}
          onChange={(e) => setUrlB(e.target.value)}
          placeholder="https://example.com/workspace#data=..."
          className="font-mono text-xs"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={loadB}>Load snapshot B</Button>
          <Button variant="outline" onClick={() => fileInput.current?.click()}>
            <Upload />
            Load share file
          </Button>
          <input
            ref={fileInput}
            type="file"
            hidden
            accept=".json,application/json"
            data-testid="compare-file-input"
            onChange={(e) => {
              const file = e.target.files?.[0]
              e.target.value = ''
              if (file) void loadFile(file)
            }}
          />
          {fileName && (
            <span className="break-all text-[13px] text-[hsl(var(--muted-foreground))]">Loaded {fileName}</span>
          )}
        </div>
        {error && <p className="text-[13px] text-rose-700 dark:text-rose-400">{error}</p>}
      </div>

      {current && projectB && diff && (
        <>
          <div className="flex flex-wrap gap-2">
            <select
              className={selectClass}
              value={kindFilter}
              onChange={(e) => setKindFilter(e.target.value)}
            >
              <option value="all">All changes</option>
              <option value="added">Added</option>
              <option value="removed">Removed</option>
              <option value="modified">Modified</option>
              <option value="unchanged">Unchanged</option>
            </select>
            <select
              className={selectClass}
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
            >
              <option value="all">All languages</option>
              {diff.fileLabels.map((l) => (
                <option key={l.id} value={l.language}>
                  {l.language}
                </option>
              ))}
            </select>
          </div>
          <DiffTable rows={filteredRows} languages={diff.fileLabels.map((l) => l.language)} />
        </>
      )}
    </div>
  )
}

function CompareHeader() {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Compare versions</h1>
        <p className="mt-1 text-[13px] text-[hsl(var(--muted-foreground))]">
          Client-side diff between your workspace and a snapshot from a share URL or share file.
        </p>
      </div>
      <Button variant="outline" asChild>
        <Link to="/workspace">Back to workspace</Link>
      </Button>
    </div>
  )
}

function DiffTable({
  rows,
  languages,
}: {
  rows: ReturnType<typeof diffProjects>['rows']
  languages: string[]
}) {
  if (rows.length === 0) {
    return <p className="text-[13px] text-[hsl(var(--muted-foreground))]">No differences for this filter.</p>
  }
  return (
    <div className="overflow-x-auto rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
      <table className="min-w-full text-[13px]">
        <thead className="sticky top-0 bg-[hsl(var(--muted))] text-start">
          <tr>
            <th className="section-label px-3 py-2">Key</th>
            {languages.map((l) => (
              <th key={l} className="px-3 py-2">
                <span className="lang-chip">{l}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.slice(0, 500).map((row) => (
            <tr key={row.displayKey} className="border-t border-[hsl(var(--border))] hover:bg-[hsl(var(--muted))]/50">
              <td className="px-3 py-2 font-mono text-xs">{row.displayKey}</td>
              {languages.map((lang) => {
                const c = row.perFile[lang]
                if (!c) return <td key={lang} className="px-3 py-2 text-[hsl(var(--muted-foreground))]">—</td>
                return (
                  <td key={lang} className={cn('px-3 py-2 align-top', cellClass(c.kind))}>
                    <Badge variant={kindBadge(c.kind)} className="mb-1 uppercase">
                      {c.kind}
                    </Badge>
                    {c.before !== undefined && (
                      <BeforeValue text={c.before} />
                    )}
                    {c.after !== undefined && (
                      <AfterValue text={c.after} />
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {rows.length > 500 && (
        <p className="border-t border-[hsl(var(--border))] px-3 py-2 text-xs text-[hsl(var(--muted-foreground))]">
          Showing first 500 rows.
        </p>
      )}
    </div>
  )
}

function cellClass(kind: string) {
  switch (kind) {
    case 'added':
      return 'bg-emerald-500/10'
    case 'removed':
      return 'bg-rose-500/10'
    case 'modified':
      return 'bg-amber-500/10'
    default:
      return ''
  }
}

function kindBadge(kind: string) {
  switch (kind) {
    case 'added':
      return 'success' as const
    case 'removed':
      return 'danger' as const
    case 'modified':
      return 'warning' as const
    default:
      return 'chip' as const
  }
}

function BeforeValue({ text }: { text: string }) {
  return <div className="font-mono text-xs line-through opacity-60">{text}</div>
}

function AfterValue({ text }: { text: string }) {
  return <div className="font-mono text-xs">{text}</div>
}
