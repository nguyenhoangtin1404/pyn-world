import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import seo, { getSiteUrls } from './tools/seo/plugin.js'

// A short hash of each narration recording (public/tour/*.mp3), appended to its URL by src/app/tour.js
// (`?v=…`): the files keep their names when they are recorded again, so without it a browser or CDN
// that has the old one goes on playing it.
const tourVersions = () => {
  const out = {}
  try {
    for (const f of readdirSync('public/tour').filter((n) => n.endsWith('.mp3')).sort()) {
      out[`tour/${f}`] = createHash('sha1').update(readFileSync(`public/tour/${f}`)).digest('hex').slice(0, 10)
    }
  } catch { /* no recordings: nothing to version */ }
  return out
}

// The page's entry is src/boot.js, which imports the app (src/main.js) only once it knows the browser has WebGL:
// tell the browser about that chunk up front, so that it downloads alongside the entry instead of after it. The
// same for the map data of the world the app opens on (src/worlds/index.js SHOWN[0]), which the app imports
// only once it runs.
const PRELOAD = ['/src/main.js', '/src/worlds/data/nghinhphong.json']
const preloadApp = () => {
  let base = '/3d/'
  return {
    name: 'pyn-preload-app',
    configResolved: (config) => { base = config.base },
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        const chunks = Object.values(ctx.bundle ?? {}).filter((c) => c.type === 'chunk')
        const files = new Set()
        // Each one with the chunks it imports (code it shares with the worlds loaded later is in chunks of its own).
        const add = (c) => {
          if (!c || c.isEntry || files.has(c.fileName)) return // (the entry is the page's own script)
          files.add(c.fileName)
          for (const f of c.imports) add(chunks.find((d) => d.fileName === f))
        }
        for (const p of PRELOAD) add(chunks.find((c) => c.facadeModuleId?.endsWith(p)))
        return [...files].map((f) => ({ tag: 'link', attrs: { rel: 'modulepreload', crossorigin: true, href: `${base}${f}` }, injectTo: 'head' }))
      },
    },
  }
}

export const rewriteManifestForSubpath = (raw, base = '/3d/') => {
  const m = JSON.parse(raw)
  const prefix = (p) => (p.startsWith(base) ? p : `${base}${p.replace(/^\//, '')}`)
  m.start_url = base
  m.scope = base
  if (Array.isArray(m.icons)) m.icons = m.icons.map((i) => ({ ...i, src: prefix(i.src) }))
  if (Array.isArray(m.screenshots)) m.screenshots = m.screenshots.map((s) => ({ ...s, src: prefix(s.src) }))
  return `${JSON.stringify(m, null, 2)}\n`
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
}

// Serve landing/ at / during `npm run dev` / Playwright dev server, and clean up dist/3d/ on build.
const subpathIntegration = () => {
  const { siteUrl } = getSiteUrls()
  return {
    name: 'pyn-subpath-integration',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const urlPath = (req.url ?? '').split('?')[0]
        if (urlPath === '/' || urlPath === '/index.html') {
          const raw = readFileSync(resolve('landing/index.html'), 'utf8').replaceAll('%SITE_URL%', siteUrl)
          res.setHeader('Content-Type', 'text/html; charset=utf-8')
          res.end(raw)
          return
        }
        if (urlPath === '/style.css') {
          res.setHeader('Content-Type', 'text/css; charset=utf-8')
          res.end(readFileSync(resolve('landing/style.css'), 'utf8'))
          return
        }
        if (urlPath === '/main.js') {
          const result = await server.transformRequest('/landing/main.js')
          if (result) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8')
            res.end(result.code)
            return
          }
        }
        if (urlPath.startsWith('/media/')) {
          const filePath = resolve('landing/public', urlPath.slice(1))
          if (existsSync(filePath)) {
            res.setHeader('Content-Type', MIME[extname(filePath)] || 'application/octet-stream')
            res.end(readFileSync(filePath))
            return
          }
        }
        if (['/favicon.svg', '/icon-192.png', '/icon-512.png', '/og.png'].includes(urlPath)) {
          const filePath = resolve('public', urlPath.slice(1))
          if (existsSync(filePath)) {
            res.setHeader('Content-Type', MIME[extname(filePath)] || 'application/octet-stream')
            res.end(readFileSync(filePath))
            return
          }
        }
        next()
      })
    },
    closeBundle() {
      const outDir = resolve('dist/3d')
      if (!existsSync(outDir)) return
      const headersPath = resolve(outDir, '_headers')
      if (existsSync(headersPath)) rmSync(headersPath, { force: true })
      const manifestPath = resolve(outDir, 'manifest.webmanifest')
      if (existsSync(manifestPath)) {
        writeFileSync(manifestPath, rewriteManifestForSubpath(readFileSync(manifestPath, 'utf8'), '/3d/'))
      }
    },
  }
}

export default {
  base: '/3d/',
  build: {
    outDir: 'dist/3d',
    emptyOutDir: true,
  },
  plugins: [seo(), preloadApp(), subpathIntegration()],
  define: { __TOUR_VERSIONS__: JSON.stringify(tourVersions()) },
}
