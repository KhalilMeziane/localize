import {
  AI_CRAWLER_USER_AGENTS,
  DISAMBIGUATION,
  FAQS,
  FEATURES,
  FORMATS,
  GITHUB_REPOSITORY_URL,
  HOW_TO_STEPS,
  LIMITATIONS,
  PRIVACY_FACTS,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
  PRODUCT_DESCRIPTION,
  PRODUCT_IDENTITY,
  PRODUCT_NAME,
  PRODUCT_SUMMARY,
  PRODUCT_TAGLINE,
  SHARE_LIMITS,
} from './facts.ts'
import {
  DOCS_PAGES,
  LANDING_PAGES,
  PUBLIC_PAGES,
  breadcrumbsFor,
  markdownPathFor,
  pageToMarkdown,
  type PublicPage,
} from './pages.ts'

export function absoluteUrl(origin: string, path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`
  return origin ? `${origin}${normalized}` : normalized
}

function escapeXml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;')
}

function mdLink(origin: string, title: string, path: string, note?: string): string {
  const href = absoluteUrl(origin, path)
  return note ? `- [${title}](${href}): ${note}` : `- [${title}](${href})`
}

function homePage(): PublicPage {
  return PUBLIC_PAGES[0]!
}

export function renderLlmsTxt(origin: string): string {
  const base = origin ? `Base URL: ${origin}/\n\n` : ''
  const landings = LANDING_PAGES.map((page) => mdLink(origin, page.h1, page.path, page.intro)).join(
    '\n',
  )
  const docs = DOCS_PAGES.map((page) => mdLink(origin, page.h1, page.path)).join('\n')
  return `# ${PRODUCT_NAME}

> ${PRODUCT_SUMMARY}

${base}${PRODUCT_IDENTITY}

${DISAMBIGUATION}

The HTML app is a client-rendered SPA. Prefer this file, markdown alternates, and /llms-full.txt over scraping JavaScript bundles.

## Product

${mdLink(origin, 'Full product brief', '/llms-full.txt', 'Features, privacy, formats, share limits, how-to, FAQ, and limitations')}
${mdLink(origin, 'Homepage (markdown)', '/index.md', 'Landing-page overview')}
${mdLink(origin, 'Privacy notice (markdown)', '/privacy.md', 'What stays in the browser and what Google Analytics receives')}

## Documentation

${docs}

## Guides

${landings}

## Optional

${mdLink(origin, 'Web app / editor', '/', 'Upload JSON/YAML locale files in the browser')}
${mdLink(origin, 'Privacy notice', '/privacy', 'HTML privacy notice')}
${mdLink(origin, 'Sitemap', '/sitemap.xml', 'Public pages only; not /workspace or /compare')}
`
}

export function renderLlmsFullTxt(origin: string): string {
  const home = absoluteUrl(origin, '/')
  const formats = FORMATS.map((f) => `- \`${f.ext}\`: ${f.label}`).join('\n')
  const features = FEATURES.map((f) => `- ${f}`).join('\n')
  const privacy = PRIVACY_FACTS.map((f) => `- ${f}`).join('\n')
  const limits = SHARE_LIMITS.map((l) => `- **${l.tier}:** ${l.detail}`).join('\n')
  const steps = HOW_TO_STEPS.map((s, i) => `${i + 1}. **${s.name}.** ${s.text}`).join('\n')
  const faqs = FAQS.map((f) => `### ${f.question}\n\n${f.answer}`).join('\n\n')
  const limitations = LIMITATIONS.map((item) => `- ${item}`).join('\n')
  const docs = DOCS_PAGES.map((page) => mdLink(origin, page.h1, page.path, page.description)).join(
    '\n',
  )
  const landings = LANDING_PAGES.map((page) =>
    mdLink(origin, page.h1, page.path, page.description),
  ).join('\n')

  return `# ${PRODUCT_NAME}

> ${PRODUCT_SUMMARY}

${origin ? `Base URL: ${origin}/\n\n` : ''}Official site: ${home}

${PRODUCT_IDENTITY}

${DISAMBIGUATION}

## What it is

${PRODUCT_DESCRIPTION}

${PRODUCT_NAME} is ${PRODUCT_IDENTITY.toLowerCase()} Open the homepage, upload locale files, edit them in a table, then export or share a snapshot.

## Formats

${formats}

Nested objects are addressed with dotted keys (for example \`auth.login.title\`). Non-string leaf values can be edited as JSON text.

## Features

${features}

## Privacy

${privacy}

Full notice: ${absoluteUrl(origin, '/privacy')} (markdown: ${absoluteUrl(origin, '/privacy.md')}). Architecture notes: ${absoluteUrl(origin, '/privacy-first-localization')}.

Workspace (\`/workspace\`) and compare (\`/compare\`) routes are application shells. They are not independent documents and should not be cited as product pages.

## Sharing limits

Share encoding uses canonical JSON, optional SHA-256 checksum, and the shortest of JSONCrush (\`#data=5.\`), json-url LZMA (\`#data=4.\`), Brotli (\`#data=3.\`), deflate (\`#data=2.\`), or lz-string (\`#data=\`). Older links still open. A \`.localize.json\` share file holds the same payload as plain JSON.

${limits}

## Limitations

${limitations}

## How to use it

${steps}

## Documentation

${docs}

## Guides

${landings}

## FAQ

${faqs}
`
}

export function renderIndexMarkdown(origin: string): string {
  return pageToMarkdown(origin, homePage())
}

export function renderPrivacyMarkdown(origin: string): string {
  const page = PUBLIC_PAGES.find((item) => item.path === '/privacy')
  if (page) return pageToMarkdown(origin, page)
  const sections = PRIVACY_SECTIONS.map((s) => `## ${s.heading}\n\n${s.body}`).join('\n\n')
  return `# ${PRODUCT_NAME} privacy notice

Last updated ${PRIVACY_UPDATED}

${PRIVACY_INTRO}

HTML: ${absoluteUrl(origin, '/privacy')}

${sections}
`
}

function webApplicationNode(origin: string) {
  const home = absoluteUrl(origin, '/')
  return {
    '@type': 'WebApplication',
    '@id': `${home}#app`,
    name: PRODUCT_NAME,
    alternateName: ['Localize translation workspace', PRODUCT_TAGLINE, PRODUCT_IDENTITY],
    url: home,
    applicationCategory: 'DeveloperApplication',
    operatingSystem: 'Web',
    browserRequirements: 'Requires JavaScript',
    isAccessibleForFree: true,
    inLanguage: 'en',
    description: PRODUCT_SUMMARY,
    codeRepository: GITHUB_REPOSITORY_URL,
    featureList: [...FEATURES],
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  }
}

function webSiteNode(origin: string) {
  const home = absoluteUrl(origin, '/')
  return {
    '@type': 'WebSite',
    '@id': `${home}#website`,
    name: PRODUCT_NAME,
    url: home,
    description: PRODUCT_SUMMARY,
  }
}

function breadcrumbNode(origin: string, page: PublicPage) {
  const crumbs = breadcrumbsFor(page)
  return {
    '@type': 'BreadcrumbList',
    '@id': `${absoluteUrl(origin, page.path)}#breadcrumb`,
    itemListElement: crumbs.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(origin, crumb.path),
    })),
  }
}

function faqNode(origin: string, page: PublicPage) {
  return {
    '@type': 'FAQPage',
    '@id': `${absoluteUrl(origin, page.path)}#faq`,
    mainEntity: page.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  }
}

export function renderJsonLd(origin: string, page: PublicPage = homePage()): string {
  const home = absoluteUrl(origin, '/')
  const url = absoluteUrl(origin, page.path === '/' ? '/' : page.path)
  const graph: Record<string, unknown>[] = [
    webApplicationNode(origin),
    webSiteNode(origin),
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.title,
      description: page.description,
      isPartOf: { '@id': `${home}#website` },
      about: { '@id': `${home}#app` },
      speakable:
        page.schema === 'home'
          ? {
              '@type': 'SpeakableSpecification',
              cssSelector: ['#about-localize', '#faq'],
            }
          : undefined,
    },
    breadcrumbNode(origin, page),
  ]

  if (page.schema === 'home') {
    graph.push({
      '@type': 'HowTo',
      '@id': `${home}#howto`,
      name: 'Edit JSON and YAML locale files in the browser with Localize',
      description: PRODUCT_DESCRIPTION,
      step: HOW_TO_STEPS.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
      })),
    })
  }

  if (page.faqs.length > 0) {
    graph.push(faqNode(origin, page))
  }

  if (page.schema === 'docs') {
    graph.push({
      '@type': 'TechArticle',
      '@id': `${url}#article`,
      headline: page.h1,
      description: page.description,
      url,
      inLanguage: 'en',
      isPartOf: { '@id': `${home}#website` },
      about: { '@id': `${home}#app` },
    })
  }

  if (page.schema === 'privacy') {
    graph.push({
      '@type': 'PrivacyPolicy',
      '@id': `${url}#policy`,
      url,
      name: 'Localize privacy notice',
      dateModified: PRIVACY_UPDATED,
      isPartOf: { '@id': `${home}#website` },
      about: { '@id': `${home}#app` },
    })
  }

  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)
}

export function renderSitemap(origin: string): string {
  const lastmod = new Date().toISOString().slice(0, 10)
  const pageUrls = PUBLIC_PAGES.map((page) => ({
    path: page.path === '/' ? '/' : page.path,
    changefreq: page.changefreq,
    priority: page.priority,
  }))
  const extra = [
    { path: '/index.md', changefreq: 'weekly' as const, priority: '0.6' },
    { path: '/llms.txt', changefreq: 'weekly' as const, priority: '0.5' },
    { path: '/llms-full.txt', changefreq: 'monthly' as const, priority: '0.5' },
    ...PUBLIC_PAGES.filter((page) => page.path !== '/').map((page) => ({
      path: markdownPathFor(page.path),
      changefreq: page.changefreq,
      priority: '0.25',
    })),
  ]
  const urls = [...pageUrls, ...extra]
    .map((route) => {
      const loc = absoluteUrl(origin, route.path)
      return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
}

function robotsGroup(userAgents: readonly string[], origin: string): string {
  const sitemapHref = absoluteUrl(origin, '/sitemap.xml')
  const agents = userAgents.map((ua) => `User-agent: ${ua}`).join('\n')
  return `${agents}
Allow: /
Allow: /llms.txt
Allow: /llms-full.txt
Allow: /docs
Allow: /index.md
Allow: /privacy
Allow: /privacy.md

# Client-rendered app routes. Index marketing and docs; skip empty app shells.
Disallow: /workspace
Disallow: /compare

Sitemap: ${sitemapHref}
`
}

export function renderRobotsTxt(origin: string): string {
  const llms = absoluteUrl(origin, '/llms.txt')
  const full = absoluteUrl(origin, '/llms-full.txt')
  return `# LLM / agent index (llmstxt.org): ${llms}
# Full product brief: ${full}

${robotsGroup(['*'], origin)}
# Answer-engine and training crawlers. Same rules as * (RFC 9309 groups do not merge).
${robotsGroup(AI_CRAWLER_USER_AGENTS, origin)}`
}

export { markdownPathFor, PUBLIC_PAGES }
