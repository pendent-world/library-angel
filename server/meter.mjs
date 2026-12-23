import { createHash } from 'node:crypto'
import { norm, sameWork, catalog } from './books.mjs'
import { publicReviewLink, reviewPolicy, reviewVerdict } from './vision.mjs'

// Reference decisions are made by the operator. Family edits and automatic
// judgments must never populate the shared reference set. Do not use a title,
// a series, an author or a jacket alone to identify a work.
export function referenceKey(book) {
  const title = norm(book.title)
  const creator = norm(book.creator)
  if (
    !title ||
    !creator ||
    /abridg|adapted|retold|retelling|babylit|graphic novel/i.test(book.edition || '')
  )
    return
  return createHash('sha256')
    .update(JSON.stringify([title, creator]))
    .digest('hex')
}

function reviewed(book, ref) {
  if (!['flag', 'close', 'pass'].includes(ref?.verdict)) return
  const flag = ref.verdict === 'flag'
  const alt = flag && catalog.find((b) => b.id === ref.alternative_id)
  if (
    flag &&
    (!alt ||
      sameWork(book, alt) ||
      !Number.isInteger(ref.severity) ||
      ref.severity < 1 ||
      ref.severity > 5)
  )
    return
  return {
    id: book.id,
    verdict: ref.verdict,
    policy: reviewPolicy,
    scope: 'work',
    basis: 'editorial',
    severity: flag ? ref.severity : 0,
    alternativeId: flag ? alt.id : '',
    source: publicReviewLink(ref.source) ? ref.source : '',
    edition: book.edition,
    isbn: book.isbn,
    version: 'v30',
  }
}

// Re-score stored evidence without another paid request. Never introduce a new
// accusation during migration, or turn a skipped review into a completed one.
export function currentReviews(s, refs = new Map(), fill = false) {
  const next = { ...s.reviews }
  for (const book of s.books) {
    const r = next[book.id]
    if (r?.policy === reviewPolicy && r.verdict !== 'unscored') continue
    const ready = r && ['pass', 'close', 'flag'].includes(r.verdict)
    if (!ready && !fill) continue
    const ref = refs.size && reviewed(book, refs.get(referenceKey(book)))
    if (ref && (!ready || r.verdict === 'flag' || ref.verdict !== 'flag')) {
      // Keep this shelf's own evidence if it already agreed with the reference.
      next[book.id] =
        ready && r.verdict === ref.verdict
          ? { ...r, policy: reviewPolicy, basis: 'editorial', scope: 'work' }
          : ref
      continue
    }
    if (!ready || r.policy !== 'reread-v2') continue
    const verdict = r.verdict === 'flag' ? reviewVerdict(r) : r.verdict
    if (verdict === 'unscored') continue
    next[book.id] = {
      ...r,
      policy: reviewPolicy,
      verdict,
      ...(verdict === 'flag' ? {} : { severity: 0, alternativeId: '', alternativeReason: '' }),
    }
  }
  return next
}
