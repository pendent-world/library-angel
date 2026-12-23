let uploading = false,
  queue = [],
  cropIndex,
  submission
function photoPage() {
  brand('photos')
  page.className = 'stage upload'
  if (state.job) {
    $('bar').hidden = false
    page.innerHTML =
      '<section class="processing">' +
      hexArt('@') +
      progressBlock() +
      (state.books.length ? act('home', 'Back to map', 'textBtn outside') : '') +
      '</section>'
    return
  }
  queue = [...state.draft]
  const last = state.latest,
    empty = last?.kind === 'import' && ['empty', 'failed'].includes(last.outcome)
  page.innerHTML =
    '<section class="intake">' +
    '<h1>Add books</h1><p>Photograph a shelf or a few covers. Make sure the titles are easy to read.</p>' +
    (empty
      ? '<p>' +
        (last.outcome === 'empty'
          ? 'No recognizable books. Try a closer view.'
          : 'We couldn’t read those photos. Please try again.') +
        '</p>'
      : '') +
    (state.hosted ? '<p>' + state.remaining + ' of 3 submissions left this month</p>' : '') +
    (state.remaining === 0
      ? '<p>' + apiErrors.limit + '</p>'
      : '<div id="drop">' +
        act('files', ico('photo') + 'Choose photos', 'choose') +
        '<span>Or drop shelf photos here</span>' +
        act('camera', 'Take a photo', 'textBtn') +
        '</div>') +
    '<div id="photos"></div>' +
    (state.canNotify && state.remaining !== 0
      ? '<label class="readyMail" hidden><input id="notifyReady" type="checkbox">Email me when my map is ready</label>'
      : '') +
    '<div id="uploadActions"></div>' +
    act(state.books.length ? 'home' : 'profile', ico('back') + ' Back', 'backLink') +
    '<p class="meta">Scanning sends the selected photos to OpenAI using ' +
    (state.hosted
      ? 'Library Angel’s API balance. Photos stay in your private account until you delete them.'
      : 'your API balance. Photos stay on this computer until you delete them.') +
    ' Library Angel may search public book descriptions by title and author to find topics.</p></section>'
  angel.frameForm(1, state.books.length ? 0 : 2)
  const drop = $('drop')
  if (drop) {
    drop.ondragover = (e) => {
      e.preventDefault()
      drop.classList.add('over')
    }
    drop.ondragleave = () => drop.classList.remove('over')
    drop.ondrop = (e) => {
      e.preventDefault()
      drop.classList.remove('over')
      upload(e.dataTransfer.files)
    }
  }
  showQueue()
}
function showQueue() {
  if (!$('photos')) return
  if ($('notifyReady')) {
    $('notifyReady').parentElement.hidden = !queue.length
    $('notifyReady').disabled = uploading
    if (!queue.length) $('notifyReady').checked = false
  }
  $('photos').innerHTML = queue
    .map(
      (id, i) =>
        '<div class="thumb">' +
        act('preview', '<img alt="Photo ' + (i + 1) + '" src="' + photoURL(id) + '">', '', id) +
        act('remove', ico('close'), 'mini', i, 'Remove photo ' + (i + 1)) +
        act('crop', ico('crop'), 'cropBtn', i, 'Crop photo ' + (i + 1)) +
        '</div>',
    )
    .join('')
  $('uploadActions').innerHTML = uploading
    ? '<progress aria-label="Preparing photos"></progress><p class="meta">' +
      (submission ? 'Starting your scan…' : 'Uploading photos…') +
      ' Keep this tab open for now.</p>'
    : !state.connected
      ? act('key', 'Connect OpenAI', 'solid')
      : queue.length && state.remaining !== 0
        ? act('submit', 'Scan ' + count(queue.length, 'photo'), 'solid')
        : ''
}
async function prepare(file, crop) {
  let im
  try {
    im = await createImageBitmap(file, { imageOrientation: 'from-image' })
  } catch {
    const { heicTo, isHeic } = await import('./heic.js')
    if (!(await isHeic(file))) throw Error('image')
    im = await createImageBitmap(await heicTo({ blob: file, type: 'image/jpeg', quality: 0.98 }))
  }
  try {
    const z = crop?.zoom || 1,
      w = im.width / z,
      h = im.height / z,
      x = ((im.width - w) * (crop?.x || 0)) / 100,
      y = ((im.height - h) * (crop?.y || 0)) / 100
    const canvas = document.createElement('canvas')
    let ratio = Math.min(1, 6000 / Math.max(w, h), Math.sqrt(16000000 / (w * h)))
    for (let i = 0; i < 5; i++) {
      canvas.width = Math.max(1, Math.round(w * ratio))
      canvas.height = Math.max(1, Math.round(h * ratio))
      const c = canvas.getContext('2d')
      c.fillStyle = 'white'
      c.fillRect(0, 0, canvas.width, canvas.height)
      c.drawImage(im, x, y, w, h, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise((r) =>
        canvas.toBlob(r, 'image/jpeg', [0.95, 0.9, 0.85, 0.82, 0.8][i]),
      )
      if (blob && blob.size <= 4100000) return blob
      if (i >= 1) ratio *= 0.8
    }
    throw Error('size')
  } finally {
    im.close()
  }
}
async function syncQueue() {
  queue = [...new Set(queue)]
  await api('draft', { ids: queue })
  state.draft = queue.slice()
  submission = null
  showQueue()
}
async function upload(files) {
  if (uploading || !files.length || !state || state.job) return
  uploading = true
  showQueue()
  try {
    for (const file of files) {
      try {
        const { id } = await api('upload', await prepare(file))
        queue = [...new Set([...queue, id])]
        state.draft = queue.slice()
        submission = null
        showQueue()
      } catch (e) {
        problem(e)
      }
    }
  } finally {
    uploading = false
    showQueue()
  }
}
for (const key of ['files', 'camera'])
  $(key).onchange = (e) => {
    const files = Array.from(e.target.files)
    e.target.value = ''
    upload(files)
  }
async function crop(i) {
  const src = photoURL(queue[i]),
    img = await imageAt(src)
  cropIndex = +i
  showSheet(
    'Crop photo',
    '<div class="cropFrame" style="aspect-ratio:' +
      img.width +
      '/' +
      img.height +
      '"><img id="cropImg" alt="Crop preview" src="' +
      src +
      '"></div><form id="editCrop">' +
      [
        ['x', 'Horizontal'],
        ['y', 'Vertical'],
        ['zoom', 'Zoom'],
      ]
        .map(
          ([k, label]) =>
            '<label>' +
            label +
            '<input type="range" name="' +
            k +
            '" ' +
            (k === 'zoom'
              ? 'min="1" max="5" step=".05" value="1"'
              : 'min="0" max="100" value="50"') +
            '></label>',
        )
        .join('') +
      act('apply', 'Apply crop', 'solid') +
      '</form>',
  )
  $('editCrop').oninput = () => {
    const { x, y, zoom } = Object.fromEntries(new FormData($('editCrop')))
    $('cropImg').style.cssText =
      'transform-origin:' + x + '% ' + y + '%;transform:scale(' + zoom + ')'
  }
}
async function applyCrop() {
  const p = Object.fromEntries(new FormData($('editCrop')))
  const f = await (await fetch(photoURL(queue[cropIndex]))).blob()
  const { id } = await api('upload', await prepare(f, p))
  queue[cropIndex] = id
  await syncQueue()
  closeSheet()
}
function photos() {
  showSheet(
    'Your photos',
    '<div class="gallery">' +
      state.photos
        .map((id, i) =>
          act('picture', '<img alt="Photo ' + (i + 1) + '" src="' + photoURL(id) + '">', '', id),
        )
        .join('') +
      '</div>' +
      act('add', 'Add photos', 'solid bottom'),
  )
}
async function backup() {
  const archive = await api('backup')
  for (const p of archive.photos) {
    const r = await fetch(photoURL(p.id))
    if (!r.ok) throw Error('missing')
    p.image = await new Promise((resolve, reject) => {
      const f = new FileReader()
      f.onload = () => resolve(f.result)
      f.onerror = reject
      r.blob()
        .then((b) => f.readAsDataURL(b))
        .catch(reject)
    })
  }
  download(new Blob([JSON.stringify(archive)], { type: 'application/json' }), 'private-shelf.json')
  closeSheet()
}
$('restore').onchange = async (e) => {
  const file = e.target.files[0]
  e.target.value = ''
  if (!file) return
  try {
    const { payload, signature, photos, format } = JSON.parse(await file.text())
    if (format !== 1) throw Error('invalid')
    for (const p of photos) {
      if (!p.image.startsWith('data:image/jpeg;base64,')) throw Error('invalid')
      const bytes = Uint8Array.from(atob(p.image.split(',')[1]), (c) => c.charCodeAt(0))
      await api('restore-photo?id=' + encodeURIComponent(p.id), new Blob([bytes]), {
        'X-Photo-Token': p.token,
      })
    }
    await api('restore', { payload, signature })
    await refresh('map')
  } catch {
    notice('Use a backup from this account or installation.')
  }
}
Object.assign(actions, {
  files: () => $('files').click(),
  camera: () => $('camera').click(),
  restore: () => $('restore').click(),
  photos,
  backup,
  crop,
  apply: applyCrop,
  preview: (id) =>
    showSheet(
      'Photo',
      '<img class="largePhoto" alt="Shelf photo" src="' + photoURL(id) + '">',
      true,
    ),
  picture: (id) =>
    showSheet(
      'Shelf photo',
      '<img class="largePhoto" alt="Shelf photo" src="' +
        photoURL(id) +
        '">' +
        act('deletePhoto', 'Delete photo', 'textBtn outside', id),
    ),
  deletePhoto: (id) =>
    showSheet(
      'Delete photo?',
      '<p>The books stay on your map.</p>' +
        act('confirmDelete', 'Delete photo', 'solid bottom', id) +
        act('close', 'Cancel', 'textBtn outside'),
    ),
  confirmDelete: async (id) => {
    await api('delete-photo', { id })
    if (selectedPhoto === id) selectedPhoto = ''
    await refresh()
  },
  remove: async (i) => {
    if (uploading) return
    queue.splice(+i, 1)
    await syncQueue()
  },
  submit: async () => {
    if (uploading || !queue.length) return
    uploading = true
    submission ??= crypto.randomUUID()
    showQueue()
    try {
      try {
        await api('import', { id: submission, notifyReady: !!$('notifyReady')?.checked })
      } catch (error) {
        // The server may have committed even if Safari dropped the response.
        if (!state || error.message === 'login') throw error
        const check = await api('state?progress=1').catch(() => null)
        if (check?.job?.id !== submission && check?.latest?.id !== submission) throw error
      }
      submission = null
      reviewData = null
      await refresh('photos', 'import')
    } finally {
      uploading = false
      showQueue()
    }
  },
})
const initialLoad = angel.sample
  ? angel.loadSample(angel.initial)
  : refresh(location.hash === '#changes' ? 'map' : null, null, angel.initial)
delete angel.initial
initialLoad.catch((e) => {
  if (e.message !== 'login') {
    brand('login')
    page.className = 'processing'
    page.innerHTML =
      '<h2>' +
      esc(apiErrors[e.message] || apiErrors.service) +
      '</h2>' +
      act('reload', 'Retry', 'soft')
    actions.reload = () => location.reload()
  }
})
