import { X } from 'lucide-react'
import { useMemo } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  hasDistinctPath,
  isValidPreview,
  sampleTranslations,
  type LanguageIssue,
  type ParsedFilePreview,
} from '@/core/import/importFiles'
import { cn } from '@/lib/utils'

const cell = 'sm:px-3 sm:py-2'

export function ImportPreviewTable({
  previews,
  issues,
  onLanguageChange,
  onRemove,
}: {
  previews: ParsedFilePreview[]
  issues: Map<string, LanguageIssue>
  onLanguageChange: (id: string, language: string) => void
  onRemove: (id: string) => void
}) {
  const hasMissing = [...issues.values()].includes('missing')
  const hasDuplicate = [...issues.values()].includes('duplicate')

  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-lg border border-[hsl(var(--border))]">
        <table className="block w-full text-[13px] sm:table">
          <thead className="hidden bg-[hsl(var(--muted))] text-start sm:table-header-group">
            <tr>
              <th className="section-label px-3 py-2">File</th>
              <th className="section-label px-3 py-2">Language</th>
              <th className="section-label px-3 py-2">Format</th>
              <th className="section-label px-3 py-2">Keys</th>
              <th className="section-label px-3 py-2">Status</th>
              <th className="px-1 py-2">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody className="block sm:table-row-group">
            {previews.map((p, index) => {
              const issue = issues.get(p.id)
              return (
                <tr
                  key={p.id}
                  className="grid grid-cols-[auto_1fr_auto] items-center gap-2 border-t border-[hsl(var(--border))] p-3 first:border-t-0 hover:bg-[hsl(var(--muted))]/50 sm:table-row sm:p-0 sm:first:border-t"
                >
                  <td className={cn(cell, 'col-span-3 min-w-0 sm:w-full sm:max-w-0')}>
                    <div className="truncate font-mono text-xs" title={p.filename}>
                      {p.filename}
                    </div>
                    {(!hasDistinctPath(p.filename) || issue) && <SampleLine translations={p.translations} />}
                  </td>
                  <td className={cell}>
                    <Input
                      className={cn('h-7 w-24 font-mono text-xs', issue && 'border-amber-500')}
                      value={p.language}
                      placeholder="e.g. en"
                      aria-label={`Language for ${p.filename} (row ${index + 1})`}
                      aria-invalid={!!issue}
                      onChange={(e) => onLanguageChange(p.id, e.target.value)}
                    />
                  </td>
                  <td className={cn(cell, 'hidden sm:table-cell')}>
                    <Badge variant="chip">.{p.format}</Badge>
                  </td>
                  <td className={cn(cell, 'hidden font-mono text-xs tabular-nums sm:table-cell')}>{p.keyCount}</td>
                  <td className={cn(cell, 'whitespace-nowrap')}>
                    {!isValidPreview(p) ? (
                      <Badge variant="danger" title={p.errors.join(', ')}>
                        Error
                      </Badge>
                    ) : issue ? (
                      <Badge variant="warning">{issue === 'missing' ? 'No language' : 'Duplicate'}</Badge>
                    ) : (
                      <Badge variant="success">Ready</Badge>
                    )}
                  </td>
                  <td className="sm:px-1 sm:py-2">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      aria-label={`Remove ${p.filename} (row ${index + 1})`}
                      onClick={() => onRemove(p.id)}
                    >
                      <X />
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {(hasMissing || hasDuplicate) && (
        <p role="status" className="text-xs text-amber-700 dark:text-amber-400">
          {hasMissing
            ? 'Enter a language code for each file, such as en or de. Uploading a folder fills these in from the folder names.'
            : 'Files with the same name need different languages. Change the language or remove the extra file.'}
        </p>
      )}
    </div>
  )
}

function SampleLine({ translations }: { translations?: Record<string, unknown> }) {
  const text = useMemo(() => sampleTranslations(translations).join(' · '), [translations])
  if (!text) return null
  return (
    <div dir="auto" className="mt-0.5 truncate text-xs text-[hsl(var(--muted-foreground))]" title={text}>
      {text}
    </div>
  )
}
