import { useVirtualizer } from '@tanstack/react-virtual'
import { ChevronDown, ChevronRight } from 'lucide-react'
import { useMemo, useRef, type CSSProperties, type Dispatch, type SetStateAction } from 'react'
import { Input } from '@/components/ui/input'
import { getTextDirection } from '@/core/rtl/languageDirection'
import { unionKeyPaths, getValueAtPath, isMissingValue, valueToEditableString } from '@/core/key-path/tree'
import type { TranslationProject } from '@/core/models/translation'
import { useProjectStore } from '@/store/projectStore'
import { filterLeafPaths, rowHasModified, type EditorFilters } from './editorRows'
import {
  buildTableTreeRows,
  collectAncestorNamespaceIds,
  type TableTreeRow,
} from './keyTree'
import { cn } from '@/lib/utils'

const KEY_COLUMN_PX = 320
const MIN_LANG_COLUMN_PX = 160
const INDENT_PX = 14

function tableGridStyle(languageCount: number): CSSProperties {
  const minWidth = KEY_COLUMN_PX + languageCount * MIN_LANG_COLUMN_PX
  return {
    display: 'grid',
    width: '100%',
    minWidth,
    gridTemplateColumns: `${KEY_COLUMN_PX}px repeat(${languageCount}, minmax(${MIN_LANG_COLUMN_PX}px, 1fr))`,
  }
}

interface TranslationTableProps {
  filters: EditorFilters
  expandedIds: Set<string>
  onExpandedIdsChange: Dispatch<SetStateAction<Set<string>>>
}

export function TranslationTable({ filters, expandedIds, onExpandedIdsChange }: TranslationTableProps) {
  const project = useProjectStore((s) => s.project)!
  const baseline = useProjectStore((s) => s.baselineProject)
  const setTranslationValue = useProjectStore((s) => s.setTranslationValue)
  const parentRef = useRef<HTMLDivElement>(null)

  const allPaths = useMemo(
    () => unionKeyPaths(project.files.map((f) => f.translations)),
    [project],
  )

  const filteredPaths = useMemo(
    () => filterLeafPaths(allPaths, project, baseline, filters),
    [allPaths, project, baseline, filters],
  )

  const effectiveExpanded = useMemo(() => {
    const forced = collectAncestorNamespaceIds(filteredPaths)
    const filtersActive =
      filters.keyQuery.trim() ||
      filters.valueQuery.trim() ||
      filters.missingOnly ||
      filters.modifiedOnly ||
      filters.languageFilter
    const merged = new Set(expandedIds)
    if (filtersActive) {
      for (const id of forced) merged.add(id)
    }
    return merged
  }, [expandedIds, filteredPaths, filters])

  const rows = useMemo(
    () => buildTableTreeRows(filteredPaths, effectiveExpanded),
    [filteredPaths, effectiveExpanded],
  )

  const rowVirtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (index) => (rows[index]?.kind === 'namespace' ? 32 : 40),
    overscan: 12,
  })

  const files = project.files
  const gridStyle = tableGridStyle(files.length)

  function toggleNamespace(id: string) {
    onExpandedIdsChange((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div>
      <div
        ref={parentRef}
        className="h-[min(72vh,760px)] w-full overflow-auto rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))]"
      >
        <div className="w-full">
          <TableHeader files={files} gridStyle={gridStyle} />
          <div
            style={{
              height: rowVirtualizer.getTotalSize(),
              position: 'relative',
              width: gridStyle.width,
              minWidth: gridStyle.minWidth,
            }}
          >
            {rowVirtualizer.getVirtualItems().map((virtualRow) => {
              const row = rows[virtualRow.index]!
              return (
                <div
                  key={row.id}
                  className={cn(
                    'absolute start-0 border-b border-[hsl(var(--border))]/70',
                    row.kind === 'leaf' && 'group hover:bg-[hsl(var(--muted))]/50',
                  )}
                  style={{
                    ...gridStyle,
                    minHeight: virtualRow.size,
                    transform: `translateY(${virtualRow.start}px)`,
                  }}
                >
                  {row.kind === 'namespace' ? (
                    <>
                      <NamespaceKeyCell
                        row={row}
                        expanded={effectiveExpanded.has(row.id)}
                        onToggle={() => toggleNamespace(row.id)}
                      />
                      {files.map((f) => (
                        <div key={f.id} className="min-h-8 min-w-0 bg-[hsl(var(--muted))]/40" aria-hidden />
                      ))}
                    </>
                  ) : (
                    <>
                      <LeafKeyCell row={row} />
                      {files.map((file) => (
                        <TranslationCell
                          key={file.id}
                          language={file.language}
                          value={getValueAtPath(file.translations, row.path)}
                          modified={rowHasModified(row.path, project, baseline, file.id)}
                          onChange={(text) => setTranslationValue(file.id, row.path, text)}
                        />
                      ))}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </div>
        {rows.length === 0 && (
          <p className="p-8 text-center text-[13px] text-[hsl(var(--muted-foreground))]">
            No keys match your filters.
          </p>
        )}
      </div>
    </div>
  )
}

function TableHeader({
  files,
  gridStyle,
}: {
  files: TranslationProject['files']
  gridStyle: CSSProperties
}) {
  return (
    <div
      className="sticky top-0 z-10 border-b border-[hsl(var(--border))] bg-[hsl(var(--muted))]"
      style={gridStyle}
    >
      <div className="section-label sticky start-0 z-20 min-w-0 border-e border-[hsl(var(--border))] bg-[hsl(var(--muted))] px-3 py-2">
        Key
      </div>
      {files.map((f) => (
        <div
          key={f.id}
          className="flex min-w-0 items-center border-e border-[hsl(var(--border))] px-3 py-2 last:border-e-0"
          title={f.filename}
        >
          <span className="lang-chip shrink-0">{f.language}</span>
          {files.some((o) => o.id !== f.id && o.language === f.language) && (
            <span className="ms-2 truncate font-mono text-[11px] text-[hsl(var(--muted-foreground))]">
              {f.filename.split('/').pop()}
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

function keyIndentStyle(depth: number): CSSProperties {
  return { paddingInlineStart: 12 + depth * INDENT_PX }
}

function NamespaceKeyCell({
  row,
  expanded,
  onToggle,
}: {
  row: Extract<TableTreeRow, { kind: 'namespace' }>
  expanded: boolean
  onToggle: () => void
}) {
  return (
    <button
      type="button"
      className="sticky start-0 z-[5] flex min-w-0 cursor-pointer items-center gap-1 overflow-hidden border-e border-[hsl(var(--border))] bg-[hsl(var(--muted))]/50 py-2 pe-3 text-start font-medium text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]/80"
      style={keyIndentStyle(row.depth)}
      onClick={onToggle}
      aria-expanded={expanded}
    >
      {expanded ? (
        <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-70" />
      ) : (
        <ChevronRight className="h-3.5 w-3.5 shrink-0 opacity-70" />
      )}
      <span className="truncate font-mono text-xs">{row.segment}</span>
    </button>
  )
}

function LeafKeyCell({ row }: { row: Extract<TableTreeRow, { kind: 'leaf' }> }) {
  return (
    <div
      className="sticky start-0 z-[5] min-w-0 overflow-hidden border-e border-[hsl(var(--border))] bg-[hsl(var(--card))] py-2 pe-3 group-hover:bg-[hsl(var(--muted))]/50"
      style={keyIndentStyle(row.depth)}
    >
      <span
        className="block truncate font-mono text-[12px] text-[hsl(var(--foreground))]"
        title={row.displayKey}
      >
        {row.label}
      </span>
      {row.depth > 0 && (
        <span className="mt-0.5 block truncate font-mono text-[10px] text-[hsl(var(--muted-foreground))]" title={row.displayKey}>
          {row.displayKey}
        </span>
      )}
    </div>
  )
}

function TranslationCell({
  language,
  value,
  modified,
  onChange,
}: {
  language: string
  value: unknown
  modified: boolean
  onChange: (text: string) => void
}) {
  const missing = value === undefined || isMissingValue(value)
  const dir = getTextDirection(language)
  const display = valueToEditableString(value)

  return (
    <div
      className={cn(
        'min-w-0 overflow-hidden border-e border-[hsl(var(--border))]/70 p-1 last:border-e-0',
        missing && 'bg-rose-500/10',
        modified && !missing && 'bg-amber-500/10',
      )}
    >
      <Input
        className="h-auto min-h-7 w-full min-w-0 rounded-md border border-[hsl(var(--input))] bg-[hsl(var(--card))] text-[13px] text-start shadow-none focus-visible:ring-1 focus-visible:ring-[hsl(var(--ring))]"
        dir={dir}
        value={display}
        title={display}
        placeholder={missing ? 'Missing' : ''}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}