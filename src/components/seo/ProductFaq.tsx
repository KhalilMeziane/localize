import { Link } from 'react-router-dom'
import { DISAMBIGUATION, FAQS, FORMATS, PRODUCT_DESCRIPTION } from '@/ai-visibility/facts'
import { SupportCta } from '@/components/seo/SupportCta'

export function ProductFaq() {
  return (
    <section
      id="about-localize"
      aria-labelledby="about-localize-heading"
      className="mt-16 border-t border-[hsl(var(--border))] pt-10"
    >
      <h2 id="about-localize-heading" className="text-lg font-semibold tracking-tight">
        About Localize
      </h2>
      <p className="mt-2 text-[13px] text-[hsl(var(--muted-foreground))]">{PRODUCT_DESCRIPTION}</p>
      <p className="mt-2 text-[13px] text-[hsl(var(--muted-foreground))]">{DISAMBIGUATION}</p>
      <p className="mt-2 text-[13px] text-[hsl(var(--muted-foreground))]">
        {`Formats: ${FORMATS.map((f) => f.ext).join(', ')}.`}
      </p>

      <div id="faq" className="mt-8 space-y-5">
        <h3 className="section-label">FAQ</h3>
        {FAQS.map((faq) => (
          <article key={faq.question} className="space-y-1">
            <h4 className="text-[13px] font-medium tracking-tight">{faq.question}</h4>
            <p className="text-[13px] text-[hsl(var(--muted-foreground))]">{faq.answer}</p>
          </article>
        ))}
        <p className="text-[13px]">
          <Link to="/privacy" className="text-[hsl(var(--ring))] underline-offset-2 hover:underline">
            Privacy notice
          </Link>
        </p>
      </div>

      <SupportCta />
    </section>
  )
}
