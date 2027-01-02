import { afterEach, describe, expect, it } from 'vitest'
import { applySiteTokens, getSiteHomeUrl, getSiteHostname } from '@/config/site'
import { resolveSiteOrigin } from '@/ai-visibility/origin'
import { pageToMarkdown, getPublicPage } from '@/ai-visibility/pages'

describe('site origin env', () => {
  const originalViteSiteUrl = process.env.VITE_SITE_URL
  const originalSiteUrl = process.env.SITE_URL
  const originalVercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL

  afterEach(() => {
    process.env.VITE_SITE_URL = originalViteSiteUrl
    process.env.SITE_URL = originalSiteUrl
    process.env.VERCEL_PROJECT_PRODUCTION_URL = originalVercelUrl
  })

  it('resolves the Node origin from VITE_SITE_URL without a trailing slash', () => {
    process.env.VITE_SITE_URL = 'https://localize.example/'
    delete process.env.SITE_URL
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL
    expect(resolveSiteOrigin()).toBe('https://localize.example')
  })

  it('builds homepage and hostname helpers from an explicit origin', () => {
    expect(getSiteHomeUrl('https://localize.example/')).toBe('https://localize.example/')
    expect(getSiteHostname()).toEqual(expect.any(String))
  })

  it('replaces {{SITE_HOME}} with the provided origin', () => {
    expect(applySiteTokens('Open {{SITE_HOME}}', 'https://localize.example')).toBe(
      'Open https://localize.example/',
    )
  })

  it('fills the share landing homepage from the markdown origin', () => {
    const page = getPublicPage('/share-translation-files')
    expect(page).toBeDefined()
    const md = pageToMarkdown('https://localize.example', page!)
    expect(md).toContain('https://localize.example/')
    expect(md).not.toContain('{{SITE_HOME}}')
    expect(md).not.toContain('localize-sandy.vercel.app')
  })
})
