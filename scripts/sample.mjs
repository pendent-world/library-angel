// Build the public example from the catalog and bundled covers, without accessing any accounts.
import { existsSync, writeFileSync } from 'node:fs'
import { browserMap, catalog, newState, graph, recommend } from '../server/books.mjs'
import { readings, castArt } from './sample-topics.mjs'

// Prefer clear English-language editions where the default jacket is translated or hard to read.
// These choices only affect the public example. Each pair is a cover ID and its edition ID.
const editions = {
  OL52987W: [15773142, 'OL56971309M'], // The Very Hungry Caterpillar
  OL831023W: [15137568, 'OL20942919M'], // The Snowy Day
  OL2162545W: [8053052, 'OL20698847M'], // Swimmy
  OL114926W: [50827, 'OL7292048M'], // A Tree Is Nice
  OL52975W: [259393, 'OL2843919M'], // The Very Busy Spider
  OL807816W: [104680, 'OL7355911M'], // Each Peach Pear Plum
  OL2162569W: [8771768, 'OL27292575M'], // Little Blue and Little Yellow
  OL82700W: [435445, 'OL37222M'], // Olivia
  OL3243597W: [430095, 'OL4261312M'], // A Chair for My Mother
  OL587083W: [435207, 'OL7729198M'], // Dear Zoo
  OL1938178W: [110273, 'OL7360739M'], // The Gruffalo
  OL16358529W: [15224937, 'OL24110625M'], // A Butterfly Is Patient
  OL2724692W: [8444389, 'OL17466028M'], // The Listening Walk
  OL2347031W: [114475, 'OL7363805M'], // Planting a Rainbow
  OL547445W: [6592187, 'OL24362572M'], // The Napping House
}
function jacket({ id, cover, source }) {
  const edition = editions[id]
  if (edition) return { cover: edition[0], source: 'https://openlibrary.org/books/' + edition[1] }
  if (!Number.isSafeInteger(cover) || cover <= 0) throw Error('Missing sample cover for ' + id)
  return { cover, source }
}

const profile = { name: 'Robin', years: 3, months: 0 }
const sample = { ...newState(), id: 'library-angel-sample', profile: { ...profile, asOf: new Date().toISOString() } }
sample.books = Array.from(readings, ([id, topics]) => {
  const book = catalog.find((b) => b.id === id)
  return {
    id: 'book-' + id,
    title: book.title,
    creator: book.creator,
    catalogId: id,
    ...jacket(book),
    observations: [],
    editions: [],
    content: { known: true, summary: book.summary, craft: [], topics },
  }
})
const map = graph(sample)
// Keep the familiar six positions as the number of matching books changes.
const order = ['Animals', 'Words & ideas', 'Our world', 'People', 'Activities', 'Characters']
const byId = new Map(map.nodes.map((n) => [n.id, n]))
const position = (id) => order.indexOf(byId.get(id).label)
map.roots.sort((a, b) => position(a) - position(b))
// Keep the sample offline and limit it to recommendations with a bundled jacket.
const candidates = catalog.filter((book) =>
  existsSync(new URL('../public/angel/covers/' + jacket(book).cover + '.jpg', import.meta.url)),
)
const picks = recommend(sample, map, candidates)
// Resolve drawing hints after classification. A picture used to identify a
// character must not put that character in the pictured animal's family.
const artwork = {
  'Looking closely': 'eye',
  Moving: 'march',
  ear: 'sound',
  Stories: 'book',
  'Problem solving': 'bulb',
  Health: 'heart',
  holes: 'circle',
  collage: 'painting',
  contrast: 'shadow',
  boy: 'child',
  tears: 'face',
  jellyfish: 'sea',
  lobster: 'sea',
  eel: 'fish',
  swing: 'play',
  'Making things': 'hand',
  rail: 'train',
  rainbow: 'dots',
  tunnel: 'road',
  milk: 'food',
  reflection: 'water',
  'Reptiles & amphibians': 'turtle',
  rhino: 'paw',
  web: 'spider',
  question: 'words',
  pie: 'food',
  lizard: 'leaf',
  'The magic lizard': 'star',
  'Yellow Duck': 'duck',
  'The rooster': 'hen',
  'The fly': 'wings',
  'Blue’s parents': 'family',
  'Yellow’s parents': 'family',
}
for (const n of map.nodes) {
  n.icon =
    castArt.get(n.label) ||
    artwork[n.label] ||
    artwork[n.icon] ||
    (n.icon.endsWith('ink') ? 'color' : n.icon)
}
const suggested = new Set(
  Object.values(picks)
    .flat()
    .map((p) => p.id),
)
const books = sample.books.map(({ id, title, creator, content, cover, source }) => ({
  id,
  title,
  creator,
  summary: content.summary,
  cover,
  source,
}))
const suggestions = catalog
  .filter((b) => suggested.has(b.id))
  .map((book) => ({
    id: book.id,
    title: book.title,
    creator: book.creator,
    summary: book.summary,
    ...jacket(book),
  }))
writeFileSync(
  new URL('../public/angel/sample.json', import.meta.url),
  JSON.stringify({ profile, ...browserMap(map, picks), books, catalog: suggestions }),
)

// Match by exact edition ID, including for recommendations on private maps.
const covers = [...books, ...suggestions].map((b) => b.cover)
const first = books.slice(0, 5).map((b) => b.cover)
writeFileSync(
  new URL('../public/angel/jackets.js', import.meta.url),
  `const bundledJackets = new Set(${JSON.stringify(covers)})
if (angel.sample && !location.hash) {
  for (const id of ${JSON.stringify(first)}) {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'image'
    link.href = '/angel/covers/' + id + '.jpg'
    document.head.append(link)
  }
}
`,
)
