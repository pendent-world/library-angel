import { currentReviews, referenceKey } from './meter.mjs'
import { applyRecord, candidates, lookup, researchRecord } from './library.mjs'
import { randomUUID } from 'node:crypto'
import { researchVersion, usableTopics, publicPage } from './research.mjs'
import { shelfTopics } from './topics.mjs'
import {
  norm,
  canon,
  catalog,
  addReadings,
  reconcile,
  changes,
  graph,
  correct,
  sameWork,
} from './books.mjs'
import { difficulty, MODEL, promptVersion, reviewPolicy, priorObservation } from './vision.mjs'

export const month = (now = Date.now()) => new Date(now).toISOString().slice(0, 7)
export function remaining(s, period = month()) {
  return 3 - s.ledger.filter((l) => l.period === period && l.debit === 1).length
}
export function newJob(s, { id, photos, kind = 'import', edit }, hosted, now = Date.now()) {
  if (s.imports.some((b) => b.id === id) || s.job?.id === id) return
  if (s.job) throw Error('busy')
  if (hosted && kind === 'import' && !remaining(s, month(now))) throw Error('limit')
  const job = {
    id,
    kind,
    started: now,
    stage: kind === 'import' ? 'scan' : 'prepare',
    photos: photos || [],
    calls: [],
    index: 0,
    edit,
  }
  s.job = job
}
// Use the same evidence and deduplication as the visible map. A completed
// content request, an empty object or a summary alone is not coverage.
export function gaps(books) {
  const linked = new Set(shelfTopics(books, canon).map(({ book }) => book.id))
  return books.filter(
    (b) =>
      b.research?.version !== researchVersion &&
      (!linked.has(b.id) || (b.research?.basis === 'title' && !!b.creator)),
  )
}
export function queueMissing(s, hosted) {
  if (s.job || !s.books.length || !gaps(s.books).length) return false
  newJob(s, { id: randomUUID(), kind: 'map' }, hosted)
  return true
}

// A confirmed sighting is a shelf change now. Only topic generation waits.
// While a worker maps the first group, other taps may append to the same job.
export function saveMatch(s, correction, hosted) {
  if (s.job && !s.job.matchesLive) throw Error('busy')
  const obs = s.observations.find((o) => o.id === correction.id)
  if (obs?.status !== 'look') throw Error('invalid')
  const count = s.books.length
  correct(s, obs.id, correction.value)
  const book = s.books.find((b) => b.id === obs.book)
  const added = s.books.length > count
  s.rev++
  if (added) s.last = changes(s, s.last?.batch || obs.batch)
  if (book && (added || gaps([book]).length) && !s.job?.pending.includes(book.id)) {
    if (!s.job) {
      newJob(s, { id: randomUUID(), kind: 'edit' }, hosted)
      Object.assign(s.job, { stage: 'content', matchesLive: true, pending: [], total: 0 })
    }
    s.job.pending.push(book.id)
    s.job.total++
  }
  return { book, added }
}

function stageCollection(s, j, references) {
  const draft = structuredClone({
    id: s.id,
    books: s.books,
    observations: s.observations,
    corrections: s.corrections,
    reviews: s.reviews,
  })
  if (j.kind === 'review') draft.reviews = currentReviews(draft, references, true)
  if (j.kind === 'edit') {
    correct(draft, j.edit.id, j.edit.value)
    // A corrected work has a fresh record even when it reuses the shelf ID.
    // Re-saving a fragment can also request a new lookup without a new scan.
    const obs = draft.observations.find((o) => o.id === j.edit.id)
    const saved = draft.books.find((b) => b.id === obs.book)
    if (saved?.research && saved.research.basis !== 'source') delete saved.research
  }
  const inputs = j.photos
    .filter((p) => p.low || p.medium)
    .map((p) => ({ photo: p.id, rows: reconcile(p.low, p.medium) }))
  const all = inputs.flatMap((group) => group.rows)
  for (const { photo, rows } of inputs) {
    for (const row of rows) {
      const rival = all.find(
        (x) => x.agreement && norm(x.title) === norm(row.title) && !sameWork(x, row),
      )
      if (!row.agreement && rival) {
        row.certain = false
        row.uncertainty = 'Other photos show different credits.'
        row.alternatives.push({ title: rival.title, creator: rival.creator })
      }
    }
    addReadings(draft, rows, photo, j.id)
  }
  j.draft = draft
  j.pending =
    j.kind === 'review'
      ? draft.books
          .filter(
            (b) =>
              draft.reviews[b.id]?.policy !== reviewPolicy ||
              draft.reviews[b.id].verdict === 'unscored',
          )
          .map((b) => b.id)
      : [
          ...new Set([
            ...(j.kind === 'map'
              ? []
              : draft.books.filter((b) => !b.content && !b.research).map((b) => b.id)),
            ...gaps(draft.books).map((b) => b.id),
          ]),
        ]
  j.total = j.pending.length
  j.stage = j.kind === 'review' ? 'review' : 'content'
}
export function settle(s, j, hosted, now = Date.now()) {
  if (s.imports.some((b) => b.id === j.id)) return
  const draft = j.matchesLive ? s : j.draft
  const change = changes(draft, j.kind === 'edit' ? s.last?.batch || j.id : j.id)
  const added = change.added.length
  const importJob = j.kind === 'import',
    errors = j.photos.filter((p) => p.error).length
  const first = s.books.length === 0
  const period = month(now)
  if (hosted && importJob) {
    const start = remaining(s, period),
      debit = added ? 1 : 0
    if (start < debit) throw Error('limit')
    s.ledger.push({ period, id: j.id, start, debit, end: start - debit })
  }
  if (!j.matchesLive) Object.assign(s, draft)
  const previous = s.rev
  if (j.kind !== 'review') s.rev++
  if (importJob || j.kind === 'edit') s.last = change
  for (const p of j.photos)
    if (!p.repeat && !s.photos.some((old) => old.id === p.id))
      s.photos.push({ id: p.id, batch: j.id, failed: !!p.error })
  for (const p of j.photos)
    if (!p.error && !p.repeat) {
      const saved = s.photos.find((old) => old.id === p.id)
      if (saved) saved.failed = false
    }
  const outcome =
    errors === j.photos.length && errors
      ? 'failed'
      : errors
        ? 'partial'
        : added
          ? 'added'
          : j.photos.some((p) => p.low?.books.length || p.medium?.books.length || p.repeat)
            ? 'repeat'
            : 'empty'
  s.imports.push({
    id: j.id,
    kind: j.kind,
    photos: j.photos,
    calls: j.calls,
    started: j.started,
    ended: now,
    previous,
    revision: s.rev,
    first,
    outcome: j.kind === 'map' ? 'updated' : outcome,
    added: j.kind === 'map' ? 0 : added,
    warning: j.warning,
  })
  delete s.job
}
function plan(s, j, enrich, references) {
  if (j.stage === 'scan') {
    while (j.index < j.photos.length) {
      const p = j.photos[j.index]
      if (s.photos.some((old) => old.id === p.id && !old.failed)) {
        p.repeat = true
        j.index++
        continue
      }
      if (!p.lowDone) return { stage: 'scan', effort: 'low', photoId: p.id }
      if (p.reasons.length && !p.mediumDone)
        return { stage: 'scan', effort: 'medium', photoId: p.id }
      j.index++
    }
    j.stage = 'prepare'
  }
  if (j.stage === 'prepare') {
    stageCollection(s, j, references)
    if (j.kind === 'import' && enrich) {
      const d = j.draft
      candidates(d)
      j.matches = [
        ...d.books.filter((b) => b.added === j.id && !b.manual).map((b) => ({ id: b.id })),
        ...d.observations
          .filter((o) => o.status === 'look' && o.batch === j.id)
          .flatMap((o) => o.options.map((_, i) => ({ id: o.id, option: i }))),
      ]
      j.matchCount = j.matches.length
      if (j.matches.length) j.stage = 'covers'
    }
  }
  if (j.stage === 'covers') return { stage: 'covers' }
  const draft = j.matchesLive ? s : j.draft
  const review = j.stage === 'review'
  if (!j.pending.length) return null
  // Unknowns go to individual, bounded public lookups after the normal
  // batch pass. Keep them pending across restarts and concurrent confirmations.
  const byId = new Map(draft.books.map((b) => [b.id, b]))
  const research = !review && !!byId.get(j.pending[0]).content
  const ids = []
  for (const id of j.pending) {
    if (ids.length && (review || research || byId.get(id).content || ids.length === 5)) break
    ids.push(id)
  }
  const books = ids.map((id) => {
    const b = byId.get(id)
    if (research) {
      // Send only bibliographic fields. In particular no shelf vocabulary,
      // child profile, photo, feedback or user/account identifier.
      const clue =
        !b.creator &&
        !b.edition &&
        draft.observations.find((o) => o.book === id && norm(o.reading.title) === norm(b.title))
          ?.reading.edition
      return {
        id,
        title: b.title,
        creator: b.creator,
        edition: b.edition || clue || '',
        isbn: b.isbn,
        link: publicPage(b.source),
        retry: j.retried?.includes(id) || false,
        ...(j.retried?.includes(id)
          ? { previousIssue: j.firstResults?.[id]?.reason || 'missing result' }
          : {}),
      }
    }
    const source = catalog.find((v) => v.id === b.catalogId)
    return {
      id,
      title: b.title,
      creator: b.creator,
      edition: b.edition,
      isbn: b.isbn,
      summary: (review && b.content?.known && b.content.summary) || source?.summary || '',
      ...(review
        ? {
            notes: b.content?.known
              ? [...(b.content.craft || []).slice(0, 3), ...(b.content.topics || []).slice(0, 8)]
                  .filter((c) => c.evidence?.trim())
                  .map((c) => ((c.feature || c.label) + ' — ' + c.evidence).slice(0, 550))
              : [],
            priorSource: draft.reviews[id]?.source || '',
            priorObservation: priorObservation(b, draft.reviews[id]),
          }
        : {}),
    }
  })
  if (research) return { stage: 'research', books, ids, effort: 'low' }
  const vocabulary = review ? [] : shelfTopics(draft.books, canon).map(({ topic }) => topic)
  const groups = review
    ? catalog.map(({ id, title, summary }) => ({ id, title, summary }))
    : [...new Set(vocabulary.flatMap((t) => [t.group, t.category]).filter(Boolean))].slice(0, 100)
  const characters = [
    ...new Set(vocabulary.filter((t) => t.group === 'Characters').map((t) => t.label)),
  ].slice(0, 40)
  return {
    stage: j.stage,
    books,
    groups,
    ...(characters.length ? { characters } : {}),
    ids,
    effort: 'low',
  }
}
function apply(j, task, data, draft = j.draft) {
  if (task.stage === 'scan') {
    const p = j.photos[j.index]
    p[task.effort] = data
    p[task.effort + 'Done'] = true
    if (task.effort === 'low') p.reasons = difficulty(data)
    else if (!data && !p.low) {
      p.error = 'malformed'
      j.index++
    } else if (!data) j.warning = 'malformed'
    return
  }
  const followUp = []
  for (const id of task.ids) {
    const entry = data?.entries.find((e) => e.id === id)
    const book = draft.books.find((b) => b.id === id)
    if (task.stage === 'content') {
      const topics = entry?.known ? usableTopics(entry.topics) : []
      book.content = topics.length
        ? { ...entry, topics }
        : { known: false, summary: '', topics: [], craft: [] }
      if (!topics.length && gaps([book]).length) followUp.push(id)
    } else if (task.stage === 'research') {
      const retry =
        !task.books[0].retry &&
        (!entry ||
          (entry.basis !== 'source' && (book.creator || book.isbn || !entry.topics.length)))
      if (retry) {
        j.retried ??= []
        j.retried.push(id)
        if (entry) {
          j.firstResults ??= {}
          j.firstResults[id] = entry
        }
        followUp.push(id)
        continue
      }
      const first = j.firstResults?.[id]
      const prior = first?.topics.length ? first : book.research
      const best = !entry?.topics.length && prior?.topics.length ? prior : entry
      if (!best) {
        j.paused = 'malformed'
        return
      }
      book.research = { ...best, version: researchVersion }
      if (j.firstResults) delete j.firstResults[id]
    } else {
      if (!entry) {
        j.paused = 'malformed'
        return
      }
      const alternative = catalog.find((b) => b.id === entry?.alternativeId)
      const verdict =
        entry?.verdict === 'flag' && (!alternative || sameWork(book, alternative))
          ? 'unscored'
          : entry?.verdict || 'unscored'
      if (verdict === 'unscored') {
        j.paused = 'malformed'
        return
      }
      j.draft.reviews[id] = {
        ...entry,
        verdict,
        policy: reviewPolicy,
        scope: entry.scope,
        version: 'v30',
        edition: book.edition,
        isbn: book.isbn,
      }
    }
  }
  j.pending.splice(0, task.ids.length)
  j.pending.push(...followUp)
}
export function recover(s, now = Date.now()) {
  const j = s.job
  if (j?.lease && j.lease.until < now) {
    if (j.stage === 'covers') {
      delete j.lease
      return true
    }
    j.calls.at(-1).status = 'unknown'
    j.paused = 'unknown'
    delete j.lease
    return true
  }
  return false
}
export function resolvePause(s, action) {
  const j = s.job
  if (!j?.paused || j.lease) throw Error('invalid')
  if (action === 'cancel') {
    s.imports.push({
      id: j.id,
      kind: j.kind,
      started: j.started,
      ended: Date.now(),
      calls: j.calls,
      photos: j.photos,
      outcome: 'cancelled',
    })
    delete s.job
    return
  }
  if (action === 'skipBook') {
    if (j.stage !== 'review' || !j.pending?.length) throw Error('invalid')
    const id = j.pending.shift()
    j.draft.reviews[id] = {
      id,
      verdict: 'unscored',
      incomplete: true,
      version: 'v30',
      policy: reviewPolicy,
    }
  } else if (action === 'skip') {
    if (j.stage === 'scan') {
      const p = j.photos[j.index]
      if (!p.low) p.error = j.paused
      j.index++
    } else {
      j.warning = j.paused
      j.pending = []
    }
  } else if (action !== 'retry') throw Error('invalid')
  delete j.paused
}
// Compare-and-swap commits the lease before any external side effect. Stale
// work is paused for a deliberate retry, never automatically replayed.
export async function step(ctx) {
  const { store, owner, provider, hosted } = ctx
  const snap = await store.read(owner),
    s = snap.state,
    j = s.job
  if (!j || j.paused) return false
  if (j.lease) {
    if (recover(s)) await store.save(owner, snap.version, s)
    return false
  }
  let references
  if (j.kind === 'review' && j.stage === 'prepare' && store.meterReferences) {
    const keys = s.books
      .filter(
        (b) => s.reviews[b.id]?.policy !== reviewPolicy || s.reviews[b.id]?.verdict === 'unscored',
      )
      .map(referenceKey)
      .filter(Boolean)
    if (keys.length)
      references = await store.meterReferences([...new Set(keys)]).catch(() => undefined)
  }
  const task = plan(s, j, !!ctx.lookup, references)
  if (task?.stage === 'covers') {
    // Public metadata only. No model call, spend reservation or extra submission.
    const targets = j.matches.slice(0, 5)
    j.lease = { ticket: randomUUID(), until: Date.now() + 110000 }
    if (!(await store.save(owner, snap.version, s))) return false
    const rows = targets.map(({ id, option }) => {
      if (option === undefined) return { target: j.draft.books.find((b) => b.id === id) }
      const o = j.draft.observations.find((o) => o.id === id)
      return { target: o.options[option], visible: o.reading.visible, edition: o.reading.edition }
    })
    const requests = rows.map(({ target, visible, edition }, i) => ({
      id: i,
      title: target.title,
      creator: target.creator,
      isbn: target.isbn,
      edition: edition || target.edition,
      visible,
    }))
    const found = await ctx.lookup(requests, store).catch(() => ({}))
    rows.forEach(({ target }, i) => applyRecord(target, found[i]))
    j.matches.splice(0, targets.length)
    if (!j.matches.length) {
      candidates(j.draft)
      j.stage = 'content'
      if (!j.pending.length) settle(s, j, hosted)
    }
    delete j.lease
    return (await store.save(owner, snap.version + 1, s)) && !!s.job
  }
  if (!task) {
    settle(s, j, hosted)
    await store.save(owner, snap.version, s)
    return false
  }
  const ticket = randomUUID()
  const call = {
    ticket,
    stage: task.stage,
    effort: task.effort,
    model: MODEL,
    detail: task.photoId ? 'original' : null,
    promptVersion:
      task.stage === 'review'
        ? reviewPolicy
        : task.stage === 'research'
          ? researchVersion
          : promptVersion,
    photo: task.photoId,
    books: task.ids,
    start: Date.now(),
    status: 'running',
    usage: null,
  }
  j.lease = { ticket, until: Date.now() + 310000 }
  j.calls.push(call)
  if (!(await store.save(owner, snap.version, s))) return false
  let liveResult
  try {
    if (task.photoId) task.photo = await store.photo(owner, task.photoId)
    if (!task.photo && !task.books) throw Error('image')
    if (task.stage === 'research' && ctx.lookup === lookup && !task.books[0].creator) {
      const target = task.books[0]
      const hit = await researchRecord(target, store)
      if (hit?.creator) {
        target.creator = hit.creator
        target.link = publicPage(hit.source) || target.link
      }
    }
    if (hosted) await store.reserve(ticket, task.stage)
    const result = await provider(task)
    call.usage = result.usage
    call.status = result.data ? 'done' : 'incomplete'
    if (j.matchesLive) liveResult = result.data
    else apply(j, task, result.data)
  } catch (e) {
    call.usage = e.usage || null
    const code = [
      'access',
      'key',
      'billing',
      'network',
      'timeout',
      'service',
      'request',
      'image',
      'rate',
      'budget',
    ].includes(e.message)
      ? e.message
      : 'service'
    call.status = ['timeout', 'network', 'service'].includes(code) ? 'unknown' : code
    j.paused = code
  }
  call.ms = Date.now() - call.start
  if (hosted) await store.charge(ticket, call).catch(() => {})
  if (j.matchesLive) {
    // An append may have advanced the version while the provider was running.
    // Commit that result to the latest queue, without repeating a paid call.
    let current = { state: s, version: snap.version + 1 }
    for (let attempt = 0; attempt < 12; attempt++) {
      const latest = current.state
      const active = latest.job
      if (active?.lease?.ticket !== ticket) return false
      active.calls[active.calls.length - 1] = call
      delete active.lease
      if (j.paused) active.paused = j.paused
      else {
        apply(active, task, liveResult, latest)
        if (!active.paused && !active.pending.length) settle(latest, active, hosted)
      }
      if (await store.save(owner, current.version, latest)) return !!latest.job && !active.paused
      current = await store.read(owner)
    }
    return false
  }
  delete j.lease
  // Publish the final group in the same write, even at the worker's deadline.
  if (!j.paused && j.pending?.length === 0) settle(s, j, hosted)
  if (!(await store.save(owner, snap.version + 1, s))) return false
  return !!s.job && !j.paused
}
export async function run(ctx, maxMs = 1) {
  const until = Date.now() + maxMs
  do {
    if (!(await step(ctx))) return
  } while (Date.now() < until)
}
export function progress(j) {
  if (!j) return null
  return {
    id: j.id,
    kind: j.kind,
    stage: j.stage === 'content' && j.calls.at(-1)?.stage === 'research' ? 'research' : j.stage,
    paused: j.paused,
    index: j.index,
    total: j.photos.length,
    workTotal: j.stage === 'covers' ? j.matchCount : j.total,
    workLeft: j.stage === 'covers' ? j.matches.length : j.pending?.length,
    notifyReady: !!j.notifyReady,
    effort: j.calls.at(-1)?.effort,
    started: j.started,
  }
}
