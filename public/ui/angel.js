// The sample lives in a separate document. It never loads a signed-in shelf.
const angel = (() => {
  const sample = new URLSearchParams(location.search).has('sample')
  const infoLinks = `<nav class="infoLinks" aria-label="Information">
    <a href="/contact">Contact</a><a href="/terms" aria-label="Terms of Service">Terms</a><a href="/privacy" aria-label="Privacy Policy">Privacy</a><a href="https://github.com/pendent-world/library-angel" target="_blank" rel="noopener noreferrer">GitHub</a>
  </nav>`
  const scenes = [
    [
      'updraft',
      'A little girl waves at a flying book over the sea. Four ribbons stream behind it.',
    ],
    [
      'lighthouse',
      'The child photographs the lighthouse shelves. The book waits at the window.',
    ],
    [
      'window-seat',
      'On the train, the little reader watches a ladybug walk across a page.',
    ],
  ]
  function art(i) {
    const [key, alt] = scenes[i]
    return `<figure class="plate" data-photo="${key}"><img class="sceneImage" sizes="(max-width:760px) 110vw, max(62vw, 150vh)" srcset="/angel/${key}-960.webp 960w, /angel/${key}-1586.webp 1586w" src="/angel/${key}-1586.webp" alt="${alt}" fetchpriority="high"></figure>`
  }
  function welcome() {
    closeSheet()
    brand('welcome')
    page.className = 'opening home'
    const side = !state
      ? `<a class="signinbutton" href="#login">Sign in ${ico('next')}</a>`
      : act('options', 'Shelf menu ' + ico('next'), 'signinbutton')
    const cta = state?.profile ? 'Open my shelf' : 'Map my bookshelf'
    page.innerHTML =
      art(0) +
      `<section class="leaf"><div class="center">
    <h1><img class="heart" src="/angel/Heart.svg" alt=""><img class="heroLogo" src="/angel/Wordmark.svg" alt="Library Angel"></h1>
    <p class="intro">Turn a photo of your child’s bookshelf into a map of stories to explore together.</p>
    <div class="homeButtons"><a class="solid" href="${state?.profile ? '#map' : '#start'}">
     <svg class="cursor" viewBox="0 0 11 13" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 1H3V2H5V3H7V4H8V5H10V6H11V7H10V8H8V9H7V10H5V11H3V12H1Z"/></svg> ${cta}</a>
     <a class="under" href="?sample">Explore a sample map ${ico('right')}</a>
    </div></div><footer>${infoLinks}${side}</footer></section>`
    window.scrollTo(0, 0)
  }
  // Preserve the real form nodes and their input, upload and validation listeners.
  function frameForm(i, step) {
    const form = page.querySelector('.intake')
    const tools = state ? act('options', 'Shelf menu ' + ico('next'), 'signinbutton') : ''
    const section = document.createElement('section')
    section.className = 'leaf'
    section.innerHTML = `<div class="center">
   <a class="miniBrand" href="#welcome" aria-label="Library Angel home"><img src="/angel/Library-Angel-Horizontal.svg" alt="Library Angel"></a>
   ${step ? `<div class="step"><span aria-hidden="true">✦</span> Step ${step} of 2</div>` : ''}</div>
   <footer>${screen === 'login' ? '<nav class="infoLinks"><a href="/contact">Contact</a></nav>' : infoLinks}${tools}</footer>`
    section.firstElementChild.append(form)
    page.className = 'opening' + (screen === 'photos' ? ' upload' : '')
    page.innerHTML = art(i)
    page.append(section)
  }
  async function loadSample(request) {
    const r = await request
    if (!r.ok) throw Error('service')
    state = {
      ...(await r.json()),
      readOnly: true,
      feedback: {},
      observations: [],
      photos: [],
      draft: [],
    }
    document.body.dataset.sample = 'true'
    $('wordmark').setAttribute('aria-hidden', 'true')
    $('tabs').innerHTML = '<a href="#map">Sample map</a>'
    $('tools').lastElementChild.outerHTML = '<a class="solid" href="/#map">Map my bookshelf</a>'
    actions.exitSample = () => location.assign('/')
    render()
  }
  // Start the account check while the map and upload scripts load.
  const initial = sample ? fetch('/angel/sample.json') : api('state')
  initial.catch(() => {}) // photos.js handles failures when all routes are ready.
  return { welcome, frameForm, sample, loadSample, infoLinks, initial }
})()
