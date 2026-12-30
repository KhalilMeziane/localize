import { getPublicPage } from '@/ai-visibility/pages'
import { MarketingPage } from '@/components/seo/MarketingPage'
import { NotFoundPage } from '@/pages/NotFoundPage'

export function SeoPage({ path }: { path: string }) {
  const page = getPublicPage(path)
  if (!page) return <NotFoundPage />
  return <MarketingPage page={page} />
}
