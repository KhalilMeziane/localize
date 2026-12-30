import { Link } from 'react-router-dom'
import { Button } from '@/components/ui/button'

export function CtaBanner({
  title = 'Open the editor',
  body = 'Drop JSON or YAML locale files in your browser. No account required.',
}: {
  title?: string
  body?: string
}) {
  return (
    <section className="rounded-lg border border-[hsl(var(--border))] bg-[hsl(var(--card))] px-5 py-6">
      <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
      <p className="mt-1 text-[13px] text-[hsl(var(--muted-foreground))]">{body}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Button asChild>
          <Link to="/#upload">Upload translation files</Link>
        </Button>
        <Button asChild variant="outline">
          <Link to="/docs/getting-started">Read getting started</Link>
        </Button>
      </div>
    </section>
  )
}
