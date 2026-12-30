import type { FaqItem } from '@/ai-visibility/facts'

export function FaqList({ items, heading = 'FAQ' }: { items: readonly FaqItem[]; heading?: string }) {
  if (items.length === 0) return null
  return (
    <div id="faq" className="space-y-5">
      <h2 className="text-lg font-semibold tracking-tight">{heading}</h2>
      {items.map((faq) => (
        <article key={faq.question} className="space-y-1">
          <h3 className="text-[13px] font-medium tracking-tight">{faq.question}</h3>
          <p className="text-[13px] leading-relaxed text-[hsl(var(--muted-foreground))]">{faq.answer}</p>
        </article>
      ))}
    </div>
  )
}
