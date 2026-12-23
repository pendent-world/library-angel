import { createHash, createHmac, randomUUID } from 'node:crypto'
import { gzipSync, gunzipSync } from 'node:zlib'
import sharp from 'sharp'
import { z } from 'zod'
import { safeWrite, fail, json, readBytes, policy } from './http.mjs'
import { lookup, oldKey } from './library.mjs'
import {
  catalog,
  browserMap,
  graph,
  recommend,
  newState,
  artFor,
  changes,
  ownRecommendation,
} from './books.mjs'
import { remaining, newJob, progress, resolvePause, saveMatch, queueMissing } from './jobs.mjs'
import { currentReviews } from './meter.mjs'
import { MODEL } from './vision.mjs'

const digest = (b) => createHash('sha256').update(b).digest('hex')
const hash = z.string().regex(/^[a-f0-9]{64}$/),
  uid = z.uuid()
const profile = z.object({
  name: z.string().trim().min(1).max(24),
  years: z.int().min(0).max(18).nullable(),
  months: z.int().min(0).max(11).nullable(),
})
const edit = z.object({
  id: uid,
  value: z.object({
    skip: z.boolean().optional(),
    refreshCover: z.boolean().optional(),
    title: z.string().max(240).optional(),
    creator: z.string().max(160).optional(),
  }),
})
const jpg = (b) => new Response(b, { headers: { ...policy, 'Content-Type': 'image/jpeg' } })
const sign = (payload, ctx) =>
  createHmac('sha256', ctx.signer)
    .update(ctx.owner + '|' + payload)
    .digest('hex')
async function parseImage(req) {
  if (req.headers.get('content-type') !== 'image/jpeg') throw Error('image')
  const input = Buffer.from(await readBytes(req, 4100000))
  const image = sharp(input, { limitInputPixels: 50000000, failOn: 'error' })
  try {
    const { format, width, height } = await image.metadata()
    if (format !== 'jpeg' || Math.min(width, height) < 32 || Math.max(width, height) > 10000)
      throw Error()
    for (const quality of [94, 88, 78, 65]) {
      const bytes = await image.clone().rotate().jpeg({ quality }).toBuffer()
      if (bytes.length <= 4100000) return bytes
    }
  } catch {
    throw Error('image')
  }
  throw Error('size')
}
// Old scans did not distinguish skipping an unidentified spine from
// removing an owned book. Only recover clearly unresolved legacy sightings.
function skippedMatch(o) {
  return (
    o.status === 'skipped' &&
    !!o.correction?.skip &&
    (o.skippedInReview ?? (o.reading?.certain === false && !o.reading.title?.trim()))
  )
}
const reviewable = (o) => o.status === 'look' || skippedMatch(o)
function clueBox(region) {
  if (!Array.isArray(region) || region.length !== 4 || !region.every(Number.isFinite)) return null
  const [l, t, r, b] = region
  if (l < 0 || t < 0 || r > 1000 || b > 1000 || r <= l || b <= t) return null
  return region
}
async function photoClue(q, s, store, owner) {
  if (q.has('owner')) throw Error('blocked')
  const o = s.observations.find((x) => x.id === q.get('id') && reviewable(x))
  if (!o?.photo || !s.photos.some((p) => p.id === o.photo)) throw Error('missing')
  const bytes = await store.photo(owner, o.photo)
  if (!bytes) throw Error('missing')
  if (q.get('full') === '1') return jpg(bytes)
  const image = sharp(bytes, { limitInputPixels: 50000000 })
  const box = clueBox(o.reading?.region)
  if (box) {
    const { width, height } = await image.metadata()
    const [l, t, r, b] = box
    // Include adjacent spines for context, especially for narrow detections.
    const dx = Math.max(22, (r - l) * 0.19),
      dy = Math.max(14, (b - t) * 0.12)
    const left = Math.max(0, Math.floor((width * (l - dx)) / 1000))
    const top = Math.max(0, Math.floor((height * (t - dy)) / 1000))
    const right = Math.min(width, Math.ceil((width * (r + dx)) / 1000))
    const bottom = Math.min(height, Math.ceil((height * (b + dy)) / 1000))
    image.extract({ left, top, width: right - left, height: bottom - top })
  }
  return jpg(
    await image
      .resize(1100, 1200, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 91 })
      .toBuffer(),
  )
}
const covers = new Map()
async function cover(id, books = []) {
  const book = [...catalog, ...books].find(
    (b) => Number.isSafeInteger(b.cover) && String(b.cover) === id,
  )
  if (!book) throw Error('missing')
  return libraryCover('id/' + book.cover)
}
async function libraryCover(id) {
  if (!covers.has(id)) {
    const promise = fetch('https://covers.openlibrary.org/b/' + id + '-M.jpg?default=false', {
      signal: AbortSignal.timeout(8000),
    }).then(async (r) => {
      if (!r.ok) throw Error('missing')
      return sharp(Buffer.from(await r.arrayBuffer()))
        .resize({ width: 260 })
        .jpeg()
        .toBuffer()
    })
    if (covers.size > 150) covers.delete(covers.keys().next().value)
    covers.set(id, promise)
    promise.catch(() => covers.delete(id))
  }
  return jpg(await covers.get(id))
}
// Only return public artwork for a book in the authorized collection. Never
// substitute an observation crop or accept a client-supplied cover URL.
async function jacket(q, books, store) {
  if (!q.has('book')) return cover(q.get('id'), books)
  const book = books.find((b) => b.id === q.get('book'))
  if (!book) throw Error('missing')
  if (store.jacket) {
    const key = book.jacketKey ?? oldKey(book)
    const bytes = await store.jacket(key).catch(() => null)
    if (bytes) return jpg(bytes)
  }
  if (Number.isSafeInteger(book.cover)) return libraryCover('id/' + book.cover)
  const code = book.coverISBN || book.isbn
  if (/^(978|979)\d{10}$/.test(code)) return libraryCover('isbn/' + code)
  throw Error('missing')
}
async function refreshed(b, ctx) {
  const find = ctx.lookup || lookup
  const { match } = await find(
    [{ id: 'match', title: b.title.trim(), creator: b.creator?.trim(), jacketKey: b.jacketKey }],
    ctx.store,
    { fresh: true },
  )
  if (!match?.jacketKey && !match?.cover) return
  if (!match.jacketKey) {
    try {
      await libraryCover('id/' + match.cover)
    } catch {
      return
    }
  }
  return { ...artFor(match), source: match.source }
}
async function prepareEdit(o, prior, correction, ctx) {
  const v = correction.value
  let noMatch = false
  if (!v.skip) {
    const option = o.options.find((x) => x.title === v.title && x.creator === (v.creator || ''))
    const old = prior || option || o.options[0]
    if (old)
      v.art = {
        ...artFor(old),
        source: old.title === v.title && old.creator === (v.creator || '') ? old.source : null,
      }
    else v.art = { cover: null, jacketKey: '' }
    if (v.refreshCover) {
      const hit = await refreshed({ ...v, jacketKey: v.art.jacketKey }, ctx)
      if (hit) v.art = hit
      else noMatch = true
    }
  }

  return noMatch
}

// Only unresolved sightings can enter the append-only mapping queue. An old
// screen or retried request must never turn a match into an edit or removal.
async function matchRequest(ctx, snapshot, body) {
  const correction = edit.parse(body)
  const v = correction.value
  if (!v.skip && !v.title?.trim()) throw Error('invalid')
  const { owner, store, hosted } = ctx
  let noCover = false
  for (let attempt = 0; attempt < 10; attempt++) {
    const { state: s, version } = snapshot
    const o = s.observations.find((o) => o.id === correction.id)
    if (!o) throw Error('missing')
    if (body.revisit === true && !v.skip && skippedMatch(o)) o.status = 'look'
    if (o.status !== 'look') {
      const earlier = o.correction
      const same =
        earlier &&
        (v.skip
          ? earlier.skip
          : !earlier.skip &&
            earlier.title === v.title.trim() &&
            earlier.creator === (v.creator || '').trim())
      if (!same) throw Error('conflict')
      const book = s.books.find((b) => b.id === o.book)
      return matchResponse(s, book, false, false)
    }
    if (s.job && !s.job.matchesLive) throw Error('busy')
    if (!attempt) noCover = await prepareEdit(o, null, correction, ctx)
    const { book, added } = saveMatch(s, correction, hosted)
    if (await store.save(owner, version, s)) {
      if (s.job && !s.job.paused && !s.job.lease) ctx.kick()
      return matchResponse(s, book, added, noCover)
    }
    snapshot = await store.read(owner)
  }
  throw Error('busy')
}
async function ownRequest(ctx, snapshot, body) {
  const { id } = z.strictObject({ id: z.string() }).parse(body)
  const { owner, store } = ctx
  // A lost response, a second tab or a concurrent shelf match must not
  // duplicate a book or overwrite a newer revision.
  for (let attempt = 0; attempt < 10; attempt++) {
    const { state: s, version } = snapshot
    const { book, added } = ownRecommendation(s, id)
    if (!added) return json({ id: book.id, added })
    // A future catalog record with no supported subjects uses the same
    // automatic mapping pass as an incomplete scan.
    if (!book.research && ctx.connected) queueMissing(s, ctx.hosted)
    if (await store.save(owner, version, s)) {
      if (s.job && !s.job.paused && !s.job.lease) ctx.kick()
      return json({ id: book.id, added })
    }
    snapshot = await store.read(owner)
  }
  throw Error('busy')
}
async function feedbackRequest({ store, owner }, snapshot, body) {
  const snapshotId = snapshot.state.id
  const { id, value } = z
    .strictObject({
      id: z.string(),
      value: z.enum(['like', 'hide', '']),
    })
    .parse(body)
  if (!catalog.some((b) => b.id === id)) throw Error('invalid')
  // Two quick taps on different books can read the same shelf. Merge only
  // this preference into the latest version if another save finishes first.
  for (let attempt = 0; attempt < 10; attempt++) {
    const { state: s, version } = snapshot
    if (!s.profile || s.id !== snapshotId) throw Error('conflict')
    if (s.job) throw Error('busy')
    s.feedback[id] = value
    if (await store.save(owner, version, s)) {
      return json({ ok: true, version: version + 1, rev: s.rev, picks: recommend(s, graph(s)) })
    }
    snapshot = await store.read(owner)
  }
  throw Error('busy')
}
function bookView({ content, research, ...b }) {
  return {
    ...b,
    summary: research?.summary || content?.summary,
    conceptSource: research?.source,
    conceptBasis: research?.basis,
  }
}
function matchResponse(s, book, added, noCover) {
  return json({
    job: progress(s.job),
    added,
    noCover,
    rev: s.rev,
    last: s.last,
    book: book ? bookView(book) : null,
  })
}
async function route(req, ctx) {
  const { store, owner, hosted } = ctx
  const url = new URL(req.url),
    path = url.pathname,
    q = url.searchParams
  if (!['GET', 'POST'].includes(req.method)) return fail('method', 405)
  if (req.method === 'POST' && !safeWrite(req)) return fail('blocked', 403)
  if (path === '/api/cover' && req.method === 'GET' && q.has('owner')) {
    if (!hosted || !ctx.admin) return fail('blocked', 403)
    const subject = await store.inspect(uid.parse(q.get('owner')))
    if (!subject?.profile) throw Error('missing')
    return jacket(q, subject.books, store)
  }
  const { state: s, version } = await store.read(owner)
  if (path === '/api/clue' && req.method === 'GET') return photoClue(q, s, store, owner)
  if (path === '/api/upload' && req.method === 'POST') {
    if (!s.profile) throw Error('invalid')
    if (s.job) throw Error('busy')
    if (hosted && remaining(s) === 0) throw Error('limit')
    const bytes = await parseImage(req),
      id = digest(bytes)
    if (!s.draft?.includes(id)) {
      await store.put(owner, id, bytes)
      s.draft = [...(s.draft || []), id]
      if (!(await store.save(owner, version, s))) {
        const fresh = (await store.read(owner)).state
        if (
          !fresh.draft?.includes(id) &&
          !fresh.photos.some((p) => p.id === id) &&
          !fresh.job?.photos.some((p) => p.id === id)
        )
          await store.remove(owner, id)
        throw Error('busy')
      }
    }
    return json({ id })
  }
  if (path === '/api/cover' && req.method === 'GET') {
    if (q.has('observation')) {
      const obs = s.observations.find((o) => reviewable(o) && o.id === q.get('observation'))
      const option = obs?.options[Number(q.get('choice'))]
      if (!option) throw Error('missing')
      return jacket(
        new URLSearchParams({ book: 'candidate' }),
        [{ ...option, id: 'candidate' }],
        store,
      )
    }
    return jacket(q, s.books, store)
  }
  const write = async (state = s) => {
    if (!(await store.save(owner, version, state))) throw Error('busy')
  }
  if (req.method === 'GET') {
    if (path === '/api/state') {
      const latest = s.imports.at(-1)
      const view = {
        hosted,
        admin: !!ctx.admin,
        connected: ctx.connected,
        canNotify: hosted && !!ctx.canNotify,
        model: MODEL,
        profile: s.profile,
        remaining: hosted ? remaining(s) : null,
        rev: s.rev,
        job: progress(s.job),
        latest: latest && {
          id: latest.id,
          kind: latest.kind,
          first: latest.first,
          outcome: latest.outcome,
          added: latest.added,
          warning: latest.warning,
          failed: latest.photos?.map((p, i) => (p.error ? i + 1 : null)).filter(Boolean),
        },
      }
      if (q.has('progress')) return json(view)
      const map = graph(s)
      const picks = recommend(s, map)
      return json({
        ...view,
        ...(q.has('compact') ? browserMap(map, picks) : { map, picks }),
        books: s.books.map(bookView),
        feedback: s.feedback,
        photos: s.photos.map((p) => p.id),
        draft: s.draft || [],
        observations: s.observations.filter((o) => o.status === 'look'),
        skipped: s.observations.filter(skippedMatch),
        last: s.last?.batch ? changes(s, s.last.batch, map) : s.last,
        showChanges: s.imports.some((i) => i.kind === 'import' && i.first === false),
        catalog,
      })
    }
    if (path === '/api/reviews') return json({ reviews: currentReviews(s) })
    if (path === '/api/photo') {
      const id = hash.parse(q.get('id'))
      if (!s.photos.some((p) => p.id === id) && !s.draft?.includes(id)) throw Error('missing')
      const b = await store.photo(owner, id)
      if (!b) throw Error('missing')
      return jpg(b)
    }
    if (path === '/api/backup') {
      if (s.job) throw Error('busy')
      const { ledger, job, draft, ...archive } = s
      const payload = gzipSync(JSON.stringify(archive)).toString('base64')
      return json({
        format: 1,
        payload,
        signature: sign(payload, ctx),
        photos: s.photos.map((p) => ({ id: p.id, token: sign('photo-' + p.id, ctx) })),
      })
    }
    return fail('missing', 404)
  }
  if (path === '/api/restore-photo') {
    const id = hash.parse(q.get('id')),
      bytes = Buffer.from(await readBytes(req, 4100000))
    if (
      s.profile ||
      digest(bytes) !== id ||
      sign('photo-' + id, ctx) !== req.headers.get('x-photo-token')
    )
      throw Error('invalid')
    await store.put(owner, id, bytes)
    return json({ ok: true })
  }
  if (req.headers.get('content-type') !== 'application/json') return fail('invalid', 415)
  const body = JSON.parse(Buffer.from(await readBytes(req, 4000000)).toString())
  if (path === '/api/own') return ownRequest(ctx, { state: s, version }, body)
  if (path === '/api/feedback') return feedbackRequest(ctx, { state: s, version }, body)
  if (path === '/api/match') return matchRequest(ctx, { state: s, version }, body)
  if (path === '/api/tick') {
    ctx.kick()
    return json({ ok: true })
  }
  if (path === '/api/import' && s.imports.some((b) => b.id === body.id)) return json({ ok: true })
  if (s.job && path !== '/api/resolve' && path !== '/api/import') throw Error('busy')
  switch (path) {
    case '/api/setup': {
      const data = profile.parse(body)
      if ((data.years === null) !== (data.months === null)) throw Error('invalid')
      s.profile = { ...data, asOf: new Date().toISOString() }
      break
    }
    case '/api/draft': {
      const ids = [...new Set(z.array(hash).parse(body.ids))]
      if (ids.some((id) => !s.draft?.includes(id))) throw Error('invalid')
      const removed = (s.draft || []).filter(
        (id) => !ids.includes(id) && !s.photos.some((p) => p.id === id),
      )
      s.draft = ids
      await write()
      for (const id of removed) await store.remove(owner, id)
      return json({ ok: true })
    }
    case '/api/import': {
      if (!s.profile || !ctx.connected) throw Error('key')
      const id = uid.parse(body.id)
      if (s.job?.id === id) return json({ ok: true })
      if (!s.draft?.length) throw Error('invalid')
      newJob(s, { id, photos: s.draft.map((id) => ({ id })) }, hosted)
      if (hosted && ctx.canNotify && body.notifyReady === true) s.job.notifyReady = true
      s.draft = []
      break
    }
    case '/api/resolve': {
      if (body.id !== s.job?.id) throw Error('invalid')
      if (body.action === 'cancel' && s.job.kind === 'import')
        s.draft = s.job.photos.map((p) => p.id)
      resolvePause(s, body.action)
      break
    }
    case '/api/refresh-cover': {
      const b = s.books.find((b) => b.id === uid.parse(body.id))
      if (!b) throw Error('missing')
      const art = await refreshed(b, ctx)
      if (!art) return json({ found: false })
      Object.assign(b, art)
      await write()
      return json({ found: true })
    }
    case '/api/edit': {
      const correction = edit.parse(body)
      if (
        !s.observations.some((o) => o.id === correction.id) ||
        (!correction.value.skip && !correction.value.title?.trim())
      )
        throw Error('invalid')
      const o = s.observations.find((o) => o.id === correction.id)
      if (!['accepted', 'look'].includes(o.status)) throw Error('invalid')
      const prior = s.books.find((b) => b.id === o.book)
      const noMatch = await prepareEdit(o, prior, correction, ctx)
      newJob(s, { id: randomUUID(), kind: 'edit', edit: correction }, hosted)
      if (noMatch) s.job.warning = 'noCover'
      break
    }
    case '/api/review': {
      if (!ctx.connected) throw Error('key')
      newJob(s, { id: randomUUID(), kind: 'review' }, hosted)
      break
    }
    case '/api/delete-photo': {
      const id = hash.parse(body.id)
      if (!s.photos.some((x) => x.id === id)) throw Error('missing')
      s.photos = s.photos.filter((x) => x.id !== id)
      s.draft = s.draft?.filter((x) => x !== id)
      for (const o of s.observations) if (o.photo === id) o.photo = null
      await store.remove(owner, id)
      break
    }
    case '/api/reset': {
      const empty = newState()
      empty.ledger = s.ledger
      await write(empty)
      for (const id of await store.list(owner)) await store.remove(owner, id)
      return json({ ok: true })
    }
    case '/api/restore': {
      if (sign(body.payload, ctx) !== body.signature) throw Error('invalid')
      const restored = JSON.parse(
        gunzipSync(Buffer.from(body.payload, 'base64'), { maxOutputLength: 64000000 }),
      )
      if (s.profile) throw Error('busy')
      restored.ledger = s.ledger
      for (const { id } of restored.photos)
        if (!(await store.photo(owner, id))) throw Error('missing')
      if (ctx.connected) queueMissing(restored, hosted)
      await write(restored)
      if (restored.job) ctx.kick()
      return json({ ok: true })
    }
    default:
      throw Error('missing')
  }
  await write()
  if (s.job && !s.job.paused) ctx.kick()
  return json({ ok: true })
}
export async function handle(req, ctx) {
  try {
    return await route(req, ctx)
  } catch (e) {
    const status = {
      missing: 404,
      blocked: 403,
      busy: 409,
      conflict: 409,
      limit: 429,
      invalid: 400,
      image: 415,
      size: 413,
      key: 400,
    }
    if (e instanceof z.ZodError || e instanceof SyntaxError) return fail('invalid', 400)
    return Object.hasOwn(status, e.message)
      ? fail(e.message, status[e.message])
      : fail('service', 503)
  }
}
