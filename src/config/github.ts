import { GITHUB_REPOSITORY_URL } from '@/ai-visibility/facts'
import { getSiteHostname } from '@/config/site'

export type GitHubLinkPlacement = 'navbar' | 'footer'

/** Repo URL with UTM params so GitHub/analytics can attribute traffic from this site. */
export function githubRepositoryLink(placement: GitHubLinkPlacement): string {
  const url = new URL(GITHUB_REPOSITORY_URL)
  const source =
    typeof window !== 'undefined' && window.location.hostname
      ? window.location.hostname
      : getSiteHostname()

  url.searchParams.set('utm_source', source)
  url.searchParams.set('utm_medium', 'referral')
  url.searchParams.set('utm_campaign', 'localize-website')
  url.searchParams.set('utm_content', placement)

  return url.toString()
}
