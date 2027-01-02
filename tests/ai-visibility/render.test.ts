import { describe, expect, it } from 'vitest'
import { AI_CRAWLER_USER_AGENTS, FAQS, PRODUCT_NAME } from '@/ai-visibility/facts'
import { applyPageMetaToHtml } from '@/ai-visibility/html'
import { PUBLIC_PAGES, getPublicPage, pageToMarkdown } from '@/ai-visibility/pages'
import {
  renderIndexMarkdown,
  renderJsonLd,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderPrivacyMarkdown,
  renderRobotsTxt,
  renderSitemap,
} from '@/ai-visibility/render'

const ORIGIN = 'https://localize.example'

const SHELL = `<!doctype html>
<html>
  <head>
    <title>Old</title>
    <meta name="description" content="old" />
    <link rel="canonical" href="" />
    <link rel="alternate" type="text/markdown" title="Markdown" href="/index.md" />
    <meta property="og:title" content="old" />
    <meta property="og:description" content="old" />
    <meta property="og:url" content="/" />
    <meta name="twitter:title" content="old" />
    <meta name="twitter:description" content="old" />
    <script type="application/ld+json">{"@context":"https://schema.org"}</script>
  </head>
  <body>
    <noscript><p>old</p></noscript>
  </body>
</html>`

describe('AI visibility documents', () => {
  it('emits an llmstxt.org index with product links', () => {
    const txt = renderLlmsTxt(ORIGIN)
    expect(txt.startsWith(`# ${PRODUCT_NAME}\n`)).toBe(true)
    expect(txt).toContain('browser-based JSON and YAML localization editor')
    expect(txt).toContain(`Base URL: ${ORIGIN}/`)
    expect(txt).toContain('## Product')
    expect(txt).toContain('## Documentation')
    expect(txt).toContain(`${ORIGIN}/llms-full.txt`)
    expect(txt).toContain(`${ORIGIN}/index.md`)
    expect(txt).toContain(`${ORIGIN}/privacy.md`)
    expect(txt).toContain(`${ORIGIN}/json-translation-editor`)
    expect(txt).toContain(`${ORIGIN}/docs/getting-started`)
    expect(txt).toContain(`${ORIGIN}/docs/i18n-best-practices`)
    expect(txt).toContain(`${ORIGIN}/docs/i18n-skill`)
    expect(txt.indexOf('# Localize')).toBe(0)
  })

  it('keeps H2 sections after the preamble', () => {
    const txt = renderLlmsTxt(ORIGIN)
    const productAt = txt.indexOf('\n## Product')
    expect(productAt).toBeGreaterThan(0)
    expect(txt.indexOf('\n## Documentation')).toBeGreaterThan(productAt)
    expect(txt.indexOf('\n## Optional')).toBeGreaterThan(productAt)
  })

  it('puts privacy, formats, and FAQ in the full brief', () => {
    const full = renderLlmsFullTxt(ORIGIN)
    expect(full).toContain('not Lokalise')
    expect(full).toContain('.json')
    expect(full).toContain('.yaml')
    expect(full).toContain('#data=')
    expect(full).toContain('10 MiB')
    expect(full).toContain('does not merge')
    for (const faq of FAQS) {
      expect(full).toContain(faq.question)
      expect(full).toContain(faq.answer)
    }
  })

  it('mirrors the landing page in index.md', () => {
    const md = renderIndexMarkdown(ORIGIN)
    expect(md).toContain(`# ${PRODUCT_NAME}`)
    expect(md).toContain('## FAQ')
    expect(md).toContain('/json-translation-editor')
  })

  it('allows answer-engine crawlers without merging RFC 9309 groups', () => {
    const robots = renderRobotsTxt(ORIGIN)
    expect(robots).toContain(`# LLM / agent index (llmstxt.org): ${ORIGIN}/llms.txt`)
    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /llms.txt')
    expect(robots).toContain('Allow: /privacy')
    expect(robots).toContain('Allow: /docs')
    expect(robots).toContain('Disallow: /workspace')
    expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`)
    for (const ua of AI_CRAWLER_USER_AGENTS) {
      expect(robots).toContain(`User-agent: ${ua}`)
    }
    const starGroup = robots.split('# Answer-engine')[0]
    const aiGroup = robots.split('# Answer-engine')[1]
    expect(starGroup).toContain('Disallow: /compare')
    expect(aiGroup).toContain('Disallow: /compare')
    expect(aiGroup).toContain('User-agent: OAI-SearchBot')
  })

  it('emits parseable JSON-LD with FAQ and HowTo on the homepage', () => {
    const parsed = JSON.parse(renderJsonLd(ORIGIN)) as {
      '@graph': Array<{ '@type': string; url?: string; mainEntity?: unknown[]; step?: unknown[] }>
    }
    const types = parsed['@graph'].map((node) => node['@type'])
    expect(types).toEqual([
      'WebApplication',
      'WebSite',
      'WebPage',
      'BreadcrumbList',
      'HowTo',
      'FAQPage',
    ])
    expect(parsed['@graph'][0].url).toBe(`${ORIGIN}/`)
    const faq = parsed['@graph'].find((n) => n['@type'] === 'FAQPage')
    const howto = parsed['@graph'].find((n) => n['@type'] === 'HowTo')
    expect(faq?.mainEntity).toHaveLength(FAQS.length)
    expect(howto?.step).toHaveLength(4)
  })

  it('publishes the i18n skill copy page with SKILL.md', () => {
    const page = getPublicPage('/docs/i18n-skill')
    expect(page).toBeDefined()
    const md = pageToMarkdown(ORIGIN, page!)
    expect(md).toContain('name: i18n-best-practices')
    expect(md).toContain('Copy SKILL.md')
    expect(md).toContain('/skills/i18n-best-practices/SKILL.md')
  })

  it('emits TechArticle JSON-LD on docs pages', () => {
    const page = getPublicPage('/docs/getting-started')
    expect(page).toBeDefined()
    const parsed = JSON.parse(renderJsonLd(ORIGIN, page)) as {
      '@graph': Array<{ '@type': string }>
    }
    expect(parsed['@graph'].map((node) => node['@type'])).toContain('TechArticle')
    expect(parsed['@graph'].map((node) => node['@type'])).not.toContain('HowTo')
  })

  it('publishes a privacy markdown page and sitemap entry', () => {
    const md = renderPrivacyMarkdown(ORIGIN)
    expect(md).toContain('# Privacy notice')
    expect(md).toContain('Google Analytics')
    expect(md).toContain('IndexedDB')
    expect(md).toContain(`${ORIGIN}/privacy`)
    expect(md).not.toContain('#data=SECRET')
    const sitemap = renderSitemap(ORIGIN)
    expect(sitemap).toContain(`${ORIGIN}/privacy`)
    expect(sitemap).toContain(`${ORIGIN}/json-translation-editor`)
    expect(sitemap).toContain(`${ORIGIN}/docs/getting-started`)
    expect(sitemap).toContain(`${ORIGIN}/docs/i18n-best-practices`)
    expect(sitemap).toContain(`${ORIGIN}/docs/i18n-best-practices.md`)
    expect(sitemap).toContain(`${ORIGIN}/docs/i18n-skill`)
    expect(sitemap).toContain(`${ORIGIN}/docs/i18n-skill.md`)
    expect(sitemap).not.toContain(`${ORIGIN}/workspace`)
    expect(sitemap).not.toContain(`${ORIGIN}/compare<`)
  })

  it('keeps unique titles and descriptions on public pages', () => {
    const titles = PUBLIC_PAGES.map((page) => page.title)
    const descriptions = PUBLIC_PAGES.map((page) => page.description)
    expect(new Set(titles).size).toBe(titles.length)
    expect(new Set(descriptions).size).toBe(descriptions.length)
    for (const page of PUBLIC_PAGES) {
      expect(page.title.length).toBeGreaterThan(10)
      expect(page.description.length).toBeGreaterThan(40)
      expect(page.h1.length).toBeGreaterThan(3)
    }
  })

  it('rewrites HTML shells with route-specific meta', () => {
    const page = getPublicPage('/json-translation-editor')
    expect(page).toBeDefined()
    const html = applyPageMetaToHtml(SHELL, ORIGIN, page!)
    expect(html).toContain(`<title>${page!.title}</title>`)
    expect(html).toContain(`content="${page!.description}"`)
    expect(html).toContain(`href="${ORIGIN}/json-translation-editor"`)
    expect(html).toContain(`${ORIGIN}/json-translation-editor.md`)
    expect(html).toContain('"@type": "FAQPage"')
    expect(html).not.toContain('<title>Old</title>')
  })
})
