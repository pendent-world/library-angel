import { lookup } from './server/library.mjs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomBytes } from 'node:crypto'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { disk } from './server/disk.mjs'
import { run, queueMissing } from './server/jobs.mjs'
import { createProvider } from './server/vision.mjs'
import http from 'node:http'
import { Readable } from 'node:stream'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import { assets } from './server/files.mjs'
import { policy, fail, json, safeWrite, readBytes } from './server/http.mjs'
import { handle } from './server/app.mjs'

const files = assets(fileURLToPath(new URL('./public/', import.meta.url)))
const envFile = fileURLToPath(new URL('./.env.local', import.meta.url))

export function localServer({
  apiKey = '',
  handler = handle,
  dir = process.env.SHELF_DIR || join(homedir(), '.shelf-map'),
  provider,
} = {}) {
  let key = apiKey.trim()
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  const secret = join(dir, 'backup.key')
  if (!existsSync(secret)) writeFileSync(secret, randomBytes(32), { mode: 0o600, flag: 'wx' })
  const ctx = {
    lookup: provider ? null : lookup,
    hosted: false,
    owner: 'local',
    signer: readFileSync(secret),
    store: disk(dir),
    provider: provider || createProvider(() => key),
  }
  let running
  function kick() {
    if (!running)
      running = run(ctx, 3600000)
        .catch(() => {})
        .finally(() => {
          running = null
        })
  }
  async function resumeMap() {
    if (key) {
      const { state, version } = await ctx.store.read(ctx.owner)
      if (queueMissing(state, false)) await ctx.store.save(ctx.owner, version, state)
    }
    kick()
  }
  const ticker = setInterval(kick, 10000)
  ticker.unref()
  resumeMap().catch(kick)
  const server = http.createServer(async (req, res) => {
    try {
      const host = '127.0.0.1:' + req.socket.localPort
      const origin = 'http://' + host
      if (
        req.headers.host !== host ||
        !req.url.startsWith('/') ||
        req.url.startsWith('//') ||
        (req.headers.origin && req.headers.origin !== origin) ||
        (['cross-site', 'same-site'].includes(req.headers['sec-fetch-site']) &&
          req.headers['sec-fetch-mode'] !== 'navigate')
      ) {
        res.writeHead(403, policy).end()
        return
      }
      const url = new URL(origin + req.url)
      if (url.origin !== origin) {
        res.writeHead(403, policy).end()
        return
      }
      const request = new Request(url, {
        headers: req.headers,
        method: req.method,
        ...(!['GET', 'HEAD'].includes(req.method)
          ? { body: Readable.toWeb(req), duplex: 'half' }
          : {}),
      })
      let reply
      if (url.pathname === '/api/key') {
        if (!safeWrite(request) || req.headers['content-type'] !== 'application/json')
          reply = fail('blocked', 403)
        else {
          try {
            const { value } = JSON.parse(new TextDecoder().decode(await readBytes(request, 1024)))
            if (
              typeof value !== 'string' ||
              (value !== '' && !/^sk-[a-zA-Z0-9_-]{16,508}$/.test(value.trim()))
            )
              throw Error()
            key = value.trim()
            if (key) await resumeMap()
            reply = json({ connected: !!key })
          } catch {
            reply = fail('key', 400, 'Enter an OpenAI API key that starts with sk-.')
          }
        }
      } else {
        reply = url.pathname.startsWith('/api/')
          ? await handler(request, { ...ctx, connected: !!key, kick })
          : await files.fetch(request)
      }
      res.writeHead(reply.status, Object.fromEntries(reply.headers))
      if (reply.body) Readable.fromWeb(reply.body).pipe(res)
      else res.end()
    } catch {
      if (!res.headersSent) res.writeHead(500, policy)
      res.end('Unable to complete this request.')
    }
  })
  server.on('close', () => {
    clearInterval(ticker)
    if (running) running.finally(() => ctx.store.close())
    else ctx.store.close()
  })
  return server
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  if (existsSync(envFile)) process.loadEnvFile(envFile)
  const server = localServer({ apiKey: process.env.OPENAI_API_KEY })
  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE')
      console.error(
        'The map is already running on this port. Check the open window or choose another PORT.',
      )
    else console.error('Unable to start the local map.')
    process.exitCode = 1
  })
  server.listen(Number(process.env.PORT ?? 4321), '127.0.0.1', () => {
    const url = 'http://127.0.0.1:' + server.address().port + '/'
    console.log('Your map is ready at ' + url + '\nKeep this window open. Press Ctrl+C to quit.')
    if (process.argv.includes('--launch')) {
      const [bin, ...args] =
        process.platform === 'darwin'
          ? ['/usr/bin/open', url]
          : process.platform === 'win32'
            ? ['cmd.exe', '/c', 'start', '', url]
            : ['xdg-open', url]
      spawn(bin, args, { stdio: 'ignore', detached: true })
        .on('error', () => console.log('Open ' + url + ' in your browser.'))
        .unref()
    }
  })
}
