import * as Menu from '@radix-ui/react-dropdown-menu'
import { Check, ChevronsUpDown, Copy, Plus, Save, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useWorkspaceActions, workspaceName } from '@/hooks/useWorkspaceActions'
import { cn } from '@/lib/utils'
import { useProjectStore } from '@/store/projectStore'

const itemClass =
  'flex cursor-pointer select-none items-center gap-2 rounded-sm px-2 py-1.5 text-[13px] outline-none data-[highlighted]:bg-[hsl(var(--accent))] [&_svg]:size-3.5 [&_svg]:shrink-0'

export function WorkspaceSwitcher() {
  const workspaces = useProjectStore((s) => s.workspaces)
  const activeId = useProjectStore((s) => s.activeWorkspaceId)
  const projectName = useProjectStore((s) => s.project?.name)
  const loadedFromShare = useProjectStore((s) => s.loadedFromShare)
  const actions = useWorkspaceActions()

  if (workspaces.length === 0 && !loadedFromShare) return null

  const label =
    projectName !== undefined ? projectName.trim() || 'Untitled workspace' : 'Workspaces'

  return (
    <Menu.Root>
      <Menu.Trigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="min-w-0 max-w-[9rem] sm:max-w-[16rem]"
          aria-label={`Switch workspace, current: ${label}`}
        >
          <span className="truncate">{label}</span>
          <ChevronsUpDown className="text-[hsl(var(--muted-foreground))]" />
        </Button>
      </Menu.Trigger>
      <Menu.Portal>
        <Menu.Content
          align="start"
          sideOffset={6}
          className="z-50 w-64 rounded-md border border-[hsl(var(--border))] bg-[hsl(var(--popover))] p-1 text-[hsl(var(--popover-foreground))] shadow-md"
        >
          <Menu.Label className="section-label px-2 py-1.5">Workspaces</Menu.Label>
          <div className="max-h-64 overflow-y-auto">
            {workspaces.map((w) => (
              <Menu.Item key={w.id} className={itemClass} onSelect={() => actions.open(w.id)}>
                <Check className={cn(w.id !== activeId && 'invisible')} />
                <span className="truncate">{workspaceName(w)}</span>
              </Menu.Item>
            ))}
          </div>
          {workspaces.length > 0 && <Menu.Separator className="my-1 h-px bg-[hsl(var(--border))]" />}
          <Menu.Item className={itemClass} onSelect={actions.createNew}>
            <Plus />
            New workspace
          </Menu.Item>
          {loadedFromShare && (
            <Menu.Item className={itemClass} onSelect={actions.saveShared}>
              <Save />
              Save as workspace
            </Menu.Item>
          )}
          {activeId && (
            <>
              <Menu.Item className={itemClass} onSelect={() => actions.duplicate(activeId, true)}>
                <Copy />
                Duplicate workspace
              </Menu.Item>
              <Menu.Item
                className={cn(itemClass, 'text-[hsl(var(--destructive))]')}
                onSelect={() => actions.remove(activeId)}
              >
                <Trash2 />
                Delete workspace
              </Menu.Item>
            </>
          )}
        </Menu.Content>
      </Menu.Portal>
    </Menu.Root>
  )
}
