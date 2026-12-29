import { describe, expect, it } from 'vitest'
import { AI_CRAWLER_USER_AGENTS, FAQS, PRODUCT_NAME } from '@/ai-visibility/facts'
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

describe('AI visibility documents', () => {
  it('emits an llmstxt.org index with product links', () => {
    const txt = renderLlmsTxt(ORIGIN)
    expect(txt.startsWith(`# ${PRODUCT_NAME}\n`)).toBe(true)
    expect(txt).toContain(`> Privacy-first translation workspace`)
    expect(txt).toContain(`Base URL: ${ORIGIN}/`)
    expect(txt).toContain('## Product')
    expect(txt).toContain(`${ORIGIN}/llms-full.txt`)
    expect(txt).toContain(`${ORIGIN}/index.md`)
    expect(txt).toContain(`${ORIGIN}/privacy.md`)
    expect(txt.indexOf('# Localize')).toBe(0)
  })

  it('keeps H2 sections after the preamble', () => {
    const txt = renderLlmsTxt(ORIGIN)
    const productAt = txt.indexOf('\n## Product')
    expect(productAt).toBeGreaterThan(0)
    expect(txt.indexOf('\n## Optional')).toBeGreaterThan(productAt)
  })

  it('puts privacy, formats, and FAQ in the full brief', () => {
    const full = renderLlmsFullTxt(ORIGIN)
    expect(full).toContain('not Lokalise')
    expect(full).toContain('.json')
    expect(full).toContain('.yaml')
    expect(full).toContain('#data=')
    expect(full).toContain('10 MiB')
    for (const faq of FAQS) {
      expect(full).toContain(faq.question)
      expect(full).toContain(faq.answer)
    }
  })

  it('mirrors the landing page in index.md', () => {
    const md = renderIndexMarkdown(ORIGIN)
    expect(md).toContain(`# ${PRODUCT_NAME}`)
    expect(md).toContain('## FAQ')
    expect(md).toContain(`${ORIGIN}/llms.txt`)
  })

  it('allows answer-engine crawlers without merging RFC 9309 groups', () => {
    const robots = renderRobotsTxt(ORIGIN)
    expect(robots).toContain(`# LLM / agent index (llmstxt.org): ${ORIGIN}/llms.txt`)
    expect(robots).toContain('User-agent: *')
    expect(robots).toContain('Allow: /llms.txt')
    expect(robots).toContain('Allow: /privacy')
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

  it('emits parseable JSON-LD with FAQ and HowTo', () => {
    const parsed = JSON.parse(renderJsonLd(ORIGIN)) as {
      '@graph': Array<{ '@type': string; url?: string; mainEntity?: unknown[]; step?: unknown[] }>
    }
    const types = parsed['@graph'].map((node) => node['@type'])
    expect(types).toEqual([
      'WebApplication',
      'WebSite',
      'WebPage',
      'HowTo',
      'FAQPage',
      'PrivacyPolicy',
    ])
    expect(parsed['@graph'][0].url).toBe(`${ORIGIN}/`)
    const faq = parsed['@graph'].find((n) => n['@type'] === 'FAQPage')
    const howto = parsed['@graph'].find((n) => n['@type'] === 'HowTo')
    expect(faq?.mainEntity).toHaveLength(FAQS.length)
    expect(howto?.step).toHaveLength(4)
  })

  it('publishes a privacy markdown page and sitemap entry', () => {
    const md = renderPrivacyMarkdown(ORIGIN)
    expect(md).toContain('# Localize privacy notice')
    expect(md).toContain('Google Analytics')
    expect(md).toContain('IndexedDB')
    expect(md).toContain(`${ORIGIN}/privacy`)
    expect(md).not.toContain('#data=SECRET')
    expect(renderSitemap(ORIGIN)).toContain(`${ORIGIN}/privacy`)
  })
})
