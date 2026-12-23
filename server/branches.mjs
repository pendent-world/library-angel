// Organize the supported subjects already on this shelf. These headings are
// for navigation only. They must not create evidence, links or catalog tags.
const capacity = 6

// Both extraction routes use the same vocabulary. The six broad entrance
// labels are computed here, so a single book never has to predict the shelf.
export const categorizationGuide = `Choose a reusable group and, when useful, one narrower category. Use the same spelling as earlier books for the same idea. Prefer these groups:
Animals (e.g. Birds, Mammals, Insects), Characters, People, Family, Relationships, Body, Feelings, Nature, Places, Transportation, Time, Activities, Food, Objects, Traditions, Language, Wordplay, Sounds, Visual concepts, Math, Book features.
Examples of group / category / topic: Animals / Birds / Owls, Activities / Moving / Climbing, Objects / Clothing / Mittens, Places / Homes / Kitchens. For Characters, prefer the category Animal characters, Story people or Make-believe if known. Use a specific noun like rabbit, child, or truck for the icon. Keep named characters distinct from general subjects.
Reuse natural subdivisions that could contain other items. Avoid catch-all groups like Experiences, Concepts or Vocabulary, generic roles like Protagonist, author names as categories, duplicate synonyms, and near-identical parent and child names. Do not list ancestors again as topics. A detail belongs under what it is, even when the book teaches something else. If nothing fits, use an accurate new group. Leave category empty when uncertain. Never add a subject to fill a branch.`

const domains = [
  [
    'People',
    'family',
    'family|famille|friends|relationships|community|feelings|emotions|body|human body|health|jobs|occupations|work|people and relationships|expressions',
  ],
  [
    'Our world',
    'nature',
    'nature|weather|seasons|winter|plants|places|lieux|buildings|homes|journeys|travel|transport|vehicles|transportation|time|geography|history|space|science|environment|landscapes|habitats|the world|adventures|landmarks',
  ],
  [
    'Daily life',
    'home',
    'activities|actions|movement|experiences|life|life experiences|life events|everyday life|routines|play|games|sports|food|food and drink|objects|things|clothing|tools|events|traditions|celebrations|holidays|religion|christianity|culture|customs',
  ],
  [
    'Words & ideas',
    'bulb',
    'language|words|wordplay|communication|letters|literacy|book features|books|literature|stories|mysteries|fantasy|mythical creatures|imagination|visual concepts|visual details|pictures|colors|shapes|patterns|art|arts|music|sound|senses|concepts|learning|math|numbers|counting|vocabulary|early concepts',
  ],
]

// Match within a particular parent only. A character called Fox must never
// be filed beside a real fox, and a moon in a title is not a new subject.
const branches = {
  Animals: [
    [
      'Mammals',
      'paw',
      'dog|cat|pet|kitten|puppy|mouse|rat|rabbit|hare|pig|cow|horse|sheep|goat|llama|donkey|camel|pony|bear|polar bear|brown bear|lion|tiger|leopard|cheetah|zebra|giraffe|elephant|fox|wolf|whale|dolphin|seal|bat|deer|moose|squirrel|hedgehog|kangaroo|monkey|gorilla|ape|raccoon|panda|otter|hamster|firehouse dogs',
    ],
    [
      'Birds',
      'bird',
      'red bird|yellow duck|chicken|duckling|chick|hen|rooster|parrot|flamingo|swan|pelican|puffin|startled chickens',
    ],
    ['Reptiles', 'turtle', 'snake|lizard|turtle|tortoise|chameleon|crocodile|alligator'],
    ['Amphibians', 'frog', 'frog|toad|salamander'],
    ['Fish', 'fish', 'shark|goldfish|salmon|tuna|eel|clownfish'],
    [
      'Reptiles & amphibians',
      'frog',
      'reptiles|amphibians|alligator|snake|crocodile|lizard|frog|turtle|toad',
    ],
    ['Small creatures', 'ladybug', 'insects|spider|snail|worm|slug|centipede|bugs'],
    [
      'Animal groups',
      'paw',
      'wild animals|farm animals|woodland animals|baby animals|animal friends|lost animals|nativity animals|imaginary creatures|zoo animals|barnyard animals|pets',
    ],
    [
      'Animal traits',
      'eye',
      'animal pictures|animal shapes|animal sizes|animal sequence|animal sounds|animal colors|animal comparisons|animal movements|animal encounters|animal behavior',
    ],
  ],
  'Animal traits': [
    [
      'Appearance',
      'color',
      'animal pictures|animal colors|animal shapes|animal sizes|animal comparisons',
    ],
    ['Behavior', 'run', 'animal movements|animal sounds|animal behavior|animal encounters'],
  ],
  Birds: [
    ['Water birds', 'duck', 'duck|duckling|goose|swan|pelican|penguin|flamingo|puffin|heron|gull'],
    ['Birds of prey', 'owl', 'owl|hawk|eagle|falcon'],
    ['Songbirds', 'bird', 'robin|sparrow|warbler|blackbird|bluebird|finch|cardinal'],
    ['Chickens', 'hen', 'hen|rooster|chick'],
  ],
  Insects: [
    ['Butterflies & moths', 'butterfly', 'butterfly|moth|caterpillar|chrysalis'],
    ['Beetles', 'ladybug', 'ladybug|firefly|scarab|beetle'],
    ['Hoppers', 'bug', 'grasshopper|cricket|locust'],
    ['Bees & wasps', 'bee', 'bee|bumblebee|wasp|hornet'],
  ],
  Mammals: [
    ['Bears', 'bear', 'brown bear|polar bear|black bear|grizzly bear|panda'],
    ['Primates', 'monkey', 'monkey|gorilla|ape|chimpanzee|orangutan'],
    [
      'Hoofed animals',
      'horse',
      'pig|cow|horse|sheep|goat|llama|donkey|camel|pony|deer|moose|zebra|giraffe',
    ],
    [
      'Animals with paws',
      'paw',
      'cat|kitten|dog|puppy|lion|tiger|leopard|cheetah|fox|wolf|bear|firehouse dogs|rabbit',
    ],
    ['Small mammals', 'mouse', 'mouse|rat|rabbit|hare|squirrel|hedgehog|hamster'],
    ['Marine mammals', 'whale', 'whale|dolphin|seal'],
  ],
  'Animals with paws': [
    ['Big cats', 'tiger', 'lion|tiger|cheetah|leopard'],
    ['Dog family', 'dog', 'dog|puppy|fox|wolf|firehouse dogs'],
  ],
  People: [
    ['Relationships', 'hug', 'friends|friendship|helping|teamwork'],
    [
      'Jobs & roles',
      'firefighter',
      'firefighters|teachers|princess|prince|king|queen|dentists|doctors|nurses|jobs|occupations',
    ],
    [
      'Children',
      'child',
      'baby|toddler|kid|boy|girl|little girl|little boy|young children|new baby',
    ],
    [
      'Family',
      'family',
      'mother|father|parent|grandparent|grandmother|grandfather|brother|sister|sibling|aunt|uncle|grandchild',
    ],
    [
      'Body',
      'hand',
      'human body|body parts|bodies|skeleton|organs|face|hand|feet|teeth|smile|eye|nose|mouth|senses|hearing|seeing|touch|health|sickness',
    ],
    [
      'Community',
      'people',
      'work|jobs|occupations|neighbors|helpers|dentist|teacher|firefighter|police|doctor|nurse|artist|musician|writer|librarian',
    ],
  ],
  Family: [
    [
      'Relatives',
      'family',
      'grandmother|grandfather|aunt|uncle|cousin|pop|grandma|grandpa|dad|mom',
    ],
    [
      'Siblings',
      'child',
      'sister|brother|big sister|big brother|little sister|little brother|sibling love|sibling affection|sibling rivalry',
    ],
    [
      'Parents & children',
      'family',
      'mother|father|parent|mother and child|father and child|father and daughter|mother and daughter|father and son|mother and son|parent and child',
    ],
    [
      'Caring for babies',
      'baby',
      'babysitting|baby care|new baby|feeding babies|changing diapers|cuddling',
    ],
    [
      'Family life',
      'home',
      'homecoming|family time|family gathering|cuddling|disobedience|family outings|family meals|babysitting',
    ],
    [
      'Animal families',
      'paw',
      'rabbit family|fur family|bear family|cat family|dog family|bird family|animal parents',
    ],
  ],
  Body: [
    ['Faces', 'smile', 'face|smile|eye|nose|mouth|ear|hair|teeth|tongue'],
    ['Inside us', 'heart', 'organ|skeleton|bone|muscles|heart|brain|lungs'],
    ['Body parts', 'hand', 'human body|hand|feet|arm|leg|head|finger|toe'],
  ],
  'Our world': [
    [
      'Nature',
      'nature',
      'season|weather|winter|summer|autumn|spring|plants|environment|habitats|space|sky|water|science',
    ],
    ['Places', 'home', 'buildings|homes|landmarks|landscapes|geography|lieux'],
    ['Travel', 'car', 'journeys|transport|transportation|vehicles|adventures'],
    ['Time', 'clock', 'history|days|months|calendar'],
  ],
  'Daily life': [
    ['Activities', 'ball', 'play|movement|sports|games|actions'],
    ['Traditions', 'candle', 'celebrations|holidays|religion|christianity|culture|customs|events'],
    ['Food', 'apple', 'food and drink|cooking|meals'],
    ['Objects', 'box', 'things|tools|clothing'],
    ['Routines', 'clock', 'everyday life|bedtime|daily routines|everyday care'],
    ['Life events', 'home', 'life|experiences|life experiences|changes|milestones'],
  ],
  'Words & ideas': [
    ['Language', 'alphabet', 'words|wordplay|communication|letters|literacy|vocabulary'],
    [
      'Books & stories',
      'book',
      'stories|book features|books|literature|mysteries|fantasy|mythical creatures|imagination',
    ],
    ['Pictures', 'color', 'visual concepts|visual details|colors|shapes|patterns|art|arts'],
    ['Sounds', 'notes', 'music|hearing|senses'],
    ['Learning', 'counting', 'concepts|math|numbers|counting|early concepts'],
  ],
  Activities: [
    [
      'Together',
      'people',
      'crowding|helping|cooperation|teamwork|sharing|group activities|working together',
    ],
    [
      'Moving',
      'run',
      'body movements|movement|hopping|animal movements|bouncing|walking|running|dance|dancing|flying|falling|falling down|jumping|climbing|balance|balancing|swinging|rolling|spinning|chase|swimming|sports|skiing|winter sports',
    ],
    [
      'Hand motions',
      'hand',
      'clapping|pressing|shaking|tilting|tickling|waving|pointing|tapping|pulling|pushing|grabbing|lifting|holding|mixing',
    ],
    [
      'Making things',
      'artist',
      'building|construction|painting|crafts|art|sewing|knitting|drawing|cutting|folding|writing|coloring|mixing',
    ],
    [
      'Play',
      'kite',
      'game|pretend|imagination|imitation|peekaboo|hiding|picture search|searching|looking for things|indoor play|outdoor play|reader participation|playing|competition|group play|trickery|imitating sounds|wild rumpus|party|kites|playtime',
    ],
    [
      'Routines',
      'clock',
      'bedtime|bedtime routine|daily routines|sleep|rest|cleaning up|brushing teeth|washing|sweeping|eating|dressing|cooking|bath time|baby care|everyday care',
    ],
    [
      'Exploring',
      'travel',
      'travel|owling|looking|observation|nature walk|outdoor activities|escape|home adventures|household adventures|exploration|leaf collecting|journey|walking outdoors|winter activities',
    ],
    [
      'Learning',
      'counting',
      'measuring|sorting|counting|reading|practice|problem solving|persistence|listening|comparing',
    ],
    [
      'Helping',
      'hug',
      'sharing|helping others|sharing food|cooperation|teamwork|social skills|affection|family|fire rescue',
    ],
  ],
  Play: [
    [
      'Pretending',
      'star',
      'imagination|imitation|masks|pretend play|dress up|sound imitation|make believe|trickery',
    ],
    [
      'Playing together',
      'people',
      'playing with fathers|group play|competition|tickling|playing|wild rumpus|dance calls|party',
    ],
    ['Finding things', 'eye', 'peekaboo|picture search|hiding|searching|hide and seek'],
    [
      'Active play',
      'kite',
      'carousel|balancing tricks|winter play|sports|kites|indoor play|outdoor play|dancing',
    ],
  ],
  Routines: [
    [
      'Bedtime',
      'moon',
      'goodnight|saying goodnight|sleep|rest|bedtime routine|animal sleep|winter sleep',
    ],
    [
      'Getting ready',
      'hand',
      'washing|dressing|bath time|brushing teeth|toilet use|using the toilet',
    ],
    ['Housework', 'home', 'cleaning up|household mess|sweeping|laundry|cooking'],
  ],
  Moving: [
    ['On foot', 'walk', 'walking|running|jumping|climbing|chase|hopping|bouncing'],
    ['Dancing', 'notes', 'dance|dancing|dance calls|barnyard dance|moonlight dance|moonlit dance'],
    ['Balance', 'balance', 'balancing|falling|falling down|rolling|tilting|spinning'],
  ],
  Nature: [
    [
      'Sky',
      'moon',
      'moon|moon phases|sun|stars|space|planet|sunlight|sunshine|day and night|shade|night|cloud|rainbow',
    ],
    [
      'Weather',
      'rain',
      'snow|ice|rain|wind|storm|thunder|snowstorm|weather forecasts|melting|crystals|weather and seasons',
    ],
    ['Plants', 'seed', 'tree|flowers|seeds|leaves|growth|forest ecosystem|grass|fruit|roots'],
    [
      'Living things',
      'butterfly',
      'life cycles|metamorphosis|cocoon|hibernation|animal behavior|animal facts|webs|spiderwebs|birth',
    ],
    ['Water', 'water', 'river|stream|ocean|sea|lake|pond'],
  ],
  Weather: [
    ['Snow', 'snow', 'snowfall|snowstorm|snowflakes|snowy days|blizzard'],
    ['Rain', 'rain', 'rainy day|raindrop|drizzle|rainstorm'],
    ['Storms', 'rain', 'thunder|lightning|hurricane|tornado'],
  ],
  Places: [
    [
      'Homes',
      'home',
      'house|little house|apartment|farmhouse|room|kitchen|bedroom|bathroom|shelter|トイレ',
    ],
    [
      'Towns',
      'city',
      'city|road|town|village|neighborhood|nighttime city|winter city|city life|busytown|boston|medieval town|communities',
    ],
    [
      'Outdoors',
      'tree',
      'garden|farmyard|woods|winter woods|forest|snowy forest|hollow tree|mountains|farm|barn|countryside|barnyard|natural places|landforms|cave|park|play spaces|habitats|jungle|public garden|island',
    ],
    ['By the water', 'water', 'ocean|beach|sea|pond|river|lake|shore'],
    [
      'Buildings',
      'school',
      'school|preschool|synagogue|church|temple|mosque|library|castle|museum|department store|shop|hospital',
    ],
  ],
  Outdoors: [
    ['Woodlands', 'woods', 'forest|woods|winter woods|hollow tree|snowy forest|jungle'],
    ['Growing things', 'seed', 'farm|barn|barnyard|garden|public garden|countryside'],
  ],
  Food: [
    [
      'Fruit',
      'apple',
      'apple|pear|banana|orange|plum|lemon|melon|watermelon|peach|grape|cherry|strawberry|berry|blueberry',
    ],
    [
      'Vegetables',
      'seed',
      'carrot|pea|broccoli|potato|tomato|corn|pumpkin|onion|lettuce|cabbage|squash',
    ],
    ['Baking', 'bread', 'bread|roll|bun|muffin|bagel|biscuit|baking bread'],
    ['Sweet treats', 'cake', 'cookie|chocolate|ice cream|cake|cupcake|pie|candy|pudding'],
    ['Meals', 'apple', 'breakfast|lunch|dinner|snack|picnic|supper'],
    ['Drinks', 'water', 'milk|juice|water|tea|lemonade|hot chocolate'],
  ],
  Transportation: [
    [
      'On the road',
      'car',
      'truck|fire truck|car|bus|bicycle|taxi|motorcycle|van|ambulance|scooter',
    ],
    ['On the water', 'boat', 'boat|ferry|ship|yacht|canoe|sailboat|submarine'],
    ['In the air', 'airplane', 'airplane|plane|helicopter|rocket|hot air balloon|air travel'],
    ['On tracks', 'train', 'train|tram|subway|railway|railroad|locomotive'],
    ['Road signs', 'car', 'stop sign|traffic light|street sign|traffic sign'],
  ],
  Objects: [
    [
      'Accessories',
      'mitten',
      'watch|timepieces|umbrella|wedding ring|ring|necklace|sunglasses|jewelry|belt|purse|backpack',
    ],
    ['Clues & directions', 'eye', 'footprints|track|map|compass|sign|road sign|arrow|trail'],
    [
      'Creative tools',
      'artist',
      'camera|drum|paintbrush|piano|flute|guitar|art materials|instrument|musical instrument',
    ],
    ['Books', 'book', 'literary forms|book features|writing'],
    [
      'Clothing',
      'mitten',
      'hat|striped hat|socks|shoes|mittens|gloves|coat|dress|clothes|scarf|boots|underwear',
    ],
    ['At home', 'home', 'bed|bedding|chair|house|door|blanket|quilt|furniture|kitchen|pot|pillow'],
    [
      'Tools',
      'ladder',
      'ladder|equipment|camera|key|hammer|scissors|art materials|writing|pencil|brush',
    ],
    ['Toys', 'ball', 'kite|ball|doll|play|mask|toy|games|presents'],
    ['Getting around', 'car', 'vehicles|transport|maps|bicycle|scooter|helmet'],
  ],
  'Visual concepts': [
    [
      'Color & pattern',
      'color',
      'color|colored dots|dots|stripes|pattern|shape|animal shapes|body shapes|line|geometric shapes',
    ],
    ['Comparisons', 'size', 'opposites|size|contrast|difference|similarities|bigger and smaller'],
    [
      'Looking closely',
      'eye',
      'silhouettes|body layers|reflection|hidden objects|shadows|light|hiding|page holes|picture search',
    ],
  ],
  Wordplay: [
    [
      'Word sounds',
      'notes',
      'rhyme|rhyming|letter sounds|alliteration|tongue twisters|onomatopoeia|repetition|rhythm|nursery rhymes',
    ],
    [
      'Words',
      'alphabet',
      'alphabet|letters|first words|questions|nonsense|nonsense words|nonsense verse|word families|puns|poetry',
    ],
  ],
  Relationships: [
    [
      'Getting along',
      'people',
      'fighting|boasting contest|disobeying|disagreements|arguments|apologies|making up',
    ],
    ['Showing care', 'heart', 'affection|compliments|cuddling|kind words|hugs|kisses'],
    [
      'Friendship',
      'heart',
      'friends|friendship|making friends|childhood friendship|helping friends|animal friends|companionship|belonging|different preferences',
    ],
    [
      'Helping',
      'hug',
      'cooperation|teamwork|caregiving|helping others|kindness|community help|neighborly help|sharing|reassurance|gratitude',
    ],
    ['Pets', 'paw', 'dog companion|pet companionship|caring for pets'],
    ['Family', 'family', 'parent and child|family time|siblings|family gathering|mother and child'],
  ],
  Feelings: [
    ['Worries', 'face', 'worry|fear|nervousness|separation anxiety|courage|loneliness|inquiétude'],
    [
      'Moods',
      'face',
      'anger|grumpiness|happiness|bad moods|sadness|mixed feelings|change of heart|jealousy',
    ],
    [
      'Expressing feelings',
      'smile',
      'expressions|naming emotions|color and emotion|emotions|feeling different|difference',
    ],
  ],
  Christmas: [
    ['Decorating', 'star', 'christmas lights|christmas tree|decorations|ornaments|wreaths'],
    ['Gifts', 'box', 'christmas gifts|stolen presents|gift giving|presents'],
    [
      'Christmas traditions',
      'candle',
      'christmas celebration|christmas eve|christmas pageant|christmas grotto|christmas dinner|christmas morning|carols|stockings',
    ],
  ],
  Communication: [
    [
      'Conversation',
      'words',
      'apologies|choosing words|hurtful words|kind words|power of words|storytelling|greetings',
    ],
    ['Body language', 'hand', 'facial expressions|gestures|hand signs'],
  ],
}

const characterGroups = [
  [
    'Animal characters',
    'paw',
    'animal characters|animal|cat|dog|bear|rabbit|mouse|fox|bird|monkey|bug|insect|fish|owl|ladybug|bee|ant|pig|kitten|duck|elephant|pigeon|llama|caterpillar|bluecaterpillar|goat|penguin|lion|wolf|horse|sheep|bunny|frog|turtle|puppy|alligator|crocodile|lizard|snake|camel',
  ],
  [
    'Story people',
    'people',
    'story people|person|people|child|kid|baby|toddler|girl|boy|man|woman|father|mother|grandmother|grandfather|sister|brother|parent|gardener|king|queen|knight|princess|prince|teacher|firefighter|farmer|family|adult|human|grown-ups|crown|traveler|soldier|sailor|visitor|explorer',
  ],
  ['Familiar tales', 'castle', 'nursery-rhyme characters|fairy tale characters'],
  [
    'Make-believe',
    'star',
    'make-believe|story objects|vehicle|car|boat|bus|truck|train|robot|object|toy|scarecrow|airplane|talking things|toilet|cup|kite|cupboard|book|hat|トイレ|imaginary characters|fantasy creatures|creature|goblin|ghost|monster|dragon|unicorn|fairy|elf|wizard|witch|angel|dinosaur|alien',
  ],
]
const characterDetails = {
  'Make-believe': [
    ['Everyday objects', 'box', 'object|toilet|cup|kite|cupboard|hat|book|toy|トイレ'],
    ['On wheels', 'truck', 'car|bus|truck|train|vehicle'],
    ['Magical beings', 'star', 'dragon|wizard|witch|unicorn|fairy|elf'],
    ['Monsters', 'monster', 'goblin|ghost|monster|alien'],
  ],
  'Animal characters': [
    ['Fish & reptiles', 'fish', 'fish|alligator|crocodile|snake|lizard|turtle'],
    ['Bugs', 'ladybug', 'bug|ant|bee|insect|caterpillar|bluecaterpillar|ladybug|butterfly|spider'],
    ['Cats & dogs', 'cat', 'cat|kitten|dog|puppy'],
    ['Rabbits', 'rabbit', 'rabbit|bunny'],
    ['Mice', 'mouse', 'mouse|rat'],
    ['Birds', 'bird', 'owl|duck|pigeon|bird|penguin'],
    ['Pets & farm animals', 'pig', 'dog|puppy|cat|kitten|pig|horse|goat|sheep|cow|llama'],
    [
      'Wild animals',
      'bear',
      'bear|monkey|elephant|fox|lion|wolf|tiger|giraffe|owl|pigeon|bird|penguin',
    ],
  ],
  'Story people': [
    ['Familiar tales', 'castle', 'fairy tale|nursery rhyme|storybook'],
    ['Children', 'child', 'child|kid|baby|toddler|girl|boy'],
    [
      'Families',
      'family',
      'mother|father|grandmother|grandfather|sister|brother|parent|family|papa|mama',
    ],
    [
      'At work',
      'ladder',
      'gardener|teacher|zookeeper|farmer|firefighter|doctor|nurse|postman|baker',
    ],
    ['Royalty', 'castle', 'princess|king|queen|prince'],
  ],
}

// Work from the top down, independent of book insertion order. We only
// move siblings under an existing sibling or a fresh heading, never under
// a descendant. Each real topic keeps its id and its source evidence.
export function arrangeBranches(list, canon, create, characters, subjects) {
  const children = new Map()
  function attach(n, parent) {
    children.get(n.parent)?.delete(n)
    n.parent = parent?.id ?? null
    if (!children.has(n.parent)) children.set(n.parent, new Set())
    children.get(n.parent).add(n)
  }
  for (const n of list) {
    if (!children.has(n.parent)) children.set(n.parent, new Set())
    children.get(n.parent).add(n)
  }
  const cache = new Map()
  function key(text) {
    if (!cache.has(text)) cache.set(text, canon(text))
    return cache.get(text)
  }
  const name = (n) => [n.label]
  const hints = (n) => characters.get(n.id)?.hints || []
  // Compare a modified noun with its family (e.g. pink flamingos). For
  // groups of animals, the kind can come first (e.g. penguin colony).
  const withNoun = (n) => [n.label, n.label.split(' ').at(-1)]
  const animalKind = (n) => {
    const group = n.label.match(/^(.+) (?:herd|pack|flock|colony|swarm|stack|parade|family)$/i)
    return group ? [n.label, group[1]] : withNoun(n)
  }
  function group(parent, rules, identify = name) {
    const siblings = children.get(parent?.id ?? null)
    if (!rules || !siblings || siblings.size <= capacity) return
    for (const [label, icon, terms] of rules) {
      const keys = new Set(terms.split('|').map(key))
      const current = [...siblings]
      let branch = current.find((n) => key(n.label) === key(label))
      // A named character never becomes the parent of other characters.
      if (branch && characters.has(branch.id)) continue
      const members = current.filter(
        (n) => n !== branch && identify(n).some((v) => keys.has(key(v))),
      )
      if (!members.length || (!branch && members.length < 2)) continue
      if (!branch) {
        branch = create(parent, label, icon)
        list.push(branch)
        attach(branch, parent)
      }
      for (const n of members) attach(n, branch)
    }
  }
  // Some books supply more specific cast categories than the common
  // kinds above. Keep repeated ones scoped to Characters on large shelves.
  function castCategories(parent) {
    const cast = children.get(parent.id)
    if (!cast || cast.size <= capacity) return
    const generic = new Set(
      [
        'character',
        'cast',
        'protagonist',
        'main character',
        'main',
        'hero',
        'villain',
        'supporting character',
        'story character',
        'named character',
        'fictional character',
        'other',
      ].map(key),
    )
    const labels = new Set([...cast].map((n) => key(n.label)))
    const candidates = new Map()
    for (const n of cast) {
      for (const label of characters.get(n.id)?.categories || []) {
        const k = key(label)
        if (!k || generic.has(k) || labels.has(k)) continue
        if (!candidates.has(k)) candidates.set(k, { label, members: new Set() })
        const candidate = candidates.get(k)
        if (label.localeCompare(candidate.label) < 0) candidate.label = label
        candidate.members.add(n)
      }
    }
    // A character can have different classifications in two books.
    // Resolve overlaps by size and spelling, independent of scan order.
    const groups = [...candidates.values()].sort(
      (a, b) => b.members.size - a.members.size || a.label.localeCompare(b.label),
    )
    for (const group of groups) {
      const members = [...group.members].filter((n) => cast.has(n))
      if (members.length < 2 || members.length === cast.size) continue
      const branch = create(parent, group.label, group.label)
      list.push(branch)
      attach(branch, parent)
      for (const n of members) attach(n, branch)
    }
  }
  group(null, domains)
  const branchRules = new Map(Object.entries(branches).map(([label, rules]) => [key(label), rules]))
  const queue = [...(children.get(null) || [])]
  for (const n of queue) {
    if (n.label === 'Characters') {
      group(n, characterGroups, hints)
      castCategories(n)
    } else if (n.section && Object.hasOwn(characterDetails, n.label))
      group(n, characterDetails[n.label], hints)
    else if (branchRules.has(key(n.label))) {
      const family = key(n.label)
      const identify =
        family === 'animal'
          ? animalKind
          : ['activity', 'bird', 'insect'].includes(family)
            ? withNoun
            : name
      group(n, branchRules.get(family), identify)
      if (family === 'animal')
        group(n, [['About animals', 'paw', 'animal groups|animal traits|animal life']])
    }
    const next = children.get(n.id)
    if (next) queue.push(...next)
  }
  // Skip a redundant category on the way to a single topic. Preserve
  // evidence-bearing concepts and the first two levels of small trees.
  const listById = new Map(list.map((n) => [n.id, n]))
  const redundant = new Set()
  for (const n of queue.reverse()) {
    const only = children.get(n.id)
    if (!n.parent || only?.size !== 1 || subjects.has(n.id)) continue
    const parent = listById.get(n.parent)
    if (!parent.parent && !parent.section) continue
    const [child] = only
    children.get(n.parent).delete(n)
    attach(child, parent)
    redundant.add(n)
  }
  return list.filter((n) => !redundant.has(n))
}
