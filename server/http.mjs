// All server replies use a fixed policy. Keep personal data out of HTTP caches.
export const policy = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
  'Permissions-Policy': 'microphone=(), geolocation=()',
  'Content-Security-Policy':
    "default-src 'self'; object-src 'none'; base-uri 'none'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; connect-src 'self'; form-action 'self'; frame-ancestors 'none'",
}
export const json = (data, status = 200) => Response.json(data, { status, headers: policy })
export const fail = (error, status, message) => json({ error, message }, status)
export const safeWrite = (request) => {
  const site = request.headers.get('sec-fetch-site')
  return (
    request.method === 'POST' &&
    request.headers.get('origin') === new URL(request.url).origin &&
    (!site || site === 'same-origin')
  )
}

export async function readBytes(request, limit) {
  if (!request.body || Number(request.headers.get('content-length')) > limit) throw Error('size')
  const reader = request.body.getReader(),
    chunks = []
  let size = 0
  for (;;) {
    const { value, done } = await reader.read()
    if (done) break
    size += value.length
    if (size > limit) {
      await reader.cancel()
      throw Error('size')
    }
    chunks.push(value)
  }
  const result = new Uint8Array(size)
  let offset = 0
  for (const chunk of chunks) {
    result.set(chunk, offset)
    offset += chunk.length
  }
  return result
}
