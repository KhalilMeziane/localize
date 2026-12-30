import fs from 'node:fs'
import path from 'node:path'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import { DEFAULT_SITE_ORIGIN } from './src/ai-visibility/facts.ts'
import { originFromRequest, resolveSiteOrigin } from './src/ai-visibility/origin.ts'
import {
  renderIndexMarkdown,
  renderJsonLd,
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderPrivacyMarkdown,
  renderRobotsTxt,
  renderSitemap,
} from './src/ai-visibility/render.ts'

export { resolveSiteOrigin }

const JSON_LD_SCRIPT = /<script type="application\/ld\+json">[\s\S]*?<\/script>/

const AGENT_LINK =
  '</llms.txt>; rel="describedby", </index.md>; rel="alternate"; type="text/markdown"'

function attachSeoMiddleware(server: ViteDevServer | PreviewServer) {
  server.middlewares.use((req, res, next) => {
    const url = req.url?.split('?')[0]
    const origin = originFromRequest(req.headers.host)

    if (url === '/' || url === '/index.html') {
      res.setHeader('Link', AGENT_LINK)
    }
    if (url === '/privacy') {
      res.setHeader(
        'Link',
        '</llms.txt>; rel="describedby", </privacy.md>; rel="alternate"; type="text/markdown"',
      )
    }

    if (url === '/sitemap.xml') {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8')
      res.end(renderSitemap(origin))
      return
    }
    if (url === '/robots.txt') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8')
      res.end(renderRobotsTxt(origin))
      return
    }
    if (url === '/llms.txt') {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
      res.setHeader('Link', '</llms.txt>; rel="describedby"')
      res.end(renderLlmsTxt(origin))
      return
    }
    if (url === '/llms-full.txt') {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
      res.end(renderLlmsFullTxt(origin))
      return
    }
    if (url === '/index.md') {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
      res.setHeader('Link', '</llms.txt>; rel="describedby"')
      res.end(renderIndexMarkdown(origin))
      return
    }
    if (url === '/privacy.md') {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
      res.setHeader('Link', '</llms.txt>; rel="describedby"')
      res.end(renderPrivacyMarkdown(origin))
      return
    }
    next()
  })
}

function writeDiscoverabilityFiles(dist: string, origin: string) {
  fs.writeFileSync(path.join(dist, 'sitemap.xml'), renderSitemap(origin))
  fs.writeFileSync(path.join(dist, 'robots.txt'), renderRobotsTxt(origin))
  fs.writeFileSync(path.join(dist, 'llms.txt'), renderLlmsTxt(origin))
  fs.writeFileSync(path.join(dist, 'llms-full.txt'), renderLlmsFullTxt(origin))
  fs.writeFileSync(path.join(dist, 'index.md'), renderIndexMarkdown(origin))
  fs.writeFileSync(path.join(dist, 'privacy.md'), renderPrivacyMarkdown(origin))
}

export function localizeSeoPlugin(): Plugin {
  return {
    name: 'localize-seo-files',
    transformIndexHtml(html) {
      const origin = resolveSiteOrigin()
      const jsonLd = renderJsonLd(origin)
      if (!JSON_LD_SCRIPT.test(html)) return html
      return html.replace(
        JSON_LD_SCRIPT,
        `<script type="application/ld+json">\n${jsonLd}\n    </script>`,
      )
    },
    configureServer: attachSeoMiddleware,
    configurePreviewServer: attachSeoMiddleware,
    closeBundle() {
      const dist = path.resolve('dist')
      if (!fs.existsSync(dist)) return
      writeDiscoverabilityFiles(dist, resolveSiteOrigin(DEFAULT_SITE_ORIGIN))
    },
  }
}
