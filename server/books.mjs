import { createHash, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { shelfTopics, catalogEvidence } from './topics.mjs'
import { arrangeBranches } from './branches.mjs'
export const catalog = JSON.parse(readFileSync(new URL('./catalog.json', import.meta.url)))
export const norm = (v) =>
  String(v || '')
    .normalize('NFKD')
    .toLowerCase()
    .replace(/\p{M}/gu, '')
    .replace(/&/g, ' and ')
    .replace(/[^\p{L}\p{N}]/gu, '')
const simple = (s) =>
  norm(
    (s || '')
      .replace(/^national geographic(?: kids)?\s*[:–-]?\s+/i, '')
      .split(/[:(]|\s+[–—]\s+/)[0]
      .replace(/^(the|an|a)\s+/i, ''),
  )
const names = (b) => [b.title, ...(b.aliases || [])].filter(Boolean).map(simple)
const variants = (b) =>
  /babylit|adapt(ed|ation)|abridged|retold|retelling|graphic novel/i.test(
    [b.edition, b.title].join(' '),
  )
const credit = (s) =>
  (s || '')
    .split(/[\s·,&]+/)
    .map(norm)
    .filter(
      (w) => w.length > 2 && !['and', 'the', 'illustrated', 'author', 'books', 'press'].includes(w),
    )
const sameBy = (a, b) =>
  !a ||
  !b ||
  credit(a).some((w) => credit(b).includes(w) && w === credit(a).at(-1)) ||
  credit(b).some((w) => credit(a).includes(w) && w === credit(b).at(-1)) ||
  norm(a) === norm(b)
function isbn(s) {
  let n = (s || '').replace(/[^0-9X]/gi, '').toUpperCase()
  if (
    n.length === 10 &&
    [...n].reduce((a, x, i) => a + (x === 'X' ? 10 : +x) * (10 - i), 0) % 11 === 0
  ) {
    const p = '978' + n.slice(0, 9)
    n = p + ((10 - ([...p].reduce((a, x, i) => a + (i % 2 ? 3 : 1) * +x, 0) % 10)) % 10)
  }
  return /^\d{13}$/.test(n) && [...n].reduce((a, x, i) => a + (i % 2 ? 3 : 1) * +x, 0) % 10 === 0
    ? n
    : ''
}
export function sameWork(a, b) {
  const aa = isbn(a.isbn),
    bb = isbn(b.isbn)
  if (aa && aa === bb) return true
  if (variants(a) !== variants(b) || !sameBy(a.creator, b.creator)) return false
  const subtitle = (x) =>
    (x.title || '')
      .replace(/^national geographic(?: kids)?\s*[:–-]?\s+/i, '')
      .split(/:|\s+[–—]\s+/)
      .slice(1)
      .join(' ')
  if (
    subtitle(a) &&
    subtitle(b) &&
    norm(subtitle(a)) !== norm(subtitle(b)) &&
    !a.aliases &&
    !b.aliases
  )
    return false
  if (!names(a).some((v) => v && names(b).includes(v))) return false
  if (!a.creator || !b.creator) return norm(a.title) === norm(b.title) && !(aa && bb && aa !== bb)
  return true
}
function overlap(a, b) {
  if (!a?.length || !b?.length) return 0
  const area = (x) => (x[2] - x[0]) * (x[3] - x[1])
  const shared =
    Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) *
    Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]))
  return shared / (area(a) + area(b) - shared)
}
export function reconcile(low, medium) {
  const results = structuredClone(low?.books || []),
    used = new Set()
  for (const b of medium?.books || []) {
    let a = results.find((x) => !used.has(x) && sameWork(x, b))
    if (!a)
      a = results
        .filter(
          (x) =>
            !used.has(x) &&
            (overlap(x.region, b.region) > 0.55 ||
              (norm(x.visible) && norm(x.visible) === norm(b.visible))),
        )
        .sort((x, y) => overlap(y.region, b.region) - overlap(x.region, b.region))[0]
    if (!a) {
      const conflict = results.find(
        (x) =>
          x.creator &&
          b.creator &&
          norm(x.creator) === norm(b.creator) &&
          similar(x.visible, b.visible),
      )
      if (conflict) a = conflict
      else {
        results.push(structuredClone(b))
        continue
      }
    }
    used.add(a)
    if (sameWork(a, b)) {
      a.agreement = !!(a.certain && b.certain && sameBy(a.creator, b.creator))

      if (b.certain && !a.certain && norm(b.visible).includes(simple(b.title))) Object.assign(a, b)
      if (!a.creator && b.creator && b.certain) a.creator = b.creator
      if (b.certain && !isbn(a.isbn) && isbn(b.isbn)) a.isbn = b.isbn
      if (b.certain && !a.edition && b.edition && (!isbn(a.isbn) || isbn(a.isbn) === isbn(b.isbn)))
        a.edition = b.edition
      continue
    }
    a.certain = false
    a.uncertainty = 'The two readings disagree.'
    a.alternatives.push({ title: b.title, creator: b.creator }, ...b.alternatives)
  }
  return results
}
function similar(a, b) {
  const s = simple(a),
    t = simple(b)
  if (Math.min(s.length, t.length) < 5) return false
  const grams = (x) => new Set(Array.from(x.slice(1), (_, i) => x.slice(i, i + 2)))
  const A = grams(s),
    B = grams(t)
  return (2 * [...A].filter((x) => B.has(x)).length) / (A.size + B.size) > 0.8
}
export function identify(reading, pool = catalog) {
  const direct = pool.filter((b) => sameWork(reading, b))
  const conflicts = pool.filter(
    (b) => simple(b.title) === simple(reading.title) && !sameBy(b.creator, reading.creator),
  )
  let selected =
    direct.find((b) => isbn(b.isbn) && isbn(b.isbn) === isbn(reading.isbn)) || direct[0]
  const candidate = selected
    ? {
        ...reading,
        title: selected.title,
        creator: reading.creator || selected.creator,
        catalogId: selected.id,
      }
    : reading
  const choices = [
    reading,
    ...reading.alternatives,
    ...direct,
    ...(!reading.certain
      ? pool.filter((b) => similar(b.title, reading.title) && sameBy(b.creator, reading.creator))
      : []),
  ]
  const options = [
    ...new Map(
      choices
        .filter((x) => x.title.trim())
        .map((x) => [
          norm(x.title) + '|' + norm(x.creator),
          { title: x.title, creator: x.creator },
        ]),
    ).values(),
  ].slice(0, 6)
  return {
    candidate,
    options,
    accepted: !!(
      reading.title &&
      reading.certain &&
      !reading.alternatives.length &&
      !reading.uncertainty &&
      !(direct.length > 1 && !reading.creator) &&
      !(conflicts.length && !reading.creator)
    ),
  }
}
export const keyFor = (namespace, term) =>
  createHash('sha256')
    .update(namespace + '|' + term)
    .digest('hex')
    .slice(0, 20)
export function newState() {
  return {
    id: randomUUID(),
    profile: null,
    rev: 0,
    books: [],
    observations: [],
    photos: [],
    imports: [],
    ledger: [],
    corrections: {},
    feedback: {},
    jobs: {},
    reviews: {},
    last: null,
  }
}
export function artFor(book) {
  return {
    jacketKey:
      book.jacketKey ??
      createHash('sha256')
        .update(JSON.stringify([book.title, book.creator || '']))
        .digest('hex'),
    cover: book.cover || null,
    coverISBN: book.coverISBN || book.isbn || '',
  }
}
export const signature = (o) => [norm(o.title), norm(o.creator), isbn(o.isbn)].join('|')
export function accept(state, obs, value) {
  const entry = catalog.find((b) => sameWork(value, b))
  let b = state.books.find((b) => sameWork(b, value))
  if (!b) {
    const id = randomUUID()
    b = {
      id,
      workId: id,
      title: value.manual ? value.title : entry?.title || value.title,
      creator: value.manual ? value.creator : value.creator || entry?.creator || '',
      edition: value.edition || '',
      isbn: isbn(value.isbn),
      catalogId: entry?.id,
      source: entry?.source,
      cover: entry?.cover,
      ...(value.art || {}),
      ...(value.manual ? { manual: true } : {}),
      observations: [],
      editions: [],
      added: obs.batch,
    }
    state.books.push(b)
  } else if (
    !b.isbn &&
    (!b.edition || norm(b.edition) === norm(value.edition)) &&
    (isbn(value.isbn) || (!b.edition && value.edition)) &&
    (!state.reviews[b.id] ||
      state.reviews[b.id].verdict === 'unscored' ||
      state.reviews[b.id].scope === 'work')
  ) {
    // A closer photo can resolve a missing edition without duplicating the work.
    b.isbn = isbn(value.isbn)
    b.edition = value.edition || ''
    if (b.research?.basis !== 'source') delete b.research
    delete state.reviews[b.id]
  }
  if (!b.observations.includes(obs.id)) b.observations.push(obs.id)
  if (!b.editions.some((e) => e.isbn === isbn(value.isbn) && e.note === (value.edition || '')))
    b.editions.push({
      isbn: isbn(value.isbn),
      note: value.edition || '',
      creator: value.creator || '',
    })
  obs.book = b.id
  obs.status = 'accepted'
  return b
}
export function addReadings(state, readings, photo, batch) {
  for (const reading of readings) {
    const match = identify(reading)
    const obs = {
      id: randomUUID(),
      batch,
      photo,
      reading,
      options: match.options,
      candidate: match.candidate,
      status: 'look',
    }
    const fix = state.corrections[signature(reading)]
    if (fix) {
      if (fix.skip) obs.status = 'skipped'
      else accept(state, obs, fix)
    } else if (match.accepted) accept(state, obs, match.candidate)
    state.observations.push(obs)
  }
}
// A parent can confirm a catalog work without a photo. Keep a separate
// observation so normal edits and removal work, outside any import batch.
export function ownRecommendation(s, id) {
  const entry = catalog.find((c) => c.id === id)
  if (!s.profile || !entry) throw Error('invalid')
  const existing = s.books.find((b) => b.catalogId === id || sameWork(b, entry))
  if (existing) return { book: existing, added: false }
  if (s.job && !s.job.matchesLive) throw Error('busy')
  const obs = {
    id: randomUUID(),
    origin: 'recommendation',
    batch: randomUUID(),
    photo: null,
    reading: { title: entry.title, creator: entry.creator, isbn: '', edition: '', certain: true },
    options: [],
  }
  const book = accept(s, obs, entry)
  book.research = catalogEvidence(entry, canon)
  s.observations.push(obs)
  s.rev++
  return { book, added: true }
}
export function correct(s, id, choice) {
  const obs = s.observations.find((o) => o.id === id)
  if (!obs) throw Error('missing')
  const prior = s.books.find((b) => b.id === obs.book)
  const value = choice.skip
    ? { skip: true }
    : {
        title: choice.title.trim(),
        creator: (choice.creator || '').trim(),
        edition: choice.edition || '',
        isbn: choice.isbn || '',
        manual: true,
        art: choice.art || (prior ? artFor(prior) : {}),
      }
  if (!choice.skip && !value.title) throw Error('invalid')
  if (prior && !value.skip && prior.title === value.title && prior.creator === value.creator) {
    if (choice.art) Object.assign(prior, choice.art)
    return
  }
  const targets = prior ? s.observations.filter((o) => o.book === prior.id) : [obs]
  if (prior) {
    s.books = s.books.filter((b) => b !== prior)
    delete s.reviews[prior.id]
  }
  for (const o of targets) {
    o.correction = value
    // Removing a recommendation is not a correction to the photo reader.
    if (o.origin !== 'recommendation' && (norm(o.reading.title) || isbn(o.reading.isbn)))
      s.corrections[signature(o.reading)] = value
    delete o.book
    if (value.skip) {
      o.skippedInReview = !prior
      o.status = 'skipped'
    } else {
      delete o.skippedInReview
      const before = s.books.length
      const next = accept(s, o, value)
      if (prior && s.books.length > before) {
        next.id = prior.id
        next.workId = prior.workId
        next.added = prior.added
        o.book = next.id
      }
    }
  }
}
export const canon = (t) => {
  const label = norm(t)
  const equivalent = {
    children: 'child',
    mice: 'mouse',
    foxes: 'fox',
    buses: 'bus',
    boxes: 'box',
    wolves: 'wolf',
    veryhungrycaterpillar: 'theveryhungrycaterpillar',
    rhymingwords: 'rhyme',
    rhyming: 'rhyme',
    thebluecaterpillar: 'bluecaterpillar',
    geese: 'goose',
    feet: 'foot',
    teeth: 'tooth',
    leaves: 'leaf',
    grownups: 'adults',
    aeroplane: 'airplane',
    aeroplanes: 'airplane',
    grey: 'gray',
    colours: 'color',
    colour: 'color',
    measuring: 'measurement',
    raining: 'rain',
    woodland: 'forest',
    forests: 'forest',
    automobile: 'car',
    automobiles: 'car',
    bunnies: 'rabbit',
    bunny: 'rabbit',
  }
  return Object.hasOwn(equivalent, label)
    ? equivalent[label]
    : label.replace(/ies$/, 'y').replace(/(?<!s|u|i)s$/, '')
}
export function graph(s) {
  const characters = new Map()
  const nodes = new Map(),
    parents = new Map(),
    categories = new Set(),
    groups = new Map()
  const facts = [],
    edges = [],
    leaves = new Map(),
    bookTopics = new Map()
  const key = (label) => keyFor(s.id, canon(label))
  const compare = (a, b) => b.books.length - a.books.length || a.label.localeCompare(b.label)
  function support(n, item) {
    if (!n.books.includes(item.book)) n.books.push(item.book)
    if (!n.support.some((v) => v.book === item.book && v.evidence === item.evidence))
      n.support.push(item)
  }
  function node(label, icon, parent, proof, identity) {
    label = label.trim()
    if (!label) return parent
    const id = identity ? keyFor(s.id, identity) : key(label)
    if (!nodes.has(id)) {
      nodes.set(id, {
        id,
        label,
        icon: icon || label,
        parent: null,
        books: [],
        links: [],
        support: [],
      })
      parents.set(id, new Map())
    }
    const n = nodes.get(id)
    support(n, proof)
    if (!parent) {
      if (!groups.has(id)) groups.set(id, new Set())
      groups.get(id).add(proof.book)
    }
    if (parent && n !== parent) {
      const votes = parents.get(id)
      if (!votes.has(parent)) votes.set(parent, new Set())
      votes.get(parent).add(proof.book)
      if (!identity) categories.add(id)
    }
    if (identity) {
      if (icon) n.icon = icon
      if (!leaves.has(id)) leaves.set(id, new Set())
      leaves.get(id).add(proof.book)
      if (!bookTopics.has(proof.book)) bookTopics.set(proof.book, new Set())
      bookTopics.get(proof.book).add(n)
    }
    return n
  }
  function connect(a, b) {
    if (!a || !b || a === b) return
    if (!a.links.includes(b.id)) a.links.push(b.id)
    if (!b.links.includes(a.id)) b.links.push(a.id)
  }
  for (const { book: b, topic: t } of shelfTopics(s.books, canon)) {
    const proof = { book: b.id, evidence: t.evidence, ...(t.source ? { source: t.source } : {}) }
    const group = node(t.group, t.group, null, proof)
    // Character categories describe a cast. Never merge them into the
    // subject branch with the same name (e.g. People or Animals).
    const character = t.group === 'Characters'
    const mid = t.category && !character ? node(t.category, t.category, group, proof) : group
    const parent = t.subcategory ? node(t.subcategory, t.subcategory, mid, proof) : mid
    const topic = node(t.label, t.icon, parent, proof, t.identity)
    facts.push([topic, proof])
    if (character) {
      if (!characters.has(topic.id)) characters.set(topic.id, { hints: [], categories: new Set() })
      const { hints, categories: castCategories } = characters.get(topic.id)
      if (t.category) castCategories.add(t.category)
      hints.push(t.icon, t.category, t.label)
      const origin = t.meaning?.match(/\b(fairy[ -]tale|nursery[ -]rhyme|storybook)\b/i)
      if (origin) hints.push(origin[0])
    }
    for (const other of t.related || []) edges.push([topic, other, b.id])
  }

  // Decide placement after reading the whole shelf. A later book can supply
  // a missing parent for a group that an earlier book used on its own.
  const list = [...nodes.values()]
  for (const n of list) {
    const votes = parents.get(n.id)
    const choices = [...votes.keys()].sort(
      (a, b) => votes.get(b).size - votes.get(a).size || a.label.localeCompare(b.label),
    )
    const p = choices[0]
    if (!p) continue
    // One incidental mention of a broad subject should not move its whole branch.
    if ((groups.get(n.id)?.size || 0) > votes.get(p).size * (categories.has(n.id) ? 2 : 1)) continue
    n.parent = p.id
  }
  for (const n of list) {
    const path = []
    let p = n
    while (p) {
      if (path.includes(p)) {
        const root = path.slice(path.indexOf(p)).sort(compare)[0]
        root.parent = null
        break
      }
      path.push(p)
      p = nodes.get(p.parent)
    }
  }
  function section(parent, label, icon) {
    const id = keyFor(s.id, 'section/' + (parent?.id || '@') + '/' + canon(label))
    const n = {
      id,
      label,
      icon,
      parent: parent?.id || null,
      section: true,
      books: [],
      links: [],
      support: [],
    }
    nodes.set(id, n)
    return n
  }
  // Parent voting may leave a proposed heading with no subjects. Start
  // from real concepts and retain only the paths that actually won.
  const reachable = new Set()
  for (const id of leaves.keys()) {
    let n = nodes.get(id)
    while (n && !reachable.has(n)) {
      reachable.add(n)
      n = nodes.get(n.parent)
    }
  }
  const tree = list.filter((n) => reachable.has(n))
  const visible = arrangeBranches(tree, canon, section, characters, leaves)
  const children = new Map()
  for (const n of visible) {
    // Initial support was for comparing possible placements. A book belongs
    // only to the resolved branch and its ancestors, never a losing parent.
    n.support = []
    n.books = []
    n.path = [n.id]
    if (n.parent) {
      if (!children.has(n.parent)) children.set(n.parent, [])
      children.get(n.parent).push(n)
      connect(n, nodes.get(n.parent))
    }
    let p = nodes.get(n.parent)
    while (p) {
      n.path.unshift(p.id)
      p = nodes.get(p.parent)
    }
  }
  for (const [topic, proof] of facts) {
    for (const id of topic.path) support(nodes.get(id), proof)
  }
  // A related label must have its own evidence in the same work. A shared
  // book alone used to make every concept a neighbor of every other one.
  const direct = new Map()
  for (const [a, label, book] of edges) {
    const choices = [...bookTopics.get(book)]
    const b =
      choices.find((x) => x !== a && norm(x.label) === norm(label)) ||
      choices.find((x) => x !== a && canon(x.label) === canon(label))
    if (!b) continue
    connect(a, b)
    for (const [x, y] of [
      [a, b],
      [b, a],
    ]) {
      if (!direct.has(x.id)) direct.set(x.id, new Map())
      const links = direct.get(x.id)
      if (!links.has(y)) links.set(y, new Set())
      links.get(y).add(book)
    }
  }
  for (const n of visible) {
    const members = children.get(n.id) || []
    const links = direct.get(n.id) || new Map()
    // The ring follows the tree. Keep a separate copy before adding
    // associations for consumers of the wider graph.
    n.children = members.sort(compare).map((child) => child.id)
    const scores = new Map()
    // Explicit links are allowed even when one endpoint is also a category.
    // Keep broad groups focused on their own members.
    const own = leaves.get(n.id)
    if (own) {
      const shared = new Map()
      for (const book of own)
        for (const other of bookTopics.get(book)) {
          if (other === n || other.parent === n.id || n.path.includes(other.id)) continue
          shared.set(other, (shared.get(other) || 0) + 1)
        }
      for (const [other, count] of shared) {
        const explicit = links.get(other)?.size || 0
        if (
          !explicit &&
          (members.length || (count < 2 && !(n.parent && n.parent === other.parent)))
        )
          continue
        scores.set(other, explicit * 10 + count)
      }
      // For an otherwise empty ring, two concrete details from the same
      // book are more helpful than unrelated high-frequency headings.
      if (!members.length && !scores.size) {
        for (const [other, count] of shared) if (!children.has(other.id)) scores.set(other, count)
        if (scores.size > 2) {
          const best = [...scores.keys()].sort(compare).slice(0, 2)
          scores.clear()
          for (const other of best) scores.set(other, 1)
        }
      }
    }
    const related = [...scores.keys()].sort(
      (a, b) => scores.get(b) - scores.get(a) || compare(a, b),
    )
    n.neighbors = n.children.concat(related.map((x) => x.id))
  }
  return {
    nodes: visible,
    roots: visible
      .filter((n) => !n.parent)
      .sort(compare)
      .map((n) => n.id),
  }
}
export function changes(s, batch, map = graph(s)) {
  const added = s.books.filter((b) => b.added === batch).map((b) => b.id)
  const nodes = map.nodes
    .filter((n) => !n.section)
    .map((n) => ({
      id: n.id,
      books: n.books.filter((id) => added.includes(id)),
      fresh: n.books.every((id) => added.includes(id)),
    }))
    .filter((n) => n.books.length)
    .sort((a, b) => b.books.length - a.books.length)
  return { batch, added, nodes }
}
export function recommend(s, map, candidates = catalog) {
  const age = Number.isInteger(s.profile?.years)
    ? s.profile.years +
      (s.profile.months + Math.max(0, (Date.now() - Date.parse(s.profile.asOf)) / 2629800000)) / 12
    : null
  const taste = new Map()
  for (const book of s.books)
    for (const f of book.content?.craft || []) {
      if (!f.evidence) continue
      const key = norm(f.feature)
      if (!taste.has(key)) taste.set(key, new Set())
      taste.get(key).add(book.id)
    }
  const pool = candidates.filter(
    (c) =>
      !s.books.some((b) => sameWork(b, c) || names(b).some((x) => names(c).includes(x))) &&
      s.feedback[c.id] !== 'hide' &&
      (age === null || age + 1 >= c.min),
  )
  const liked = candidates.filter((c) => s.feedback[c.id] === 'like')
  // Index the map once per ranking pass. Each tag used to normalize every
  // node's label, icon and words again for each candidate book.
  const byTag = new Map()
  for (const n of map.nodes) {
    if (n.section) continue
    const terms = [n.label, ...n.label.toLowerCase().split(/\s+/)]
    if (n.parent) terms.push(n.icon)
    for (const tag of terms.map(canon)) {
      if (!byTag.has(tag)) byTag.set(tag, new Set())
      byTag.get(tag).add(n.id)
    }
  }
  const matchesByBook = new Map(
    pool.map((c) => {
      const matches = new Set()
      for (const tag of c.tags) for (const id of byTag.get(canon(tag)) || []) matches.add(id)
      return [c.id, matches]
    }),
  )
  const results = {}
  for (const node of [null, ...map.nodes]) {
    const ids = node?.books || s.books.map((b) => b.id)
    // Eligibility and tie-breaking order are identical for every candidate at this node.
    const members = new Set(ids)
    const relevant = map.nodes
      .filter(
        (n) =>
          (!node ||
            n === node ||
            n.path.includes(node.id) ||
            (node.links.includes(n.id) && n.parent) ||
            (node.parent === n.id && n.path.length > 1)) &&
          n.books.some((id) => members.has(id)),
      )
      .sort(
        (a, b) =>
          Number(b === node) - Number(a === node) ||
          Number(b.parent === node?.id) - Number(a.parent === node?.id) ||
          b.path.length - a.path.length ||
          b.books.length - a.books.length,
      )
    const picks = []
    for (const c of pool) {
      const matches = matchesByBook.get(c.id)
      const options = relevant.filter((n) => matches.has(n.id))
      const link = options[0]
      if (!link) continue
      const book = s.books.find((b) => link.books.includes(b.id) && ids.includes(b.id))
      if (!book) continue
      const style = c.craft.find((f) => taste.get(norm(f))?.size >= 2)
      const preferred = liked.some((p) => c.craft.some((f) => p.craft.includes(f)) || p.id === c.id)
      const rank =
        (preferred ? 100 : 0) +
        (link === node ? 40 : 0) +
        Math.min(12, options.length * 2) +
        (style ? 10 : 0) +
        Math.min(6, link.books.length) +
        (c.award ? 1 : 0) -
        (age === null ? 0 : Math.max(0, age - c.min - 5))
      const reason = link.label + ' in ' + book.title.replace(/[.!?]$/, '') + '. ' + c.summary
      picks.push({
        id: c.id,
        rank,
        book: book.id,
        concept: link.id,
        reason,
        style,
        taste: style ? [...taste.get(norm(style))] : [],
      })
    }
    results[node?.id || '@'] = picks.sort((a, b) => b.rank - a.rank).slice(0, 21)
  }
  return results
}

// The detail panel displays the first supporting passage per book. Keep the
// full evidence and ranking inputs in the server model for exports and edits.
export function browserMap(map, picks) {
  const nodes = map.nodes.map(({ links, support, ...node }) => {
    const seen = new Set()
    const first = support.filter(({ book }) => {
      if (seen.has(book)) return false
      seen.add(book)
      return true
    })
    return { ...node, support: first }
  })
  const lists = Object.entries(picks).map(([key, list]) => [
    key,
    list.map(({ id, reason, style, taste }) =>
      style ? { id, reason, style, taste: taste.slice(0, 2) } : { id, reason },
    ),
  ])
  return { map: { ...map, nodes }, picks: Object.fromEntries(lists) }
}
