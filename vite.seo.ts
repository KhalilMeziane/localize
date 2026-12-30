import fs from 'node:fs'
import path from 'node:path'
import type { Plugin, PreviewServer, ViteDevServer } from 'vite'
import { DEFAULT_SITE_ORIGIN } from './src/ai-visibility/facts.ts'
import { applyPageMetaToHtml } from './src/ai-visibility/html.ts'
import { originFromRequest, resolveSiteOrigin } from './src/ai-visibility/origin.ts'
import { getPublicPage, markdownPathFor, PUBLIC_PAGES, pageToMarkdown } from './src/ai-visibility/pages.ts'
import {
  renderLlmsFullTxt,
  renderLlmsTxt,
  renderRobotsTxt,
  renderSitemap,
} from './src/ai-visibility/render.ts'

export { resolveSiteOrigin }

function pageFromUrl(url: string | undefined) {
  const raw = url?.split('?')[0] ?? '/'
  const pathname = raw === '/index.html' ? '/' : raw
  return getPublicPage(pathname)
}

function attachSeoMiddleware(server: ViteDevServer | PreviewServer, mode: 'dev' | 'preview') {
  server.middlewares.use((req, res, next) => {
    const url = req.url?.split('?')[0]
    const origin = originFromRequest(req.headers.host)
    const page = pageFromUrl(url)

    if (mode === 'preview' && page && page.path !== '/') {
      const shell = path.resolve('dist', page.path.replace(/^\//, ''), 'index.html')
      if (fs.existsSync(shell)) {
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(fs.readFileSync(shell, 'utf8'))
        return
      }
    }

    if (page) {
      const md = markdownPathFor(page.path)
      res.setHeader(
        'Link',
        `</llms.txt>; rel="describedby", <${md}>; rel="alternate"; type="text/markdown"`,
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

    const mdPage = PUBLIC_PAGES.find((item) => markdownPathFor(item.path) === url)
    if (url && mdPage) {
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8')
      res.setHeader('Link', '</llms.txt>; rel="describedby"')
      res.end(pageToMarkdown(origin, mdPage))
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

  for (const page of PUBLIC_PAGES) {
    const mdRel = markdownPathFor(page.path).replace(/^\//, '')
    const mdAbs = path.join(dist, mdRel)
    fs.mkdirSync(path.dirname(mdAbs), { recursive: true })
    fs.writeFileSync(mdAbs, pageToMarkdown(origin, page))
  }
}

function writeHtmlShells(dist: string, origin: string) {
  const indexPath = path.join(dist, 'index.html')
  if (!fs.existsSync(indexPath)) return
  const indexHtml = fs.readFileSync(indexPath, 'utf8')

  for (const page of PUBLIC_PAGES) {
    const html = applyPageMetaToHtml(indexHtml, origin, page)
    if (page.path === '/') {
      fs.writeFileSync(indexPath, html)
      continue
    }
    const dir = path.join(dist, page.path.replace(/^\//, ''))
    fs.mkdirSync(dir, { recursive: true })
    fs.writeFileSync(path.join(dir, 'index.html'), html)
  }
}

export function localizeSeoPlugin(): Plugin {
  return {
    name: 'localize-seo-files',
    transformIndexHtml(html, ctx) {
      const origin = resolveSiteOrigin() || DEFAULT_SITE_ORIGIN
      const url = ctx.originalUrl?.split('?')[0] ?? ctx.path
      const page = pageFromUrl(url) ?? PUBLIC_PAGES[0]
      if (!page) return html
      return applyPageMetaToHtml(html, origin, page)
    },
    configureServer(server) {
      attachSeoMiddleware(server, 'dev')
    },
    configurePreviewServer(server) {
      attachSeoMiddleware(server, 'preview')
    },
    closeBundle() {
      const dist = path.resolve('dist')
      if (!fs.existsSync(dist)) return
      const origin = resolveSiteOrigin(DEFAULT_SITE_ORIGIN)
      writeDiscoverabilityFiles(dist, origin)
      writeHtmlShells(dist, origin)
    },
  }
}
