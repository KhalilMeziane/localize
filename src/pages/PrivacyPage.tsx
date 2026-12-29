import { Link } from 'react-router-dom'
import { PRIVACY_INTRO, PRIVACY_SECTIONS, PRIVACY_UPDATED } from '@/ai-visibility/facts'

function formatUpdated(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Date(Date.UTC(year, month - 1, day)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

function linkify(text: string) {
  const parts = text.split(/(https:\/\/[^\s]+)/g)
  return parts.map((part, i) => {
    if (!part.startsWith('https://')) return part
    const href = part.replace(/[.,)]+$/, '')
    const trailing = part.slice(href.length)
    return (
      <span key={`${href}-${i}`}>
        <a
          href={href}
          target="_blank"
          rel="noreferrer"
          className="text-[hsl(var(--ring))] underline-offset-2 hover:underline"
        >
          {href.replace(/^https:\/\//, '')}
        </a>
        {trailing}
      </span>
    )
  })
}

export function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-10">
      <p className="section-label">Legal</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">Privacy notice</h1>
      <p className="mt-2 text-[13px] text-[hsl(var(--muted-foreground))]">
        Last updated {formatUpdated(PRIVACY_UPDATED)}
      </p>
      <p className="mt-6 text-[13px] text-[hsl(var(--muted-foreground))]">{PRIVACY_INTRO}</p>

      <div className="mt-10 space-y-8">
        {PRIVACY_SECTIONS.map((section) => (
          <section key={section.heading}>
            <h2 className="text-[15px] font-semibold tracking-tight">{section.heading}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">
              {linkify(section.body)}
            </p>
          </section>
        ))}
      </div>

      <p className="mt-12 text-[13px] text-[hsl(var(--muted-foreground))]">
        <Link to="/" className="text-[hsl(var(--ring))] underline-offset-2 hover:underline">
          Back to Localize
        </Link>
      </p>
    </article>
  )
}
