const meterPolicy = 'gentle-v3'
// Keep export choices on the current review only. No edits to the saved shelf photo.
const cardSettings = new WeakMap()
let score,
  cardFile,
  cardVersion = 0
const cardPhotos = () => (state.readOnly ? [] : state.photos)
const rated = () =>
  state.books.filter((b) => ['pass', 'flag', 'close'].includes(reviewData?.[b.id]?.verdict))
const flags = () =>
  rated()
    .filter((b) => reviewData[b.id].verdict === 'flag')
    .sort((a, b) => reviewData[b.id].severity - reviewData[a.id].severity)
function jacketURL(b) {
  if (!state.hosted && !b.cover && !b.isbn && !b.jacketKey && !b.coverISBN) return ''
  return (
    '/api/cover?book=' +
    encodeURIComponent(b.id) +
    (state.readOnly ? '&owner=' + encodeURIComponent(state.owner) : '')
  )
}
function note(b, i) {
  const r = reviewData[b.id]
  if (r?.verdict !== 'flag') return ''
  const alt = pickBy(r.alternativeId)
  const jacket = jacketURL(b)
  return (
    '<details><summary><span class="rowPic">' +
    (jacket
      ? '<img class="cover" ' +
        (i < 5 ? '' : 'loading="lazy" ') +
        'alt="" data-cover="' +
        esc(b.id) +
        '" src="' +
        esc(jacket) +
        '">'
      : cloth(b)) +
    '</span><span class="reviewTitle">' +
    esc(b.title) +
    '</span>' +
    ico('plus') +
    '</summary>' +
    '<div class="swap">' +
    (r.source ? source(r.source, 'Review source') : '') +
    (alt ? '<h3>Try this instead</h3>' + rows([alt], 'pick') : '') +
    '</div></details>'
  )
}
function renderReview() {
  brand('review')
  const photos = cardPhotos()
  if (!photos.includes(selectedPhoto)) selectedPhoto = ''
  const items = flags(),
    denom = rated().length
  score = SlopCard.rating(items.length, denom)
  page.className = 'reviewPage'
  if (!score || !reviewData || state.job?.kind === 'review') {
    let body
    if (state.readOnly)
      body =
        '<p>' +
        (state.reviewing ? 'The shelf is still being checked.' : 'No card yet for this shelf.') +
        '</p>'
    else if (state.job) body = progressBlock()
    else if (!state.books.length) body = act('add', 'Add photos', 'solid')
    else
      body =
        '<p>How much slop is on your kid’s bookshelf?</p>' +
        act('rate', reviewData ? 'Finish my card' : 'Get my card', 'solid') +
        '<p class="meta">' +
        booksCount(state.books.length) +
        ' · ' +
        (state.hosted ? 'Included with your shelf' : 'Uses your OpenAI balance') +
        '</p>'
    page.innerHTML =
      '<section class="reviewCopy"><h1>Slop Meter</h1>' +
      body +
      '</section><section class="shareBox">' +
      hexArt('@') +
      '</section>'
    return
  }
  page.classList.add('resultsView')
  if (!cardSettings.has(reviewData)) cardSettings.set(reviewData, { withCovers: false })
  const settings = cardSettings.get(reviewData)
  if (settings.photo !== selectedPhoto) {
    settings.photo = selectedPhoto
    settings.placement = { x: 0.5, y: 0.5, zoom: 1 }
  }
  const showBookCovers = settings.withCovers
  const description =
    score.pct +
    ' slop. ' +
    score.name +
    '. ' +
    score.line +
    ' ' +
    items.length +
    ' of ' +
    booksCount(denom) +
    '. ' +
    items
      .slice(0, showBookCovers ? 5 : 0)
      .map((b) => b.title)
      .join(', ')
  const pending = state.books.length - denom
  page.innerHTML =
    '<section class="shareBox"><canvas id="card" width="1080" height="1350" role="img" aria-label="' +
    esc(description) +
    '"></canvas>' +
    '<div class="photoActions">' +
    (photos.length
      ? act(
          'selectPhoto',
          ico('photo') + (selectedPhoto ? 'Change photo' : 'Add shelf photo'),
          'textBtn',
        )
      : state.readOnly
        ? ''
        : '<span class="emptyPhotos">No saved shelf photos</span>') +
    (selectedPhoto
      ? act('removeCardPhoto', 'Remove photo', 'textBtn')
      : act('tiers', 'All personas', 'textBtn')) +
    '</div><div class="cardOptions"><label class="coverChoice"><input id="showBooksOnCard" type="checkbox" ' +
    (showBookCovers ? 'checked' : '') +
    '>' +
    (items.length ? 'Show book covers' : 'Show verdict') +
    '</label>' +
    (selectedPhoto
      ? '<details id="cardCrop"><summary>Adjust photo</summary>' +
        '<p class="meta">Drag the photo or use the sliders.</p>' +
        '<label>Zoom<input type="range" id="cardZoom" min="1" max="3" step=".01"></label>' +
        '<label>Horizontal position<input type="range" id="cardX" min="0" max="1" step=".001"></label>' +
        '<label>Vertical position<input type="range" id="cardY" min="0" max="1" step=".001"></label>' +
        '<button class="textBtn" type="button" id="cardCenter">Center photo</button></details>'
      : '') +
    '</div><div class="buttons">' +
    act('save', 'Save image', 'soft') +
    act('share', ico('share') + 'Share', 'solid') +
    '</div><p class="meta" id="shareNote" role="status"></p></section>' +
    '<section class="reviewCopy"><h1>' +
    (items.length ? 'Slop books <span>' + items.length + '</span>' : 'No slop here!') +
    '</h1>' +
    (pending
      ? '<p class="meta">' + denom + ' of ' + booksCount(state.books.length) + ' checked.</p>'
      : '') +
    (items.length
      ? '<div class="critiques">' + items.map(note).join('') + '</div>'
      : '<p>The bedtime jury has spoken.</p>') +
    (state.readOnly
      ? ''
      : (pending ? act('rate', 'Finish my card', 'soft') : '') +
        act('hideReview', 'Hide card', 'textBtn')) +
    '</section>'
  $('showBooksOnCard').onchange = (event) => {
    settings.withCovers = event.target.checked
    renderReview()
    $('showBooksOnCard').focus({ preventScroll: true })
  }
  paintCard(settings)
}
async function imageAt(url) {
  const im = new Image()
  im.src = url
  await im.decode()
  return im
}
function titleJacket(title, index) {
  const cv = document.createElement('canvas')
  cv.width = 300
  cv.height = 376
  const c = cv.getContext('2d')
  c.fillStyle = ['#293ac3', '#a83624', '#225a87', '#614484', '#2a6143'][index % 5]
  c.fillRect(0, 0, 300, 376)
  c.fillStyle = '#fff6df'
  c.strokeStyle = '#fff6df88'
  c.lineWidth = 2
  c.strokeRect(19, 16, 265, 344)
  c.fillRect(12, 0, 2, 376)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  let lines = [],
    sz = 40
  for (; sz >= 18; sz -= 2) {
    lines = []
    c.font = '820 ' + sz + 'px Nunito, sans-serif'
    for (const w of title.split(/\s+/)) {
      const last = lines.length - 1
      if (last >= 0 && c.measureText(lines[last] + ' ' + w).width <= 236) lines[last] += ' ' + w
      else lines.push(w)
    }
    if (lines.length * sz * 1.18 <= 272) break
  }
  const max = Math.floor(272 / (sz * 1.18))
  if (lines.length > max) {
    lines = lines.slice(0, max)
    lines[max - 1] += '…'
  }
  lines.forEach((line, i) =>
    c.fillText(line, 151, 188 + (i - (lines.length - 1) / 2) * sz * 1.18, 236),
  )
  return cv
}
// Only capture touch drags while the adjustment panel is open. Otherwise the page scrolls normally.
function bindCrop(canvas, shelf, settings, repaint) {
  const panel = $('cardCrop')
  const pos = settings.placement
  const sliders = { zoom: $('cardZoom'), x: $('cardX'), y: $('cardY') }
  const bounds = () => SlopCard.framing(shelf, settings.withCovers, pos)
  function sync() {
    for (const key of Object.keys(sliders)) sliders[key].value = pos[key]
    const { overflowX, overflowY } = bounds()
    sliders.x.disabled = overflowX < 0.01
    sliders.y.disabled = overflowY < 0.01
  }
  function update(values) {
    Object.assign(pos, values)
    sync()
    repaint()
  }
  sync()
  for (const [key, input] of Object.entries(sliders))
    input.oninput = () => update({ [key]: input.valueAsNumber })
  $('cardCenter').onclick = () => update({ x: 0.5, y: 0.5, zoom: 1 })
  panel.ontoggle = () => canvas.classList.toggle('cropping', panel.open)
  let drag
  canvas.onpointerdown = (e) => {
    if (!panel.open || e.button !== 0 || !e.isPrimary) return
    const { width, top } = canvas.getBoundingClientRect()
    const { height, overflowX, overflowY } = bounds()
    const scale = width / canvas.width
    if (e.clientY - top > height * scale) return
    drag = {
      id: e.pointerId,
      x: pos.x,
      y: pos.y,
      startX: e.clientX,
      startY: e.clientY,
      dx: overflowX * scale,
      dy: overflowY * scale,
    }
    canvas.setPointerCapture(e.pointerId)
  }
  canvas.onpointermove = (e) => {
    if (!drag || drag.id !== e.pointerId) return
    const clamp = (n) => Math.min(1, Math.max(0, n))
    update({
      x: drag.dx > 0.01 ? clamp(drag.x - (e.clientX - drag.startX) / drag.dx) : drag.x,
      y: drag.dy > 0.01 ? clamp(drag.y - (e.clientY - drag.startY) / drag.dy) : drag.y,
    })
  }
  canvas.onlostpointercapture = () => {
    drag = null
  }
}
async function paintCard(settings) {
  const showBookCovers = settings.withCovers
  const version = ++cardVersion,
    canvas = $('card'),
    info = $('shareNote')
  const controls = page.querySelectorAll('.shareBox .buttons button')
  const items = flags(),
    total = state.books.length,
    denom = rated().length,
    photo = selectedPhoto
  const ids = items.map((b) => b.id)
  const top = showBookCovers ? SlopCard.arrange(ids) : []
  const jackets = Array.from(page.querySelectorAll('.critiques summary .rowPic'))
  const active = () => version === cardVersion && canvas === $('card')
  controls.forEach((b) => (b.disabled = true))
  cardFile = null
  info.textContent = 'Preparing your card…'
  try {
    const images = {}
    const fonts = Promise.all(
      ['850 48px Nunito', '700 94px Nunito', '650 54px Nunito', '400 34px mono'].map((f) =>
        document.fonts.load(f).catch(() => {}),
      ),
    )
    const [shelf, mark] = await Promise.all([
      photo ? imageAt(photoURL(photo)) : null,
      imageAt('/angel/Heart.svg').catch(() => null),
      fonts,
      ...top.map(async (k, i) => {
        const img = jackets[i]?.querySelector('img')
        if (!img) return
        try {
          await img.decode()
          if (img.naturalWidth > 1) images[k] = img
        } catch {}
      }),
    ])
    if (!active()) return
    for (const [i, k] of top.entries()) {
      images[k] ??= titleJacket(items[i].title, i)
    }
    if (!active()) return
    // Reuse the decoded images while cropping. Only the latest painted frame is shareable.
    let revision = 0,
      timer
    function repaint() {
      if (!active()) return
      const frame = ++revision
      clearTimeout(timer)
      controls.forEach((b) => (b.disabled = true))
      cardFile = null
      SlopCard.draw(canvas.getContext('2d'), {
        total,
        denom,
        ids,
        images,
        shelf,
        mark,
        withCovers: showBookCovers,
        placement: settings.placement,
      })
      timer = setTimeout(
        () => {
          if (!active() || revision !== frame) return
          canvas.toBlob((blob) => {
            if (!active() || revision !== frame) return
            if (!blob) {
              info.textContent = 'Couldn’t prepare the card. Please reload.'
              return
            }
            cardFile = new File([blob], 'Library-Angel-Bookshelf.png', { type: 'image/png' })
            controls.forEach((b) => (b.disabled = false))
            info.textContent = ''
          }, 'image/png')
        },
        frame === 1 ? 0 : 100,
      )
    }
    if (shelf) bindCrop(canvas, shelf, settings, repaint)
    repaint()
  } catch {
    if (active())
      info.textContent = photo
        ? 'Couldn’t load this photo. Choose another or remove it.'
        : 'Couldn’t prepare the card. Please reload.'
  }
}
function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 30000)
}
Object.assign(actions, {
  rate: async () => {
    const current = (await api('reviews')).reviews
    if (
      state.books.some(
        (b) => current[b.id]?.policy !== meterPolicy || current[b.id].verdict === 'unscored',
      )
    ) {
      if (!state.connected) return connectKey()
      await api('review', {})
      await refresh('review', 'review')
    } else {
      reviewData = current
      renderReview()
    }
  },
  hideReview: () => {
    reviewData = null
    selectedPhoto = ''
    renderReview()
  },
  tiers: () =>
    showSheet(
      'Shelf personas',
      '<p>' +
        score.pct +
        ' slop · ' +
        booksCount(rated().length) +
        '</p><ol class="tierList">' +
        SlopCard.tiers
          .map(
            (t) =>
              '<li ' +
              (score.name === t.name ? 'aria-current="true"' : '') +
              '><div><strong>' +
              esc(t.name) +
              '</strong><span>' +
              esc(t.range) +
              '</span></div><p>' +
              esc(t.line) +
              '</p></li>',
          )
          .join('') +
        '</ol>',
    ),
  selectPhoto: () => {
    const photos = cardPhotos()
    if (!photos.length) return
    showSheet(
      'Saved shelf photos',
      '<div class="gallery">' +
        photos
          .map((id, i) =>
            act(
              'usePhoto',
              '<img loading="lazy" alt="" src="' + photoURL(id) + '">',
              selectedPhoto === id ? 'selectedPhoto' : '',
              id,
              'Shelf photo ' + (i + 1) + (selectedPhoto === id ? ', selected' : ''),
            ),
          )
          .join('') +
        '</div>',
    )
  },
  usePhoto: (id) => {
    if (!cardPhotos().includes(id)) return
    selectedPhoto = id
    closeSheet()
    renderReview()
  },
  removeCardPhoto: () => {
    selectedPhoto = ''
    renderReview()
  },
  save: () => {
    if (cardFile) download(cardFile, cardFile.name)
  },
  share: async () => {
    const file = cardFile
    if (!file) return
    try {
      if (navigator.share && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] })
      } else if (navigator.clipboard?.write && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': file })])
        notice('Card copied. Paste it into your post.')
      } else {
        download(file, file.name)
        notice('Card saved. Attach it to your post.')
      }
    } catch (e) {
      if (e.name !== 'AbortError') notice('Use Save image to share the card.')
    }
  },
})
