import { PRODUCT_NAME } from './facts.ts'
import { markdownPathFor, type PublicPage } from './pages.ts'
import { absoluteUrl, renderJsonLd } from './render.ts'

function replaceMetaContent(html: string, attr: 'name' | 'property', key: string, content: string): string {
  const escaped = content
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
  const pattern = new RegExp(
    `<meta\\s+${attr}="${key}"[\\s\\S]*?content="[\\s\\S]*?"[\\s\\S]*?/>`,
    'i',
  )
  const tag = `<meta ${attr}="${key}" content="${escaped}" />`
  if (pattern.test(html)) return html.replace(pattern, tag)
  return html.replace('</head>', `    ${tag}\n  </head>`)
}

function replaceTitle(html: string, title: string): string {
  return html.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
}

function escapeHtml(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function replaceCanonical(html: string, href: string): string {
  if (/<link rel="canonical" href="[^"]*" \/>/.test(html)) {
    return html.replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${href}" />`)
  }
  return html.replace('</head>', `    <link rel="canonical" href="${href}" />\n  </head>`)
}

function replaceAlternateMarkdown(html: string, href: string): string {
  if (/<link rel="alternate" type="text\/markdown"/.test(html)) {
    return html.replace(
      /<link rel="alternate" type="text\/markdown" title="Markdown" href="[^"]*" \/>/,
      `<link rel="alternate" type="text/markdown" title="Markdown" href="${href}" />`,
    )
  }
  return html
}

function replaceJsonLd(html: string, jsonLd: string): string {
  return html.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${jsonLd}\n    </script>`,
  )
}

function replaceNoscript(html: string, page: PublicPage): string {
  const faqs = page.faqs
    .slice(0, 5)
    .map((faq) => `          <h3>${escapeHtml(faq.question)}</h3>\n          <p>${escapeHtml(faq.answer)}</p>`)
    .join('\n')
  const block = `    <noscript>
      <main>
        <h1>${escapeHtml(page.h1)}</h1>
        <p>${escapeHtml(page.intro)}</p>
        <p>${escapeHtml(page.description)}</p>
        ${faqs ? `<section id="faq">\n          <h2>FAQ</h2>\n${faqs}\n        </section>` : ''}
        <p>Agent index: <a href="/llms.txt">/llms.txt</a> · Markdown: <a href="${markdownPathFor(page.path)}">${markdownPathFor(page.path)}</a></p>
      </main>
    </noscript>`
  return html.replace(/<noscript>[\s\S]*?<\/noscript>/, block)
}

export function applyPageMetaToHtml(html: string, origin: string, page: PublicPage): string {
  const url = absoluteUrl(origin, page.path === '/' ? '/' : page.path)
  const md = absoluteUrl(origin, markdownPathFor(page.path))
  let next = replaceTitle(html, page.title)
  next = replaceMetaContent(next, 'name', 'description', page.description)
  next = replaceMetaContent(next, 'property', 'og:title', page.title)
  next = replaceMetaContent(next, 'property', 'og:description', page.description)
  next = replaceMetaContent(next, 'property', 'og:url', url)
  next = replaceMetaContent(next, 'property', 'og:site_name', PRODUCT_NAME)
  next = replaceMetaContent(next, 'name', 'twitter:title', page.title)
  next = replaceMetaContent(next, 'name', 'twitter:description', page.description)
  next = replaceCanonical(next, url)
  next = replaceAlternateMarkdown(next, md)
  next = replaceJsonLd(next, renderJsonLd(origin, page))
  next = replaceNoscript(next, page)
  if (origin) {
    next = next.replaceAll('content="/og.png"', `content="${origin}/og.png"`)
  }
  return next
}
