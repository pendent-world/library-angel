import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, mkdtempSync, rmSync, readdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { randomUUID } from 'node:crypto'
import { join } from 'node:path'
import { once } from 'node:events'
import vm from 'node:vm'
import sharp from 'sharp'
import { localServer } from '../local.mjs'
import { disk } from '../server/disk.mjs'
import { handle } from '../server/app.mjs'
import {
  graph,
  recommend,
  addReadings,
  correct,
  reconcile,
  newState,
  changes,
  sameWork,
  identify,
} from '../server/books.mjs'
import { newJob, run, step, remaining, resolvePause, month, recover } from '../server/jobs.mjs'
import {
  createProvider,
  difficulty,
  usageOf,
  reviewVerdict,
  priorObservation,
} from '../server/vision.mjs'

const item = (title, creator = 'A. Writer', extra = {}) => ({
  visible: title,
  title,
  creator,
  alternatives: [],
  edition: '',
  isbn: '',
  uncertainty: '',
  region: [],
  certain: true,
  ...extra,
})
const scan = (...books) => ({
  books,
  readableFragments: [],
  denseOrObscured: false,
  signsOfMissedBooks: false,
})
const topic = (label, group = 'Motion', category = 'Flow') => ({
  label,
  category,
  group,
  evidence: 'A jellyfish travels in the current.',
  related: [],
  meaning: label,
  icon: 'water',
})
const content = (id, label = 'Bioluminescence') => ({
  id,
  known: true,
  summary: 'Jellies at sea',
  topics: [topic(label)],
  craft: [{ feature: 'collage', evidence: 'Layered printed papers.' }],
})
const provider = async (task) => ({
  data:
    task.stage === 'scan'
      ? scan(item('Jelly dance'))
      : { entries: task.books.map((b) => content(b.id)) },
  usage: { usd: 0.004 },
})
const book = (s, title, label, batch = '1') => {
  addReadings(s, [item(title)], randomUUID(), batch)
  const b = s.books.at(-1)
  b.content = content(b.id, label)
  return b
}
function context(t) {
  const root = mkdtempSync(join(tmpdir(), 'shelf-test-')),
    store = disk(root)
  t.after(() => {
    store.close()
    rmSync(root, { recursive: true, force: true })
  })
  store.reserve = store.charge = async () => {}
  return {
    store,
    owner: randomUUID(),
    provider,
    hosted: true,
    signer: 'test',
    connected: true,
    kick: () => {},
  }
}
async function start(ctx, ids) {
  const { state, version } = await ctx.store.read(ctx.owner)
  for (const id of ids) await ctx.store.put(ctx.owner, id, Buffer.from('fixture'))
  const job = { id: randomUUID(), photos: ids.map((id) => ({ id })) }
  newJob(state, job, ctx.hosted)
  assert(await ctx.store.save(ctx.owner, version, state))
  return job
}
const read = async (c) => (await c.store.read(c.owner)).state
async function serve(dir) {
  const server = localServer({ dir, provider })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const url = 'http://127.0.0.1:' + server.address().port
  return {
    url,
    get: (path) => fetch(url + '/api/' + path),
    post: (path, data, origin = url) =>
      fetch(url + '/api/' + path, {
        method: 'POST',
        headers: {
          Origin: origin,
          'Content-Type': Buffer.isBuffer(data) ? 'image/jpeg' : 'application/json',
        },
        body: Buffer.isBuffer(data) ? data : JSON.stringify(data),
      }),
    stop: async () => {
      server.close()
      await once(server, 'close')
    },
  }
}

test('A01 loopback only, connect, add photo, restart keyless, delete and restore', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'shelf-restart-'))
  let app = await serve(dir)
  t.after(async () => {
    if (app) await app.stop()
    rmSync(dir, { recursive: true, force: true })
  })
  assert.equal((await (await app.get('state')).json()).connected, false)
  assert.equal((await app.post('key', {}, 'https://example.org')).status, 403)
  assert.equal((await fetch(app.url + '/.env.local')).status, 404)
  assert.equal((await app.post('key', { value: 'bad' })).status, 400)
  assert.equal((await app.post('key', { value: 'sk-' + 'x'.repeat(24) })).status, 200)
  await app.post('setup', { name: 'Example', years: 4, months: 1 })
  assert.equal((await app.post('upload', Buffer.from('junk'))).status, 415)
  const bytes = await sharp({
    create: { width: 100, height: 120, channels: 3, background: '#fac' },
  })
    .jpeg()
    .toBuffer()
  const { id } = await (await app.post('upload', bytes)).json()
  await app.post('draft', { ids: [id] })
  assert.equal((await app.post('import', { id: randomUUID() })).status, 200)
  for (let n = 0; n < 30; n++) if (!(await (await app.get('state')).json()).job) break
  await app.stop()
  app = await serve(dir)
  const reopened = await (await app.get('state')).json()
  assert.equal(reopened.connected, false)
  assert.equal(reopened.books[0].title, 'Jelly dance')
  const backup = await (await app.get('backup')).json()
  const photo = await (await app.get('photo?id=' + id)).arrayBuffer()
  assert.equal((await app.post('reset', {})).status, 200)
  assert.equal((await app.get('photo?id=' + id)).status, 404)
  const res = await fetch(app.url + '/api/restore-photo?id=' + id, {
    method: 'POST',
    headers: { Origin: app.url, 'x-photo-token': backup.photos[0].token },
    body: photo,
  })
  assert.equal(res.status, 200)
  assert.equal((await app.post('restore', backup)).status, 200)
  assert.equal((await (await app.get('state')).json()).books.length, 1)
})
test('A02 books only, no confirmation gate, two sightings, uncertain and empty', async (t) => {
  const c = context(t)
  c.provider = async (task) =>
    task.stage === 'scan'
      ? { data: scan(item('Known'), item('Faint', '', { certain: false })) }
      : provider(task)
  await start(c, ['1', '2'])
  await run(c, 2000)
  const s = await read(c)
  assert.equal(s.books.length, 1)
  assert.equal(s.books[0].observations.length, 2)
  assert.equal(s.observations.filter((o) => o.status === 'look').length, 2)
  assert.equal(s.imports.length, 1)
  assert.equal(s.ledger[0].debit, 1)
  c.provider = async () => ({ data: scan() })
  await start(c, ['3'])
  await run(c, 2000)
  const result = await read(c)
  assert.equal(result.imports.at(-1).outcome, 'empty')
  assert.equal(result.books.length, 1)
  assert.equal(remaining(result), 2)
})
test('A03 no family seed, topics scoped to each collection', () => {
  const a = newState(),
    b = newState()
  assert.equal(graph(a).nodes.length, 0)
  book(a, 'A', 'Glaciology')
  book(b, 'B', 'Kinematics')
  const ga = graph(a),
    gb = graph(b)
  assert(ga.nodes.some((n) => n.label === 'Glaciology'))
  assert(!JSON.stringify(gb).includes('Glaciology'))
  assert(!ga.nodes.some((n) => gb.nodes.some((x) => n.id === x.id)))
})
test('A04 only difficulty triggers Medium, keep Low, resolve conflicts by region', async (t) => {
  const c = context(t),
    calls = []
  const dense = scan(...Array.from({ length: 50 }, (_, i) => item('Clear ' + i)))
  assert.deepEqual(difficulty(dense), [])
  assert.deepEqual(difficulty({ ...dense, denseOrObscured: true, signsOfMissedBooks: true }), [
    'occlusion',
  ])
  c.provider = async (task) => {
    if (task.stage !== 'scan') return provider(task)
    calls.push(task.photoId + task.effort)
    const region = [0, 0, 500, 900]
    return {
      data:
        task.photoId === 'easy'
          ? scan(item('Clear'))
          : task.effort === 'low'
            ? scan(item('Preserved'), item('Maybe', '', { region, certain: false }))
            : scan(item('New'), item('Actually', '', { region })),
    }
  }
  await start(c, ['easy', 'hard'])
  await run(c, 2000)
  assert.deepEqual(calls, ['easylow', 'hardlow', 'hardmedium'])
  const s = await read(c)
  assert.deepEqual(
    s.books.map((b) => b.title),
    ['Clear', 'Preserved', 'New'],
  )
  const ambiguous = s.observations.find((o) => o.status === 'look')
  assert.equal(ambiguous.options.length, 2)
  correct(s, ambiguous.id, { skip: true })
  assert.equal(s.books.length, 3)
})
test('A05 repeated views, different creators, correction survives', () => {
  const s = newState(),
    a = item('Peek-a-Boo!', 'Janet and Allan Ahlberg'),
    b = item('Peekaboo!', 'Taro Gomi')
  for (const view of [1, 2]) addReadings(s, [a, b], view, 'initial')
  assert.equal(s.books.length, 2)
  correct(s, s.books[0].observations[0], { title: 'Fixed', creator: 'Ahlberg' })
  addReadings(s, [a], 3, 'again')
  assert.equal(s.books.length, 2)
  assert.equal(s.books.find((b) => b.title === 'Fixed').observations.length, 3)
})
test('A06 work variants, edition distinctions, ISBN and conflicting text', () => {
  assert(sameWork(item('Caps for Sale: A Tale of a Peddler'), item('Caps for Sale')))
  assert(sameWork(item('National Geographic Kids: Weather'), item('Weather')))
  const adapted = item('Alice in Wonderland', 'Jennifer Adams', { edition: 'BabyLit' })
  assert(!sameWork(adapted, item('Alice in Wonderland', 'Lewis Carroll')))
  assert.equal(identify(adapted).candidate.creator, 'Jennifer Adams')
  assert(
    sameWork(item('A', 'X', { isbn: '0-306-40615-2' }), item('B', 'Y', { isbn: '9780306406157' })),
  )
  const region = [1, 1, 500, 500]
  assert(
    !reconcile(scan(item('I Hear', '', { region })), scan(item('I Can', '', { region })))[0]
      .certain,
  )
})
test('A07 style evidence, award tie-break, explicit feedback and aliases', () => {
  const s = newState()
  book(s, 'One', 'Tides')
  book(s, 'Two', 'Tides')
  const candidate = {
    title: 'Ocean',
    id: 'x',
    min: 0,
    summary: 'Shows a tide pool.',
    tags: ['tides'],
    craft: ['collage'],
  }
  const picks = [
    candidate,
    { ...candidate, title: 'Another Ocean', id: 'y', award: 'Honor' },
    { ...candidate, id: 'z', aliases: ['One'] },
  ]
  const g = graph(s),
    node = g.nodes.at(-1)
  const rec = recommend(s, g, picks)[node.id]
  assert.equal(rec.length, 2)
  assert.equal(rec[0].id, 'y')
  assert.equal(rec[0].taste.length, 2)
  assert.match(rec[0].reason, /tides/i)
  s.feedback.y = 'hide'
  assert.equal(recommend(s, g, picks)['@'][0].id, 'x')
})
test('A08 supported links, four levels, art and panel order', () => {
  const s = newState()
  book(s, 'One', 'Water')
  book(s, 'Two', 'Water')
  const g = graph(s)
  assert.equal(g.nodes.at(-1).books.length, 2)
  assert(g.nodes.every((n) => n.path.length <= 3 && n.support.length))
  const js = readFileSync('public/ui/map.js', 'utf8')
  assert(js.indexOf('Read next') < js.indexOf('Your books'))
  const art = vm.runInNewContext(readFileSync('public/map/hex-art.js', 'utf8') + ';hexArt')
  assert.match(art('Newly coined topic'), /<svg/)
})
test('Age-free shelves keep older recommendations without treating a missing age as newborn', () => {
  const s = newState()
  book(s, 'One', 'Waves')
  const pool = [
    { id: 'x', title: 'Currents', min: 7, tags: ['waves'], craft: [], summary: 'Water.' },
  ]
  s.profile = { name: 'Sample', years: null, months: null, asOf: new Date().toISOString() }
  assert.equal(recommend(s, graph(s), pool)['@'].length, 1)
  s.profile.years = 0
  s.profile.months = 0
  assert.equal(recommend(s, graph(s), pool)['@'].length, 0)
})
test('A09 add suggestion to existing concept, duplicate does not count', () => {
  const s = newState()
  book(s, 'One', 'Waves')
  const pool = [
    {
      title: 'Two',
      creator: 'A. Writer',
      id: '2',
      tags: ['waves'],
      min: 0,
      summary: 'A wave.',
      craft: [],
    },
  ]
  const before = graph(s)
  assert.equal(recommend(s, before, pool)['@'].length, 1)
  book(s, 'Two', 'Waves', '2')
  addReadings(s, [item('One')], 'x', '2')
  const diff = changes(s, '2')
  assert.equal(diff.added.length, 1)
  assert(diff.nodes.every((n) => !n.fresh && n.books.length === 1))
  assert.equal(recommend(s, graph(s), pool)['@'].length, 0)
  assert.equal(graph(s).nodes.at(-1).id, before.nodes.at(-1).id)
})
test('A10 restart, interrupted delivery, service error and malformed structured output', async (t) => {
  const c = context(t),
    events = []
  await start(c, ['a', 'b'])
  let fail = true
  c.provider = async (task) => {
    events.push(task.photoId)
    if (task.photoId === 'b' && fail) {
      fail = false
      throw Error('timeout')
    }
    return provider(task)
  }
  await Promise.all([step(c), step(c)])
  await run(c, 1000)
  const s = await read(c)
  assert.equal(s.rev, 0)
  assert.equal(s.job.paused, 'timeout')
  assert.deepEqual(events, ['a', 'b'])
  assert.equal(s.job.calls.at(-1).status, 'unknown')
  const snap = await c.store.read(c.owner)
  resolvePause(snap.state, 'retry')
  await c.store.save(c.owner, snap.version, snap.state)
  await run(c, 1000)
  assert.equal((await read(c)).rev, 1)
  c.provider = async () => ({ data: null })
  await start(c, ['c'])
  await run(c, 1000)
  const end = await read(c)
  assert.equal(end.books.length, 1)
  assert.equal(end.imports.at(-1).calls.length, 2)
  assert.equal(end.ledger.at(-1).debit, 0)
  const dead = { job: { lease: { until: 1 }, calls: [{}] } }
  assert(recover(dead))
  assert.equal(dead.job.paused, 'unknown')
})
test('A11 v30 denominator, score, tiers, unassessed and export', () => {
  const card = vm.runInNewContext(readFileSync('public/ui/share-card.js', 'utf8') + ';SlopCard')
  assert.equal(card.rating(1, 2).pct, '50%')
  assert.equal(card.rating(0, 0), null)
  assert.equal(card.rating(1, 9999).pct, '0.1%')
  assert.equal(card.rating(3, 4).number, 6)
  assert.equal(card.rating(3, 4).name, 'The Sloptimist')
  assert.equal(card.rating(749, 1000).name, 'The Slop Sommelier')
  const ops = [],
    canvas = new Proxy(
      {
        getImageData: () => ({ data: new Uint8Array(4) }),
        measureText: () => ({ width: 50 }),
        createLinearGradient: () => ({ addColorStop: () => {} }),
      },
      { get: (o, k) => o[k] || ((...args) => ops.push([k, ...args])) },
    )
  const img = { width: 80, height: 120 },
    shelf = { width: 1200, height: 500 }
  card.draw(canvas, { total: 3, denom: 2, ids: ['f'], images: { f: img }, shelf, withCovers: true })
  for (const text of ['3 books', '50%', 'The Slop Sommelier'])
    assert(ops.some((o) => o[1] === text))
  for (const im of [img, shelf]) assert(ops.some((o) => o[0] === 'drawImage' && o[1] === im))
  const photo = ops.findIndex((o) => o[0] === 'drawImage' && o[1] === shelf)
  const [, , sx, sy, sw, sh, x, y, width, height] = ops[photo]
  assert.deepEqual([x, y, width, height], [0, 0, 1080, 918])
  assert(Math.abs(sw / sh - width / height) < 1e-6)
  assert.equal(Math.round(2 * sx + sw), shelf.width)
  assert.equal(Math.round(2 * sy + sh), shelf.height)
  for (const label of ['50%', 'slop', 'The Slop Sommelier']) {
    assert(ops.findIndex((o) => o[0] === 'fillText' && o[1] === label) > photo)
  }
})
test('Slop Meter defaults to a plain card, keeps 1008px for a photo and bounds its crop', () => {
  const card = vm.runInNewContext(readFileSync('public/ui/share-card.js', 'utf8') + ';SlopCard')
  assert.match(readFileSync('public/index.html', 'utf8'), /href="#review">Slop Meter</)
  const ops = []
  const canvas = new Proxy(
    {
      measureText: () => ({ width: 150 }),
      createLinearGradient: () => ({ addColorStop() {} }),
    },
    { get: (o, k) => o[k] || ((...args) => ops.push([k, ...args])) },
  )
  const data = { total: 4, denom: 4, ids: [1, 2, 3], images: {} }
  card.draw(canvas, data)
  assert(!ops.some(([op]) => op === 'drawImage'))
  assert(!ops.some(([, text]) => text === 'Worst offenders'))
  assert(ops.some(([, text]) => text === 'The Sloptimist'))
  for (const shelf of [
    { width: 640, height: 853 },
    { width: 1200, height: 500 },
  ]) {
    for (const zoom of [1, 1.5, 3]) {
      ops.length = 0
      card.draw(canvas, { ...data, shelf, placement: { zoom, x: 1, y: 0 } })
      const images = ops.filter(([op]) => op === 'drawImage')
      assert.equal(images.length, 1)
      const [, im, sx, sy, sw, sh, x, y, w, h] = images[0]
      assert.equal(im, shelf)
      assert.deepEqual([x, y, w, h], [0, 0, 1080, 1008])
      assert(Math.abs(sw / sh - w / h) < 1e-6)
      assert(Math.abs(sx + sw - shelf.width) < 1e-6)
      assert.equal(sy, 0)
      assert(sh <= shelf.height + 1e-6)
    }
  }
})
test('Card picker offers only saved shelf photos and never opens on a read-only or empty shelf', () => {
  const app = {
    actions: {},
    selectedPhoto: 'first',
    state: { photos: ['first', 'second'], draft: ['draft'] },
    act: (key, text, cls, id, label) => [key, text, cls, id, label].join(' '),
    showSheet: (title, body) => (app.sheet = { title, body }),
    closeSheet: () => {
      app.sheet = null
    },
    photoURL: (id) => '/api/photo?id=' + id,
  }
  vm.runInNewContext(readFileSync('public/ui/review.js', 'utf8') + ';renderReview=()=>{}', app)
  const actions = app.actions
  assert(!('devicePhoto' in actions))
  actions.selectPhoto()
  assert.equal(app.sheet.title, 'Saved shelf photos')
  assert.equal(app.sheet.body.match(/usePhoto/g).length, 2)
  assert.match(app.sheet.body, /photo\?id=first/)
  assert.match(app.sheet.body, /photo\?id=second/)
  assert.doesNotMatch(app.sheet.body, /draft|device|<input/i)
  actions.usePhoto('draft')
  assert.equal(app.selectedPhoto, 'first')
  actions.usePhoto('second')
  assert.equal(app.selectedPhoto, 'second')
  assert.equal(app.sheet, null)
  actions.removeCardPhoto()
  assert.equal(app.selectedPhoto, '')
  app.state.readOnly = true
  actions.selectPhoto()
  actions.usePhoto('first')
  assert.equal(app.sheet, null)
  assert.equal(app.selectedPhoto, '')
  app.state = { photos: [] }
  actions.selectPhoto()
  assert.equal(app.sheet, null)
})
test('A12 ledger sequence, calendar reset, repeat and final-slot race', async (t) => {
  const c = context(t)
  c.provider = async (task) =>
    task.stage === 'scan' ? { data: scan(item('Title ' + task.photoId)) } : provider(task)
  await start(c, ['a'])
  await run(c, 1000)
  await start(c, ['b', 'c', 'd', 'e', 'f'])
  await run(c, 1000)
  await run(c, 1000)
  await start(c, ['a'])
  await run(c, 1000)
  const s = await read(c)
  assert.deepEqual(
    s.ledger.map((x) => x.end),
    [2, 1, 1],
  )
  const left = await c.store.read(c.owner),
    right = await c.store.read(c.owner)
  for (const x of [left, right]) {
    newJob(x.state, { id: randomUUID(), photos: [{ id: 'last' }] }, true)
  }
  await c.store.put(c.owner, 'last', Buffer.from('image'))
  assert.deepEqual(
    await Promise.all([left, right].map((x) => c.store.save(c.owner, x.version, x.state))),
    [true, false],
  )
  await run(c, 1000)
  const end = await read(c)
  assert.equal(remaining(end), 0)
  assert.equal(remaining(end, '2100-02'), 3)
  assert.throws(() => newJob(end, { id: randomUUID(), photos: [] }, true), /limit/)
  newJob(end, { id: end.imports.at(-1).id }, true)
  assert(!end.job)
  assert.equal(month(Date.parse('2027-01-01T00:00:00Z')), '2027-01')
})
test('Provider keeps names out, distinguishes empty response from credentials and malformed output', async () => {
  const ask = (data, status = 200) =>
    createProvider(
      () => 'test',
      async (url, req) => {
        const body = JSON.parse(req.body)
        assert.equal(body.model, 'gpt-6.1-terra')
        assert.equal(body.store, false)
        assert.equal(body.input[0].content[0].detail, 'original')
        assert.equal(body.reasoning.effort, 'low')
        assert.doesNotMatch(req.body, /ExampleChild|vocabulary/)
        return Response.json(data, { status })
      },
    )({ stage: 'scan', photo: Buffer.from('fixture'), profile: { name: 'ExampleChild' } })
  const output = (text) => ({
    status: 'completed',
    output: [{ content: [{ type: 'output_text', text }] }],
  })
  await assert.rejects(ask({}, 401), /key/)
  await assert.rejects(ask({}, 403), /access/)
  assert.deepEqual((await ask(output(JSON.stringify(scan())))).data.books, [])
  assert.equal((await ask(output('garbage'))).data, null)
  assert.equal(usageOf(null), null)
})

test('A12 partial saves cost one allowance and failed photos can be tried separately', async (t) => {
  const c = context(t)
  c.provider = async (task) => (task.photoId === 'bad' ? { data: null } : provider(task))
  await start(c, ['good', 'bad'])
  await run(c, 1000)
  const s = await read(c)
  assert.equal(s.imports[0].outcome, 'partial')
  assert.equal(s.ledger[0].debit, 1)
  assert.equal(s.photos.find((p) => p.id === 'bad').failed, true)
  await start(c, ['bad'])
  await run(c, 1000)
  const next = await read(c)
  assert.equal(next.imports[1].calls.length, 2)
  assert.equal(next.imports[1].outcome, 'failed')
  assert.equal(remaining(next), 2)
})
test('A04 skipping an unreadable spine does not silence the next one', () => {
  const s = newState(),
    faint = (visible) => item('', '', { visible, certain: false })
  addReadings(s, [faint('one')], 'a', '1')
  correct(s, s.observations[0].id, { skip: true })
  addReadings(s, [faint('two')], 'b', '2')
  assert.equal(s.observations[1].status, 'look')
})
test('A06 protect distinct series subtitles and siblings with different credits', () => {
  assert(!sameWork(item('Travel: By Bus'), item('Travel: By Train')))
  assert(!sameWork(item('Wave', 'T. Winter'), item('Wave', 'A. Day')))
})
test('A11 require direct work evidence or a saved craft note and a relevant alternative', async () => {
  const url = 'https://www.kirkusreviews.com/book-reviews/author/a-rivers-edge/'
  const ask = async (
    source,
    editionConfirmed = true,
    alternativeId = 'real',
    searchUrl = source,
    copy = { edition: 'Edition match' },
    extra = {},
  ) => {
    const entry = {
      id: 'work',
      finding: 'formulaic',
      workConfirmed: true,
      basis: 'public',
      sourceTitle: 'A River’s Edge',
      sourceCreator: 'Artist River',
      evidenceIndex: -1,
      editionConfirmed,
      editionEvidence: 'Edition match',
      reason: 'Test finding',
      severity: 3,
      source,
      alternativeId,
      alternativeReason: 'Test connection',
      estimate: {
        finding: 'generic',
        basis: 'A river walk as described in the synopsis.',
        reason: 'The river walk follows a familiar pattern.',
        severity: 1,
        alternativeId: 'real',
        alternativeReason: 'Another river journey with a twist.',
      },
      ...extra,
    }
    const mock = async () =>
      Response.json({
        status: 'completed',
        output: [
          { type: 'web_search_call', action: { sources: [{ url: searchUrl }] } },
          { content: [{ type: 'output_text', text: JSON.stringify({ entries: [entry] }) }] },
        ],
      })
    const result = await createProvider(
      () => 'test',
      mock,
    )({
      stage: 'review',
      books: [{ id: 'work', title: 'A River’s Edge', ...copy }],
      groups: [{ id: 'real' }],
    })
    const r = result.data.entries[0]
    if (r.scope === 'estimate') {
      assert.equal(r.source, '')
      assert.equal(r.sourceTitle, '')
      assert.equal(r.workConfirmed, false)
      assert.equal(r.editionConfirmed, false)
      assert.equal(r.reason, entry.estimate.reason)
      assert.equal(r.editionEvidence, entry.estimate.basis)
      assert.equal(r.verdict, 'pass')
      assert.equal(r.basis, 'estimate')
      return 'estimate'
    }
    assert.equal(r.verdict, extra.finding === 'generic' ? 'pass' : 'flag')
    assert.equal(r.editionConfirmed, r.scope === 'edition')
    if (r.basis === 'notes') {
      assert.equal(r.source, '')
      assert.equal(r.editionEvidence, copy.notes[0])
    }
    return r.scope
  }
  const prior = {
    basis: 'public',
    workConfirmed: true,
    verdict: 'pass',
    source: url,
    sourceTitle: 'A River’s Edge',
    sourceCreator: 'Artist River',
    editionEvidence: 'Alternating spreads mirror each other.',
    reason: 'Prior decision',
  }
  const work = { title: prior.sourceTitle, creator: prior.sourceCreator }
  const saved = priorObservation(work, prior)
  assert.equal(saved.evidence, prior.editionEvidence)
  assert(!('reason' in saved || 'verdict' in saved))
  assert.equal(priorObservation({ ...work, title: 'A Different Book' }, prior), undefined)
  assert.equal(priorObservation(work, { ...prior, verdict: 'unscored' }), undefined)
  assert.equal(
    await ask('', false, 'real', '', { priorObservation: saved }, { basis: 'previous' }),
    'work',
  )
  assert.equal(await ask('', false, 'real', '', {}, { basis: 'previous' }), 'estimate')
  assert.equal(await ask(url), 'edition')
  assert.equal(await ask(url, false, 'real', url, {}, { finding: 'generic' }), 'work')
  assert.equal(
    await ask(url, false, 'real', url, {}, { finding: 'formulaic', alternativeReason: '' }),
    'estimate',
  )
  assert.equal(
    await ask(url, false, 'real', url, {}, { finding: 'generic', basis: 'none' }),
    'estimate',
  )
  assert.equal(await ask(url, true, 'real', url, {}), 'work')
  assert.equal(await ask(url, true, 'real', url, { edition: 'Revised printing' }), 'work')
  assert.equal(await ask(url, true, 'real', url, { isbn: '9780306406157' }), 'work')
  assert.equal(await ask(url, false), 'work')
  assert.equal(await ask(url, false, 'real', url, { creator: 'Other Author' }), 'estimate')
  assert.equal(await ask(url, false, 'real', url, {}, { sourceTitle: 'Another Work' }), 'estimate')
  assert.equal(await ask(url, false, 'real', url, {}, { workConfirmed: false }), 'estimate')
  const notes = ['Each spread echoes the one before it in reverse.']
  assert.equal(
    await ask(url, false, 'real', url, { notes }, { basis: 'notes', evidenceIndex: 0 }),
    'work',
  )
  assert.equal(
    await ask(url, false, 'real', url, { notes }, { basis: 'notes', evidenceIndex: 1 }),
    'estimate',
  )
  assert.equal(await ask(url, true, 'unknown'), 'estimate')
  assert.equal(await ask(url, true, 'real', 'https://example.com'), 'estimate')
  assert.equal(await ask(url.replace('kirkusreviews.com', 'example.com')), 'estimate')
  assert.equal(await ask(url.replace('a-rivers-edge', 'another-work')), 'estimate')
})
test('An estimate cannot flag a book or carry over an unmatched source', async () => {
  const request = async (finding, alternativeId) => {
    const output = {
      id: 'a',
      workConfirmed: false,
      basis: 'none',
      sourceTitle: 'Wrong work',
      sourceCreator: 'Other person',
      evidenceIndex: -1,
      source: 'https://example.org/wrong',
      editionConfirmed: false,
      editionEvidence: '',
      reason: '',
      finding: 'mixed',
      alternativeId: '',
      alternativeReason: '',
      severity: 0,
      estimate: {
        finding,
        basis: 'A seek-and-find premise.',
        reason: 'The search builds a second story.',
        alternativeId,
        alternativeReason: 'Adds a visual puzzle.',
        severity: 2,
      },
    }
    return createProvider(
      () => 'test',
      async () =>
        Response.json({
          status: 'completed',
          output: [
            { content: [{ type: 'output_text', text: JSON.stringify({ entries: [output] }) }] },
          ],
        }),
    )({
      stage: 'review',
      books: [{ id: 'a', title: 'The Search' }],
      groups: [{ id: 'different', title: 'Find It' }],
    })
  }
  for (const [finding, verdict] of [
    ['generic', 'pass'],
    ['formulaic', 'close'],
    ['weak', 'close'],
    ['mixed', 'close'],
    ['distinctive', 'pass'],
  ]) {
    const r = (await request(finding, 'different')).data.entries[0]
    assert.equal(r.verdict, verdict)
    assert.equal(r.scope, 'estimate')
    assert.equal(r.source, '')
  }
  assert.equal((await request('weak', 'missing')).data.entries[0].verdict, 'close')
})
test('A11 only substantial, supported execution failures count as automatic flags', () => {
  const confirmed = {
    workConfirmed: true,
    basis: 'notes',
    editionEvidence: 'The names change but the old text still addresses the original character.',
    reason: 'Repeated contradictions break the story.',
    severity: 3,
  }
  for (const finding of ['weak', 'formulaic']) {
    const r = { ...confirmed, finding }
    assert.equal(reviewVerdict(r), 'flag')
    for (const change of [
      { severity: 2 },
      { severity: 0 },
      { severity: 6 },
      { severity: 3.5 },
      { basis: 'estimate' },
      { workConfirmed: false },
      { reason: '' },
      { editionEvidence: ' ' },
    ]) {
      assert.equal(reviewVerdict({ ...r, ...change }), 'close')
    }
  }
  for (const [finding, verdict] of [
    ['generic', 'pass'],
    ['distinctive', 'pass'],
    ['mixed', 'close'],
    ['unknown', 'unscored'],
  ]) {
    assert.equal(reviewVerdict({ ...confirmed, finding, severity: 5 }), verdict)
  }
})
test('A08 no circular ancestry or duplicate nodes for supported aliases', () => {
  const s = newState()
  book(s, 'One', 'Mice')
  book(s, 'Two', 'Mouse')
  const map = graph(s),
    shared = map.nodes.filter((n) => ['Mouse', 'Mice'].includes(n.label))
  assert.equal(shared.length, 1)
  assert.equal(shared[0].books.length, 2)
  assert(map.nodes.every((n) => n.path.length === new Set(n.path).size))
})

test('An interrupted review can skip only the affected book and leave the map and quota intact', async (t) => {
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  const first = book(state, 'The cloud', 'Rain'),
    next = book(state, 'Hello there', 'Meetings')
  first.edition = next.edition = 'Test paperback'
  newJob(state, { id: randomUUID(), kind: 'review' }, true)
  assert(await c.store.save(c.owner, version, state))
  c.provider = async () => {
    throw Error('timeout')
  }
  await step(c)
  const interrupted = await c.store.read(c.owner)
  assert.equal(interrupted.state.job.paused, 'timeout')
  resolvePause(interrupted.state, 'skipBook')
  assert.deepEqual(interrupted.state.job.pending, [next.id])
  assert(await c.store.save(c.owner, interrupted.version, interrupted.state))
  c.provider = async ({ books }) => {
    assert.deepEqual(
      books.map((b) => b.id),
      [next.id],
    )
    return { data: { entries: [{ id: next.id, verdict: 'pass' }] }, usage: { usd: 0.005 } }
  }
  await run(c, 1000)
  const saved = await read(c)
  assert(!saved.job)
  assert.equal(saved.reviews[first.id].verdict, 'unscored')
  assert(saved.reviews[first.id].incomplete)
  assert.equal(saved.reviews[next.id].verdict, 'pass')
  assert.deepEqual(graph(saved), graph(state))
  assert.equal(remaining(saved), 3)
})
test('A later close-up can resolve an unscored edition while preserving map identity', () => {
  const s = newState()
  const b = book(s, 'The Ferry', 'Ocean')
  const before = graph(s)
  s.reviews[b.id] = { verdict: 'unscored' }
  const extra = { isbn: '9780306406157', edition: 'Test paperback' }
  const row = item(b.title, b.creator, extra)
  assert.equal(reconcile(scan(item(b.title, b.creator)), scan(row))[0].edition, extra.edition)
  addReadings(s, [row], randomUUID(), '2')
  assert.equal(s.books.length, 1)
  assert.equal(b.isbn, extra.isbn)
  assert(!s.reviews[b.id])
  assert.equal(b.editions.length, 2)
  assert.deepEqual(graph(s), before)
  s.reviews[b.id] = { verdict: 'close' }
  addReadings(
    s,
    [item(b.title, b.creator, { isbn: '9780140328721', edition: 'Other edition' })],
    randomUUID(),
    '3',
  )
  assert.equal(s.books.length, 1)
  assert.equal(b.isbn, extra.isbn)
  assert.equal(b.editions.length, 3)
  assert.equal(s.reviews[b.id].verdict, 'close')
})

test('A11 rerun old unscored records once and preserve the score, map, and quota on repeat', async (t) => {
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  const b = book(state, 'Winter story', 'Snow')
  const fresh = book(state, 'Garden', 'Spring')
  fresh.isbn = '9780306406157'
  state.reviews[fresh.id] = {
    policy: 'very-strict-v1',
    verdict: 'pass',
    editionConfirmed: true,
    editionEvidence: fresh.isbn,
    scope: 'edition',
  }
  state.reviews[b.id] = {
    verdict: 'unscored',
    policy: 'gentle-v3',
    version: 'v30',
    source: 'https://www.kirkusreviews.com/book-reviews/author/winter-story/',
  }
  const before = graph(state)
  newJob(state, { id: randomUUID(), kind: 'review' }, true)
  assert(await c.store.save(c.owner, version, state))
  const seen = []
  c.provider = async ({ books }) => {
    const [v] = books
    seen.push(v)
    return {
      data: { entries: [{ id: v.id, verdict: v.id === b.id ? 'close' : 'pass', scope: 'work' }] },
      usage: { usd: 0.002 },
    }
  }
  await run(c, 1000)
  const snap = await c.store.read(c.owner)
  assert.deepEqual(
    seen.map((v) => v.id),
    [b.id, fresh.id],
  )
  assert(seen[0].notes.length > 0)
  assert.equal(seen[0].priorSource, state.reviews[b.id].source)
  assert.equal(snap.state.reviews[b.id].verdict, 'close')
  assert.equal(snap.state.reviews[fresh.id].scope, 'work')
  assert.equal(snap.state.reviews[fresh.id].policy, 'gentle-v3')
  newJob(snap.state, { id: randomUUID(), kind: 'review' }, true)
  assert(await c.store.save(c.owner, snap.version, snap.state))
  await run(c, 1000)
  const end = await read(c)
  assert.equal(seen.length, 2)
  assert.deepEqual(graph(end), before)
  assert.equal(remaining(end), 3)
})

test('A11 the meter sends text only, bounds research and uses the same policy as the client', async () => {
  let request
  const provider = createProvider(
    () => 'test',
    async (url, init) => {
      request = JSON.parse(init.body)
      return Response.json({ status: 'incomplete' })
    },
  )
  const book = {
    id: 'test',
    title: 'A picnic',
    notes: ['A trail of crumbs leads back to the cake.'],
  }
  await provider({ stage: 'review', books: [book], photo: Buffer.from('private'), groups: [] })
  assert.equal(typeof request.input, 'string')
  assert.deepEqual(JSON.parse(request.input), { books: [book], groups: [] })
  assert.equal(request.max_tool_calls, 1)
  assert.deepEqual(request.tools, [{ type: 'web_search' }])
  assert.equal(request.store, false)
  assert.doesNotMatch(JSON.stringify(request), /input_image|image_url|data:image/)
  assert.match(request.instructions, /benefit of the doubt/i)
  assert.match(request.instructions, /Estimates cannot flag/i)
  assert.doesNotMatch(request.instructions, /substitution test FIRST/i)
  assert.match(request.instructions, /Repetition with a purpose/i)
  assert.match(request.instructions, /never retrieve images/i)
  const { reviewPolicy } = await import('../server/vision.mjs')
  assert.ok(
    readFileSync('public/ui/review.js', 'utf8').includes(
      "const meterPolicy = '" + reviewPolicy + "'",
    ),
  )
})
test('A11 the share card names the shelf, persona and worst offenders, with an optional photo', () => {
  const card = vm.runInNewContext(readFileSync('public/ui/share-card.js', 'utf8') + ';SlopCard')
  const book = { width: 160, height: 200 }
  const ids = Array.from({ length: 9 }, (_, i) => String(i))
  const ops = []
  const canvas = new Proxy(
    { getImageData: () => ({ data: new Uint8Array(4) }), measureText: () => ({ width: 50 }) },
    { get: (o, k) => o[k] || ((...args) => ops.push([k, ...args])) },
  )
  card.draw(canvas, {
    total: 49,
    denom: 49,
    withCovers: true,
    ids,
    images: Object.fromEntries(ids.map((id) => [id, book])),
  })
  const labels = ops.filter((x) => x[0] === 'fillText').map((x) => x[1])
  for (const expected of [
    'My kid’s bookshelf is',
    '18.4%',
    'slop',
    'The Slop Tourist',
    'Worst offenders',
    '9 of 49 books',
  ])
    assert(labels.includes(expected))
  assert.doesNotMatch(labels.join(' '), /flagged|assessed|slop or not/i)
  assert.equal(ops.filter((x) => x[0] === 'drawImage').length, 5)
  assert.equal(card.arrange([]).length, 0)
})
test('A11 only slop titles get rows with review sources and a replacement', () => {
  const state = {
    hosted: true,
    readOnly: true,
    owner: 'sample',
    books: [
      { id: 'a', title: 'Offender' },
      { id: 'b', title: 'Good' },
      { id: 'c', title: 'Close' },
      { id: 'd', title: 'Skipped' },
    ],
  }
  const reviewData = {
    a: {
      verdict: 'flag',
      finding: 'formulaic',
      scope: 'work',
      reason: 'private description',
      editionEvidence: 'internal evidence',
      source: 'https://example.org/',
      alternativeId: 'alt',
    },
    b: { verdict: 'pass' },
    c: { verdict: 'close' },
    d: { verdict: 'unscored' },
  }
  const html = vm.runInNewContext(
    readFileSync('public/ui/review.js', 'utf8') + ";flags().map(note).join('')",
    {
      state,
      reviewData,
      actions: {},
      esc: String,
      ico: () => '',
      pickBy: () => ({ title: 'Better choice' }),
      rows: ([b]) => b.title,
      source: (_, label) => label,
    },
  )
  assert.equal(html.match(/<details>/g).length, 1)
  for (const label of ['Review source', 'Offender', 'Try this instead', 'Better choice'])
    assert(html.includes(label))
  assert.doesNotMatch(
    html,
    /Good|Close|Skipped|description|evidence|formulaic|review scope|flagged|work review/i,
  )
})

test('The last content step publishes a scan without a browser or a final poll', async (t) => {
  const c = context(t)
  const { id } = await start(c, ['first'])
  await step(c)
  assert.equal((await read(c)).job.id, id)
  await Promise.all([step(c), step(c)])
  const after = await read(c)
  assert.equal(after.job, undefined)
  assert.equal(after.books.length, 1)
  assert.equal(after.imports[0].id, id)
  assert.equal(after.imports[0].calls.length, 2)
  assert.equal(remaining(after), 2)
  await run(c)
  assert.deepEqual(await read(c), after)
})

test('A second family reuses the public author and image after the local cache is reopened', async (t) => {
  const { lookup } = await import('../server/library.mjs')
  const dir = mkdtempSync(join(tmpdir(), 'shelf-reference-'))
  let store = disk(dir),
    requests = 0
  t.after(() => {
    store.close()
    rmSync(dir, { recursive: true, force: true })
  })
  const bytes = await sharp({ create: { width: 200, height: 280, channels: 3, background: 'red' } })
    .jpeg()
    .toBuffer()
  const send = async (url) => {
    requests++
    assert(!url.includes('private'))
    if (url.startsWith('https://openlibrary.org/search.json?'))
      return Response.json({
        docs: [
          {
            key: '/works/OL12W',
            title: 'Sample Title!',
            author_name: ['First Author'],
            cover_i: 345,
          },
        ],
      })
    assert(url.startsWith('https://covers.openlibrary.org/b/id/345-'))
    return new Response(bytes, { headers: { 'Content-Type': 'image/jpeg' } })
  }
  const a = await lookup(
    [{ id: 'first', title: 'Sample title', visible: 'private', summary: 'private' }],
    store,
    { send },
  )
  assert.equal(a.first.creator, 'First Author')
  assert.equal(a.first.title, 'Sample Title!')
  assert.equal(requests, 2)
  store.close()
  store = disk(dir)
  const b = await lookup(
    [{ id: 'second', title: 'SAMPLE TITLE', creator: 'First Author' }],
    store,
    { send },
  )
  assert.deepEqual(b.second, a.first)
  assert((await store.jacket(b.second.jacketKey)).length > 500)
  assert.equal(requests, 2)
  const c = await lookup(
    [{ id: 'third', title: 'Sample title', creator: 'Different Author' }],
    store,
    { send },
  )
  assert.equal(c.third, undefined)
  assert.equal(requests, 3)
})
test('New scans enrich accepted works and uncertain options without an extra model call', async (t) => {
  const c = context(t)
  const calls = []
  c.provider = async (task) => {
    calls.push(task.stage)
    if (task.stage === 'scan')
      return {
        data: scan(
          item('Go Dog Go', ''),
          item('Good Dog Carl', '', { visible: 'Good D…', certain: false }),
        ),
      }
    assert.equal(task.books[0].creator, 'P. D. Eastman')
    return provider(task)
  }
  c.lookup = async (list) =>
    Object.fromEntries(
      list.map((b) => [
        b.id,
        b.title === 'Go Dog Go'
          ? { title: 'Go, Dog. Go!', creator: 'P. D. Eastman', jacketKey: 'f'.repeat(64) }
          : { title: 'Good Dog, Carl', creator: 'Alexandra Day', jacketKey: 'b'.repeat(64) },
      ]),
    )
  await start(c, ['photo'])
  await run(c, 2000)
  const s = await read(c)
  assert.equal(s.books.length, 1)
  assert.equal(s.books[0].title, 'Go, Dog. Go!')
  assert.equal(s.observations.find((o) => o.status === 'look').options[0].creator, 'Alexandra Day')
  assert.deepEqual(calls, ['scan', 'scan', 'content'])
  assert.equal(remaining(s), 2)
  assert.equal(s.imports[0].calls.length, 3)
})
test('Saving a correction retains artwork until the parent asks for a refresh', async (t) => {
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  const b = book(state, 'Original', 'Waves')
  b.jacketKey = 'a'.repeat(64)
  await c.store.save(c.owner, version, state)
  const post = (name, body) =>
    handle(
      new Request('https://app.test/api/' + name, {
        method: 'POST',
        headers: { origin: 'https://app.test', 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      c,
    )
  let lookups = 0
  c.lookup = async (items) => {
    lookups++
    assert.equal(items[0].title, 'Corrected')
    assert.equal(items[0].creator, 'An Author')
    return lookups === 1 ? {} : { match: { jacketKey: 'b'.repeat(64) } }
  }
  const change = (value) => post('edit', { id: b.observations[0], value })
  assert.equal((await change({ title: 'Corrected', creator: 'An Author' })).status, 200)
  await run(c, 2000)
  const updated = (await read(c)).books[0]
  assert.equal(updated.id, b.id)
  assert.equal(updated.jacketKey, b.jacketKey)
  assert.equal(updated.creator, 'An Author')
  assert.equal(lookups, 0)
  assert.equal((await (await post('refresh-cover', { id: b.id })).json()).found, false)
  assert.equal((await read(c)).books[0].jacketKey, b.jacketKey)
  await change({ title: 'Corrected', creator: 'An Author', refreshCover: true })
  await run(c, 2000)
  assert.equal((await read(c)).books[0].jacketKey, 'b'.repeat(64))
  assert.equal(lookups, 2)
  await change({ skip: true })
  await run(c, 2000)
  assert.equal((await read(c)).books.length, 0)
  assert.equal(remaining(await read(c)), 3)
  assert.doesNotMatch(readFileSync('public/ui/map.js', 'utf8'), /api\/region|photoURL/)
})

test('A complete match leads the suggestions and confirming it does not add a second copy', async () => {
  const { candidates } = await import('../server/library.mjs')
  const state = newState()
  addReadings(state, [item('Go, Dog. Go!', 'P. D. Eastman')], 'photo1', 'first')
  const existing = state.books[0]
  existing.jacketKey = 'c'.repeat(64)
  addReadings(
    state,
    [
      item('Go, Dog', '', {
        certain: false,
        alternatives: [{ title: 'Go, Dog. Go!', creator: '' }],
      }),
    ],
    'photo2',
    'second',
  )
  candidates(state)
  const sighting = state.observations[1]
  const suggestion = sighting.options[0]
  assert.equal(suggestion.title, 'Go, Dog. Go!')
  assert.equal(suggestion.creator, 'P. D. Eastman')
  assert.equal(suggestion.jacketKey, existing.jacketKey)
  assert.equal(sighting.status, 'look')
  correct(state, sighting.id, suggestion)
  assert.equal(state.books.length, 1)
  assert.equal(sighting.book, existing.id)
  assert.equal(existing.observations.length, 2)
  assert.equal(changes(state, 'second').added.length, 0)
})

test('A11 migrate low-confidence accusations without photos, model calls or changing the denominator', async (t) => {
  const { currentReviews } = await import('../server/meter.mjs')
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  const titles = [
    'Bruno Munari’s Zoo',
    'The Christmas Cat',
    'Richard Scarry’s Cars',
    'I Am a Bunny',
    'Say Goodnight',
    'A new book',
  ]
  for (const title of titles) {
    const b = book(state, title, 'Test')
    state.reviews[b.id] = {
      id: b.id,
      policy: 'reread-v2',
      verdict: 'flag',
      severity: 2,
      finding: 'generic',
      basis: 'notes',
      workConfirmed: true,
      reason: 'A familiar idea',
      editionEvidence: 'A familiar sequence',
      alternativeId: 'old',
    }
  }
  const original = structuredClone(state)
  const current = currentReviews(state)
  assert.equal(Object.keys(current).length, titles.length)
  assert(
    Object.values(current).every(
      (r) => r.verdict === 'pass' && r.severity === 0 && !r.alternativeId,
    ),
  )
  assert.deepEqual(state, original)
  assert.deepEqual(currentReviews({ ...state, reviews: current }), current)
  await c.store.save(c.owner, version, state)
  const response = await handle(new Request('https://app.test/api/reviews'), c)
  assert.deepEqual((await response.json()).reviews, current)
  let called = 0
  c.provider = async () => {
    called++
    throw Error('unexpected')
  }
  const start = await c.store.read(c.owner)
  newJob(start.state, { id: randomUUID(), kind: 'review' }, true)
  assert(await c.store.save(c.owner, start.version, start.state))
  await run(c, 1500)
  const done = await read(c)
  assert.equal(called, 0)
  assert.deepEqual(done.reviews, current)
  assert.deepEqual(graph(done), graph(original))
  assert.equal(remaining(done), 3)
})
test('A11 only exact operator decisions can settle a new review without an API call', async (t) => {
  const { referenceKey, currentReviews } = await import('../server/meter.mjs')
  const { catalog } = await import('../server/books.mjs')
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  const a = book(state, 'A simple pleasure', 'Books')
  const b = book(state, 'Unrelated Gift Book', 'Toys')
  const refs = new Map([
    [referenceKey(a), { verdict: 'pass' }],
    [referenceKey(b), { verdict: 'flag', severity: 3, alternative_id: catalog[0].id }],
  ])
  assert.equal(referenceKey({ ...a, creator: '' }), undefined)
  assert.equal(referenceKey({ ...a, edition: 'retold for babies' }), undefined)
  assert.notEqual(referenceKey({ ...a, creator: 'Other Writer' }), referenceKey(a))
  assert.notEqual(referenceKey({ ...a, title: a.title + ': Christmas' }), referenceKey(a))
  assert.equal(referenceKey({ ...a, title: 'A Simple Pleasure!' }), referenceKey(a))
  assert.deepEqual(currentReviews(state, refs), {})
  const existing = { ...state, reviews: { [b.id]: { verdict: 'pass', policy: 'reread-v2' } } }
  assert.equal(currentReviews(existing, refs)[b.id].verdict, 'pass')
  const bad = new Map([
    [referenceKey(a), { verdict: 'flag', severity: 3, alternative_id: 'invalid' }],
  ])
  assert(!currentReviews(state, bad, true)[a.id])
  let requests = 0,
    paid = 0
  c.store.meterReferences = async (keys) => {
    requests++
    assert.deepEqual(keys, [...refs.keys()])
    return refs
  }
  c.store.reserve = async () => {
    paid++
  }
  newJob(state, { id: randomUUID(), kind: 'review' }, true)
  assert(await c.store.save(c.owner, version, state))
  await run(c, 1500)
  const done = await read(c)
  assert.equal(requests, 1)
  assert.equal(paid, 0)
  assert.equal(done.reviews[a.id].verdict, 'pass')
  assert.equal(done.reviews[b.id].verdict, 'flag')
  assert.equal(done.reviews[b.id].alternativeId, catalog[0].id)
  assert.equal(done.imports.at(-1).calls.length, 0)
  assert.equal(remaining(done), 3)
})

async function uncertainShelf(t, n = 5) {
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  state.profile = { name: 'Shelf', years: null, months: null }
  addReadings(
    state,
    Array.from({ length: n }, (_, i) =>
      item('Pending book ' + (i + 1), 'Autumn Author', { certain: false }),
    ),
    randomUUID(),
    randomUUID(),
  )
  state.observations[0].options[0].jacketKey = 'f'.repeat(64)
  assert(await c.store.save(c.owner, version, state))
  const match = async (i, extra = {}) => {
    const o = state.observations[i]
    const body = { id: o.id, value: { ...o.options[0], ...extra } }
    const res = await handle(
      new Request('https://app.test/api/match', {
        method: 'POST',
        headers: { origin: 'https://app.test', 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      c,
    )
    return { status: res.status, ...(await res.json()) }
  }
  return { c, match }
}
test('Several quick matches join one mapping job and cannot duplicate or delete a saved book', async (t) => {
  const { c, match } = await uncertainShelf(t, 8)
  const results = await Promise.all([
    match(0),
    match(1),
    match(2),
    match(3),
    match(4),
    match(5),
    match(6, { skip: true }),
    match(0),
  ])
  assert(results.every((x) => x.status === 200))
  assert.equal(results.filter((x) => x.added).length, 6)
  assert.equal((await match(0, { skip: true })).status, 409)
  const duplicate = await match(7, { title: 'Pending book 1' })
  assert.equal(duplicate.added, false)
  const s = await read(c)
  assert.equal(s.books.length, 6)
  assert.equal(s.job.total, 6)
  assert.equal(s.job.pending.length, 6)
  assert.equal(s.observations.filter((o) => o.status === 'look').length, 0)
  assert.equal(s.books.find((b) => b.title === 'Pending book 1').jacketKey, 'f'.repeat(64))
  const calls = []
  c.provider = async (task) => {
    calls.push(task.books.length)
    return provider(task)
  }
  await run(c, 2000)
  const done = await read(c)
  assert.deepEqual(calls, [5, 1])
  assert(!done.job)
  assert.equal(done.books.length, 6)
  assert(done.books.every((b) => b.content.known))
  assert.equal(remaining(done), 3)
  assert.equal(done.imports.length, 1)
})
test('Taps while a worker is mapping survive a restart and never replay a paid call', async (t) => {
  const { c, match } = await uncertainShelf(t)
  await match(0)
  const calls = []
  let held = 0
  c.store.reserve = async () => held++
  c.provider = async (task) => {
    calls.push(task.books.map((b) => b.title))
    if (calls.length === 1) {
      await Promise.all([
        match(1),
        match(2, { title: 'Edited book', creator: 'Writer' }),
        match(3, { skip: true }),
      ])
      const inFlight = await read(c)
      assert.equal(inFlight.books.length, 3)
      assert.equal(inFlight.job.pending.length, 3)
      assert.equal(inFlight.job.total, 3)
      assert.equal(inFlight.job.calls.length, 1)
      assert.equal(await step(c), false)
    }
    return provider(task)
  }
  assert.equal(await step(c), true)
  const partial = await read(c)
  assert.equal(partial.books.length, 3)
  assert.equal(partial.job.pending.length, 2)
  assert.equal(partial.job.total, 3)
  assert(partial.books[0].content.known)
  assert.equal(partial.observations[3].status, 'skipped')
  await run({ ...c }, 2000)
  const done = await read(c)
  assert.equal(held, 2)
  assert.equal(done.books.length, 3)
  assert.equal(done.books.find((b) => b.title === 'Edited book').creator, 'Writer')
  assert.equal(done.imports[0].calls.length, 2)
  assert.equal(new Set(calls.flat()).size, 3)
  assert.equal(calls.flat().length, 3)
  assert.equal(done.observations.filter((o) => o.status === 'look').length, 1)
  assert(!done.job)
  assert.equal(remaining(done), 3)
})
test('A failed mapping call does not discard a confirmed book or later decisions', async (t) => {
  const { c, match } = await uncertainShelf(t)
  await match(0)
  c.provider = async () => {
    await match(1)
    throw Error('rate')
  }
  await run(c, 2000)
  const { state, version } = await c.store.read(c.owner)
  assert.equal(state.books.length, 2)
  assert.equal(state.job.paused, 'rate')
  assert.equal(state.job.pending.length, 2)
  resolvePause(state, 'retry')
  await c.store.save(c.owner, version, state)
  await run({ ...c, provider }, 2000)
  assert((await read(c)).books.every((b) => b.content?.known))
  assert.equal((await match(2, { skip: true })).job, null)
  assert.equal((await match(2, { skip: true })).status, 200)
  assert.equal((await match(2)).status, 409)
  assert.equal((await read(c)).books.length, 2)
})
test('Progress never shows missing numbers, and uses real counters when they arrive', () => {
  const js = readFileSync('public/ui/app.js', 'utf8')
  const fn = js.slice(js.indexOf('function progressText()'), js.indexOf('const progressBlock'))
  const render = (job) =>
    vm.runInNewContext(fn + ';progressText()', { state: { hosted: true, job }, esc: String })
  for (const job of [
    { stage: 'prepare', kind: 'edit' },
    { stage: 'prepare', kind: 'review' },
    { stage: 'content' },
    { stage: 'scan', total: 0, index: 0 },
    { stage: 'review', workTotal: 3 },
    { stage: 'covers', workTotal: 1, workLeft: 3 },
  ]) {
    const html = render(job)
    assert.doesNotMatch(html, /undefined|NaN|null| of |value=/)
    assert.match(html, /<progress/)
  }
  assert.match(render({ stage: 'content', workTotal: 3, workLeft: 3 }), /Mapping books · 0 of 3/)
  assert.match(render({ stage: 'content', workTotal: 3, workLeft: 2 }), /Mapping books · 1 of 3/)
  assert.match(render({ stage: 'content', workTotal: 3, workLeft: 0 }), /Saving your results/)
  assert.match(render({ stage: 'scan', index: 0, total: 1 }), /Reading photo 1 of 1/)
})

test('Only the owner can inspect a pending or skipped spine from a retained shelf photo', async (t) => {
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  const photo = 'a'.repeat(64)
  const bytes = await sharp({
    create: { width: 1000, height: 800, channels: 3, background: 'red' },
  })
    .jpeg()
    .toBuffer()
  await c.store.put(c.owner, photo, bytes)
  state.photos.push({ id: photo, batch: 'b' })
  addReadings(
    state,
    [
      item('', 'Dr. Seuss', { certain: false, region: [205, 452, 254, 716], visible: 'Dr. Seuss' }),
      item('No location', 'Reader', { certain: false }),
      item('No saved photo', 'Reader', { certain: false, region: [1, 0, 30, 200] }),
      item('A familiar book', 'Writer', { region: [0, 0, 1000, 1000] }),
      item('Near the edge', 'Writer', { region: [943, 900, 1000, 1000], certain: false }),
    ],
    photo,
    'b',
  )
  const [unknown, unclear, deleted, accepted, edge] = state.observations
  deleted.photo = null
  assert(await c.store.save(c.owner, version, state))
  const get = (o, params = '', who = c) =>
    handle(new Request('https://app.test/api/clue?id=' + o.id + params), who)
  const size = async (o) => sharp(Buffer.from(await (await get(o)).arrayBuffer())).metadata()
  const res = await get(unknown)
  assert.equal(res.status, 200)
  assert.match(res.headers.get('cache-control'), /private, no-store/)
  const cropped = await size(unknown)
  assert(cropped.width > 49 && cropped.width < 155)
  assert(cropped.height > 212 && cropped.height < 340)
  assert.equal((await size(unclear)).width, 1000)
  assert((await size(edge)).width < 100)
  assert.equal((await get(accepted)).status, 404)
  assert.equal((await get(deleted)).status, 404)
  assert.equal((await get(unknown, '&owner=' + c.owner, { ...c, admin: true })).status, 403)
  assert.equal((await get(unknown, '&full=1', { ...c, owner: randomUUID() })).status, 404)
  assert.deepEqual(Buffer.from(await (await get(unknown, '&full=1')).arrayBuffer()), bytes)
  const post = (path, body) =>
    handle(
      new Request('https://app.test/api/' + path, {
        method: 'POST',
        headers: { origin: 'https://app.test', 'content-type': 'application/json' },
        body: JSON.stringify(body),
      }),
      c,
    )
  assert.equal((await post('match', { id: unknown.id, value: { skip: true } })).status, 200)
  assert.equal((await get(unknown)).status, 200)
  assert.equal((await post('delete-photo', { id: photo })).status, 200)
  assert.equal((await get(unknown)).status, 404)
  assert.equal((await get(unknown, '&full=1')).status, 404)
})
test('An unidentified legacy skip can be revisited explicitly without restoring removed books or using a scan', async (t) => {
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  addReadings(
    state,
    [item('', 'Dr. Seuss', { certain: false, visible: 'Dr. Seuss' }), item('Keep it removed')],
    'photo',
    'batch',
  )
  const [o, owned] = state.observations
  correct(state, o.id, { skip: true })
  delete o.skippedInReview
  correct(state, owned.id, { skip: true })
  assert(await c.store.save(c.owner, version, state))
  const snapshot = async () => (await handle(new Request('https://app.test/api/state'), c)).json()
  const before = await snapshot()
  assert.equal(before.observations.length, 0)
  assert.equal(before.skipped.length, 1)
  assert.equal(before.skipped[0].reading.creator, 'Dr. Seuss')
  const submit = (id, revisit) =>
    handle(
      new Request('https://app.test/api/match', {
        method: 'POST',
        headers: { origin: 'https://app.test', 'content-type': 'application/json' },
        body: JSON.stringify({
          id,
          revisit,
          value: { title: 'A newly identified title', creator: 'Dr. Seuss' },
        }),
      }),
      c,
    )
  assert.equal((await submit(owned.id, true)).status, 409)
  assert.equal((await submit(o.id, false)).status, 409)
  assert.equal((await submit(o.id, true)).status, 200)
  assert.equal((await submit(o.id, true)).status, 200)
  await run(c, 1000)
  const after = await snapshot()
  assert.equal(after.skipped.length, 0)
  assert.equal(after.books.length, 1)
  assert.equal(after.remaining, 3)
  assert.equal(after.books[0].creator, 'Dr. Seuss')
  assert(!after.books[0].jacketKey)
})

test('A08 named caterpillars stay distinct across books and share an animal topic', () => {
  const s = newState()
  const hungry = 'The Very Hungry Caterpillar'
  const titles = [
    hungry,
    hungry + ' Eats Breakfast',
    hungry + '’s First Fall',
    'Love from ' + hungry,
  ]
  s.books = titles.map((title, i) => ({
    id: 'work' + i,
    title,
    creator: i === 1 ? 'World of Eric Carle' : 'Eric Carle',
    added: 'one',
  }))
  s.books[0].content = {
    known: true,
    topics: [
      {
        ...topic('Caterpillar', 'Animals', 'Insects'),
        icon: 'caterpillar',
        evidence: 'A caterpillar hatches.',
      },
    ],
  }
  s.books.push({
    id: 'alice',
    title: 'Alice in Wonderland',
    creator: 'J. Adams',
    content: {
      known: true,
      topics: [
        {
          ...topic('Blue Caterpillar', 'Characters', ''),
          icon: 'caterpillar',
          evidence: 'A blue caterpillar illustrates a color.',
        },
        {
          ...topic('Colors', 'Visual concepts', ''),
          evidence: 'The colors of the characters are named.',
        },
      ],
    },
  })
  const before = structuredClone(s)
  const map = graph(s)
  assert.deepEqual(s, before)
  const byLabel = (label) => map.nodes.find((n) => n.label === label)
  const group = byLabel('Characters'),
    protagonist = byLabel(hungry),
    blue = byLabel('Blue Caterpillar'),
    species = byLabel('Caterpillars')
  assert.equal(group.neighbors[0], protagonist.id)
  assert.deepEqual(protagonist.books, ['work0', 'work1', 'work2', 'work3'])
  assert.deepEqual(blue.books, ['alice'])
  assert.equal(species.books.length, 5)
  assert.deepEqual(
    species.path.map((id) => map.nodes.find((n) => n.id === id).label),
    ['Animals', 'Insects', 'Caterpillars'],
  )
  assert(species.neighbors.includes(blue.id) && species.neighbors.includes(protagonist.id))
  assert(!group.neighbors.includes(byLabel('Breakfast').id))
  assert(!protagonist.neighbors.includes(blue.id))
  assert.deepEqual(byLabel('Autumn').books, ['work2'])
  assert.deepEqual(byLabel('Breakfast').books, ['work1'])
  assert(protagonist.support.every((item) => item.source.startsWith('https://')))
  const art = vm.runInNewContext(readFileSync('public/map/hex-art.js', 'utf8') + ';hexArt')
  assert.equal(new Set([blue, protagonist, species].map((n) => art(n.icon))).size, 3)
  s.books.reverse()
  assert.equal(graph(s).nodes.find((n) => n.label === hungry).id, protagonist.id)
  s.books = s.books.filter((b) => b.id !== 'work1')
  assert(!graph(s).nodes.some((n) => n.label === 'Breakfast'))
  s.books = [{ id: 'unknown', title: hungry, creator: 'Someone Else' }]
  assert.equal(graph(s).nodes.length, 0)
})

test('A08 series links need supporting evidence in each work and stay on this shelf', () => {
  const s = newState()
  const character = 'Professor Pearl'
  s.books = [
    {
      id: 'first',
      title: 'Meet Professor Pearl',
      creator: 'Example',
      content: {
        known: true,
        topics: [
          {
            ...topic(character, 'Story characters', ''),
            icon: 'owl',
            meaning: 'A talking owl',
            evidence: 'The owl teaches a class.',
          },
          {
            ...topic('Flight', 'Actions', ''),
            related: ['Missing topic'],
            evidence: 'The owl flies to school.',
          },
        ],
      },
    },
    {
      id: 'second',
      title: 'Professor Pearl at Sea',
      creator: 'Example',
      content: {
        known: true,
        summary: 'Professor Pearl travels by ship.',
        topics: [topic('Ships', 'Transportation', '')],
      },
    },
    {
      id: 'third',
      title: 'Professor Pearl at Home',
      creator: 'Example',
      content: { known: false, summary: '', topics: [] },
    },
    {
      id: 'different',
      title: 'Professor Pearl',
      creator: 'Unrelated',
      content: { known: true, summary: 'Professor Pearl solves a mystery.', topics: [] },
    },
  ]
  const g = graph(s)
  const n = g.nodes.find((n) => n.label === character)
  assert.deepEqual(n.books, ['first', 'second'])
  assert.equal(
    n.support.find((x) => x.book === 'second').evidence,
    'Professor Pearl travels by ship.',
  )
  assert(!g.nodes.some((n) => n.label === 'Missing topic'))
  assert.deepEqual(g.nodes.find((n) => n.label === 'Owls').books, ['first'])
  assert.deepEqual(g.nodes.find((n) => n.label === 'Flight').books, ['first'])
  s.books.shift()
  assert(!graph(s).nodes.some((n) => n.label === character))
})

test('A08 a character and an animal with the same name can coexist', () => {
  const s = newState()
  const fox = book(s, 'Fox in Socks', 'Fox')
  fox.content.topics = [
    { ...topic('Fox', 'Characters', ''), icon: 'fox', evidence: 'Fox challenges Knox.' },
  ]
  const animal = book(s, 'In the forest', 'Foxes')
  animal.content.topics = [
    { ...topic('Foxes', 'Animals', ''), icon: 'fox', evidence: 'Foxes live here.' },
  ]
  const map = graph(s)
  const character = map.nodes.find((n) => n.label === 'Fox')
  const species = map.nodes.find((n) => n.label === 'Foxes')
  assert.notEqual(character.id, species.id)
  assert.deepEqual(character.books, [fox.id])
  assert.deepEqual(species.books, [fox.id, animal.id])
  assert(character.neighbors.includes(species.id))
})

test('A08 current changes and new content requests use the same shelf vocabulary', async (t) => {
  const c = context(t)
  const { state: s, version } = await c.store.read(c.owner)
  const hero = book(s, 'Felicity and the Fountain', 'Felicity', 'prior')
  hero.content.topics = [
    { ...topic('Felicity', 'Characters', ''), evidence: 'Felicity finds a fountain.' },
  ]
  s.last = { batch: 'prior', added: [hero.id], nodes: [{ id: 'old' }] }
  assert(await c.store.save(c.owner, version, s))
  const res = await handle(new Request('https://app.test/api/state'), c)
  const view = await res.json()
  assert.deepEqual(view.last, changes(s, 'prior'))
  assert(view.last.nodes.every((n) => view.map.nodes.some((k) => k.id === n.id)))
  let hints
  c.provider = async (task) => {
    if (task.stage === 'content') hints = task.characters
    return provider(task)
  }
  await start(c, ['p'])
  await run(c, 2000)
  assert.deepEqual(hints, ['Felicity'])
  const saved = await read(c)
  assert.equal(saved.imports.at(-1).calls.length, 2)
  assert.equal(graph(saved).nodes.find((n) => n.label === 'Felicity').books.length, 1)
})

import { queueMissing, progress } from '../server/jobs.mjs'
import { checkResearch } from '../server/research.mjs'
const noTopics = { known: false, topics: [], summary: '', craft: [] }
const link = 'https://library.example.org/works/sea'
const investigation = (b) => ({
  id: b.id,
  basis: 'source',
  summary: 'A jellyfish at sea.',
  source: link,
  topics: [topic('Jellyfish')],
})

test('Unknowns, missing entries and empty evidence get individual research before import completes', async (t) => {
  const c = context(t)
  const calls = []
  c.provider = async (task) => {
    calls.push(task.stage)
    if (task.stage === 'scan')
      return {
        data: scan(...['First', 'Second', 'Third', 'Fourth'].map((x) => item('Splash ' + x))),
      }
    if (task.stage === 'content') {
      const [a, b, d] = task.books
      return {
        data: {
          entries: [
            content(a.id),
            { id: b.id, ...noTopics },
            { ...content(d.id), topics: [{ ...topic('Ocean'), evidence: '  ' }] },
          ],
        },
      }
    }
    assert.equal(task.stage, 'research')
    assert.equal(task.books.length, 1)
    assert.equal(task.groups, undefined)
    assert.equal(task.photo, undefined)
    return { data: { entries: [investigation(task.books[0])] } }
  }
  await start(c, ['photo'])
  await step(c)
  await step(c)
  let s = await read(c)
  assert.equal(progress(s.job).workLeft, 3)
  assert.equal(s.ledger.length, 0)
  await run(c, 3000)
  s = await read(c)
  assert.deepEqual(calls, ['scan', 'content', 'research', 'research', 'research'])
  assert.equal(s.job, undefined)
  assert.equal(remaining(s), 2)
  const map = graph(s)
  assert.equal(new Set(map.nodes.flatMap((n) => n.books)).size, 4)
  assert.equal(
    map.nodes.find((n) => n.label === 'Jellyfish').support.filter((x) => x.source === link).length,
    3,
  )
  assert.equal(queueMissing(s, true), false)
})

test('A legacy empty result gets a one-time map repair without touching Slop or Not, photos or upload credits', async (t) => {
  const c = context(t)
  const { state: s, version: v } = await c.store.read(c.owner)
  const b = book(s, 'Blue Sea', 'Sea')
  b.content = noTopics
  const scored = book(s, 'Blue Skies', 'Skies')
  s.reviews = {
    [b.id]: { verdict: 'flag', policy: 'gentle-v3' },
    [scored.id]: { verdict: 'pass', policy: 'gentle-v3' },
  }
  assert(queueMissing(s, true))
  assert(!queueMissing(s, true))
  await c.store.save(c.owner, v, s)
  const reserved = []
  c.store.reserve = async (id, stage) => reserved.push(stage)
  c.provider = async (task) => {
    assert.equal(task.books[0].id, b.id)
    return { data: { entries: task.books.map(investigation) } }
  }
  await run(c, 3000)
  const next = await read(c)
  assert.deepEqual(reserved, ['research'])
  assert.deepEqual(next.reviews, s.reviews)
  assert.deepEqual(next.ledger, s.ledger)
  assert.deepEqual(next.photos, s.photos)
  assert.deepEqual(next.books[0].content, s.books[0].content)
  assert.deepEqual(next.books[1], JSON.parse(JSON.stringify(scored)))
  assert(!queueMissing(next, true))
  assert(graph(next).nodes.some((n) => n.label === 'Jellyfish'))
})

test('Research requires a returned page for the right work, charges the search and rejects unrelated plots', async () => {
  const b = { title: 'The Sea', creator: 'T. West', id: 'fiction', isbn: '' }
  const entry = {
    ...investigation(b),
    sourceTitle: b.title,
    sourceCreator: b.creator,
    subject: { label: 'Sea', phrase: 'Sea', group: 'Nature', icon: 'ocean' },
  }
  delete entry.basis
  const calls = [{ type: 'web_search_call', action: { sources: [{ url: link }] } }]
  const provider = createProvider(
    () => 'test',
    async (url, opts) => {
      const req = JSON.parse(opts.body)
      assert.equal(req.tools[0].type, 'web_search')
      assert.equal(req.tool_choice, 'required')
      assert.equal(req.max_tool_calls, 1)
      return Response.json({
        status: 'completed',
        usage: { input_tokens: 100, output_tokens: 100 },
        output: [
          ...calls,
          { content: [{ type: 'output_text', text: JSON.stringify({ entries: [entry] }) }] },
        ],
      })
    },
  )
  const result = await provider({ stage: 'research', books: [b] })
  assert.equal(result.data.entries[0].basis, 'source')
  assert.equal(result.usage.searches, 1)
  assert(Math.abs(result.usage.usd - 0.0106) < 1e-8)
  for (const change of [
    { sourceTitle: 'Moon' },
    { sourceCreator: 'Wrong Author' },
    { source: link + '?id=2' },
    { source: 'https://127.0.0.1/sea' },
  ]) {
    const out = checkResearch({ entries: [{ ...entry, ...change }] }, b, calls).entries[0]
    assert.equal(out.basis, 'title')
    assert.equal(out.topics[0].label, 'Sea')
    assert.equal(out.source, undefined)
    assert(!JSON.stringify(out).includes('Jellyfish'))
  }
  assert.equal(
    checkResearch({ entries: [entry] }, { ...b, creator: '' }, calls).entries[0].basis,
    'title',
  )
  assert.equal(
    checkResearch(
      { entries: [{ ...entry, subject: { ...entry.subject, label: 'Dragons' }, source: '' }] },
      b,
      calls,
    ).entries[0].basis,
    'unresolved',
  )
})

test('Correcting title or author replaces old map links and runs research under the new identity', async (t) => {
  const c = context(t)
  const { state: s, version: v } = await c.store.read(c.owner)
  const b = book(s, 'Shore', 'Beaches')
  b.research = investigation(b)
  const other = book(s, 'Snow', 'Snow')
  const oldReview = (s.reviews[other.id] = { verdict: 'pass', policy: 'gentle-v3' })
  s.reviews[b.id] = { verdict: 'pass', policy: 'gentle-v3' }
  await c.store.save(c.owner, v, s)
  const attempts = []
  c.provider = async (task) => {
    const q = task.books[0]
    attempts.push([task.stage, q.title, q.creator])
    return {
      data: {
        entries: [
          task.stage === 'content'
            ? { ...noTopics, id: q.id }
            : { ...investigation(q), topics: [topic(q.creator)] },
        ],
      },
    }
  }
  for (const [title, creator] of [
    ['Field', 'A. Writer'],
    ['Field', 'B. Writer'],
  ]) {
    const res = await handle(
      new Request('https://app.test/api/edit', {
        method: 'POST',
        headers: { origin: 'https://app.test', 'content-type': 'application/json' },
        body: JSON.stringify({ id: b.observations[0], value: { title, creator } }),
      }),
      c,
    )
    assert.equal(res.status, 200)
    await run(c, 3000)
    const next = await read(c)
    const labels = graph(next)
      .nodes.filter((n) => n.books.includes(b.id))
      .map((n) => n.label)
    assert(labels.includes(creator))
    assert(!labels.includes('Jellyfish') && !labels.includes('Beaches'))
    assert.deepEqual(next.reviews, { [other.id]: oldReview })
    assert.equal(next.books.length, 2)
    assert.equal(remaining(next), 3)
  }
  assert.deepEqual(attempts, [
    ['content', 'Field', 'A. Writer'],
    ['research', 'Field', 'A. Writer'],
    ['content', 'Field', 'B. Writer'],
    ['research', 'Field', 'B. Writer'],
  ])
})

test('A lookup can overlap another confirmation and cannot search forever or fabricate concepts', async (t) => {
  const { c, match } = await uncertainShelf(t)
  await match(0)
  let searches = 0
  c.provider = async (task) => {
    if (task.stage === 'content')
      return { data: { entries: task.books.map((b) => ({ ...noTopics, id: b.id })) } }
    if (!searches++) assert.equal((await match(1)).status, 200)
    return { data: { entries: [{ id: task.books[0].id, basis: 'unresolved', topics: [] }] } }
  }
  await run(c, 3000)
  const done = await read(c)
  assert.equal(searches, 4)
  assert.equal(done.books.length, 2)
  assert(!done.job)
  assert.equal(graph(done).nodes.length, 0)
  assert(!queueMissing(done, true))
})

test('Normal catalog formatting is allowed without mixing titles from a series', () => {
  const b = { title: 'Tales: The Sea', creator: 'Teresa A. West · Gabe East', id: 'a' }
  const entry = {
    ...investigation(b),
    sourceTitle: 'Tales: The Sea (Board Book)',
    sourceCreator: 'Teresa West, Gabe East',
    subject: { label: '', phrase: '', group: '', icon: '' },
  }
  const check = (change) =>
    checkResearch({ entries: [{ ...entry, ...change }] }, b, [
      { action: { sources: [{ url: link }] } },
    ]).entries[0].basis
  assert.equal(check({}), 'source')
  assert.equal(check({ sourceTitle: 'Tales: The Land' }), 'unresolved')
  assert.equal(check({ sourceCreator: 'Teresa Lee, Gabe East' }), 'unresolved')
})

test('A first literal subject survives an inconclusive retry and editing it triggers a fresh lookup', async (t) => {
  const { c, match } = await uncertainShelf(t)
  await match(0)
  c.provider = async (task) => {
    const b = task.books[0]
    if (task.stage === 'content') return { data: { entries: [] } }
    return {
      data: {
        entries: [
          {
            id: b.id,
            topics: b.retry ? [] : [topic('Sea')],
            basis: b.retry ? 'unresolved' : 'title',
            reason: 'no citation',
          },
        ],
      },
    }
  }
  await run(c, 2000)
  const old = await read(c)
  assert.equal(old.books[0].research.basis, 'title')
  assert(!queueMissing(old, true))
  c.provider = async (task) => ({ data: { entries: [investigation(task.books[0])] } })
  const b = old.books[0]
  newJob(
    old,
    {
      id: randomUUID(),
      kind: 'edit',
      edit: { id: b.observations[0], value: { title: b.title, creator: b.creator } },
    },
    true,
  )
  await c.store.save(c.owner, (await c.store.read(c.owner)).version, old)
  await run(c, 2000)
  const next = await read(c)
  assert.equal(next.books[0].research.basis, 'source')
  assert.equal(next.imports.at(-1).calls.length, 1)
})

test('Author hints use cached bibliographic details without automatically changing the cover', async () => {
  const { researchRecord } = await import('../server/library.mjs')
  const b = { title: 'The North Atlantic', creator: '', cover: 12 }
  const store = { references: async () => [{ title: b.title, creator: 'Anne Day', cover: 34 }] }
  const hit = await researchRecord(b, store, () => assert.fail())
  assert.equal(hit.creator, 'Anne Day')
  assert.equal(b.creator, '')
  assert.equal(b.cover, 12)
  assert.equal(
    await researchRecord({ title: 'The Atlantic…' }, store, () => assert.fail()),
    undefined,
  )
})

test('Public sources can omit the credited author’s possessive but cannot substitute a different author', () => {
  const b = { title: 'J. Reed’s River Boats', creator: 'J. Reed', id: 'a' }
  const entry = {
    ...investigation(b),
    sourceTitle: 'River Boats',
    sourceCreator: 'J. Reed',
    subject: { label: '', phrase: '', group: '', icon: '' },
  }
  const check = (change) =>
    checkResearch({ entries: [{ ...entry, ...change }] }, b, [
      { action: { sources: [{ url: link }] } },
    ]).entries[0].basis
  assert.equal(check({}), 'source')
  assert.equal(check({ sourceCreator: 'Alex Jones' }), 'unresolved')
  assert.equal(check({ sourceTitle: 'River Boats: The Sequel' }), 'unresolved')
  assert.equal(check({ topics: [{ ...topic('River'), evidence: 'N/A' }] }), 'unresolved')
})

test('A budget pause during research keeps the job recoverable and cannot charge for a second upload', async (t) => {
  const c = context(t)
  await start(c, ['one'])
  c.provider = async (task) => {
    if (task.stage === 'scan') return { data: scan(item('The Sea')) }
    return { data: { entries: task.stage === 'content' ? [] : [investigation(task.books[0])] } }
  }
  let denied = true
  c.store.reserve = async (id, stage) => {
    if (denied && stage === 'research') throw Error('budget')
  }
  await run(c, 2000)
  const { state: s, version: v } = await c.store.read(c.owner)
  assert.equal(s.job.paused, 'budget')
  assert.equal(progress(s.job).stage, 'research')
  assert.equal(s.job.pending.length, 1)
  assert.equal(remaining(s), 3)
  denied = false
  resolvePause(s, 'retry')
  await c.store.save(c.owner, v, s)
  await run(c, 2000)
  const done = await read(c)
  assert.equal(remaining(done), 2)
  assert.deepEqual(
    done.imports[0].calls.map((c) => c.stage),
    ['scan', 'content', 'research', 'research'],
  )
  assert.equal(done.books[0].research.basis, 'source')
})

const recommendationRequest = async (ctx, path, body) =>
  handle(
    new Request(
      'https://app.test/api/' + path,
      body
        ? {
            method: 'POST',
            headers: { origin: 'https://app.test', 'content-type': 'application/json' },
            body: JSON.stringify(body),
          }
        : {},
    ),
    ctx,
  )

test('Each Read next book can be owned, linked to its subjects and edited without a photograph', async () => {
  const { catalog, ownRecommendation } = await import('../server/books.mjs')
  const { gaps } = await import('../server/jobs.mjs')
  const state = newState()
  state.profile = { name: 'Reader' }
  for (const entry of catalog) {
    const { book: saved, added } = ownRecommendation(state, entry.id)
    assert(added, entry.title)
    assert.equal(saved.catalogId, entry.id)
    assert.equal(saved.title, entry.title)
    assert.equal(saved.creator, entry.creator)
    assert.equal(saved.cover, entry.cover)
    assert.equal(saved.observations.length, 1)
    assert.equal(state.observations.at(-1).book, saved.id)
    assert.equal(state.observations.at(-1).photo, null)
  }
  assert.equal(gaps(state.books).length, 0)
  const map = graph(state)
  for (const b of state.books) {
    assert(
      map.nodes.some(
        (n) =>
          n.parent && n.support.some((p) => p.book === b.id && p.evidence && p.source === b.source),
      ),
      b.title,
    )
  }
  const character = map.nodes.find((n) => n.label === 'The Very Hungry Caterpillar')
  const animal = map.nodes.find((n) => n.label === 'Caterpillars')
  const caterpillar = state.books.find((b) => b.title === 'The Very Hungry Caterpillar')
  assert(character.books.includes(caterpillar.id))
  assert(animal.books.includes(caterpillar.id))
  const peter = map.nodes.find((n) => n.label === 'Peter')
  assert.deepEqual(
    state.books.filter((b) => peter.books.includes(b.id)).map((b) => b.title),
    ['The Snowy Day', 'Whistle for Willie', 'Peter’s Chair'],
  )
  assert.equal(state.books.length, catalog.length)
  assert.equal(state.observations.length, catalog.length)
  assert.deepEqual(state.photos, [])
  assert.deepEqual(state.feedback, {})
  assert.deepEqual(state.imports, [])
  assert.equal(state.job, undefined)
})

test('Owning a suggestion is idempotent, independent of ratings and free even at the scan limit', async (t) => {
  const c = context(t)
  const { state, version } = await c.store.read(c.owner)
  state.profile = { name: 'Reader', years: null, months: null }
  const old = book(state, 'Through the Woods', 'Owls')
  state.last = changes(state, old.added)
  state.ledger = Array.from({ length: 3 }, () => ({ period: month(), debit: 1 }))
  state.reviews[old.id] = { verdict: 'pass' }
  state.feedback['OL2162545W'] = 'like'
  assert(await c.store.save(c.owner, version, state))
  const view = async () => (await recommendationRequest(c, 'state')).json()
  const before = await view()
  const entry = before.catalog.find((b) => b.title === 'Owl Moon')
  const id = entry.id
  assert(before.picks['@'].some((p) => p.id === id))
  const results = await Promise.all(
    [1, 2, 3].map(async () => {
      const r = await recommendationRequest(c, 'own', { id })
      assert.equal(r.status, 200)
      return r.json()
    }),
  )
  assert.equal(results.filter((r) => r.added).length, 1)
  assert.equal(new Set(results.map((r) => r.id)).size, 1)
  const after = await view()
  const b = after.books.find((b) => b.id === results[0].id)
  assert.equal(after.books.length, 2)
  assert.equal(after.rev, before.rev + 1)
  assert.equal(after.remaining, 0)
  assert.equal(b.summary, entry.summary)
  assert.deepEqual(after.observations, [])
  assert.deepEqual(after.skipped, [])
  assert.deepEqual(after.last.added, [old.id])
  assert.deepEqual(after.feedback, before.feedback)
  assert.equal(after.job, null)
  assert(
    !Object.values(after.picks)
      .flat()
      .some((p) => p.id === id),
  )
  const owl = after.map.nodes.find((n) => n.label === 'Owls')
  assert.deepEqual(owl.books, [old.id, b.id])
  const saved = await read(c)
  assert.deepEqual(saved.ledger, state.ledger)
  assert.deepEqual(saved.reviews, state.reviews)
  assert.deepEqual(saved.imports, state.imports)
  assert.deepEqual(saved.photos, state.photos)
  assert.equal(saved.observations.length, 2)
  assert.equal((await read({ ...c, owner: randomUUID() })).books.length, 0)
  addReadings(saved, [item(b.title, 'Jane Yolen')], randomUUID(), randomUUID())
  assert.equal(saved.books.length, 2)
  assert.equal(saved.books[1].observations.length, 2)
  assert.deepEqual(saved.books[1].research.summary, entry.summary)
})

test('Catalog additions use the owner’s records and normal correction and removal paths', async (t) => {
  const c = context(t)
  c.hosted = false
  c.connected = false
  const request = (path, body) => recommendationRequest(c, path, body)
  const id = 'OL97376W'
  assert.equal((await request('own', { id })).status, 400)
  assert.equal((await request('setup', { name: 'Reader', years: null, months: null })).status, 200)
  for (const body of [
    { id: 'fictional' },
    { id, owner: randomUUID() },
    { id, title: 'Forged' },
    { id, source: 'https://example.org' },
  ])
    assert.equal((await request('own', body)).status, 400)
  assert.equal((await read(c)).books.length, 0)
  const added = await (await request('own', { id })).json()
  assert(added.added)
  const s = await read(c)
  assert.equal(s.job, undefined)
  assert(graph(s).nodes.some((n) => n.label === 'Owls'))
  const obs = s.books[0].observations[0]
  const edit = async (value) => {
    assert.equal((await request('edit', { id: obs, value })).status, 200)
    await run(c)
    return read(c)
  }
  c.connected = true
  const changed = await edit({ title: 'A different book', creator: 'Another Writer' })
  assert.equal(changed.books[0].id, added.id)
  assert.equal(changed.books[0].title, 'A different book')
  assert(!graph(changed).nodes.some((n) => n.label === 'Owls'))
  assert(graph(changed).nodes.some((n) => n.label === 'Bioluminescence'))
  const removed = await edit({ skip: true })
  assert.equal(removed.books.length, 0)
  assert.equal(graph(removed).nodes.length, 0)
  assert.deepEqual(removed.corrections, {})
  assert.deepEqual((await (await request('state')).json()).skipped, [])
  addReadings(
    removed,
    [item('Owl Moon', 'Jane Yolen · John Schoenherr')],
    randomUUID(),
    randomUUID(),
  )
  assert.equal(removed.books[0].title, 'Owl Moon')
  assert.equal(removed.books[0].catalogId, id)
})

test('Adding during a staged scan is blocked, while live matching can safely accept a recommendation', async (t) => {
  const { c, match } = await uncertainShelf(t, 1)
  const request = () => recommendationRequest(c, 'own', { id: 'OL97376W' })
  assert.equal((await match(0)).status, 200)
  assert.equal((await request()).status, 200)
  await run(c)
  const s = await read(c)
  assert.equal(s.books.length, 2)
  assert(graph(s).nodes.find((n) => n.label === 'Owls'))
  await start(c, [randomUUID()])
  assert.equal((await request()).status, 200)
  assert.equal((await recommendationRequest(c, 'own', { id: 'OL2162545W' })).status, 409)
  assert.equal((await read(c)).books.length, 2)
})

test('Rapid reading preferences save independently and return the latest ranking in the same request', async (t) => {
  const c = context(t)
  const { state: s, version } = await c.store.read(c.owner)
  s.profile = { name: 'Reader', years: null, months: null }
  book(s, 'Snowy Walk', 'Owls')
  assert(await c.store.save(c.owner, version, s))
  const call = (id, value) => recommendationRequest(c, 'feedback', { id, value })
  const [a, b] = recommend(s, graph(s))['@']
  const responses = await Promise.all([call(a.id, 'hide'), call(b.id, 'like')])
  const results = await Promise.all(responses.map((r) => r.json()))
  assert(responses.every((r) => r.ok))
  const [older, newer] = results.sort((a, b) => a.version - b.version)
  assert(newer.version > older.version)
  const latest = await (await recommendationRequest(c, 'state')).json()
  assert.deepEqual(latest.feedback, { [a.id]: 'hide', [b.id]: 'like' })
  assert.deepEqual(newer.picks, latest.picks)
  assert.equal(newer.rev, latest.rev)
  assert(!('books' in newer || 'map' in newer || 'profile' in newer))
  assert(
    !Object.values(latest.picks)
      .flat()
      .some((p) => p.id === a.id),
  )
  assert.equal((await call(a.id, '')).status, 200)
  assert.equal((await call(b.id, '')).status, 200)
  assert.deepEqual((await read(c)).feedback, { [a.id]: '', [b.id]: '' })
  assert.equal((await call('unknown', 'hide')).status, 400)
  assert.equal((await call(a.id, 'other')).status, 400)
})

test('Preference taps dismiss immediately, preserve a newer dialog and recover from a failed save', async () => {
  const state = {
    rev: 4,
    feedback: {},
    catalog: [
      { id: 'a', title: 'First' },
      { id: 'b', title: 'Second' },
    ],
    picks: { '@': [{ id: 'a' }, { id: 'b' }] },
  }
  const pending = []
  const messages = []
  const modal = {
    open: true,
    addEventListener() {},
    querySelector() {
      return null
    },
  }
  const app = {
    state,
    actions: {},
    focusId: '@',
    noticeTimer: 0,
    modal,
    closeSheet() {
      modal.open = false
    },
    notice(msg) {
      messages.push(msg)
      app.noticeTimer++
    },
    document: { addEventListener() {} },
    page: {
      querySelector() {
        return null
      },
    },
    api: (path, body) =>
      new Promise((resolve, reject) => pending.push({ path, body, resolve, reject })),
  }
  vm.runInNewContext(readFileSync('public/ui/map.js', 'utf8') + ';this.visible=getPicks', app)
  const first = app.actions.hide('a')
  assert.equal(modal.open, false)
  assert.match(messages.at(-1), /Not for us/)
  assert.equal(app.visible()[0].id, 'b')
  await app.actions.hide('a')
  assert.equal(pending.length, 1)
  modal.open = true
  const second = app.actions.like('b')
  assert.equal(modal.open, false)
  assert.match(messages.at(-1), /More like this/)
  assert.equal(pending.length, 2)
  assert(pending.every((p) => p.path === 'feedback'))
  modal.open = true
  const latest = { '@': [{ id: 'b', rank: 110 }] }
  pending[1].resolve({ version: 6, rev: 4, picks: latest })
  await second
  pending[0].resolve({ version: 5, rev: 4, picks: { '@': [] } })
  await first
  assert.equal(state.picks, latest)
  assert.equal(modal.open, true)
  assert.deepEqual(state.feedback, { a: 'hide', b: 'like' })
  const fail = app.actions.hide('b')
  assert.equal(app.visible().length, 0)
  pending[2].reject(Error('service'))
  await fail
  assert.match(messages.at(-1), /Couldn’t save.*Second/)
  assert.equal(app.visible()[0].id, 'b')
  assert.equal(state.feedback.b, 'like')
  assert.equal(state.pendingFeedback.size, 0)
  state.readOnly = true
  await app.actions.hide('b')
  assert.equal(pending.length, 3)
})

test('Map motion follows the selected tile across a layout change, reverses on Back and respects reduced motion', () => {
  const tile = (cell, left, top, width = 100) => {
    const rect = { left, top, width, height: width * 1.14, bottom: top + width * 1.14 }
    return {
      dataset: { cell },
      getBoundingClientRect: () => rect,
      style: { setProperty() {} },
      remove() {},
      removeAttribute() {},
      querySelector: () => ({ animate() {} }),
      animate(frames, timing) {
        this.motion = { frames, timing }
      },
    }
  }
  const ring = (...children) => ({
    children,
    childElementCount: children.length,
    style: {},
    classList: { add() {} },
    querySelector: (key) => (key === '.hcCore' ? children[0] : null),
    querySelectorAll: () => children,
    getBoundingClientRect: () => children[0].getBoundingClientRect(),
    setAttribute() {},
    append() {},
    animate: () => ({}),
  })
  let board = ring(tile('@', 120, 200), tile('animals', 20, 80))
  let reduce = false
  const app = {
    actions: {},
    document: { addEventListener() {} },
    modal: { addEventListener() {} },
    page: { querySelector: (key) => (key === '.hComb' ? board : null) },
    window: { scrollTo() {} },
    innerHeight: 700,
    matchMedia: () => ({ matches: reduce }),
    getComputedStyle: () => ({ opacity: '1', fill: '#faf6eb' }),
  }
  const { mapPositions, moveMap } = vm.runInNewContext(
    readFileSync('public/ui/map.js', 'utf8') + ';({mapPositions,moveMap})',
    app,
  )
  assert.equal(mapPositions('@'), undefined)
  reduce = true
  assert.equal(mapPositions('animals'), undefined)
  reduce = false
  const start = mapPositions('animals')
  const animal = tile('animals', 120, 250, 80)
  board = ring(animal, tile('birds', 35, 170, 80), tile('cats', 200, 170, 80))
  moveMap(start)
  assert.equal(start.board.inert, true)
  assert.equal(animal.motion.frames[0].transform, 'translate(-90px, -158.6px) scale(1.25)')
  assert.equal(animal.motion.frames.at(-1).transform, 'none')
  assert(board.children[1].motion.timing.delay < board.children[2].motion.timing.delay)
  const back = mapPositions('@')
  const returned = tile('animals', 20, 80)
  board = ring(tile('@', 120, 200), returned)
  moveMap(back)
  assert.equal(returned.motion.frames[0].transform, 'translate(90px, 158.6px) scale(0.8)')
  assert.equal(returned.motion.frames.at(-1).transform, 'none')
})

test('Each branch contains just its direct children, even when books connect several families', () => {
  const s = newState()
  const owl = book(s, 'A night walk', 'Owls')
  owl.content.topics = [
    { ...topic('Owls', 'Animals', ''), related: ['Night', 'Forest'] },
    topic('Night', 'Time', ''),
    topic('Forest', 'Places', ''),
    topic('Pigeons', 'Animals', ''),
  ]
  const bugs = book(s, 'Small creatures', 'Ladybugs')
  bugs.content.topics = [topic('Ladybugs', 'Animals', ''), topic('Caterpillars', 'Animals', '')]
  const other = book(s, 'A different robin', 'Robin')
  other.content.topics = [topic('Robin', 'Characters', ''), topic('Eagles', 'Animals', 'Raptors')]
  const { nodes, roots } = graph(s)
  const find = (label) => nodes.find((n) => n.label === label)
  const labels = (ids) => ids.map((id) => nodes.find((n) => n.id === id).label)
  assert.deepEqual(labels(find('Animals').children), ['Birds', 'Insects', 'Raptors'])
  assert.deepEqual(labels(find('Birds').children), ['Owls', 'Pigeons'])
  assert.deepEqual(labels(find('Insects').children), ['Caterpillars', 'Ladybugs'])
  assert.deepEqual(labels(find('Owls').path), ['Animals', 'Birds', 'Owls'])
  assert.deepEqual(labels(find('Robin').path), ['Characters', 'Robin'])
  assert.deepEqual(find('Owls').children, [])
  assert(find('Owls').neighbors.includes(find('Night').id))
  assert.deepEqual(find('Birds').books, [owl.id])
  assert.equal(find('Animals').books.length, 3)
  const visited = new Set()
  function walk(id, path) {
    assert(!visited.has(id))
    visited.add(id)
    const n = nodes.find((item) => item.id === id)
    assert.equal(n.parent, path.at(-1) || null)
    assert.deepEqual(n.path, [...path, id])
    for (const child of n.children) walk(child, n.path)
  }
  for (const root of roots) walk(root, [])
  assert.equal(visited.size, nodes.length)
})

test('Breadcrumbs preserve every resolved ancestor when several books extend a branch', () => {
  const s = newState()
  book(s, 'One', 'Owls').content.topics = [topic('Owls', 'Animals', 'Birds')]
  book(s, 'Two', 'Barn owls').content.topics = [topic('Barn owls', 'Birds', 'Owls')]
  const { nodes } = graph(s)
  const leaf = nodes.find((n) => n.label === 'Barn owls')
  assert.deepEqual(
    leaf.path.map((id) => nodes.find((n) => n.id === id).label),
    ['Animals', 'Birds', 'Owls', 'Barn owls'],
  )
})

function ringHarness() {
  const app = {
    actions: {},
    document: { addEventListener() {} },
    modal: { addEventListener() {} },
    page: { classList: { contains: () => true } },
    state: { map: { nodes: [], roots: [] }, profile: { name: 'Sample' } },
    focusId: '@',
    history: {
      state: { inside: true },
      replaceState(value) {
        this.state = value
      },
    },
    goto(dest, replace, ring) {
      app.visit = { dest, replace, ring }
    },
    showSheet(title, body) {
      app.sheet = body
    },
    hexArt: () => '',
    esc: (x) => x,
    tileLabel: (label) => ({ label, scale: 12, size: 'single' }),
    act: (action, text) => text,
    ico: () => '',
  }
  vm.runInNewContext(
    readFileSync('public/ui/map.js', 'utf8') +
      ';Object.assign(this, { childIds, ringIndex, ringCells, pager })',
    app,
  )
  return app
}

test('Family and concept pages cover all children once, without lateral topics or filler', () => {
  const ui = ringHarness()
  for (const size of [0, 1, 2, 3, 4, 5, 6, 7, 10, 12, 13, 26]) {
    const ids = Array.from({ length: size }, (_, i) => 'id' + i)
    for (const focus of ['@', 'branch']) {
      ui.focusId = focus
      const roots = focus === '@' ? ids : ['branch']
      const nodes = ids.map((id) => ({
        id,
        label: id,
        path: focus === '@' ? [id] : ['branch', id],
      }))
      nodes.push({
        id: 'branch',
        label: 'Branch',
        path: ['branch'],
        children: ids,
        neighbors: ['other'],
      })
      ui.state.map = { roots, nodes }
      const actual = []
      for (let index = 0; index <= Math.max(0, Math.ceil(size / 6) - 1); index++) {
        const html = ui.ringCells(ui.childIds(focus), index)
        const cells = [...html.matchAll(/data-cell="([^"]+)"/g)].map((m) => m[1])
        assert(cells.length <= 6)
        assert.equal(
          new Set([...html.matchAll(/--x:(.*?);--y:(.*?);/g)].map((m) => m[0])).size,
          cells.length,
        )
        actual.push(...cells)
        const pager = ui.pager(size, index)
        assert.equal(
          pager.includes(focus === '@' ? 'More families' : 'More concepts'),
          (index + 1) * 6 < size,
        )
      }
      assert.deepEqual(actual, ids)
      assert.equal(
        ui.ringIndex(ids, { index: 99, anchor: 'removed' }),
        Math.max(0, Math.ceil(size / 6) - 1),
      )
    }
  }
})

test('All concepts, Back and breadcrumbs restore the page containing the selected branch', () => {
  const ui = ringHarness()
  const ids = Array.from({ length: 13 }, (_, i) => 'id' + i)
  const nodes = ids.map((id) => ({ id, label: id, path: ['animals', id], children: [] }))
  nodes.push(
    { id: 'animals', label: 'Animals', children: ids, neighbors: ['forest'], path: ['animals'] },
    { id: 'forest', label: 'Forest', path: ['places', 'forest'] },
  )
  ui.state.map = { roots: ['animals', 'places'], nodes }
  ui.focusId = 'animals'
  ui.actions.topics('')
  assert(!ui.sheet.includes('Forest'))
  assert(ui.sheet.includes('id12'))
  ui.actions.go('id12')
  assert.equal(ui.visit.dest, 'map/id12')
  assert.equal(ui.history.state.inside, true)
  assert.equal(ui.ringIndex(ids, ui.history.state.ring), 2)
  assert.equal(ui.ringIndex(ids.slice().reverse(), ui.history.state.ring), 0)
  ui.focusId = 'id12'
  ui.actions.go('animals')
  assert.equal(ui.ringIndex(ids, ui.visit.ring), 2)
})

test('A full catalog shelf fits in one ring at each level without duplicating books or topics', async () => {
  const { catalog, ownRecommendation, canon } = await import('../server/books.mjs')
  const { shelfTopics } = await import('../server/topics.mjs')
  const s = newState()
  s.profile = { name: 'Sample', years: 5, months: 0, asOf: new Date().toISOString() }
  for (const entry of catalog) ownRecommendation(s, entry.id)
  const before = structuredClone(s.books)
  const map = graph(s)
  const nodes = new Map(map.nodes.map((n) => [n.id, n]))
  const visited = new Set()
  function visit(id, path) {
    assert(!visited.has(id))
    visited.add(id)
    const n = nodes.get(id)
    assert.deepEqual(n.path, [...path, id])
    assert(n.children.length <= 6, n.label)
    assert(n.support.length)
    if (n.section) {
      assert(n.children.length >= 2)
      assert.deepEqual(new Set(n.books), new Set(n.children.flatMap((k) => nodes.get(k).books)))
    }
    for (const child of n.children) visit(child, n.path)
  }
  assert(map.roots.length > 0 && map.roots.length <= 6)
  for (const id of map.roots) visit(id, [])
  assert.equal(visited.size, map.nodes.length)
  for (const { topic: t, book: b } of shelfTopics(s.books, canon)) {
    assert(
      map.nodes.some(
        (n) =>
          !n.section &&
          canon(n.label) === canon(t.label) &&
          n.support.some((p) => p.book === b.id && p.evidence === t.evidence),
      ),
      t.label,
    )
  }
  const paths = (m) => new Map(m.nodes.map((n) => [n.id, n.path]))
  assert.deepEqual(paths(map), paths(graph({ ...s, books: [...s.books].reverse() })))
  assert.deepEqual(s.books, before)
  const clues = map.nodes.find((n) => n.label === 'Clues & directions')
  assert.deepEqual(clues.children.map((k) => nodes.get(k).label).sort(), ['Footprints', 'Maps'])
  const batch = s.books.find((b) => clues.books.includes(b.id)).added
  assert(changes(s, batch, map).nodes.every((n) => !nodes.get(n.id).section))
})

test('A large cast branches by kind, with separate paths for animal subjects', () => {
  const s = newState()
  const cast = book(s, 'A new cast')
  const icons = [
    'rabbit',
    'bunny',
    'cat',
    'dog',
    'bee',
    'ant',
    'bird',
    'owl',
    'child',
    'mother',
    'robot',
    'car',
  ]
  cast.content.topics = icons.map((icon, i) => ({
    ...topic('Player ' + i, 'Characters', i === 0 ? 'Animals' : 'Protagonist'),
    icon,
  }))
  const guide = book(s, 'Animal guide')
  guide.content.topics = [topic('Rabbits', 'Animals', '')]
  const { nodes } = graph(s)
  const path = (label) =>
    nodes
      .find((n) => !n.section && n.label === label)
      .path.map((id) => nodes.find((n) => n.id === id).label)
  assert.deepEqual(path('Player 0'), ['Characters', 'Animal characters', 'Rabbits', 'Player 0'])
  assert.deepEqual(path('Player 8'), ['Characters', 'Story people', 'Player 8'])
  assert.deepEqual(path('Rabbits'), ['Animals', 'Rabbits'])
  assert.deepEqual(nodes.find((n) => n.label === 'Animals').books, [guide.id])
  assert(!nodes.some((n) => n.label === 'Protagonist'))
  const ui = ringHarness()
  ui.state.map = { nodes }
  const chips = ui.chips(nodes.filter((n) => n.label === 'Rabbits'))
  assert.match(chips, /Rabbits · Animals/)
  assert.match(chips, /Rabbits · Characters › Animal characters/)
  assert.equal(ui.bookConcepts(cast.id).length, icons.length)
})

test('Only the chosen path inherits book evidence after conflicting classifications', () => {
  const s = newState()
  for (const [title, group] of [
    ['Blue beach', 'Nature'],
    ['Small collection', 'Objects'],
    ['Round things', 'Objects'],
  ]) {
    book(s, title).content.topics = [topic('Pebbles', group, '')]
  }
  const trees = book(s, 'Forest green')
  trees.content.topics = [topic('Trees', 'Nature', '')]
  const { nodes } = graph(s)
  const nature = nodes.find((n) => n.label === 'Nature')
  assert.deepEqual(nature.books, [trees.id])
  assert.deepEqual(
    nature.support.map((p) => p.book),
    [trees.id],
  )
  assert.equal(nodes.find((n) => n.label === 'Objects').books.length, 3)
})

test('Small shelves stay shallow, larger ones group by subject and leave unknowns pageable', () => {
  const s = newState()
  const b = book(s, 'Shopping day')
  b.content.topics = ['Apples', 'Pears'].map((t) => topic(t, 'Food', ''))
  const small = graph(s)
  assert.equal(small.nodes.length, 3)
  b.content.topics.push(
    ...['Carrots', 'Peas', 'Cake', 'Cookies', 'Milk', 'Juice'].map((t) => topic(t, 'Food', '')),
  )
  b.content.topics.push(
    topic('Socks', 'Experiences', 'Vocabulary'),
    topic('Counting', 'Activities', ''),
  )
  const dances = Array.from({ length: 14 }, (_, i) => topic('Dance ' + (i + 1), 'Dances', ''))
  b.content.topics.push(...dances)
  const { nodes } = graph(s)
  const at = (label) => nodes.find((n) => n.label === label)
  assert.deepEqual(
    at('Fruit').children.map((id) => nodes.find((n) => n.id === id).label),
    ['Apples', 'Pears'],
  )
  assert.equal(at('Apples').id, small.nodes.find((n) => n.label === 'Apples').id)
  assert.equal(at('Socks').parent, at('Clothing').id)
  assert.equal(at('Counting').parent, at('Math').id)
  assert.equal(at('Dances').children.length, dances.length)
  assert(!at('Vocabulary'))
})

test('New stories can introduce their own cast categories without merging with subject paths', () => {
  const s = newState()
  const cast = book(s, 'The great tournament')
  cast.content.topics = [
    'Archers',
    'Archers',
    'Archers',
    'Pipers',
    'Pipers',
    'Pipers',
    'Protagonist',
    'Protagonist',
  ].map((category, i) => ({ ...topic('Contestant ' + i, 'Characters', category), icon: 'badge' }))
  book(s, 'A guide to sports').content.topics = [topic('Archers', 'Sports', '')]
  const { nodes } = graph(s)
  const labels = (n) => n.children.map((id) => nodes.find((child) => child.id === id).label).sort()
  assert.deepEqual(labels(nodes.find((n) => n.label === 'Characters')), [
    'Archers',
    'Contestant 6',
    'Contestant 7',
    'Pipers',
  ])
  const archers = nodes.filter((n) => n.label === 'Archers')
  assert.equal(archers.length, 2)
  assert.deepEqual(labels(archers.find((n) => n.section)), [
    'Contestant 0',
    'Contestant 1',
    'Contestant 2',
  ])
  assert(!archers.find((n) => !n.section).books.includes(cast.id))
})

test('Existing shelves regroup on read without updating book records or queuing work', async () => {
  const s = newState()
  const b = book(s, 'A day outside')
  b.content.topics = [
    topic('Hiking', 'Activities', 'Outdoors'),
    topic('Sledding', 'Activities', 'Outdoors'),
    topic('Forest', 'Places', 'Nature'),
    topic('Mountains', 'Places', 'Outdoors'),
    topic('Rainy days', 'Experiences', ''),
    topic('Shapes', 'Experiences', ''),
    topic('Fingers', 'Nature', 'Anatomy'),
    topic('Socks', 'Play', 'Wordplay'),
  ]
  const before = structuredClone(s)
  const store = { read: async () => ({ version: 1, state: s }) }
  const res = await handle(new Request('http://localhost/api/state'), {
    store,
    hosted: true,
    connected: true,
  })
  assert.equal(res.status, 200)
  assert.match(res.headers.get('cache-control'), /no-store/)
  const { map } = await res.json()
  const byId = new Map(map.nodes.map((n) => [n.id, n]))
  const path = (label) =>
    map.nodes.find((n) => n.label === label).path.map((id) => byId.get(id).label)
  assert.deepEqual(path('Sledding'), ['Activities', 'Outdoor activities', 'Sledding'])
  assert.deepEqual(path('Forest'), ['Places', 'Outdoors', 'Forest'])
  assert.deepEqual(path('Rainy days'), ['Nature', 'Weather', 'Rainy days'])
  assert.deepEqual(path('Shapes'), ['Visual concepts', 'Shapes'])
  assert.deepEqual(path('Fingers'), ['People', 'Body', 'Fingers'])
  assert.deepEqual(path('Socks'), ['Objects', 'Clothing', 'Socks'])
  assert.deepEqual(s, before)
})

test('Large family, play and weather branches split into narrower groups on older scans', () => {
  const s = newState()
  const examples = [
    [
      'Family',
      [
        'Grandfather',
        'Aunt',
        'Sisters',
        'Brothers',
        'Mother',
        'Father',
        'Cousins',
        'New baby',
        'Baby care',
      ],
    ],
    [
      'Play',
      [
        'Imitation',
        'Imagination',
        'Peekaboo',
        'Hiding',
        'Dress up',
        'Carousel',
        'Indoor play',
        'Dancing',
        'Competition',
        'Party',
      ],
    ],
    [
      'Weather',
      [
        'Snow',
        'Snowfall',
        'Rain',
        'Rainy days',
        'Storm',
        'Weather forecasts',
        'Clouds',
        'Thunder',
        'Lightning',
      ],
    ],
  ]
  for (const [group, labels] of examples) {
    book(s, group + ' stories').content.topics = labels.map((label) => topic(label, group, ''))
  }
  const { nodes } = graph(s)
  assert(nodes.every((n) => n.children.length <= 6))
  for (const [group, labels] of examples) {
    const parent = nodes.find((n) => n.label === group)
    assert(parent.children.length >= 2)
    for (const label of labels)
      assert(
        nodes.some((n) => n.label === label && n.path.includes(parent.id)),
        label,
      )
  }
})

test('Library Angel serves branded assets and a catalog-only sample with recommendations', async () => {
  const {assets} = await import('../server/files.mjs')
  const site = assets('public')
  const get = (path) => site.fetch(new Request('http://localhost' + path))
  const html = await (await get('/')).text()
  assert.match(html, /<title>Library Angel<\/title>/)
  for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
    assert.equal((await get(path)).status, 200, path)
  }
  for (const name of ['updraft', 'lighthouse', 'window-seat']) {
    for (const size of [960,1586]) {
      const scene = await get('/angel/' + name + '-' + size + '.webp')
      assert.equal(scene.headers.get('content-type'), 'image/webp')
    }
  }
  assert.equal((await get('/angel/updraft.mp3')).status, 404)
  const sample = await (await get('/angel/sample.json')).json()
  assert.deepEqual(Object.keys(sample).sort(), ['books','catalog','map','picks','profile'])
  assert.equal(sample.books.length, 14)
  assert.equal(sample.map.roots.length, 6)
  assert.ok(sample.picks['@'].length > 0)
  for (const pick of Object.values(sample.picks).flat())
    assert.ok(sample.catalog.some((book) => book.id === pick.id))
})

test('The sample uses a real, bundled jacket for every book and recommendation', async () => {
  const { assets } = await import('../server/files.mjs')
  const site = assets('public')
  const get = (path) => site.fetch(new Request('http://localhost' + path))
  const sample = await (await get('/angel/sample.json')).json()
  const ui = ringHarness()
  ui.angel = { sample: true }
  ui.state = { ...sample, readOnly: true }
  const covers = new Set()
  for (const book of [...sample.books, ...sample.catalog]) {
    const url = ui.coverSrc(book)
    assert.match(url, /^\/angel\/covers\/\d+\.jpg$/, book.title)
    assert.ok(!covers.has(url), 'Duplicate jacket for ' + book.title)
    covers.add(url)
    assert.ok(ui.cover(book).includes('src="' + url + '"'))
    assert.ok(book.source.startsWith('https://openlibrary.org/'))
    const image = await get(url)
    assert.equal(image.status, 200, book.title)
    assert.equal(image.headers.get('content-type'), 'image/jpeg')
    const { width, height, format } = await sharp(Buffer.from(await image.arrayBuffer())).metadata()
    assert.ok(width > 50 && height > 50 && format === 'jpeg', book.title)
  }
  assert.equal(ui.coverSrc({ cover: '../private' }), '')
})

test('Sample subjects connect books without mixing characters and species', async () => {
  const { assets } = await import('../server/files.mjs')
  const { books, map, picks } = await (
    await assets('public').fetch(new Request('http://localhost/angel/sample.json'))
  ).json()
  const byId = new Map(map.nodes.map((n) => [n.id, n]))
  const branch = (n) => byId.get(n.path[0]).label
  const leaves = map.nodes.filter((n) => n.children.length === 0)
  assert.deepEqual(
    map.roots.map((id) => byId.get(id).label),
    ['Animals', 'Words & ideas', 'Our world', 'People', 'Activities', 'Characters'],
  )
  for (const book of books) {
    const subjects = leaves.filter((n) => n.books.includes(book.id) && branch(n) !== 'Characters')
    assert.ok(subjects.length >= 15, book.title)
    assert.ok(subjects.filter((n) => n.books.length > 1).length >= 5, book.title)
  }
  for (const n of map.nodes) {
    assert.ok(n.books.length > 0, n.label)
    assert.ok(picks[n.id]?.length, 'No matching book for ' + n.label)
    for (const book of n.books) {
      assert.ok(
        n.support.some((p) => p.book === book && p.evidence.trim()),
        n.label,
      )
      if (n.parent) assert.ok(byId.get(n.parent).books.includes(book), n.label)
    }
  }
  const cast = leaves.filter((n) => branch(n) === 'Characters')
  const roles = (title) => {
    const book = books.find((b) => b.title === title)
    return cast.filter((n) => n.books.includes(book.id)).map((n) => n.label)
  }
  assert.equal(new Set(cast.flatMap((n) => n.books)).size, 12)
  assert.deepEqual(roles('A Tree Is Nice'), [])
  assert.deepEqual(roles('Freight Train'), [])
  for (const [title, names] of [
    ['Owl Moon', ['Pa', 'The owling child', 'Great Horned Owl']],
    ['The Snowy Day', ['Peter']],
    ['Swimmy', ['Swimmy']],
    ['A Sick Day for Amos McGee', ['Amos McGee', 'Amos’s owl']],
    ['Brown Bear, Brown Bear, What Do You See?', ['Brown Bear', 'Yellow Duck', 'The teacher']],
    ['Little Blue and Little Yellow', ['Little Blue', 'Little Yellow']],
    ['Alexander and the Wind-Up Mouse', ['Alexander', 'Willy']],
    ['The Very Busy Spider', ['The Very Busy Spider', 'The visiting owl']],
    ['Each Peach Pear Plum', ['Bo Peep', 'Cinderella', 'Tom Thumb']],
    ['Kitten’s First Full Moon', ['Kitten']],
    ['The Very Hungry Caterpillar', ['The Very Hungry Caterpillar']],
    ['The Little House', ['The Little House']],
  ]) {
    for (const name of names) assert.ok(roles(title).includes(name), title + ' / ' + name)
  }
  const boPeep = cast.find((n) => n.label === 'Bo Peep')
  assert.equal(byId.get(boPeep.parent).label, 'Familiar tales')
  const owls = leaves.find((n) => n.label === 'Owls' && branch(n) === 'Animals')
  assert.deepEqual(
    books.filter((b) => owls.books.includes(b.id)).map((b) => b.title),
    ['Owl Moon', 'A Sick Day for Amos McGee', 'The Very Busy Spider'],
  )
})

test('Contact, terms and privacy are public pages independent of shelf data', async () => {
  const { assets } = await import('../server/files.mjs')
  const site = assets('public')
  const get = (path) => site.fetch(new Request('http://localhost' + path))
  const home = await (await get('/')).text()
  const footer = home.match(/<footer id="siteFooter">([\s\S]*?)<\/footer>/)?.[1]
  const welcome = await (await get('/ui/angel.js')).text()
  for (const page of ['contact', 'terms', 'privacy']) {
    assert.ok(footer?.includes('href="/' + page + '"'), 'Site footer should link to ' + page)
    assert.ok(welcome.includes('href="/' + page + '"'), 'Welcome links should include ' + page)
    const response = await get('/' + page)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('content-type'), 'text/html')
    const html = await response.text()
    assert.match(html, /<h1>/)
    assert.match(html, new RegExp('href="/' + page + '" aria-current="page"'))
    assert.doesNotMatch(html, /\/ui\/(app|device|map)\.js/)
    for (const [, url] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      assert.equal((await get(url)).status, 200, url)
    }
  }
})

test('The welcome and shelf footers point to the public local edition', async () => {
  const { readFile } = await import('node:fs/promises')
  for (const file of ['index.html', 'ui/angel.js']) {
    const html = await readFile(new URL('../public/' + file, import.meta.url), 'utf8')
    assert.ok(html.includes('href="https://github.com/pendent-world/library-angel"'))
  }
})
