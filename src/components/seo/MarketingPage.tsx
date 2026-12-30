import { Link } from 'react-router-dom'
import type { PublicPage } from '@/ai-visibility/pages'
import { Breadcrumbs } from '@/components/seo/Breadcrumbs'
import { ContentBlocks } from '@/components/seo/ContentBlocks'
import { CtaBanner } from '@/components/seo/CtaBanner'
import { DocsNav } from '@/components/seo/DocsNav'
import { FaqList } from '@/components/seo/FaqList'
import { SupportCta } from '@/components/seo/SupportCta'

export function MarketingPage({ page }: { page: PublicPage }) {
  const isDocs = page.schema === 'docs'
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className={isDocs ? 'grid gap-10 lg:grid-cols-[11rem_minmax(0,1fr)]' : ''}>
        {isDocs ? (
          <aside className="lg:sticky lg:top-16 lg:self-start">
            <DocsNav />
          </aside>
        ) : null}
        <article className="mx-auto w-full max-w-2xl">
          <Breadcrumbs page={page} />
          <p className="section-label mt-6">{isDocs ? 'Documentation' : 'Guide'}</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{page.h1}</h1>
          <p className="mt-2 text-[14px] leading-relaxed text-[hsl(var(--muted-foreground))]">
            {page.intro}
          </p>
          <div className="mt-8">
            <ContentBlocks blocks={page.blocks} />
          </div>
          {page.faqs.length > 0 ? (
            <div className="mt-12">
              <FaqList items={page.faqs} />
            </div>
          ) : null}
          <div className="mt-12 space-y-8">
            <CtaBanner />
            <SupportCta />
            <p className="text-[13px] text-[hsl(var(--muted-foreground))]">
              <Link to="/" className="text-[hsl(var(--ring))] underline-offset-2 hover:underline">
                Back to the editor
              </Link>
            </p>
          </div>
        </article>
      </div>
    </div>
  )
}
