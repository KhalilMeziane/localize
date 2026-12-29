import { ChevronDown, ChevronRight } from 'lucide-react'
import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { pathToString, pathsEqual, type KeyPath } from '@/core/key-path/types'
import { getValueAtPath, isMissingValue, unionKeyPaths, valueToEditableString } from '@/core/key-path/tree'
import type { TranslationProject } from '@/core/models/translation'
import { getTextDirection } from '@/core/rtl/languageDirection'
import { useProjectStore } from '@/store/projectStore'
import { cn } from '@/lib/utils'
import { filterLeafPaths, rowHasModified, type EditorFilters } from './editorRows'
import {
  buildTableTreeRows,
  collectAncestorNamespaceIds,
  type TableTreeRow,
} from './keyTree'

const INDENT_PX = 14

type Selection = { kind: 'leaf' | 'namespace'; path: KeyPath }

interface KeyOutlineProps {
  filters: EditorFilters
  expandedIds: Set<string>
  onExpandedIdsChange: Dispatch<SetStateAction<Set<string>>>
}

export function KeyOutline({ filters, expandedIds, onExpandedIdsChange }: KeyOutlineProps) {
  const project = useProjectStore((s) => s.project)!
  const baseline = useProjectStore((s) => s.baselineProject)
  const [selection, setSelection] = useState<Selection | null>(null)

  const allPaths = useMemo(
    () => unionKeyPaths(project.files.map((f) => f.translations)),
    [project],
  )
  const filteredPaths = useMemo(
    () => filterLeafPaths(allPaths, project, baseline, filters),
    [allPaths, project, baseline, filters],
  )

  const activeSelection =
    selection &&
    filteredPaths.some(
      (path) => pathsEqual(path, selection.path) || isPathPrefix(selection.path, path),
    )
      ? selection
      : null

  const filtersActive = Boolean(
    filters.keyQuery.trim() ||
      filters.valueQuery.trim() ||
      filters.missingOnly ||
      filters.modifiedOnly ||
      filters.languageFilter,
  )

  const effectiveExpanded = new Set(expandedIds)
  if (filtersActive) {
    for (const id of collectAncestorNamespaceIds(filteredPaths)) effectiveExpanded.add(id)
  }

  const rows = buildTableTreeRows(filteredPaths, effectiveExpanded)

  function revealPath(path: KeyPath) {
    onExpandedIdsChange((prev) => {
      const next = new Set(prev)
      for (const id of collectAncestorNamespaceIds([path])) next.add(id)
      return next
    })
  }

  function toggleNamespace(id: string) {
    onExpandedIdsChange((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="flex h-[min(72vh,760px)] flex-col overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] md:flex-row">
      <div className="flex max-h-[42%] min-h-0 shrink-0 flex-col border-b border-[hsl(var(--border))] md:max-h-none md:w-[280px] md:border-e md:border-b-0">
        <div className="min-h-0 flex-1 overflow-auto">
          {rows.length === 0 ? (
            <p className="p-6 text-center text-[13px] text-[hsl(var(--muted-foreground))]">
              No keys match your filters.
            </p>
          ) : (
            rows.map((row) => (
              <OutlineRow
                key={row.id}
                row={row}
                selected={activeSelection !== null && sameSelection(activeSelection, row)}
                expanded={row.kind === 'namespace' && effectiveExpanded.has(row.id)}
                status={
                  row.kind === 'leaf'
                    ? leafStatus(row.path, project, baseline, filters.languageFilter)
                    : null
                }
                onToggle={() => row.kind === 'namespace' && toggleNamespace(row.id)}
                onSelect={() =>
                  setSelection(
                    row.kind === 'namespace'
                      ? { kind: 'namespace', path: row.pathPrefix }
                      : { kind: 'leaf', path: row.path },
                  )
                }
              />
            ))
          )}
        </div>
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">
        {activeSelection?.kind === 'leaf' ? (
          <LeafInspector
            key={activeSelection.path.join('\0')}
            path={activeSelection.path}
            onDeleted={() => setSelection(null)}
            onRenamed={(path) => {
              revealPath(path)
              setSelection({ kind: 'leaf', path })
            }}
          />
        ) : activeSelection?.kind === 'namespace' ? (
          <NamespaceInspector
            key={activeSelection.path.join('\0')}
            path={activeSelection.path}
            keyCount={countKeysUnder(filteredPaths, activeSelection.path)}
            onDeleted={() => setSelection(null)}
            onAdded={(path) => {
              revealPath(path)
              setSelection({ kind: 'leaf', path })
            }}
          />
        ) : (
          <p className="p-8 text-center text-[13px] text-[hsl(var(--muted-foreground))]">
            Select a key to edit it.
          </p>
        )}
      </div>
    </div>
  )
}

function OutlineRow({
  row,
  selected,
  expanded,
  status,
  onToggle,
  onSelect,
}: {
  row: TableTreeRow
  selected: boolean
  expanded: boolean
  status: 'missing' | 'modified' | null
  onToggle: () => void
  onSelect: () => void
}) {
  const label = row.kind === 'namespace' ? row.segment : row.label
  const title = row.kind === 'namespace' ? pathToString(row.pathPrefix) : row.displayKey
  return (
    <div
      className={cn(
        'flex min-w-0 items-center gap-1 pe-2 hover:bg-[hsl(var(--muted))]/60',
        selected && 'bg-[hsl(var(--muted))]',
      )}
      style={{ paddingInlineStart: 8 + row.depth * INDENT_PX }}
    >
      {row.kind === 'namespace' ? (
        <button
          type="button"
          className="flex h-7 w-5 shrink-0 items-center justify-center text-[hsl(var(--muted-foreground))]"
          aria-expanded={expanded}
          aria-label={expanded ? `Collapse ${label}` : `Expand ${label}`}
          onClick={onToggle}
        >
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </button>
      ) : (
        <span className="w-5 shrink-0" />
      )}
      <button
        type="button"
        className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-start"
        title={title}
        onClick={onSelect}
      >
        <span className="truncate font-mono text-[12px]">{label}</span>
        {status === 'missing' && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500" title="Missing" />}
        {status === 'modified' && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" title="Modified" />}
      </button>
    </div>
  )
}

function LeafInspector({
  path,
  onDeleted,
  onRenamed,
}: {
  path: KeyPath
  onDeleted: () => void
  onRenamed: (path: KeyPath) => void
}) {
  const project = useProjectStore((s) => s.project)!
  const baseline = useProjectStore((s) => s.baselineProject)
  const setTranslationValue = useProjectStore((s) => s.setTranslationValue)
  const removeTranslationKey = useProjectStore((s) => s.removeTranslationKey)
  const renameTranslationKey = useProjectStore((s) => s.renameTranslationKey)
  const [draft, setDraft] = useState(() => pathToString(path))
  const [error, setError] = useState<string | null>(null)

  function commitRename() {
    const current = pathToString(path)
    if (draft.trim() === current) {
      setError(null)
      return
    }
    const segments = parseKeyInput(draft)
    if (!segments) {
      setError('Enter a key path.')
      return
    }
    if (pathsEqual(segments, path)) {
      setDraft(current)
      setError(null)
      return
    }
    const result = renameTranslationKey(path, segments)
    if (result === 'collision') {
      setError('A different value already exists at this key.')
      return
    }
    if (result === 'invalid') {
      setError('Enter a different key path.')
      return
    }
    setError(null)
    onRenamed(segments)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="space-y-1">
        <Label className="section-label" htmlFor="key-path">
          Key
        </Label>
        <Input
          id="key-path"
          className="font-mono text-[13px]"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value)
            setError(null)
          }}
          onBlur={commitRename}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              commitRename()
            }
          }}
        />
        {error && <p className="text-[12px] text-rose-700 dark:text-rose-400">{error}</p>}
      </div>
      <div className="space-y-2">
        {project.files.map((file) => {
          const value = getValueAtPath(file.translations, path)
          const missing = value === undefined || isMissingValue(value)
          const modified = rowHasModified(path, project, baseline, file.id)
          return (
            <div
              key={file.id}
              className={cn(
                'space-y-1.5 rounded-md border border-[hsl(var(--border))] p-2',
                missing && 'border-rose-500/30 bg-rose-500/10',
                modified && !missing && 'border-amber-500/30 bg-amber-500/10',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="lang-chip">{file.language}</span>
                <span className="truncate font-mono text-[11px] text-[hsl(var(--muted-foreground))]" title={file.filename}>
                  {file.filename}
                </span>
              </div>
              <Textarea
                dir={getTextDirection(file.language)}
                rows={2}
                className="min-h-16"
                aria-label={`${file.language} translation`}
                value={valueToEditableString(value)}
                placeholder={missing ? 'Missing' : ''}
                onChange={(e) => setTranslationValue(file.id, path, e.target.value)}
              />
            </div>
          )
        })}
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          removeTranslationKey(path)
          onDeleted()
        }}
      >
        Delete key
      </Button>
    </div>
  )
}

function NamespaceInspector({
  path,
  keyCount,
  onDeleted,
  onAdded,
}: {
  path: KeyPath
  keyCount: number
  onDeleted: () => void
  onAdded: (path: KeyPath) => void
}) {
  const addTranslationKey = useProjectStore((s) => s.addTranslationKey)
  const removeTranslationKey = useProjectStore((s) => s.removeTranslationKey)
  const [child, setChild] = useState('')

  function addChild() {
    const segments = parseKeyInput(child)
    if (!segments) return
    const next = [...path, ...segments]
    addTranslationKey(next)
    setChild('')
    onAdded(next)
  }

  return (
    <div className="space-y-4 p-4">
      <div className="space-y-1">
        <p className="section-label">Group</p>
        <p className="font-mono text-[13px]">{pathToString(path)}</p>
        <p className="text-[13px] text-[hsl(var(--muted-foreground))]">
          {keyCount} {keyCount === 1 ? 'key' : 'keys'}
        </p>
      </div>
      <div className="flex flex-wrap gap-1.5">
        <Input
          className="max-w-xs font-mono text-[13px]"
          placeholder="Child key (e.g. save)"
          value={child}
          onChange={(e) => setChild(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              addChild()
            }
          }}
        />
        <Button type="button" variant="secondary" onClick={addChild}>
          Add key
        </Button>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          removeTranslationKey(path)
          onDeleted()
        }}
      >
        Delete group
      </Button>
    </div>
  )
}

function parseKeyInput(raw: string): string[] | null {
  const trimmed = raw.trim()
  if (!trimmed) return null
  const segments = trimmed.split('.').map((segment) => segment.replace(/^"|"$/g, ''))
  if (segments.some((segment) => segment.length === 0)) return null
  return segments
}

function isPathPrefix(prefix: KeyPath, path: KeyPath): boolean {
  if (prefix.length >= path.length) return false
  return prefix.every((segment, index) => segment === path[index])
}

function sameSelection(selection: Selection, row: TableTreeRow): boolean {
  if (selection.kind === 'leaf' && row.kind === 'leaf') return pathsEqual(selection.path, row.path)
  if (selection.kind === 'namespace' && row.kind === 'namespace') {
    return pathsEqual(selection.path, row.pathPrefix)
  }
  return false
}

function countKeysUnder(paths: KeyPath[], prefix: KeyPath): number {
  return paths.filter((path) => pathsEqual(path, prefix) || isPathPrefix(prefix, path)).length
}

function leafStatus(
  path: KeyPath,
  project: TranslationProject,
  baseline: TranslationProject | null,
  languageFilter: string | null,
): 'missing' | 'modified' | null {
  const files = project.files.filter((file) => !languageFilter || file.language === languageFilter)
  const missing = files.some((file) => {
    const value = getValueAtPath(file.translations, path)
    return value === undefined || isMissingValue(value)
  })
  if (missing) return 'missing'
  if (files.some((file) => rowHasModified(path, project, baseline, file.id))) return 'modified'
  return null
}
