import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <article className="mx-auto max-w-lg px-4 py-16 text-center">
      <p className="section-label">404</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="mt-2 text-[13px] text-[hsl(var(--muted-foreground))]">
        That URL is not a Localize page. The editor, documentation, and guides live on indexed
        routes.
      </p>
      <div className="mt-6 flex justify-center gap-2">
        <Button asChild>
          <Link to="/">Open the editor</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/docs">Documentation</Link>
        </Button>
      </div>
    </article>
  )
}
