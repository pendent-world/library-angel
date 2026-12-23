import { createHash } from 'node:crypto'
import { setTimeout as delay } from 'node:timers/promises'
import sharp from 'sharp'
import { norm, catalog, artFor } from './books.mjs'

const hash = (s) => createHash('sha256').update(s).digest('hex')
export const titleKey = (title) => hash(norm(title))
export const oldKey = (b) => hash(JSON.stringify([b.title, b.creator || '']))
const nameParts = (s) =>
  s
    .split(/[;·&]|\band\b/i)
    .map((x) => norm(x.replace(/illustrated by/i, '')))
    .filter(Boolean)
export function compatible(a, b) {
  if (!a || !b) return false
  if (norm(a) === norm(b)) return true
  const author = nameParts(a)[0]
  const record = nameParts(b)[0]
  if (!author || !record) return false
  if (author === record) return true
  // A spine can credit the illustrator alone. Require the whole printed name.
  if (author.length >= 5 && nameParts(b).includes(author)) return true
  if (record.length >= 5 && nameParts(a).includes(record)) return true
  // Only expand a lone last name, never match two different full names by suffix.
  const lastName = (name, full) =>
    !/\s/.test(name) && name.length >= 5 && norm(full.split(/\s+/).at(-1)) === norm(name)
  const lead = (s) => s.split(/[;·&]|\band\b/i)[0].trim()
  return lastName(lead(a), lead(b)) || lastName(lead(b), lead(a))
}
const guarded = /abridged|adapted|retold|babylit|graphic novel|retelling/i
export function matchRecord(b, records) {
  const text = norm([b.edition, b.visible, b.creator].join(' '))
  let matches = records.filter(
    (r) =>
      norm(r.title) === norm(b.title) &&
      (!r.hint || text.includes(norm(r.hint)) || (b.creator && compatible(b.creator, r.creator))) &&
      (!guarded.test(b.edition || '') || r.hint || compatible(b.creator, r.creator)),
  )
  if (b.isbn) {
    const hit = matches.find((x) => x.isbn === b.isbn)
    if (hit) return hit
    matches = matches.filter((x) => !x.isbn)
  }
  if (b.creator) matches = matches.filter((x) => compatible(b.creator, x.creator))
  else if (norm(b.title).length < 6 && !matches.some((x) => x.hint)) return
  const authors = new Set(matches.map((x) => norm(x.creator)))
  if (authors.size !== 1) return
  return matches.find((x) => x.picture) || matches[0]
}
export async function makeRecord(meta, bytes) {
  const jpeg =
    bytes &&
    (await sharp(bytes, { limitInputPixels: 25000000 })
      .rotate()
      .resize({ width: 360, height: 500, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 87 })
      .toBuffer())
  if (jpeg && (jpeg.length > 200000 || jpeg.length < 100)) throw Error('image')
  const key = hash(
    JSON.stringify([
      norm(meta.title),
      norm(meta.creator),
      meta.source,
      meta.cover,
      meta.isbn,
      jpeg ? hash(jpeg) : null,
    ]),
  )
  return { record: { ...meta, key, picture: !!jpeg }, bytes: jpeg }
}
export function details(r) {
  return {
    title: r.title,
    creator: r.creator,
    source: r.source,
    cover: r.cover || null,
    jacketKey: r.picture ? r.key : null,
  }
}
const agent = { 'User-Agent': 'ShelfMap/1.0 (book identification)' }
let nextSearch = 0
async function search(b, send) {
  const by = b.creator?.split(/[;·]/)[0]
  const query = new URLSearchParams({
    ...(b.isbn ? { isbn: b.isbn } : { title: b.title, ...(by ? { author: by } : {}) }),
    limit: 12,
    fields: 'key,title,author_name,cover_i,isbn',
  })
  const start = Math.max(Date.now(), nextSearch)
  nextSearch = start + 1050
  if (start > Date.now()) await delay(start - Date.now())
  const res = await send('https://openlibrary.org/search.json?' + query, {
    headers: agent,
    signal: AbortSignal.timeout(5000),
  })
  if (!res.ok) return
  const { docs } = await res.json()
  const records = []
  for (const r of docs || []) {
    if (!/^\/works\/OL\d+W$/.test(r.key) || !r.title || !r.author_name?.length) continue
    const creator = r.author_name.slice(0, 3).join(' · ')
    if (creator.length > 160 || r.title.length > 240) continue
    records.push({
      title: r.title,
      creator,
      source: 'https://openlibrary.org' + r.key,
      cover: Number.isSafeInteger(r.cover_i) && r.cover_i > 0 ? r.cover_i : null,
      ...(b.isbn && r.isbn?.includes(b.isbn) ? { isbn: b.isbn } : {}),
    })
  }
  return matchRecord(b, records)
}
// A manual title edit can leave the creator blank. Resolve a bibliographic
// hint without downloading a cover or overwriting what the parent entered.
export async function researchRecord(book, store, send = fetch) {
  if (book.creator || /…|\.\.\./.test(book.title) || (!book.isbn && norm(book.title).length < 8))
    return
  const records = (await store.references?.(titleKey(book.title)).catch(() => [])) || []
  const known = matchRecord(book, [...records, ...catalog])
  if (known) return known
  return search(book, send).catch(() => null)
}
export async function publicCover(id, send = fetch) {
  if (!/^id\/\d+$|^isbn\/(978|979)\d{10}$/.test(id)) throw Error('missing')
  const res = await send('https://covers.openlibrary.org/b/' + id + '-M.jpg?default=false', {
    headers: agent,
    signal: AbortSignal.timeout(7000),
  })
  if (!res.ok || !res.headers.get('content-type')?.startsWith('image/')) throw Error('missing')
  const buf = Buffer.from(await res.arrayBuffer())
  const { width, height } = await sharp(buf, { limitInputPixels: 25000000 }).metadata()
  if (Math.min(width, height) < 35) throw Error('missing')
  return buf
}
const inFlight = new WeakMap()
async function resolve(b, store, { fresh = false, send = fetch } = {}) {
  const title = norm(b.title)
  if (!title || /[…]|\.\.\./.test(b.title) || (!b.creator && !b.isbn && title.length < 6)) return
  const key = titleKey(title)
  const stored = (await store.references?.(key).catch(() => [])) || []
  const cached = matchRecord(b, stored)
  if (cached && (!fresh || (cached.picture && cached.key !== b.jacketKey))) return details(cached)
  const known = matchRecord(b, catalog)
  let meta = known && {
    title: known.title,
    creator: known.creator,
    source: known.source,
    cover: known.cover,
  }
  if (!meta || fresh) meta = (await search(b, send).catch(() => null)) || meta
  if (!meta) return !fresh && cached ? details(cached) : null
  const id = meta.cover ? 'id/' + meta.cover : meta.isbn ? 'isbn/' + meta.isbn : null
  const image = id && (await publicCover(id, send).catch(() => null))
  if (!image && cached?.picture) return fresh ? null : details(cached)
  const { record, bytes } = await makeRecord(meta, image)
  if (store.cacheRecord) await store.cacheRecord(key, record, bytes).catch(() => {})
  return details(record)
}
// Share concurrent reads, but never use one family's input as a public source.
export async function lookup(books, store = {}, options = {}) {
  const out = {}
  if (!inFlight.has(store)) inFlight.set(store, new Map())
  const pending = inFlight.get(store)
  for (const b of books) {
    const k = JSON.stringify([
      norm(b.title),
      norm(b.creator),
      b.isbn,
      b.edition,
      b.visible,
      b.jacketKey,
      !!options.fresh,
    ])
    if (!pending.has(k))
      pending.set(
        k,
        resolve(b, store, options)
          .catch(() => null)
          .finally(() => pending.delete(k)),
      )
    const hit = await pending.get(k)
    if (hit) out[b.id] = hit
  }
  return out
}

// Only title and author from a verified record can fill a missing field.
// Preserve the work identifier, original sightings, and edition evidence.
export function applyRecord(b, hit) {
  if (!hit) return
  if (!b.creator || (hit.creator && !/\s/.test(b.creator) && compatible(b.creator, hit.creator)))
    b.creator = hit.creator
  if (norm(b.title) === norm(hit.title)) b.title = hit.title
  if (hit.jacketKey || hit.cover) {
    b.jacketKey = hit.jacketKey
    b.cover = hit.cover
  }
  if (hit.source) b.source = hit.source
}
export function candidates(s) {
  for (const o of s.observations.filter((o) => o.status === 'look')) {
    if (!o.options.length && o.candidate?.title)
      o.options.push({ title: o.candidate.title, creator: o.candidate.creator })
    for (const option of o.options) {
      const query = { ...option, visible: o.reading.visible, edition: o.reading.edition }
      let book = matchRecord(query, s.books)
      // A truncated spine may suggest a title, but it still needs confirmation.
      const end = norm(option.title)
      if (!book && /^(?:…|\.\.\.)/.test(option.title) && end.length >= 6) {
        const possible = s.books.filter((b) => norm(b.title).endsWith(end))
        if (possible.length === 1)
          book = matchRecord({ ...query, title: possible[0].title }, possible)
      }
      if (book)
        Object.assign(option, {
          title: book.title,
          creator: book.creator,
          source: book.source,
          ...artFor(book),
        })
    }
    // Prefer the complete, illustrated suggestion over a fragment of that title.
    const first = o.options[0]
    if (first && !first.jacketKey && !first.creator) {
      const fragment = norm(first.title)
      const full = o.options.filter(
        (x) => x.jacketKey && x.creator && norm(x.title).startsWith(fragment),
      )
      if (fragment.length >= 5 && full.length === 1)
        o.options = [
          full[0],
          ...o.options.filter((x) => x !== full[0] && norm(x.title) !== norm(full[0].title)),
        ]
    }
  }
}
