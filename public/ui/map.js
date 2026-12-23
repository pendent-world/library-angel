const coord = [
  [0, 0],
  [-1, -1],
  [1, -1],
  [2, 0],
  [1, 1],
  [-1, 1],
  [-2, 0],
]
const swatches = ['animals', 'nature', 'tales', 'space', 'objects', 'kin']
const nodeBy = (id) => state.map.nodes.find((n) => n.id === id)
const bookBy = (id) => state.books.find((b) => b.id === id)
const pickBy = (id) => state.catalog.find((b) => b.id === id)
const label = (k) => (k === '@' ? state.profile.name : nodeBy(k)?.label || '')
const color = (k) =>
  k === '@' ? 'home' : swatches[Math.max(0, state.map.roots.indexOf(nodeBy(k)?.path[0])) % 6]
const getPicks = () => (state.picks[focusId] || []).filter((p) => state.feedback[p.id] !== 'hide')
const booksHere = () => nodeBy(focusId)?.books.map(bookBy) || state.books
function tile(k, selected) {
  const points = [
    [90, 4],
    [175, 53],
    [175, 155],
    [90, 204],
    [5, 155],
    [5, 53],
  ]
    .map(([x, y]) => x + ',' + y)
    .join(' ')
  return (
    '<svg viewBox="0 0 180 208" class="hexTile" aria-hidden="true"><polygon class="edge" points="' +
    points +
    '"/>' +
    (selected ? '<polygon class="rim" points="' + points + '"/>' : '') +
    '</svg>'
  )
}
function cell(k, i, changes) {
  const [x, y] = coord[i],
    name = changes && !i ? 'What’s new' : label(k),
    layout = tileLabel(name)
  const n = nodeBy(k),
    art = k === '@' ? '@' : n.icon || n.label
  return (
    '<button class="hc hcg-' +
    color(k) +
    ' ' +
    layout.size +
    (!i ? ' hcCore' : '') +
    '" data-cell="' +
    k +
    '" data-act="' +
    (i ? 'go' : changes ? 'newBooks' : 'collection') +
    '" data-id="' +
    k +
    '" aria-label="' +
    esc(name) +
    '" style="--x:' +
    x +
    ';--y:' +
    y +
    ';--letters:' +
    layout.scale +
    'cqw">' +
    tile(k, !i) +
    '<span class="hcInner">' +
    hexArt(art) +
    '<span class="hcName">' +
    esc(layout.label) +
    '</span></span></button>'
  )
}
// Cached images live only as long as their book objects. A new shelf, edit
// or refresh gets new objects, so stale requests cannot replace new artwork.
const shelfImages = new WeakMap()
async function loadShelfImages() {
  const images = [...page.querySelectorAll('img[data-jacket]')]
  if (!images.length) return
  const books = images.map((img) => bookBy(img.dataset.cover))
  const query = new URLSearchParams()
  for (const b of books) query.append('book', b.id)
  let results
  try {
    const r = await fetch('/api/jackets?' + query, { cache: 'no-store' })
    if (r.ok) results = await r.json()
  } catch {
    // Individual URLs also work during a rolling deploy or an interrupted batch.
  }
  images.forEach((img, i) => {
    const value = results?.[i]
    if (value) shelfImages.set(books[i], 'data:image/jpeg;base64,' + value)
    if (img.isConnected) img.src = shelfImages.get(books[i]) || img.dataset.jacket
  })
}
function coverSrc(b) {
  // The sample is public. Never send its book IDs to a family’s private cover endpoint.
  if (angel.sample)
    return Number.isSafeInteger(b.cover) && b.cover > 0 ? '/angel/covers/' + b.cover + '.jpg' : ''
  if (bookBy(b.id)) return shelfImages.get(b) || jacketURL(b)
  if (typeof bundledJackets !== 'undefined' && bundledJackets.has(b.cover))
    return '/angel/covers/' + b.cover + '.jpg'
  return b.cover
    ? '/api/cover?id=' +
        b.cover +
        (state.readOnly ? '&owner=' + encodeURIComponent(state.owner) : '')
    : ''
}
const cloth = (b) =>
  '<span class="cloth cloth' + (b.title.length % 4) + '">' + esc(b.title) + '</span>'
function cover(b, priority = 'lazy') {
  const url = coverSrc(b)
  const batch = priority === 'shelf' && state.hosted && !state.readOnly && !shelfImages.has(b)
  const loading = priority === 'lazy' ? 'loading="lazy"' : 'fetchpriority="high"'
  return url
    ? '<img class="cover" decoding="async" ' +
        loading +
        ' alt="" ' +
        (batch ? 'data-jacket' : 'src') +
        '="' +
        esc(url) +
        '" data-cover="' +
        esc(b.id) +
        '">'
    : cloth(b)
}
document.addEventListener(
  'error',
  (e) => {
    if (e.target.hasAttribute?.('data-clue')) {
      const thumb = e.target.closest('.clueThumb')
      if (thumb) thumb.outerHTML = '<span class="unknownBook">' + ico('photo') + '</span>'
      else
        e.target.closest('.clueViewport').innerHTML =
          '<p class="meta">This shelf photo is unavailable.</p>'
      return
    }
    if (e.target.dataset?.option) {
      const o = sighting(e.target.closest('.look')?.dataset.match)
      e.target.outerHTML =
        hasPhoto(o) && e.target.closest('.lookPic')
          ? clueThumb(o)
          : '<span class="unknownBook">' + ico('search') + '</span>'
      return
    }
    const id = e.target.dataset?.cover
    if (id && state) {
      const b = bookBy(id) || pickBy(id)
      if (b) e.target.outerHTML = cloth(b)
    }
  },
  true,
)
function rows(books, action = 'book') {
  return books
    .map((b) =>
      act(
        action,
        '<span class="rowPic">' +
          cover(b) +
          '</span><span><b>' +
          esc(b.title) +
          '</b><small>' +
          esc(b.creator || 'Author unknown') +
          '</small>' +
          (b.conceptBasis === 'title'
            ? '<small>Topic from the title only</small>'
            : b.conceptBasis === 'unresolved'
              ? '<small>No confirmed topics yet</small>'
              : '') +
          '</span>' +
          ico('next'),
        'itemRow',
        b.id,
      ),
    )
    .join('')
}
function chips(nodes) {
  const labels = new Map()
  for (const n of nodes) labels.set(n.label, (labels.get(n.label) || 0) + 1)
  return (
    '<div class="chips">' +
    nodes
      .map((n) => {
        // A character and an animal, or two headings on different branches,
        // can share a name. Keep search results distinguishable.
        const where =
          labels.get(n.label) > 1 && n.parent
            ? ' · ' + n.path.slice(0, -1).map(label).join(' › ')
            : ''
        return act('go', hexArt(n.icon || n.label, true) + esc(n.label + where), 'chip', n.id)
      })
      .join('') +
    '</div>'
  )
}
function bookConcepts(id) {
  const topics = state.map.nodes.filter((n) => !n.section && n.books.includes(id))
  const ancestors = new Set(topics.flatMap((n) => n.path.slice(0, -1)))
  return topics.filter((n) => !ancestors.has(n.id))
}
function recommendations() {
  const picks = getPicks(),
    lead = picks[0],
    b = lead && pickBy(lead.id)
  return (
    '<section class="rec"><div class="rowHead"><strong>Read next</strong>' +
    (picks.length > 1 ? act('more', 'More ' + ico('plus'), 'textBtn') : '') +
    '</div>' +
    (b
      ? act(
          'pick',
          '<span class="recPic">' +
            cover(b, 'featured') +
            '</span><span class="recText"><b>' +
            esc(b.title) +
            '</b><small>' +
            esc(b.creator || 'Author unknown') +
            '</small><span>' +
            esc(lead.reason) +
            '</span></span>',
          'featured',
          b.id,
        )
      : '<p class="noPick">No matching suggestions yet.</p>') +
    '</section>'
  )
}
function updateRecommendations() {
  const section = page.querySelector('.rec')
  if (!section) return
  const picks = getPicks()
  const hasMore = picks.length > 1
  // Keep the current cover, focus and scroll position if only More changed.
  if (
    section.querySelector('.featured')?.dataset.id !== picks[0]?.id ||
    !!section.querySelector('[data-act="more"]') !== hasMore
  )
    section.outerHTML = recommendations()
}
const shelfLabel = () => (angel.sample ? 'On this shelf' : 'Your books')
function panel() {
  const books = booksHere()
  const shelf =
    '<section class="shelfBlock">' +
    act(
      'collection',
      '<strong>' + shelfLabel() + '</strong><span>' + books.length + ' ' + ico('plus') + '</span>',
      'rowHead',
    ) +
    '<div class="shelf">' +
    books
      .slice(0, 5)
      .map((b) => act('book', cover(b, 'shelf'), 'shelfItem', b.id, b.title))
      .join('') +
    '</div></section>'
  return (
    '<aside>' +
    '<div class="shelfHeading"><h1>' +
    esc(pluralName(state.profile.name)) +
    ' shelf</h1><span>' +
    booksCount(state.books.length) +
    ' ✦ ' +
    (focusId === '@' ? state.map.roots.length + ' topics' : esc(label(focusId))) +
    '</span></div>' +
    progressBlock() +
    shelf +
    recommendations() +
    (state.observations.length
      ? act('look', 'Needs a look · ' + state.observations.length, 'soft')
      : state.skipped?.length && !state.readOnly
        ? act('skipped', 'Skipped books · ' + state.skipped.length, 'textBtn')
        : '') +
    '</aside>'
  )
}
// Capture the tiles as they actually appear, including a partly completed
// move. A second tap can redirect the map without waiting for the first.
function mapPositions(next) {
  const board = page.querySelector('.hComb')
  const center = board?.querySelector('.hcCore')
  if (
    !center ||
    center.dataset.cell === next ||
    !center.animate ||
    matchMedia('(prefers-reduced-motion: reduce)').matches
  )
    return
  const tiles = new Map()
  for (const tile of board.querySelectorAll(':scope > .hc')) {
    const rect = tile.getBoundingClientRect()
    if (!rect.width || rect.bottom <= 0 || rect.top >= innerHeight) continue
    const style = getComputedStyle(tile)
    if (style.visibility === 'hidden') continue
    tiles.set(tile.dataset.cell, {
      rect,
      opacity: Number(style.opacity),
      fill: getComputedStyle(tile.querySelector('.edge')).fill,
    })
  }
  if (tiles.size)
    return {
      board,
      rect: board.getBoundingClientRect(),
      tiles,
      center: center.dataset.cell,
    }
}
function fadeOldRing(previous, board, moving) {
  const { board: old, rect } = previous
  // Retain only the previous ring for a short dissolve. Never leave a
  // second copy of the moving tile, a nested transition or a tap target.
  for (const tile of [...old.children]) {
    const captured = previous.tiles.get(tile.dataset.cell)
    if (!captured || tile.dataset.cell === moving) tile.remove()
    else {
      tile.style.setProperty('--tile', captured.fill)
      tile.removeAttribute('data-act')
    }
  }
  if (!old.childElementCount) return
  old.inert = true
  old.setAttribute('aria-hidden', 'true')
  old.classList.add('leavingRing')
  Object.assign(old.style, {
    left: rect.left + 'px',
    top: rect.top + 'px',
    width: rect.width + 'px',
    height: rect.height + 'px',
  })
  board.append(old)
  const fade = old.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], {
    duration: 155,
    easing: 'ease-out',
    fill: 'forwards',
  })
  fade.onfinish = fade.oncancel = () => old.remove()
}
function moveMap(previous) {
  if (!previous) return
  const board = page.querySelector('.hComb')
  if (!board) return
  // The breadcrumb can shift or resize the entire board. Measure in the
  // destination viewport, after the same scroll reset used by navigation.
  window.scrollTo(0, 0)
  const cells = [...board.children]
  const bounds = cells.map((tile) => tile.getBoundingClientRect())
  const center = bounds[0]
  const target = cells[0].dataset.cell
  const moving = previous.tiles.has(target)
    ? target
    : cells.find((tile) => tile.dataset.cell === previous.center)?.dataset.cell
  const easing = 'cubic-bezier(.25,.72,.25,1)'
  fadeOldRing(previous, board, moving)
  if (previous.center === '@')
    page
      .querySelector('.crumbs')
      ?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 170, delay: 85, fill: 'backwards' })
  cells.forEach((tile, index) => {
    const id = tile.dataset.cell
    const from = previous.tiles.get(id)
    const to = bounds[index]
    if (!to.width) return
    const dx = (r) => r.left - to.left + (r.width - to.width) / 2
    const dy = (r) => r.top - to.top + (r.height - to.height) / 2
    // Keep the selected tile in front. On the way back the old center
    // moves out to its own slot in the restored ring.
    if (from && id === moving) {
      const start = `translate(${dx(from.rect)}px, ${dy(from.rect)}px) scale(${from.rect.width / to.width})`
      const timing = { duration: 405, easing }
      tile.animate(
        [
          { transform: start, opacity: from.opacity, zIndex: 4 },
          { transform: 'none', opacity: 1, zIndex: 4 },
        ],
        timing,
      )
      const edge = tile.querySelector('.edge')
      edge.animate([{ fill: from.fill }, { fill: getComputedStyle(edge).fill }], timing)
      tile.querySelector('.rim')?.animate([{ opacity: 0 }, { opacity: 1 }], timing)
      return
    }
    // Fresh tiles emerge behind the moving hexagon in a short sweep.
    const start = `translate(${dx(center) * 0.44}px, ${dy(center) * 0.44}px) scale(.84)`
    tile.animate(
      [
        { transform: start, opacity: 0, visibility: 'hidden' },
        { transform: 'none', opacity: 1, visibility: 'visible' },
      ],
      {
        duration: 315,
        delay: index ? 105 + (index - 1) * 21 : 35,
        easing,
        fill: 'backwards',
      },
    )
  })
}
// The map root is the only place that shows top-level families.
const childIds = (id) => (id === '@' ? state.map.roots : nodeBy(id)?.children || [])
const ringSize = coord.length - 1
const slots = [[], [3], [3, 6], [1, 3, 5], [1, 2, 4, 5], [1, 2, 3, 5, 6], [1, 2, 3, 4, 5, 6]]
function ringCells(ids, index) {
  const visible = ids.slice(index * ringSize, (index + 1) * ringSize)
  return visible.map((id, i) => cell(id, slots[visible.length][i])).join('')
}
// Save a child as well as its page. Adding or correcting a book can reorder
// the branch. Prefer the child's new position, then the nearest valid page.
function ringIndex(ids, saved) {
  const position = saved?.anchor ? ids.indexOf(saved.anchor) : -1
  if (position >= 0) return Math.floor(position / ringSize)
  const last = Math.ceil(ids.length / ringSize) - 1
  return Math.max(0, Math.min(last, saved?.index || 0))
}
function rememberRing(index, anchor) {
  history.replaceState({ ...history.state, ring: { index, anchor } }, '')
}
function goToConcept(id) {
  let ring
  if (page.classList.contains('mapPage')) {
    const position = childIds(focusId).indexOf(id)
    // Also handles selecting a child from the full list or Search.
    if (position >= 0) rememberRing(Math.floor(position / ringSize), id)
    const path = ['@', ...(nodeBy(focusId)?.path || [])]
    const ancestor = path.indexOf(id)
    if (ancestor >= 0 && ancestor < path.length - 1) ring = { anchor: path[ancestor + 1] }
  }
  goto(id === '@' ? 'map' : 'map/' + id, false, ring)
}
function pager(total, index) {
  const first = index * ringSize
  const end = Math.min(first + ringSize, total)
  const noun = focusId === '@' ? 'families' : 'concepts'
  const prev = first
    ? act(
        'turnRing',
        ico('left') + (end === total ? 'Previous' : ''),
        end === total ? 'solid' : 'soft',
        '-1',
        'Previous ' + noun,
      )
    : ''
  const next = end < total ? act('turnRing', 'More ' + noun + ico('right'), 'solid', '1') : ''
  const range = first + 1 + '–' + end + ' of ' + total
  return prev + '<span>' + range + '</span>' + next
}
function turnRing(step) {
  const board = page.querySelector('.field > .hComb')
  const controls = page.querySelector('.ringPager')
  if (!board || !controls) return
  const ids = childIds(focusId)
  const index = ringIndex(ids, history.state?.ring) + Number(step)
  if (index < 0 || index * ringSize >= ids.length) return
  rememberRing(index, ids[index * ringSize])
  // Leave the center, book panel and page scroll exactly where they are.
  const center = board.querySelector('.hcCore')
  for (const child of [...board.children]) if (child !== center) child.remove()
  center.insertAdjacentHTML('afterend', ringCells(ids, index))
  if (center.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    for (const tile of board.querySelectorAll('.hc:not(.hcCore)'))
      tile.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' })
  }
  controls.innerHTML = pager(ids.length, index)
  const target =
    controls.querySelector('[data-id="' + step + '"]') || controls.querySelector('button')
  target.focus({ preventScroll: true })
}
function renderMap(id, changes = false) {
  const n = nodeBy(id)
  focusId = n ? id : '@'
  // Keyboard navigation must also work when motion is disabled.
  const keyboard = page.querySelector('.hc:focus-visible, .crumbs :focus-visible')
  const previous = mapPositions(focusId)
  brand('map')
  page.className = 'mapPage'
  const ids = changes ? state.last.nodes.map((x) => x.id) : childIds(focusId)
  const index = changes ? 0 : ringIndex(ids, history.state?.ring)
  const trail = n
    ? '<nav class="crumbs" aria-label="Breadcrumb">' +
      act('back', ico('back'), 'round', '', 'Back') +
      ['@', ...n.path]
        .map((k) => (k === id ? '<b>' + esc(label(k)) + '</b>' : act('go', esc(label(k)), '', k)))
        .join('<span>/</span>') +
      '</nav>'
    : ''
  const comb =
    '<div class="hComb hcg-' +
    color(focusId) +
    (!changes && ids.length <= 2 ? ' compactRing' : '') +
    '" data-level="' +
    ((n?.path.length || 0) + 1) +
    '">' +
    cell(focusId, 0, changes) +
    ringCells(ids, index) +
    '</div>'
  if (changes) {
    page.className = 'changeMap'
    const l = state.latest
    const note =
      l?.outcome === 'failed'
        ? 'We couldn’t read those photos.'
        : l?.outcome === 'empty'
          ? 'No recognizable books. Try a closer photo.'
          : state.last.added.length
            ? booksCount(state.last.added.length) + ' added'
            : 'No new books'
    page.innerHTML =
      '<div class="changeTitle"><h1>What’s new</h1>' +
      act('home', 'Skip', 'solid') +
      '</div><p>' +
      note +
      '</p>' +
      (l?.failed?.length ? '<p>Couldn’t read photo ' + l.failed.join(', ') + '.</p>' : '') +
      (state.last.added.length ? comb : '') +
      (ids.length > ringSize ? act('topics', 'More topics', 'soft', 'changes') : '') +
      progressBlock() +
      (state.observations.length
        ? act('look', 'Needs a look · ' + state.observations.length, 'textBtn')
        : '')
    if (keyboard) page.querySelector('.hcCore')?.focus({ preventScroll: true })
    moveMap(previous)
    return
  }
  const bottom =
    (ids.length > ringSize
      ? '<nav class="ringPager" aria-label="Browse ' +
        (n ? 'concepts' : 'families') +
        '" aria-live="polite" aria-atomic="true">' +
        pager(ids.length, index) +
        '</nav>'
      : '') +
    '<div class="foot">' +
    (focusId === '@' ? '' : act('collection', booksCount(booksHere().length), 'stats')) +
    (ids.length > 2 * ringSize
      ? act('topics', 'All ' + ids.length + (n ? ' concepts' : ' families'), 'soft')
      : '') +
    (state.showChanges && state.last ? act('changes', 'What’s new', 'whats') : '') +
    '</div>'
  page.innerHTML = '<div class="field">' + trail + comb + bottom + '</div>' + panel()
  if (state.hosted && !state.readOnly) loadShelfImages()
  if (keyboard) page.querySelector('.hcCore').focus({ preventScroll: true })
  moveMap(previous)
}
function preferenceButtons(id) {
  if (state.pendingFeedback?.has(id)) return '<span role="status">Saving preference…</span>'
  return (
    act('like', state.feedback[id] === 'like' ? 'Undo preference' : 'More like this', 'soft', id) +
    act('hide', state.feedback[id] === 'hide' ? 'Show again' : 'Not for us', 'soft', id)
  )
}
function info(id, heading) {
  const owned = bookBy(id),
    b = owned || pickBy(id),
    pick = getPicks().find((p) => p.id === id)
  const proof = nodeBy(focusId)?.support.find((o) => o.book === id)
  const topics = bookConcepts(id)
  const detail = !owned || heading ? 'detail pickDetail' : 'detail'
  let body =
    '<div class="' +
    detail +
    '"><div class="detailImg">' +
    cover(b) +
    '</div><div><h2>' +
    esc(b.title) +
    '</h2><p class="author">' +
    esc(b.creator || 'Author unknown') +
    '</p>' +
    (b.award ? '<small class="award">' + esc(b.award) + '</small>' : '') +
    '</div></div>'
  body += '<p>' + esc(proof?.evidence || pick?.reason || b.summary || '') + '</p>'
  if (owned) {
    if (b.conceptBasis === 'title' && !proof?.evidence)
      body += '<p class="mapLocal">Only the subject in the title is confirmed.</p>'
    if (!topics.length && !state.job) body += '<p class="mapLocal">No confirmed topics yet.</p>'
    if (!state.readOnly && !state.job && (!topics.length || b.conceptBasis === 'title'))
      body += '<p class="mapLocal">Check the title and author, then save to look again.</p>'
    if (topics.length) body += '<h3>Concepts</h3>' + chips(topics)
    if (!state.readOnly)
      body +=
        '<div class="bookActions">' +
        act('correct', 'Edit title or author', 'soft', id) +
        act('refreshCover', 'Refresh cover', 'textBtn', id) +
        act('removeBook', 'Remove from shelf', 'textBtn', id) +
        '</div>'
  } else {
    if (pick?.style)
      body +=
        '<p class="mapLocal">' +
        esc(pick.style) +
        ' also appears in ' +
        esc(
          pick.taste
            .slice(0, 2)
            .map((k) => bookBy(k).title)
            .join(' and '),
        ) +
        '.</p>'
    if (!state.readOnly) {
      const onShelf = state.books.find((book) => book.catalogId === id)
      body +=
        '<div class="buttons bottom" data-preference="' +
        esc(id) +
        '">' +
        preferenceButtons(id) +
        '</div>' +
        (onShelf
          ? act('book', 'View on my shelf', 'soft bottom', onShelf.id)
          : act('ownBook', ico('book') + 'I already have this book', 'solid bottom', id))
    }
  }
  const conceptSource = proof?.source || (!proof && b.conceptSource)
  if (conceptSource || b.source)
    body +=
      '<p class="mapLocal">' +
      source(
        conceptSource || b.source,
        conceptSource ? 'Concept source' : angel.sample ? 'View on Open Library' : 'Book details',
      ) +
      '</p>'
  showSheet(heading || (owned ? shelfLabel() : 'Read next'), body)
}
async function ownBook(id) {
  const button = modal.querySelector('[data-act="ownBook"]')
  if (state.readOnly || !button || button.disabled) return
  const choices = modal.querySelectorAll(
    '[data-act="like"], [data-act="hide"], [data-act="ownBook"]',
  )
  for (const choice of choices) choice.disabled = true
  button.textContent = 'Adding to your map…'
  try {
    const result = await api('own', { id })
    const open = modal.open && button.isConnected
    await refresh()
    if (open && bookBy(result.id))
      info(result.id, result.added ? 'Added to your map' : 'Already on your shelf')
  } finally {
    for (const choice of choices) choice.disabled = false
    button.innerHTML = ico('book') + 'I already have this book'
  }
}
function feedbackNotice(message, duration) {
  // On a phone, leave the next suggestion visible if it's near the bottom.
  const card = page.querySelector('.rec')?.getBoundingClientRect()
  notice(message, duration, card && card.top > 230 && card.bottom > innerHeight - 120)
}
async function feedback(id, choice) {
  if (!state || state.readOnly || state.pendingFeedback?.has(id)) return
  const current = state
  const previous = current.feedback[id]
  const value = previous === choice ? '' : choice
  const title = pickBy(id).title
  const label =
    value === 'like'
      ? 'More like this'
      : value === 'hide'
        ? 'Not for us'
        : previous === 'hide'
          ? 'Show again'
          : 'Undo preference'
  current.pendingFeedback ??= new Set()
  current.pendingFeedback.add(id)
  current.feedback[id] = value
  closeSheet()
  feedbackNotice('Saving “' + label + '”…', 30000)
  const saving = noticeTimer
  updateRecommendations()
  try {
    const result = await api('feedback', { id, value })
    if (state !== current) return
    // A later tap may already have returned a newer ranking. Never redraw
    // the whole page or dismiss a second book opened while this one saved.
    if (result.rev === current.rev && result.version > (current.feedbackVersion || 0)) {
      current.picks = result.picks
      current.feedbackVersion = result.version
    }
    if (saving === noticeTimer)
      feedbackNotice(
        value === 'like'
          ? 'We’ll suggest more like this.'
          : value === 'hide'
            ? 'Hidden from Read next.'
            : 'Preference removed.',
      )
  } catch {
    if (state !== current) return
    if (previous === undefined) delete current.feedback[id]
    else current.feedback[id] = previous
    const report = () => {
      if (state === current)
        feedbackNotice('Couldn’t save “' + label + '” for ' + title + '. Please try again.', 8500)
    }
    if (modal.open) modal.addEventListener('close', report, { once: true })
    else report()
  } finally {
    current.pendingFeedback.delete(id)
    if (state !== current && saving === noticeTimer) $('notice').hidden = true
    if (state === current) {
      updateRecommendations()
      const row = modal.querySelector('[data-preference]')
      if (modal.open && row?.dataset.preference === id) row.innerHTML = preferenceButtons(id)
    }
  }
}
function search() {
  showSheet(
    'Search',
    '<input type="search" id="term" class="input" aria-label="Search" placeholder="Find a concept or book"><div id="results"></div>',
  )
  $('term').focus()
  find('')
}
function find(value) {
  const match = (s) => s.toLowerCase().includes(value.toLowerCase())
  const nodes = value ? state.map.nodes.filter((n) => match(n.label)) : state.map.roots.map(nodeBy),
    books = state.books.filter((b) => match(b.title + ' ' + b.creator))
  $('results').innerHTML =
    (nodes.length
      ? (value ? '<h3>Concepts</h3>' : '<h3>Families</h3>') + chips(nodes.slice(0, 40))
      : '') + (books.length ? '<h3>Books</h3>' + rows(books) : '') || '<p>No matches.</p>'
}
document.addEventListener('input', (e) => {
  if (e.target.id === 'term') find(e.target.value)
})
const sighting = (id) =>
  state?.observations?.find((o) => o.id === id) || state?.skipped?.find((o) => o.id === id)
const hasJacket = (b) => !!(b?.title && (b.cover || b.jacketKey || b.coverISBN))
const hasPhoto = (o) => !state?.readOnly && !!o?.photo && state.photos?.includes(o.photo)
function clueRegion(o) {
  const box = o.reading?.region
  if (!Array.isArray(box) || box.length !== 4 || !box.every(Number.isFinite)) return
  const [l, t, r, b] = box
  if (l >= 0 && t >= 0 && r > l && b > t && r <= 1000 && b <= 1000) return box
}
const clueURL = (o, full = false) =>
  '/api/clue?id=' + encodeURIComponent(o.id) + (full ? '&full=1' : '')
function clueThumb(o) {
  return act(
    'clue',
    '<img loading="lazy" data-clue alt="Book in your shelf photo" src="' +
      esc(clueURL(o)) +
      '"><span>' +
      ico('search') +
      '</span>',
    'clueThumb',
    o.id,
    'Enlarge your shelf photo',
  )
}
function clueView(o, full) {
  const region = clueRegion(o)
  const mark =
    full && region
      ? '<i class="clueMark" aria-hidden="true" style="left:' +
        region[0] / 10 +
        '%;top:' +
        region[1] / 10 +
        '%;width:' +
        (region[2] - region[0]) / 10 +
        '%;height:' +
        (region[3] - region[1]) / 10 +
        '%"></i>'
      : ''
  return (
    '<div class="clueViewport"' +
    (full ? ' data-full' : '') +
    '><div class="clueFrame"><img data-clue alt="' +
    (full ? 'Your original shelf photo' : 'Book detail from your shelf photo') +
    '" src="' +
    esc(clueURL(o, full)) +
    '">' +
    mark +
    '</div></div>'
  )
}
function inspectClue(id) {
  const o = sighting(id)
  if (!hasPhoto(o)) return
  const editing = !!$('edit')
  const box = clueRegion(o)
  const by = o.options?.[0]?.creator || o.reading?.creator
  showSheet(
    'Shelf photo',
    '<div id="photoClue">' +
      clueView(o, !box) +
      '</div>' +
      '<div class="clueTools">' +
      (box ? act('toggleClue', 'Full photo', 'textBtn', id) : '') +
      act('zoomClue', ico('search') + 'Zoom in', 'textBtn') +
      '</div>' +
      (by ? '<p class="clueBy">' + esc(by) + '</p>' : '') +
      (editing
        ? act('prev', 'Back to details', 'solid bottom')
        : act(
            'clueEdit',
            o.options.length ? 'Edit title or author' : 'Identify book',
            'solid bottom',
            id,
          )),
    true,
  )
}
function toggleClue(id) {
  const o = sighting(id)
  if (!hasPhoto(o)) return
  const full = !modal.querySelector('.clueViewport[data-full]')
  $('photoClue').innerHTML = clueView(o, full)
  modal.querySelector('[data-act="toggleClue"]').textContent = full ? 'Close-up' : 'Full photo'
  modal.querySelector('[data-act="zoomClue"]').innerHTML = ico('search') + 'Zoom in'
}
function zoomClue() {
  const view = modal.querySelector('.clueViewport')
  const image = view?.querySelector('img')
  if (!image) return
  const zoomed = view.classList.toggle('zoomed')
  modal.querySelector('[data-act="zoomClue"]').innerHTML =
    ico('search') + (zoomed ? 'Zoom out' : 'Zoom in')
  if (!zoomed) return
  if (image.naturalWidth) centerClue(view)
  else image.addEventListener('load', () => centerClue(view), { once: true })
}
function centerClue(view) {
  if (!view.isConnected || !view.classList.contains('zoomed')) return
  const target = view.querySelector('.clueMark') || view.firstElementChild
  const rect = target.getBoundingClientRect(),
    bounds = view.getBoundingClientRect()
  view.scrollLeft += rect.left + rect.width / 2 - bounds.left - bounds.width / 2
  view.scrollTop += rect.top + rect.height / 2 - bounds.top - bounds.height / 2
}
function possibleJacket(o, index) {
  const option = o.options[index]
  if (!index && !hasJacket(option) && hasPhoto(o)) return clueThumb(o)
  if (!hasJacket(option)) return '<span class="unknownBook">' + ico('search') + '</span>'
  const url = '/api/cover?observation=' + encodeURIComponent(o.id) + '&choice=' + index
  return '<img loading="lazy" class="cover" alt="" data-option="true" src="' + esc(url) + '">'
}
function look(skipped = false) {
  const hasCover = (o) => hasJacket(o.options[0])
  const suggestions = [...(skipped ? state.skipped : state.observations)].sort(
    (a, b) => Number(hasCover(b)) - Number(hasCover(a)),
  )
  showSheet(
    skipped ? 'Skipped books' : 'Needs a look',
    suggestions
      .map((o) => {
        const first = o.options[0]
        const title = first?.title || 'Unidentified book'
        const author = first?.creator || o.reading.creator || 'Author unknown'
        const repeat = first && state.books.some((b) => b.title === title && b.creator === author)
        const alternatives = o.options
          .slice(1)
          .map((option, i) =>
            act(
              'choose',
              '<span class="rowPic">' +
                possibleJacket(o, i + 1) +
                '</span><span><b>' +
                esc(option.title) +
                '</b><small>' +
                esc(option.creator || 'Author unknown') +
                '</small></span>' +
                ico('plus'),
              'itemRow',
              o.id + ':' + (i + 1),
            ),
          )
          .join('')
        return (
          '<article class="look" data-match="' +
          esc(o.id) +
          '"><div class="lookMain"><span class="lookPic">' +
          possibleJacket(o, 0) +
          '</span><div><h3>' +
          esc(title) +
          '</h3><p class="author">' +
          esc(author) +
          '</p>' +
          (hasPhoto(o) && !hasJacket(first)
            ? act('clue', 'View shelf photo', 'clueLink', o.id)
            : '') +
          (repeat ? '<small>Already on your shelf</small>' : '') +
          (first
            ? act('choose', repeat ? 'Confirm match' : 'Add to shelf', 'soft', o.id + ':0')
            : '') +
          '</div></div>' +
          (alternatives
            ? '<details class="matches"><summary>Other possible matches</summary>' +
              alternatives +
              '</details>'
            : '') +
          '<div class="buttons">' +
          act('correct', first ? 'Edit title or author' : 'Identify book', 'textBtn', o.id) +
          (skipped ? '' : act('skip', 'Skip', 'textBtn', o.id)) +
          '</div><span class="matchStatus" role="status"></span></article>'
        )
      })
      .join(''),
    true,
  )
  modal.classList.add('matchList')
  if (skipped) modal.classList.add('skippedList')
  const remaining = document.createElement('span')
  remaining.id = 'leftToCheck'
  remaining.setAttribute('role', 'status')
  $('dlgTitle').after(remaining)
  for (const [id, request] of savingMatches) {
    const row = matchRow(id)
    if (row) beginSaving(row, request)
  }
  matchCount()
}

const savingMatches = new Map()
// Defer rebuilding the background shelf until the sheet is dismissed. Repainting
// its covers after every tap would start several unnecessary image requests.
let mapNeedsPaint = false
function updateBehindMatches(focus = focusId) {
  if (screen !== 'map') return
  if (modal.open) {
    mapNeedsPaint = true
    return
  }
  mapNeedsPaint = false
  renderMap(focus, location.hash === '#changes' && !!state.last)
}
modal.addEventListener('close', () => {
  if (mapNeedsPaint && !modal.open) {
    mapNeedsPaint = false
    if (state && !state.readOnly) updateBehindMatches()
  }
})
const matchRow = (id) => modal.querySelector('[data-match="' + CSS.escape(id) + '"]')
function matchCount() {
  const label = $('leftToCheck')
  if (!modal.open || !label) return
  const total = modal.classList.contains('skippedList')
    ? state.skipped.length
    : state.observations.length
  label.textContent = total ? total + ' left' : 'All done'
}
function beginSaving(row, request) {
  request.rows.add(row)
  row.style.minHeight = row.getBoundingClientRect().height + 'px'
  row.dataset.saving = 'true'
  row.setAttribute('aria-busy', 'true')
  row.querySelectorAll('button').forEach((b) => {
    b.disabled = true
  })
  row.querySelector('.matchStatus').textContent = request.value.skip ? 'Skipping…' : 'Saving…'
}
function matchSaved(row, result) {
  const book = result.book
  const label = !book ? 'Skipped' : result.added ? 'Added' : 'Confirmed'
  row.removeAttribute('aria-busy')
  delete row.dataset.saving
  row.dataset.saved = 'true'
  const status = row.querySelector('.matchStatus')
  status.innerHTML = ico('check') + label
  if (book) {
    const heading = row.querySelector('h3')
    const author = row.querySelector('.author')
    if (
      row.querySelector('.clueThumb') ||
      heading.textContent !== book.title ||
      author.textContent !== book.creator
    ) {
      heading.textContent = book.title
      author.textContent = book.creator || 'Author unknown'
      row.querySelector('.lookPic').innerHTML = cover(book)
    }
  }
  if (result.noCover) status.append(' · Cover unchanged')
}
async function saveSuggestion(id, value) {
  if (savingMatches.has(id)) return
  const current = state
  const request = { rows: new Set(), value }
  savingMatches.set(id, request)
  stopPolling()
  if ($('edit')) prev()
  const row = matchRow(id)
  if (row) beginSaving(row, request)
  try {
    const o = sighting(id)
    const revisit = o?.status === 'skipped'
    const result = await api('match', { id, value, revisit })
    if (state !== current) return
    current.observations = current.observations.filter((o) => o.id !== id)
    current.skipped = (current.skipped || []).filter((o) => o.id !== id)
    if (value.skip && o) current.skipped.push({ ...o, status: 'skipped' })
    if (result.book && !bookBy(result.book.id)) current.books.push(result.book)
    if (result.rev >= current.rev) {
      current.rev = result.rev
      current.last = result.last
      // If a worker finished during this request, let the next progress
      // check collect its completed map before clearing the progress bar.
      current.job = result.job || current.job
    }
    reviewData = null
    for (const r of request.rows) matchSaved(r, result)
    matchCount()
    updateBehindMatches()
  } catch (error) {
    if (state !== current) return
    const message = apiErrors[error.message] || 'Couldn’t save. Please try again.'
    for (const r of request.rows) {
      delete r.dataset.saving
      r.removeAttribute('aria-busy')
      r.querySelectorAll('button').forEach((b) => {
        b.disabled = false
      })
      const status = r.querySelector('.matchStatus')
      status.textContent = message
      if (!['conflict', 'invalid', 'missing'].includes(error.message)) {
        const retry = document.createElement('button')
        retry.type = 'button'
        retry.className = 'textBtn'
        retry.textContent = 'Retry'
        retry.addEventListener('click', () => saveSuggestion(id, value).catch(problem))
        status.append(retry)
      }
    }
    if (!modal.open) notice(message)
  } finally {
    savingMatches.delete(id)
    if (!savingMatches.size && state === current && current.job && !current.job.paused)
      schedule(800)
  }
}
async function amend(id, value) {
  const { title, creator, skip, refreshCover } = value
  const change = { title, creator, skip, refreshCover }
  if (sighting(id)) {
    void saveSuggestion(id, change).catch(problem)
    return
  }
  if (working && $('edit') === null) return
  await api('edit', { id, value: change })
  reviewData = null
  await refresh(undefined, 'edit')
}
function editItem(id) {
  const b = bookBy(id),
    obs = sighting(id)
  const v = b || obs.options[0] || obs.candidate || obs.reading,
    k = obs?.id || b.observations[0]
  showSheet(
    obs && !v.title ? 'Identify book' : 'Edit book',
    (hasPhoto(obs)
      ? '<div class="clueReference">' +
        clueThumb(obs) +
        act('clue', 'View shelf photo', 'clueLink', obs.id) +
        '</div>'
      : '') +
      '<form class="intake" id="edit"><input type="hidden" name="id" value="' +
      esc(k) +
      '"><label>Title<input class="input" name="title" maxlength="240" value="' +
      esc(v.title) +
      '" required></label><label>Author<input class="input" name="creator" maxlength="160" value="' +
      esc(v.creator || obs?.reading?.creator) +
      '"></label><label class="readyMail"><input type="checkbox" name="refreshCover">Refresh cover using this title and author</label><button class="solid">' +
      (b ? 'Save changes' : 'Add to shelf') +
      '</button></form>',
  )
}
function removeBook(id) {
  const b = bookBy(id)
  showSheet(
    'Remove from shelf?',
    '<p>Remove <strong>' +
      esc(b.title) +
      '</strong> from your books and map?</p>' +
      act('skip', 'Remove from shelf', 'solid bottom', b.observations[0]) +
      act('prev', 'Cancel', 'textBtn outside'),
  )
}
async function refreshCover(id) {
  const button = modal.querySelector('[data-act="refreshCover"]')
  if (!button || button.disabled) return
  button.disabled = true
  button.textContent = 'Looking for a cover…'
  try {
    const result = await api('refresh-cover', { id })
    if (!result.found) {
      problem(Error('noCover'))
      return
    }
    const open = modal.open && button.isConnected
    await refresh()
    if (open) {
      info(id)
      const result = document.createElement('p')
      result.role = 'status'
      result.textContent = 'Cover refreshed.'
      modal.querySelector('.bookActions').before(result)
    }
  } finally {
    button.disabled = false
    button.textContent = 'Refresh cover'
  }
}
Object.assign(actions, {
  go: goToConcept,
  turnRing,
  back: () =>
    history.state?.inside ? history.back() : goToConcept(nodeBy(focusId)?.parent || '@'),
  more: () =>
    showSheet(
      'Read next',
      rows(
        getPicks()
          .slice(1)
          .map((p) => pickBy(p.id)),
        'pick',
      ),
    ),
  collection: () => showSheet(focusId === '@' ? shelfLabel() : label(focusId), rows(booksHere())),
  newBooks: () => showSheet('What’s new', rows(state.last.added.map(bookBy))),
  topics: (id) =>
    showSheet(
      id === 'changes'
        ? 'What’s new'
        : focusId === '@'
          ? 'All families'
          : 'All in ' + label(focusId),
      chips(
        id === 'changes'
          ? state.last.nodes.map((n) => nodeBy(n.id))
          : childIds(focusId).map(nodeBy),
      ),
      true,
    ),
  book: info,
  pick: info,
  ownBook,
  like: (id) => feedback(id, 'like'),
  hide: (id) => feedback(id, 'hide'),
  saved: () =>
    showSheet(
      'Reading preferences',
      rows(
        state.catalog.filter((b) => state.feedback[b.id]),
        'pick',
      ) || '<p>No preferences saved.</p>',
    ),
  changes: () => goto('changes'),
  look: () => look(),
  skipped: () => {
    if (modal.open) closeSheet()
    look(true)
  },
  clue: inspectClue,
  toggleClue,
  zoomClue,
  clueEdit: (id) => {
    prev()
    editItem(id)
  },
  correct: editItem,
  removeBook,
  refreshCover,
  skip: (id) => amend(id, { skip: true }),
  choose: (id) => {
    const [k, i] = id.split(':')
    return amend(k, sighting(k).options[i])
  },
})
