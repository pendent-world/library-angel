import { readFileSync, readdirSync } from 'node:fs'
import { resolve, join, extname } from 'node:path'
import { policy } from './http.mjs'

const types = {
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.html': 'text/html',
  '.png': 'image/png',
  '.txt': 'text/plain',
  '.json': 'application/json',
}
export function assets(root) {
  const publicDir = resolve(root)
  const paths = new Map()
  function visit(dir, prefix) {
    for (const file of readdirSync(dir, { withFileTypes: true })) {
      if (file.name.startsWith('.')) continue
      const url = prefix + '/' + file.name
      if (file.isDirectory()) visit(join(dir, file.name), url)
      if (file.isFile() && types[extname(file.name)]) {
        paths.set(url, join(dir, file.name))
        if (url.endsWith('.html')) paths.set(url.slice(0, -5), join(dir, file.name))
      }
    }
  }
  visit(publicDir, '')
  return {
    async fetch(request) {
      const pathname = new URL(request.url).pathname
      const file = paths.get(pathname === '/' ? '/index.html' : pathname)
      if (!file || !['GET', 'HEAD'].includes(request.method))
        return new Response('Not found', { status: 404, headers: policy })
      const bytes = readFileSync(file)
      return new Response(request.method === 'HEAD' ? null : bytes, {
        headers: {
          ...policy,
          'Content-Type': types[extname(file)],
          'Content-Length': String(bytes.length),
        },
      })
    },
  }
}
