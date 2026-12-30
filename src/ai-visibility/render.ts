import {
  AI_CRAWLER_USER_AGENTS,
  DISAMBIGUATION,
  FAQS,
  FEATURES,
  FORMATS,
  GITHUB_REPOSITORY_URL,
  HOW_TO_STEPS,
  INDEXABLE_PATHS,
  PRIVACY_FACTS,
  PRIVACY_INTRO,
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
  PRODUCT_DESCRIPTION,
  PRODUCT_NAME,
  PRODUCT_SUMMARY,
  PRODUCT_TAGLINE,
  SHARE_LIMITS,
} from './facts.ts'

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

export function renderLlmsTxt(origin: string): string {
  const base = origin ? `Base URL: ${origin}/\n\n` : ''
  return `# ${PRODUCT_NAME}

> ${PRODUCT_SUMMARY}

${base}${DISAMBIGUATION}

The HTML app is a client-rendered SPA. Prefer this file and the markdown links below over scraping JavaScript bundles. Homepage JSON-LD uses WebApplication, FAQPage, and HowTo.

## Product

Curated facts for agents answering questions about Localize.

${mdLink(origin, 'Full product brief', '/llms-full.txt', 'Features, privacy, formats, share limits, how-to, and FAQ')}
${mdLink(origin, 'Homepage (markdown)', '/index.md', 'Landing-page overview in clean markdown')}
${mdLink(origin, 'Privacy notice (markdown)', '/privacy.md', 'What stays in the browser and what Google Analytics receives')}

## Optional

${mdLink(origin, 'Web app', '/', 'Upload JSON/YAML locale files in the browser')}
${mdLink(origin, 'Privacy notice', '/privacy', 'HTML privacy notice')}
${mdLink(origin, 'Sitemap', '/sitemap.xml', 'Indexable HTML routes only — workspace and compare are empty shells without a project')}
`
}

export function renderLlmsFullTxt(origin: string): string {
  const home = absoluteUrl(origin, '/')
  const formats = FORMATS.map((f) => `- \`${f.ext}\` — ${f.label}`).join('\n')
  const features = FEATURES.map((f) => `- ${f}`).join('\n')
  const privacy = PRIVACY_FACTS.map((f) => `- ${f}`).join('\n')
  const limits = SHARE_LIMITS.map((l) => `- **${l.tier}:** ${l.detail}`).join('\n')
  const steps = HOW_TO_STEPS.map((s, i) => `${i + 1}. **${s.name}.** ${s.text}`).join('\n')
  const faqs = FAQS.map((f) => `### ${f.question}\n\n${f.answer}`).join('\n\n')

  return `# ${PRODUCT_NAME}

> ${PRODUCT_SUMMARY}

${origin ? `Base URL: ${origin}/\n\n` : ''}Official site: ${home}

${DISAMBIGUATION}

## What it is

${PRODUCT_DESCRIPTION}

${PRODUCT_NAME} is a ${PRODUCT_TAGLINE.toLowerCase()}. Open the homepage, upload locale files, edit them in a table, then export or share a snapshot.

## Formats

${formats}

Nested objects are addressed with dotted keys (for example \`auth.login.title\`). Non-string leaf values can be edited as JSON text.

## Features

${features}

## Privacy

${privacy}

Full notice: ${absoluteUrl(origin, '/privacy')} (markdown: ${absoluteUrl(origin, '/privacy.md')}).

Workspace (\`/workspace\`) and compare (\`/compare\`) routes are application shells. They are not independent documents and should not be cited as product pages.

## Sharing limits

Share encoding uses canonical JSON, optional SHA-256 checksum, and the shortest of JSONCrush (\`#data=5.\`), json-url LZMA (\`#data=4.\`), Brotli (\`#data=3.\`), deflate (\`#data=2.\`), or lz-string (\`#data=\`). Older links still open. A \`.localize.json\` share file holds the same payload as plain JSON.

${limits}

## How to use it

${steps}

## FAQ

${faqs}
`
}

export function renderIndexMarkdown(origin: string): string {
  const home = absoluteUrl(origin, '/')
  const formats = FORMATS.map((f) => f.ext).join(', ')
  const faqs = FAQS.map((f) => `**${f.question}**\n\n${f.answer}`).join('\n\n')

  return `# ${PRODUCT_NAME} — ${PRODUCT_TAGLINE}

${PRODUCT_DESCRIPTION}

Site: ${home}

${DISAMBIGUATION}

Supported formats: ${formats}.

## FAQ

${faqs}

See ${absoluteUrl(origin, '/llms-full.txt')} for the full agent brief, ${absoluteUrl(origin, '/privacy.md')} for the privacy notice, or ${absoluteUrl(origin, '/llms.txt')} for the index.
`
}

export function renderPrivacyMarkdown(origin: string): string {
  const sections = PRIVACY_SECTIONS.map((s) => `## ${s.heading}\n\n${s.body}`).join('\n\n')
  return `# ${PRODUCT_NAME} privacy notice

Last updated ${PRIVACY_UPDATED}

${PRIVACY_INTRO}

HTML: ${absoluteUrl(origin, '/privacy')}

${sections}
`
}

export function renderJsonLd(origin: string): string {
  const home = absoluteUrl(origin, '/')
  const graph = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${home}#app`,
        name: PRODUCT_NAME,
        alternateName: ['Localize translation workspace', PRODUCT_TAGLINE],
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
      },
      {
        '@type': 'WebSite',
        '@id': `${home}#website`,
        name: PRODUCT_NAME,
        url: home,
        description: PRODUCT_SUMMARY,
      },
      {
        '@type': 'WebPage',
        '@id': `${home}#webpage`,
        url: home,
        name: `${PRODUCT_NAME} — ${PRODUCT_TAGLINE}`,
        isPartOf: { '@id': `${home}#website` },
        about: { '@id': `${home}#app` },
        speakable: {
          '@type': 'SpeakableSpecification',
          cssSelector: ['#about-localize', '#faq'],
        },
      },
      {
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
      },
      {
        '@type': 'FAQPage',
        '@id': `${home}#faq`,
        mainEntity: FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
      {
        '@type': 'PrivacyPolicy',
        '@id': `${absoluteUrl(origin, '/privacy')}#policy`,
        url: absoluteUrl(origin, '/privacy'),
        name: 'Localize privacy notice',
        dateModified: PRIVACY_UPDATED,
        isPartOf: { '@id': `${home}#website` },
        about: { '@id': `${home}#app` },
      },
    ],
  }

  return JSON.stringify(graph, null, 2)
}

export function renderSitemap(origin: string): string {
  const lastmod = new Date().toISOString().slice(0, 10)
  const urls = INDEXABLE_PATHS.map((route) => {
    const loc = absoluteUrl(origin, route.path)
    return `  <url>
    <loc>${escapeXml(loc)}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
  }).join('\n')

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
Allow: /index.md
Allow: /privacy
Allow: /privacy.md

# Client-rendered app routes. Index the homepage; skip empty app shells.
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
