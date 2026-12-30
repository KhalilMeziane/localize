import { NavLink } from 'react-router-dom'
import { DOCS_PAGES } from '@/ai-visibility/pages'
import { cn } from '@/lib/utils'

export function DocsNav() {
  return (
    <nav aria-label="Documentation" className="space-y-1">
      <p className="section-label px-2">Docs</p>
      {DOCS_PAGES.map((page) => (
        <NavLink
          key={page.path}
          to={page.path}
          end={page.path === '/docs'}
          className={({ isActive }) =>
            cn(
              'block rounded-md px-2 py-1.5 text-[13px]',
              isActive
                ? 'bg-[hsl(var(--ring))]/10 font-medium text-[hsl(var(--ring))]'
                : 'text-[hsl(var(--muted-foreground))] hover:bg-[hsl(var(--accent))] hover:text-[hsl(var(--foreground))]',
            )
          }
        >
          {page.navLabel}
        </NavLink>
      ))}
    </nav>
  )
}
