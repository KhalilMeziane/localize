import { GITHUB_REPOSITORY_URL } from '@/ai-visibility/facts'

export type GitHubLinkPlacement = 'navbar' | 'footer'

const FALLBACK_UTM_SOURCE = 'localize-sandy.vercel.app'

/** Repo URL with UTM params so GitHub/analytics can attribute traffic from this site. */
export function githubRepositoryLink(placement: GitHubLinkPlacement): string {
  const url = new URL(GITHUB_REPOSITORY_URL)
  const source =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : FALLBACK_UTM_SOURCE

  url.searchParams.set('utm_source', source)
  url.searchParams.set('utm_medium', 'referral')
  url.searchParams.set('utm_campaign', 'localize-website')
  url.searchParams.set('utm_content', placement)

  return url.toString()
}