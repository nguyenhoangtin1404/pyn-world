import { readFileSync } from 'node:fs'
import { extname, resolve } from 'node:path'
import { getSiteUrls, rootSeoFiles } from './tools/seo/plugin.js'

const ROOT_PUBLIC_FILES = ['_headers', 'favicon.svg', 'icon-192.png', 'icon-512.png', 'og.png']
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.mp4': 'video/mp4',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.bin': 'application/octet-stream',
  '.webmanifest': 'application/manifest+json',
}

function landingAssets() {
  const { siteUrl } = getSiteUrls()
  return {
    name: 'pyn-landing-assets',
    transformIndexHtml: (html) => html.replaceAll('%SITE_URL%', siteUrl),
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const urlPath = (req.url ?? '').split('?')[0]
        if (ROOT_PUBLIC_FILES.includes(urlPath.slice(1))) {
          res.setHeader('Content-Type', MIME[extname(urlPath)] || 'application/octet-stream')
          res.end(readFileSync(resolve('public', urlPath.slice(1))))
          return
        }
        next()
      })
    },
    generateBundle() {
      for (const fileName of ROOT_PUBLIC_FILES) {
        this.emitFile({ type: 'asset', fileName, source: readFileSync(resolve('public', fileName)) })
      }
      for (const [fileName, source] of Object.entries(rootSeoFiles(siteUrl))) {
        this.emitFile({ type: 'asset', fileName, source })
      }
    },
  }
}

export default {
  root: 'landing',
  base: '/',
  publicDir: 'public',
  build: {
    outDir: '../dist',
    emptyOutDir: true,
  },
  plugins: [landingAssets()],
}
