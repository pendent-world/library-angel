'use strict'
const $ = (id) => document.getElementById(id)
const esc = (s) =>
  String(s ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
const shapes = {
  plus: 'M12 4v16M4 12h16',
  close: 'M6 6l12 12M6 18L18 6',
  search: 'M18 18l4 4M3 10.5a7.5 7.5 0 1 1 15 0 7.5 7.5 0 1 1-15 0',
  book: 'M12 6C9 4 6 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-4-1-7 0-10 2v15',

  photo:
    'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 17l6-6 6 6 3-3 3 3M16 7a1 1 0 1 1 0 2 1 1 0 1 1 0-2',
  back: 'M15 5l-7 7 7 7',
  left: 'M20 12H4m7-7-7 7 7 7',
  right: 'M4 12h16m-7-7 7 7-7 7',
  next: 'M9 5l7 7-7 7',
  check: 'M4 12l5 5L20 6',
  share: 'M5 12v8h14v-8M12 15V2m-4 4 4-4 4 4',
  menu: 'M4 6h16M4 12h16M4 18h16',
  crop: 'M6 2v16h16M2 6h16v16',
}
const ico = (k) =>
  '<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
  shapes[k] +
  '"/></svg>'
const act = (a, text, cls = '', id = '', label = '') =>
  '<button type="button" class="' +
  cls +
  '" data-act="' +
  a +
  '" data-id="' +
  esc(id) +
  '"' +
  (label ? ' aria-label="' + esc(label) + '"' : '') +
  '>' +
  text +
  '</button>'
const page = $('page'),
  modal = $('modal')
const count = (n, w) => n + ' ' + w + (n === 1 ? '' : 's')
const pluralName = (n) => n + (/s$/i.test(n) ? '’' : '’s')
let dialogStack = [],
  noticeTimer
function closeSheet() {
  modal.close()
  dialogStack = []
}
function showSheet(title, body, wide = false) {
  if (modal.open) {
    const state = null
    // Retain the original rows, open alternatives and in-flight save indicators
    // when the parent drills into a title correction.
    const content =
      modal.classList.contains('matchList') || $('edit') ? [...modal.childNodes] : modal.innerHTML
    dialogStack.push([content, modal.scrollTop, modal.className, state])
  }
  modal.className = wide ? 'wide' : ''
  modal.innerHTML =
    '<div class="dlHead">' +
    (dialogStack.length ? act('prev', ico('back'), 'round', '', 'Previous') : '') +
    '<h2 id="dlgTitle">' +
    esc(title) +
    '</h2>' +
    act('close', ico('close'), 'round', '', 'Close') +
    '</div><div class="dlBody">' +
    body +
    '</div>'
  if (!modal.open) modal.showModal()
  modal.scrollTop = 0
}
function prev() {
  if (!dialogStack.length) {
    closeSheet()
    return
  }
  const [content, scroll, cls, state] = dialogStack.pop()
  modal.className = cls
  if (Array.isArray(content)) modal.replaceChildren(...content)
  else modal.innerHTML = content
  modal.scrollTop = scroll
  if (modal.classList.contains('matchList')) matchCount()
}
function notice(msg, duration = 3600, above = false) {
  clearTimeout(noticeTimer)
  $('notice').classList.toggle('above', above)
  $('notice').hidden = false
  $('notice').textContent = msg
  noticeTimer = setTimeout(() => ($('notice').hidden = true), duration)
}
const apiErrors = {
  setup: 'Library Angel needs to finish setup.',
  key: 'Connect a valid OpenAI key to continue.',
  rate: 'Please wait a moment before trying again.',
  request: 'OpenAI rejected the request.',
  billing: 'The OpenAI project has no available credits.',
  access: 'This project does not have access to GPT-6.1 Terra.',
  unknown: 'The last request was interrupted. Its cost is unknown.',
  timeout: 'The last request timed out. Its cost is unknown.',
  budget: 'Library Angel has reached its monthly spending limit.',
  conflict: 'This book changed on another device. Reload to see the current shelf.',
  busy: 'Another change is being saved. Please refresh and try again.',
  network: 'The connection was interrupted.',
  invalid: 'Please check the information and try again.',
  image: 'This image couldn’t be read. Try a different view.',
  size: 'This image is too large. Try a closer photo.',
  limit: 'Your three submissions are used for this month.',
  service: 'The service is temporarily unavailable.',
  missing: 'That item is no longer available.',
  noCover: 'No matching cover found. Your cover hasn’t changed.',
  malformed: 'Some details could not be read.',
}
let state,
  screen = '',
  focusId = '@',
  pollTimer,
  working = false,
  selectedPhoto = '',
  reviewData,
  progressRequest
const actions = {
  close: closeSheet,
  prev,
  home: () => goto('map'),
  options: settings,
  add: () => goto('photos'),
  search: () => search(),
  key: connectKey,
}
const photoURL = (id) => '/api/photo?id=' + encodeURIComponent(id)
const source = (url, label) =>
  url?.startsWith('https://')
    ? '<a class="reading" href="' +
      esc(url) +
      '" target="_blank" rel="noreferrer">' +
      esc(label) +
      '</a>'
    : ''
async function api(path, value, headers = {}, signal) {
  const post = value !== undefined,
    binary = value instanceof Blob
  const r = await fetch('/api/' + (path === 'state' ? 'state?compact=1' : path), {
    method: post ? 'POST' : 'GET',
    cache: 'no-store',
    keepalive: path === 'match' || path === 'feedback',
    signal,
    credentials: 'same-origin',
    headers: post
      ? {
          'Content-Type': binary ? 'image/jpeg' : 'application/json',
          ...headers,
        }
      : {},
    body: post ? (binary ? value : JSON.stringify(value)) : undefined,
  })
  const data = await r.json().catch(() => null)
  if (signal?.aborted) throw Error('cancelled')
  if (!r.ok || !data) throw Error(data?.error || 'service')
  return data
}
function problem(e) {
  const msg = apiErrors[e.message] || 'Couldn’t finish. Please try again.'
  if (modal.open) {
    let p = $('issue')
    if (!p) {
      p = document.createElement('p')
      p.id = 'issue'
      p.role = 'alert'
      modal.querySelector('.dlBody').append(p)
    }
    p.textContent = msg
  } else notice(msg)
}
const booksCount = (n) => count(n, 'book')
function brand(kind) {
  screen = kind
  $('bar').hidden = ['welcome', 'login', 'start', 'photos'].includes(kind)
  document.body.dataset.page = kind
  const name = state?.profile && kind !== 'admin' ? pluralName(state.profile.name) + ' shelf' : ''
  $('wordmark').textContent = angel.sample ? 'Sample map' : name
  const title = [name, 'Library Angel'].filter(Boolean).join(' · ')
  document.title = title
  const button = $('brandButton')
  const menu = !!state && !angel.sample
  button.disabled = !state
  button.dataset.act = angel.sample ? 'exitSample' : menu ? 'options' : 'home'
  button.setAttribute(
    'aria-label',
    angel.sample ? 'Back to Library Angel' : menu ? title + ' · Open shelf menu' : title,
  )
  if (menu) {
    button.setAttribute('aria-haspopup', 'dialog')
    button.setAttribute('aria-controls', 'modal')
  } else {
    button.removeAttribute('aria-haspopup')
    button.removeAttribute('aria-controls')
  }
  for (const a of $('tabs').children) {
    if (a.hash === '#' + kind) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  }
}
function setup() {
  brand('start')
  page.className = 'stage'
  const p = state.profile || {}
  const select = (max, n) =>
    '<option value="" ' +
    (n === null ? 'selected' : '') +
    '>—</option>' +
    Array.from(
      { length: max + 1 },
      (_, i) =>
        '<option ' + (n !== null && i === (n || 0) ? 'selected' : '') + '>' + i + '</option>',
    ).join('')
  page.innerHTML =
    '<form class="intake" id="setup"><h1>' +
    (p.name ? 'Your shelf' : 'Who’s reading?') +
    '</h1><label>Name or nickname<input class="input" name="name" maxlength="24" autocomplete="off" value="' +
    esc(p.name) +
    '" required></label><div class="ages"><label>Years<select name="years" class="input">' +
    select(18, p.years) +
    '</select></label><label>Months<select name="months" class="input">' +
    select(11, p.months) +
    '</select></label></div><button class="solid" id="cta">' +
    (p.name ? 'Save' : 'Continue ' + ico('right')) +
    '</button>' +
    (p.name ? act('home', 'Cancel', 'textBtn') : act('restore', 'Restore a backup', 'textBtn')) +
    '</form>'
  angel.frameForm(2, p.name ? 0 : 1)
}
function connectKey() {
  showSheet(
    'OpenAI key',
    '<form id="key" class="intake"><p>Your local server keeps this key in memory until you quit. Scans and book research use your OpenAI balance.</p><label>API key<input class="input" name="value" type="password" autocomplete="off" maxlength="512" required placeholder="sk-…"></label><button class="solid">Connect</button>' +
      source('https://platform.openai.com/api-keys', 'Manage OpenAI keys') +
      (state.connected ? act('disconnect', 'Disconnect', 'textBtn') : '') +
      '</form>',
  )
}
function settings() {
  showSheet(
    'Your shelf',
    '<div class="settings">' +
      (screen === 'welcome' ? '' : '<a href="#welcome" class="profileRow">Library Angel home</a>') +
      (state.profile
        ? act('profile', 'Name and age', 'profileRow') +
          act('photos', 'Your photos · ' + state.photos.length, 'profileRow') +
          (state.skipped?.length
            ? act('skipped', 'Skipped books · ' + state.skipped.length, 'profileRow')
            : '') +
          act('saved', 'Reading preferences', 'profileRow') +
          act('backup', 'Save private backup', 'profileRow') +
          act('erase', 'Delete this shelf', 'profileRow')
        : '') +
      act('key', 'OpenAI key' + (state.connected ? ' · Connected' : ''), 'profileRow') +
      angel.infoLinks +
      '</div>',
  )
}
function goto(dest, replace = false, ring) {
  if (dest === 'map' && !state.profile) dest = 'start'
  const hash = '#' + dest
  if (location.hash !== hash)
    history[replace ? 'replaceState' : 'pushState'](
      { inside: replace ? !!history.state?.inside : true, ring },
      '',
      hash,
    )
  render()
}
function render() {
  closeSheet()
  const [path, id] = location.hash.slice(1).split('/')
  if (angel.sample) {
    if (state) renderMap(path === 'map' ? id : '@')
    window.scrollTo(0, 0)
    return
  }
  if (!state) return

  if (path === 'welcome' || (!path && !state.profile)) angel.welcome()
  else if (!state.profile || path === 'start') setup()
  else if (path === 'photos' || path === 'scan') photoPage()
  else if (path === 'review') renderReview()
  else if (path === 'changes' && state.last) renderMap('@', true)
  else if (!state.books.length && !state.observations.length && !state.job) photoPage()
  else renderMap(id || '@')
  window.scrollTo(0, 0)
}
async function refresh(dest, started, request = api('state')) {
  state = await request
  stopPolling()
  if (started && !state.job && state.latest?.kind === started) {
    const l = state.latest
    if (started === 'review') reviewData = (await api('reviews')).reviews
    if (started === 'import') dest = l.first ? 'map' : 'changes'
    if (l.warning) notice(apiErrors[l.warning] || apiErrors.malformed)
  }
  // A discarded tab can reopen here after the worker has already finished.
  // Keep this route distinct from deliberately adding another set of photos.
  const route = dest || location.hash.slice(1)
  if (
    state.job?.kind === 'import' &&
    (route === 'photos' || (!state.books.length && !route.startsWith('admin')))
  )
    dest = 'scan'
  else if (!state.job && route === 'scan') {
    const last = state.latest
    dest =
      state.draft.length || last?.outcome === 'cancelled'
        ? 'photos'
        : last?.kind === 'import' && !last.first
          ? 'changes'
          : 'map'
  }
  if (state.job && !state.job.paused) schedule()
  if (dest) goto(dest, true)
  else render()
}
function stopPolling() {
  clearTimeout(pollTimer)
  progressRequest?.abort()
  progressRequest = null
}
function schedule(delay = 3000) {
  stopPolling()
  if (!state?.job || state.readOnly || document.body.dataset.admin || document.hidden) return
  pollTimer = setTimeout(checkProgress, delay)
}
async function checkProgress() {
  const current = state
  if (savingMatches.size) return
  if (!current?.job || current.readOnly || document.hidden || document.body.dataset.admin) return
  const request = new AbortController()
  progressRequest = request
  const deadline = setTimeout(() => request.abort(), 15000)
  const read = (path) => api(path, undefined, {}, request.signal)
  const stale = () => progressRequest !== request || state !== current
  try {
    const progress = await read('state?progress=1')
    if (stale()) return
    if (progress.job) {
      current.job = progress.job
      if ($('progress')) $('progress').innerHTML = progressText()
      if (!progress.job.paused) schedule()
      return
    }
    const next = await read('state')
    if (stale()) return
    if (next.job) {
      current.job = next.job
      schedule(0)
      return
    }
    const oldFocus = current.map.nodes.find((n) => n.id === focusId)
    const l = next.latest
    const reviewed = l?.kind === 'review' && l.outcome !== 'cancelled'
    const reviews = reviewed ? (await read('reviews')).reviews : null
    if (stale()) return
    state = next
    reviewData = reviews
    if (reviewed) goto('review', true)
    else if (l?.kind === 'import' && !l.first && l.outcome !== 'cancelled') goto('changes', true)
    else if (l?.kind === 'edit') {
      const k = oldFocus?.path
        .slice()
        .reverse()
        .find((id) => next.map.nodes.some((n) => n.id === id))
      if (screen === 'map' && (modal.open || location.hash === '#changes'))
        updateBehindMatches(k || '@')
      else goto(k ? 'map/' + k : 'map', true)
    } else goto(l?.outcome === 'cancelled' ? 'photos' : 'map', true)
    if (l?.warning) notice(apiErrors[l.warning] || 'Some details are still missing.')
    else if (l?.failed?.length && l.first)
      notice('Couldn’t read photo ' + l.failed.join(', ') + '.')
  } catch (err) {
    if (stale()) return
    const hint = $('checkStatus')
    if (hint) hint.textContent = 'Reconnecting to check progress. No need to start over.'
    schedule(5000)
  } finally {
    clearTimeout(deadline)
    if (progressRequest === request) progressRequest = null
  }
}
function progressText() {
  const j = state.job
  if (!j) return ''
  if (j.paused)
    return (
      '<p role="alert">' +
      esc(apiErrors[j.paused] || apiErrors.service) +
      '</p>' +
      (j.paused === 'key' && !state.hosted ? act('key', 'OpenAI key', 'textBtn') : '') +
      '<div class="buttons">' +
      act('resolve', 'Retry', 'soft', 'retry') +
      act('resolve', j.stage === 'scan' ? 'Skip photo' : 'Keep results', 'solid', 'skip') +
      '</div>' +
      (j.stage === 'review' ? act('resolve', 'Skip this book', 'textBtn', 'skipBook') : '') +
      act('resolve', 'Cancel', 'textBtn', 'cancel')
    )
  const scan = j.stage === 'scan'
  const total = scan ? j.total : j.workTotal
  const count = scan ? j.index : j.workLeft
  const known =
    Number.isSafeInteger(total) &&
    total > 0 &&
    Number.isSafeInteger(count) &&
    count >= 0 &&
    count <= total
  const done = known ? (scan ? count : total - count) : 0
  let label =
    j.stage === 'prepare'
      ? j.kind === 'edit'
        ? 'Saving your changes'
        : 'Preparing your books'
      : scan
        ? 'Reading photo'
        : j.stage === 'review'
          ? 'Checking books'
          : j.stage === 'covers'
            ? 'Finding covers'
            : j.stage === 'research'
              ? 'Looking up books'
              : 'Mapping books'
  if (!scan && count === 0) label = 'Saving your results'
  else if (known)
    label += scan
      ? ' ' + Math.min(done + 1, total) + ' of ' + total + (j.effort === 'medium' ? ' again' : '')
      : ' · ' + done + ' of ' + total
  const meter = known ? ' max="' + total + '" value="' + done + '"' : ''
  return (
    '<p>' +
    esc(label) +
    '</p><progress aria-label="' +
    esc(label) +
    '"' +
    meter +
    '></progress>' +
    '<p class="meta" id="checkStatus">' +
    (state.hosted
      ? j.kind === 'import'
        ? j.notifyReady
          ? 'You can lock your phone or close this tab. We’ll email you when your map is ready.'
          : 'You can lock your phone or close this tab. Your map will be here when it’s ready.'
        : 'You can close this tab. Come back to Library Angel to see your results.'
      : 'You can close this tab. Keep Library Angel running on your computer.') +
    '</p>'
  )
}
const progressBlock = () =>
  state.job ? '<div id="progress" role="status">' + progressText() + '</div>' : ''
Object.assign(actions, {
  profile: () => goto('start'),
  disconnect: async () => {
    await api('key', { value: '' })
    await refresh()
  },
  resolve: async (action) => {
    await api('resolve', { id: state.job.id, action })
    if (action === 'cancel') {
      stopPolling()
      await refresh(state.job.kind === 'import' ? 'photos' : 'map')
    } else await refresh()
  },
  erase: () =>
    showSheet(
      'Delete this shelf?',
      '<p>This removes the name, age, books, photos and map. Save a backup first if you want to restore them.</p>' +
        act('confirmErase', 'Delete shelf', 'solid bottom') +
        act('close', 'Cancel', 'textBtn outside'),
    ),
  confirmErase: async () => {
    await api('reset', {})
    reviewData = null
    selectedPhoto = ''
    await refresh('start')
  },
})
document.addEventListener('submit', async (e) => {
  e.preventDefault()
  if (working) return
  working = true
  const form = e.target,
    data = Object.fromEntries(new FormData(form))
  const btn = form.querySelector('button:not([type=button])')
  if (btn) btn.disabled = true
  try {
    if (form.id === 'setup') {
      const isNew = !state.profile
      const noAge = data.years === '' && (data.months === '' || data.months === '0')
      await api('setup', {
        ...data,
        years: noAge ? null : +data.years,
        months: noAge ? null : +data.months,
      })
      await refresh(isNew ? 'photos' : 'map')
    } else if (form.id === 'key') {
      await api('key', data)
      form.reset()
      await refresh()
    } else if (form.getAttribute('id') === 'edit')
      await amend(data.id, { ...data, refreshCover: data.refreshCover === 'on' })
  } catch (e) {
    problem(e)
  } finally {
    working = false
    if (btn) btn.disabled = false
  }
})
document.addEventListener('click', async (e) => {
  const a = e.target.closest('#tabs a')
  if (a) {
    e.preventDefault()
    goto(a.hash.slice(1))
    return
  }
  if (e.target === modal) {
    const r = modal.getBoundingClientRect()
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      closeSheet()
    return
  }
  const b = e.target.closest('[data-act]')
  if (!b || b.disabled) return
  try {
    await actions[b.dataset.act]?.(b.dataset.id)
  } catch (err) {
    problem(err)
  }
})
document.addEventListener('keydown', (e) => {
  if (e.key === '/' && screen === 'map' && !modal.open) {
    e.preventDefault()
    search()
  }
})
modal.oncancel = (e) => {
  e.preventDefault()
  prev()
}
window.onpopstate = render
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopPolling()
  else schedule(0)
})
window.addEventListener('online', () => schedule(0))
window.onpageshow = (e) => {
  if (!e.persisted) return
  if (state?.job) schedule(0)
  else location.reload()
}
$('tools').firstElementChild.innerHTML = ico('search')
$('tools').lastElementChild.innerHTML = ico('plus') + '<span>Add photos</span>'
$('tools').lastElementChild.setAttribute('aria-label', 'Add photos')
