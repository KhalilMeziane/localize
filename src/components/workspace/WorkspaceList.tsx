import { Copy, Trash2 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tooltip, TooltipProvider } from '@/components/ui/tooltip'
import { useWorkspaceActions, workspaceName } from '@/hooks/useWorkspaceActions'
import { useProjectStore } from '@/store/projectStore'

const dateFormat = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function WorkspaceList() {
  const workspaces = useProjectStore((s) => s.workspaces)
  const activeId = useProjectStore((s) => s.activeWorkspaceId)
  const actions = useWorkspaceActions()

  if (workspaces.length === 0) return null

  return (
    <section aria-labelledby="saved-workspaces" className="mb-8 space-y-2">
      <h2 id="saved-workspaces" className="section-label">
        Saved workspaces ({workspaces.length})
      </h2>
      <TooltipProvider delayDuration={200}>
        <ul className="divide-y divide-[hsl(var(--border))] overflow-hidden rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))]">
          {workspaces.map((w) => {
            const name = workspaceName(w)
            const files = w.project.files.length
            return (
              <li key={w.id} className="flex items-center gap-2 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="truncate text-[13px] font-medium">{name}</span>
                    {w.id === activeId && <Badge variant="chip">Current</Badge>}
                  </div>
                  <p className="mt-0.5 truncate text-xs text-[hsl(var(--muted-foreground))]">
                    {files} {files === 1 ? 'file' : 'files'} · Saved {dateFormat.format(new Date(w.savedAt))}
                  </p>
                </div>
                <Tooltip content="Open this workspace">
                  <Button size="sm" variant="secondary" aria-label={`Open ${name}`} onClick={() => actions.open(w.id)}>
                    Open
                  </Button>
                </Tooltip>
                <Tooltip content="Duplicate this workspace">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Duplicate ${name}`}
                    onClick={() => actions.duplicate(w.id)}
                  >
                    <Copy />
                  </Button>
                </Tooltip>
                <Tooltip content="Delete this workspace">
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label={`Delete ${name}`}
                    onClick={() => actions.remove(w.id)}
                  >
                    <Trash2 />
                  </Button>
                </Tooltip>
              </li>
            )
          })}
        </ul>
      </TooltipProvider>
    </section>
  )
}
