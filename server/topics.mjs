// Optional work-level evidence for books that often arrive with no usable
// summary. These links apply only to a matching title AND creator. They never
// create a book, affect recognition, or enter the meter or its prompts.
const hungry = 'The Very Hungry Caterpillar'
const prh = 'https://www.penguinrandomhouse.com/books/'
const works = [
  [
    hungry,
    'Eric Carle',
    prh + '301943/the-very-hungry-caterpillar-by-eric-carle/',
    [
      [
        'Characters',
        hungry,
        'caterpillar',
        'The little caterpillar eats his way through the week before becoming a butterfly.',
        ['Butterfly', 'Counting', 'Days of the week'],
      ],
    ],
  ],
  [
    hungry + "'s First Fall",
    'Eric Carle',
    prh + '673273/the-very-hungry-caterpillars-first-fall-by-eric-carle-illustrated-by-eric-carle/',
    [
      [
        'Characters',
        hungry,
        'caterpillar',
        'The caterpillar explores the sights, sounds and smells of fall.',
        ['Autumn', 'Senses'],
      ],
      [
        'Nature',
        'Autumn',
        'leaf',
        'The leaves change color and a cool wind blows.',
        ['Senses'],
        'Seasons',
      ],
      [
        'Experiences',
        'Senses',
        'eye',
        'The book invites children to listen for the wind and smell a baking pie.',
        ['Autumn'],
      ],
    ],
  ],
  [
    hungry + ' Eats Breakfast',
    'Eric Carle',
    'https://www.penguin.co.uk/books/452746/the-very-hungry-caterpillar-eats-breakfast-by-carle-eric/9780241618547',
    [
      [
        'Characters',
        hungry,
        'caterpillar',
        'The caterpillar eats different foods for breakfast.',
        ['Breakfast', 'Counting'],
      ],
      [
        'Food',
        'Breakfast',
        'food',
        'Breakfast foods give children something to count.',
        ['Counting'],
      ],
      [
        'Activities',
        'Counting',
        'counting',
        'Each breakfast food helps count from one to five.',
        ['Breakfast'],
      ],
      ['Visual concepts', 'Page holes', 'circle', 'Cutouts let readers peek through the pages.'],
    ],
  ],
  [
    'Love from ' + hungry,
    'Eric Carle',
    prh + '318625/love-from-the-very-hungry-caterpillar-by-eric-carle/',
    [
      [
        'Characters',
        hungry,
        'caterpillar',
        'The caterpillar helps show different ways to express affection.',
        ['Affection'],
      ],
    ],
  ],
  [
    'Happy Hanukkah, Curious George',
    'Emily Flaschner Meyer',
    'https://www.jewishbookcouncil.org/book/happy-hanukkah-curious-george',
    [
      [
        'Characters',
        'Curious George',
        'monkey',
        'George goes to a Hanukkah party with the Man in the Yellow Hat.',
        ['Hanukkah'],
      ],
      [
        'Traditions',
        'Hanukkah',
        'menorah',
        'Each tab explores a different part of the Hanukkah celebration.',
        ['Rhyme'],
      ],
      ['Wordplay', 'Rhyme', 'rhyme', 'The story describes the celebration in rhyme.'],
    ],
  ],
  [
    "Clifford's First School Day",
    'Norman Bridwell',
    'https://www.scholastic.com/site/clifford-back-to-school.html',
    [
      [
        'Characters',
        'Clifford',
        'dog',
        'Clifford is still a little red puppy when he visits school.',
        ['School'],
      ],
      ['Places', 'School', 'school', 'Clifford wants to try the activities at school.'],
    ],
  ],
  [
    "Clifford's Birthday Party",
    'Norman Bridwell',
    'https://clubs.scholastic.com/cliffords-birthday-party/9780545479561-rco-us.html',
    [
      [
        'Characters',
        'Clifford',
        'dog',
        'Clifford’s friends try to find the right birthday present for a very big dog.',
        ['Birthdays'],
      ],
      ['Celebrations', 'Birthdays', 'cake', 'Clifford’s friends bring presents for his birthday.'],
    ],
  ],
  [
    'Llama Llama Red Pajama',
    'Anna Dewdney',
    prh + '294110/llama-llama-red-pajama-by-anna-dewdney-illustrated-by-anna-dewdney/',
    [
      [
        'Characters',
        'Llama Llama',
        'llama',
        'The little llama worries when his mother goes downstairs at bedtime.',
        ['Bedtime', 'Separation anxiety'],
      ],
    ],
  ],
  [
    "Richard Scarry's Cars",
    'Richard Scarry',
    prh + '237221/richard-scarrys-cars-by-written-and-illustrated-by-richard-scarry/',
    [
      [
        'Transportation',
        'Cars',
        'car',
        'Police cars share the road with cars shaped like food.',
        ['Imagination'],
      ],
      [
        'Activities',
        'Imagination',
        'imagination',
        'Bananas and pickles become make-believe cars.',
        ['Cars'],
      ],
    ],
  ],
  [
    'D Is for Dogs',
    'Greg Paprocki',
    'https://www.simonandschuster.com/books/D-is-for-Dogs/Greg-Paprocki/Alphabet-Primers/9781423667551',
    [
      [
        'Animals',
        'Dogs',
        'dog',
        'Different kinds of dogs play, shake off water and sleep.',
        ['Alphabet'],
      ],
      [
        'Wordplay',
        'Alphabet',
        'alphabet',
        'Dogs and their habits illustrate the letters from A to Z.',
        ['Dogs'],
      ],
    ],
  ],
  [
    'Peek-a-Boo!',
    'Ahlberg',
    prh + '324438/peek-a-boo-by-allan-ahlberg/',
    [
      [
        'Activities',
        'Peekaboo',
        'eye',
        'A small opening offers a glimpse of the next picture.',
        ['Page holes'],
      ],
      [
        'Visual concepts',
        'Page holes',
        'circle',
        'Readers peek through a hole before turning the page.',
        ['Peekaboo'],
      ],
      ['Wordplay', 'Rhyme', 'rhyme', 'Rhymes accompany the peekaboo game.'],
    ],
  ],
  [
    'Look & Learn: Bugs',
    'National Geographic Kids',
    prh +
      '241221/national-geographic-kids-look-and-learn-bugs-by-national-geographic-kids/9781426318764/',
    [
      [
        'Animals',
        'Ladybugs',
        'ladybug',
        'Photographs show ladybugs among other insects.',
        [],
        'Insects',
      ],
      ['Animals', 'Fireflies', 'insect', 'The book asks why fireflies light up.', [], 'Insects'],
      [
        'Animals',
        'Butterflies',
        'butterfly',
        'Readers can spot butterflies in the photographs.',
        [],
        'Insects',
      ],
    ],
  ],
  [
    'Around the World with Ant and Bee',
    'Angela Banner',
    'https://www.bouncemarketing.co.uk/wp-content/uploads/2020/10/FINAL-Egmont-November-AI-Kit.pdf#page=17',
    [
      [
        'Characters',
        'Ant and Bee',
        'ant',
        'Ant travels with Bee to find Bee’s missing umbrella.',
        ['Umbrellas', 'Travel'],
      ],
      [
        'Objects',
        'Umbrellas',
        'umbrella',
        'A lost umbrella sets off the trip around the world.',
        ['Travel'],
      ],
      ['Activities', 'Travel', 'travel', 'The search takes Ant and Bee around the world.'],
    ],
  ],
]
const words = (s) =>
  String(s || '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .match(/[\p{L}\p{N}]+/gu)
    ?.join(' ') || ''
const records = new Map(
  works.map(([title, creator, source, notes]) => [
    words(title),
    { creator: words(creator), source, notes },
  ]),
)
function supplements(book) {
  const title = words(book.title).replace(
    /^national geographic (kids )?look and learn /,
    'look and learn ',
  )
  const record = records.get(title)
  if (!record || !(' ' + words(book.creator) + ' ').includes(' ' + record.creator + ' ')) return []
  return record.notes.map(([group, label, icon, evidence, related = [], category = '']) => ({
    group,
    label,
    icon,
    evidence,
    related,
    category,
    source: record.source,
  }))
}

// Normalize a few recurring classification mistakes, leaving new subjects
// and hierarchies open. Only the current book can supply a character link.
const names = new Map([
  ['animaux', 'Animals'],
  ['lieux', 'Places'],
  ['famille', 'Family'],
  ['dailylife', 'Daily life'],
  ['dailyroutine', 'Routines'],
  ['foodanddrink', 'Food'],
  ['storycharacter', 'Characters'],
  ['bookcharacter', 'Characters'],
  ['fictionalcharacter', 'Characters'],
  ['action', 'Activities'],
  ['character', 'Characters'],
  ['animal', 'Animals'],
  ['emotion', 'Feelings'],
  ['feeling', 'Feelings'],
])

// Redirect misplaced concrete subjects only from catch-all classifications.
// For example, the word "socks" in a rhyme still belongs with clothing.
const placements = [
  ['Places', '', 'zoo|town|city|busytown|school|farm|synagogue|park|library|forest'],
  [
    'People',
    'Body',
    'body parts|human body|bodies|organs|skeleton|faces|smiles|sneezing|hands|feet|eyes',
  ],
  ['People', 'Senses', 'senses|hearing|seeing|sight|taste|touch|smell|listening'],
  ['Relationships', '', 'friends|friendship|family|fighting|disobeying|cooperation|sharing'],
  ['Nature', 'Weather', 'weather forecasts|snow|rain|storm|weather|rainy day|rainy days'],
  ['Visual concepts', '', 'shape|shapes|silhouettes|colored dots|contrasts|opposites'],
  ['Learning', '', 'learning|cause and effect|problem solving'],
  ['Feelings', '', 'loneliness|self-identity'],
  ['Life events', '', 'growing up|life choices|setbacks|moving house|moving home|new school'],
  ['Food', '', 'noodles|picnic|picnics'],
  ['Traditions', '', 'celebrations|celebration|festivals'],
  ['People', 'Body', 'birth|sickness|illness|health'],
  ['Nature', '', 'seasons|light|darkness'],
  ['Time', '', 'time|night|days of the week'],
  [
    'Objects',
    'Clothing',
    'sock|socks|mitten|mittens|hat|hats|striped hat|shoe|shoes|boots|clothes|clothing|lost mitten|lost clothes',
  ],
  ['Objects', 'Tools', 'tools|ladder|hammer|scissors'],
  [
    'Activities',
    'Routines',
    'everyday care|cleaning up|sleep|bedtime|brushing teeth|goodnights|saying goodnight|bath time|babysitting|household mess',
  ],
  ['Activities', '', 'building|painting|mixing|construction|drawing|crafts'],
  [
    'Activities',
    'Outdoors',
    'owling|owl watching|nature walk|yacht racing|outdoor play|winter sports|birdwatching|hiking|skiing|sledding|winter play',
  ],
  ['People', '', 'jobs|occupations'],
  ['Sounds', '', 'music|sounds|singing|quiet|clock sounds|sound imitation'],
  [
    'Book features',
    '',
    'page holes|cutouts|flaps|pop ups|pop-out surprise|page interaction|lifting flaps',
  ],
]
const placementFor = new Map(
  placements.flatMap(([group, category, labels]) =>
    labels.split('|').map((label) => [words(label), { group, category }]),
  ),
)
const broadGroups = new Set([
  'Experiences',
  'Activities',
  'Concepts',
  'Daily life',
  'Visual concepts',
  'Wordplay',
  'Play',
])
const families = new Map([
  ['insect', 'Insects'],
  ['mammal', 'Mammals'],
  ['bird', 'Birds'],
  ['reptile', 'Reptiles'],
])
// Fill only missing categories within a known family. A specific category
// supplied by the book takes precedence, and characters keep their own paths.
const animalCategories = new Map([
  ...[
    'owl',
    'pigeon',
    'duck',
    'goose',
    'penguin',
    'hen',
    'eagle',
    'robin',
    'sparrow',
    'parrot',
  ].map((kind) => [kind, 'Birds']),
  ...[
    'ant',
    'aphid',
    'bee',
    'beetle',
    'butterfly',
    'caterpillar',
    'cricket',
    'dragonfly',
    'firefly',
    'grasshopper',
    'ladybug',
    'moth',
  ].map((kind) => [kind, 'Insects']),
])
function defaultCategory(group, key) {
  if (group === 'Animals') return animalCategories.get(key) || ''
  if (group === 'Nature' && ['spring', 'summer', 'autumn', 'winter'].includes(key)) return 'Seasons'
  return ''
}
const subjects = new Map([
  ['baby', 'Babies'],
  ['toddler', 'Toddlers'],
  ['child', 'Children'],
])
const species = new Map([
  ['caterpillar', 'Caterpillars'],
  ['rabbit', 'Rabbits'],
  ['monkey', 'Monkeys'],
  ['dog', 'Dogs'],
  ['cat', 'Cats'],
  ['llama', 'Llamas'],
  ['bear', 'Bears'],
  ['pig', 'Pigs'],
  ['fox', 'Foxes'],
  ['turtle', 'Turtles'],
  ['owl', 'Owls'],
  ['elephant', 'Elephants'],
  ['mouse', 'Mice'],
  ['duck', 'Ducks'],
  ['gorilla', 'Gorillas'],
  ['penguin', 'Penguins'],
  ['fish', 'Fish'],
])

// Only concrete catalog subjects have a place on the map. Ranking hints
// such as "animals", "places" or "humor" aren't individual concepts.
const catalogGroups = {
  Animals: [
    'Aphids',
    'Bears',
    'Birds',
    'Butterflies',
    'Cats',
    'Caterpillars',
    'Crickets',
    'Dogs',
    'Elephants',
    'Fish',
    'Foxes',
    'Frogs',
    'Giraffes',
    'Horses',
    'Insects',
    'Ladybugs',
    'Lions',
    'Mice',
    'Monkeys',
    'Owls',
    'Pets',
    'Pigeons',
    'Pigs',
    'Rabbits',
    'Spiders',
    'Worms',
  ],
  Activities: [
    'Balance',
    'Climbing',
    'Construction',
    'Counting',
    'Dance',
    'Drawing',
    'Falling',
    'Flying',
    'Games',
    'Imitation',
    'Measuring',
    'Mixing',
    'Music',
    'Painting',
    'Play',
    'Practice',
    'Problem solving',
    'Reading',
    'Sharing',
    'Sleep',
    'Travel',
    'Walking',
  ],
  Places: [
    'Beach',
    'Castles',
    'City',
    'Farm',
    'Forest',
    'Garden',
    'Home',
    'Island',
    'Jungle',
    'Mountains',
    'Ocean',
    'Pond',
    'Road',
    'Zoo',
  ],
  Nature: [
    'Crystals',
    'Flowers',
    'Ice',
    'Life cycles',
    'Melting',
    'Metamorphosis',
    'Moon',
    'Plants',
    'Rain',
    'Seasons',
    'Seeds',
    'Shade',
    'Snow',
    'Trees',
    'Water',
    'Webs',
    'Winter',
  ],
  People: [
    'Babies',
    'Family',
    'Firefighters',
    'Friends',
    'Grandmothers',
    'Mothers',
    'Princess',
    'Siblings',
  ],
  Fantasy: ['Dragons', 'Magic', 'Monsters'],
  Objects: [
    'Beds',
    'Books',
    'Cameras',
    'Clothes',
    'Drums',
    'Footprints',
    'Hats',
    'Houses',
    'Maps',
    'Mittens',
    'Money',
  ],
  Vehicles: ['Airplanes', 'Buses', 'Trains', 'Trucks'],
  Food: ['Berries', 'Cookies', 'Fruit', 'Milk', 'Vegetables'],
  Feelings: ['Confidence', 'Courage', 'Fear'],
  Relationships: ['Friendship', 'Kindness', 'Teamwork'],
  'Visual concepts': [
    'Colors',
    'Contrasts',
    'Dots',
    'Hidden objects',
    'Patterns',
    'Reflection',
    'Shapes',
    'Size',
  ],
  Wordplay: [
    'Alphabet',
    'Nonsense',
    'Nursery rhymes',
    'Onomatopoeia',
    'Poetry',
    'Questions',
    'Repetition',
    'Rhyme',
    'Words',
  ],
  Time: ['Bedtime', 'Night'],
  Experiences: ['Birth', 'Celebration', 'Growing up', 'Routines', 'Sickness'],
  Body: ['Body parts', 'Hands'],
  Math: ['Division', 'Numbers'],
  Senses: ['Hearing', 'Rhythm', 'Silence', 'Sounds'],
}

// Names come from the matching work, never from an animal or vehicle tag.
const catalogCharacters = new Map([
  ['OL2162545W', ['Swimmy', 'fish']],
  ['OL2162573W', ['Frederick', 'mouse']],
  ['OL2162453W', ['Alexander', 'mouse']],
  ['OL831023W', ['Peter', 'child']],
  ['OL82700W', ['Olivia', 'pig']],
  ['OL27242W', ['Lydia Grace', 'child']],
  ['OL69363W', ['Mirette', 'child']],
  ['OL5760013W', ['The Pigeon', 'pigeon']],
  ['OL3544186W', ['Harold', 'child']],
  ['OL114550W', ['Elmer', 'elephant']],
  ['OL15425907W', ['Amos McGee', 'person']],
  ['OL17104369W', ['Duncan', 'child']],
  ['OL1938178W', ['The Gruffalo', 'monster']],
  ['OL88684W', ['Princess Elizabeth', 'princess']],
  ['OL121465W', ['Penny', 'dog']],
  ['OL261190W', ['Mr. Brown', 'person']],
  ['OL32447062W', ['Peter', 'child']],
  ['OL831062W', ['Peter', 'child']],
  ['OL17342466W', ['CJ', 'child']],
  ['OL1526384W', ['Fireman Small', 'firefighter']],
  ['OL1890741W', ['Little Blue Truck', 'truck']],
])

// The catalog is already researched. Reuse its work record and summary
// without asking a model to reconstruct them for every family.
export function catalogEvidence(entry, canon) {
  if (!entry.source || !entry.summary) return
  const tags = new Set(entry.tags.map(canon))
  const topics = []
  const character = catalogCharacters.get(entry.id)
  if (character) {
    const [label, icon] = character
    topics.push({ group: 'Characters', label, icon, evidence: entry.summary })
  }
  if (entry.tags.includes('days'))
    topics.push({
      group: 'Time',
      label: 'Days of the week',
      icon: 'clock',
      evidence: entry.summary,
    })
  for (const [group, labels] of Object.entries(catalogGroups)) {
    for (const label of labels) {
      const icon = canon(label)
      if (tags.has(icon)) topics.push({ group, label, icon, evidence: entry.summary })
    }
  }
  if (topics.length)
    return { basis: 'source', source: entry.source, summary: entry.summary, topics }
}
function classify(t, book, canon) {
  const key = canon(t.label)
  let label = t.label.trim()
  let group = t.group?.trim() || label
  group = names.get(canon(group)) || group
  let category = t.category?.trim() || ''
  if (canon(category) === 'vocabulary') category = ''
  if (group === 'Objects' && key === 'vehicle') group = 'Transportation'
  // Earlier scans often used a whole family as another family's category.
  // Resolve these before voting so e.g. a picture of a forest doesn't
  // move the entire Nature family into Places.
  if (group === 'Places' && canon(category) === 'nature') category = 'Outdoors'
  if (group === 'Nature' && canon(category) === 'anatomy') {
    group = 'People'
    category = 'Body'
  }
  if (group === 'Objects' && (canon(category) === 'food' || key === 'food')) {
    group = 'Food'
    category = ''
  }
  if (broadGroups.has(group) && canon(category) === 'wordplay') {
    group = 'Wordplay'
    category = ''
  }
  if (group === 'Expressions' && canon(category) === 'facialexpression') group = 'Feelings'
  if (
    (broadGroups.has(group) && (!category || group === 'Experiences')) ||
    (group === 'Animals' && key === 'zoo') ||
    (group === 'Nature' && key === 'owlwatching') ||
    (group === 'Objects' && key === 'popoutsurprise') ||
    (group === 'Relationships' && key === 'loneliness')
  ) {
    const place = placementFor.get(words(label))
    if (place) ({ group, category } = place)
  }
  if (group === 'Play' || group === 'Experiences') {
    if (group === 'Play' && !category) category = 'Play'
    group = 'Activities'
  }
  if (group === 'Activities') {
    // The same heading used for places and activities would pull sports
    // into the list of locations, or forests into the list of things to do.
    if (canon(category) === 'outdoor') category = 'Outdoor activities'
    if (canon(category) === 'pretendplay') category = 'Play'
    if (key === 'sayinggoodnight') category = 'Routines'
    if (canon(category) === 'movement') category = 'Moving'
    if (canon(category) === 'dailyroutine') category = 'Routines'
  }
  let subcategory = ''
  let icon = t.icon || label
  if (families.has(canon(group))) {
    // Moving Birds under Animals must not discard an explicit Owls category.
    if (category && canon(category) !== canon(group) && canon(category) !== 'animal')
      subcategory = category
    category = families.get(canon(group))
    group = 'Animals'
  }
  if (group === 'Characters') {
    if (subjects.has(key)) {
      label = subjects.get(key)
      group = 'People'
      category = ''
    } else if (['anger', 'happiness', 'feeling', 'emotion', 'sadness', 'worry'].includes(key)) {
      group = 'Feelings'
      category = ''
    } else if (['selfdescription', 'bodyshape', 'nurseryrhyme'].includes(key)) {
      group = key === 'bodyshape' ? 'Visual concepts' : 'Wordplay'
      category = ''
    } else if (canon(category) === 'nurseryrhyme') category = 'Nursery-rhyme characters'
  }
  if (key === 'bearsneeze' || key === 'bearssneeze') {
    group = 'People'
    category = 'Body'
    label = 'Sneezing'
  }
  if (['daysoftheweek', 'clocktime', 'weekday', 'timeofday'].includes(key)) {
    group = 'Time'
    category = ''
    icon = 'clock'
  }
  if (key === 'counting' && group !== 'Characters') {
    group = 'Math'
    category = ''
    icon = 'counting'
  }
  // A named protagonist can have been filed as a vehicle or animal.
  // Require the work's own description to establish this role.
  if (
    ['Animals', 'Vehicles', 'Transportation'].includes(group) &&
    (' ' + words(book.title) + ' ').includes(' ' + words(label) + ' ') &&
    /\b(who |visits |accompanies |travels with |his friends|her friends)/i.test(
      (t.meaning || '') + ' ' + t.evidence,
    ) &&
    !species.has(key) &&
    !/^(?:animal|vehicle|truck|car|bird|insect|pet)$/.test(key)
  ) {
    group = 'Characters'
    category = ''
  }
  if (group === 'Characters' && key === 'bluecaterpillar') icon = 'bluecaterpillar'
  if (group === 'Characters' && key === canon(hungry)) {
    icon = 'caterpillar'
    label = hungry
  }
  if (group === 'Animals' && species.has(key)) label = species.get(key)
  if (group === 'Animals' && key === 'caterpillar') icon = 'larva'
  return {
    ...t,
    label,
    icon,
    group,
    category: category || defaultCategory(group, key),
    subcategory: group === 'Animals' ? subcategory : '',
  }
}

function kindLink(t, canon) {
  if (t.group !== 'Characters') return
  const kind = canon(t.icon === 'bluecaterpillar' ? 'caterpillar' : t.icon)
  if (kind === 'truck' && /\btruck\b/i.test(t.label)) {
    return {
      label: 'Trucks',
      icon: 'truck',
      group: 'Vehicles',
      category: '',
      evidence: t.evidence,
      source: t.source,
      related: [t.label],
    }
  }
  // Icon hints alone are decorative. Require the animal to be named too.
  if (
    !species.has(kind) ||
    !words([t.label, t.meaning, t.evidence].join(' '))
      .split(' ')
      .some((w) => canon(w) === kind)
  )
    return
  return {
    label: species.get(kind),
    icon: kind === 'caterpillar' ? 'larva' : kind,
    group: 'Animals',
    category: defaultCategory('Animals', kind),
    evidence: t.evidence,
    source: t.source,
    related: [t.label],
  }
}

function topicsFor(book, canon) {
  const selected = new Map()
  const raw = (book.content?.topics || []).filter((t) => t.evidence?.trim() && t.label?.trim())
  // Only checked search results and curated records carry external links.
  const topics = [
    ...raw.map((t) => ({ ...t, source: undefined })),
    ...(book.research?.topics || [])
      .filter((t) => t.evidence?.trim() && t.label?.trim())
      .map((t) => ({ ...t, source: book.research.source })),
    ...supplements(book),
  ]
  for (const row of topics) {
    const t = classify(row, book, canon)
    // Fox (the protagonist) and foxes (the animal) need different IDs.
    const noun = canon(t.label)
    const key = t.group === 'Characters' && species.has(noun) ? 'character:' + noun : noun
    t.identity = key
    const old = selected.get(key)
    if (old) {
      old.related = [...new Set([...(old.related || []), ...(t.related || [])])]
      if (t.source && !old.source) Object.assign(old, { source: t.source, evidence: t.evidence })
    } else selected.set(key, t)
  }
  return selected
}

// Reconcile a series within one shelf. The second work must independently
// name the character in its own summary. Never transfer a scene or a link.
export function shelfTopics(books, canon) {
  const entries = books.map((book) => ({ book, topics: topicsFor(book, canon) }))
  const byCreator = new Map()
  for (const { book, topics } of entries) {
    const creator = words(book.creator)
    if (!creator) continue
    if (!byCreator.has(creator)) byCreator.set(creator, new Map())
    for (const t of topics.values()) {
      if (t.group === 'Characters' && !species.has(canon(t.label)) && words(t.label).length >= 4)
        byCreator.get(creator).set(t.identity, t)
    }
  }
  for (const { book, topics } of entries) {
    const known = byCreator.get(words(book.creator))
    if (known && book.content?.known && book.content.summary) {
      const title = ' ' + words(book.title) + ' '
      const summary = ' ' + words(book.content.summary) + ' '
      for (const [id, t] of known) {
        const phrase = ' ' + words(t.label) + ' '
        if (topics.has(id) || !title.includes(phrase) || !summary.includes(phrase)) continue
        topics.set(id, {
          identity: id,
          label: t.label,
          group: 'Characters',
          icon: t.icon,
          category: '',
          evidence: book.content.summary,
          related: [],
        })
      }
    }
    for (const t of [...topics.values()]) {
      const kind = kindLink(t, canon)
      if (!kind) continue
      const key = canon(kind.label)
      if (!topics.has(key)) topics.set(key, { ...kind, identity: key })
      t.related = [...new Set([...(t.related || []), kind.label])]
    }
  }
  return entries.flatMap(({ book, topics }) =>
    [...topics.values()].map((topic) => ({ book, topic })),
  )
}
