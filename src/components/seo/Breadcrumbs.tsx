import { Link } from 'react-router-dom'
import { breadcrumbsFor, type PublicPage } from '@/ai-visibility/pages'

export function Breadcrumbs({ page }: { page: PublicPage }) {
  const crumbs = breadcrumbsFor(page)
  return (
    <nav aria-label="Breadcrumb" className="text-[12px] text-[hsl(var(--muted-foreground))]">
      <ol className="flex flex-wrap items-center gap-1">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1
          return (
            <li key={crumb.path} className="flex items-center gap-1">
              {index > 0 && <span aria-hidden="true">/</span>}
              {last ? (
                <span className="text-[hsl(var(--foreground))]">{crumb.name}</span>
              ) : (
                <Link to={crumb.path} className="hover:text-[hsl(var(--foreground))]">
                  {crumb.name}
                </Link>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
