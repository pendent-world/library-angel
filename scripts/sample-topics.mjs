// One shared subject vocabulary for the 14 demonstration books.
// Each scene below supplies the evidence for its own topics and links.
// Cast members are local to a story. A recurring species is a separate subject.
const vocabulary = new Map()
function subjects(group, category, entries) {
  for (const [name, [label, icon]] of Object.entries(entries)) {
    if (vocabulary.has(name)) throw Error('Duplicate sample subject: ' + name)
    vocabulary.set(name, { group, category, label, icon })
  }
}

subjects('Animals', 'Mammals', {
  bears: ['Bears', 'bear'],
  cats: ['Cats', 'cat'],
  mice: ['Mice', 'mouse'],
  elephants: ['Elephants', 'elephant'],
  rhinos: ['Rhinoceroses', 'rhino'],
  sheep: ['Sheep', 'sheep'],
  horses: ['Horses', 'horse'],
  dogs: ['Dogs', 'dog'],
  goats: ['Goats', 'goat'],
  pigs: ['Pigs', 'pig'],
  cows: ['Cows', 'cow'],
})
subjects('Animals', 'Birds', {
  owls: ['Owls', 'owl'],
  ducks: ['Ducks', 'duck'],
  roosters: ['Roosters', 'hen'],
  penguins: ['Penguins', 'penguin'],
})
subjects('Animals', 'Insects', {
  caterpillars: ['Caterpillars', 'larva'],
  butterflies: ['Butterflies', 'butterfly'],
  flies: ['Flies', 'wings'],
})
subjects('Animals', '', {
  spiders: ['Spiders', 'spider'],
})
subjects('Animals', 'Fish', {
  tuna: ['Tuna', 'fish'],
  school: ['Schools of fish', 'fish'],
  goldfish: ['Goldfish', 'fish'],
  eels: ['Eels', 'eel'],
})
subjects('Animals', 'Sea creatures', {
  jellyfish: ['Jellyfish', 'jellyfish'],
  lobsters: ['Lobsters', 'lobster'],
})
subjects('Animals', 'Reptiles & amphibians', {
  lizards: ['Lizards', 'lizard'],
  tortoises: ['Tortoises', 'turtle'],
  frogs: ['Frogs', 'frog'],
})

subjects('Nature', 'Sky', {
  moon: ['Moon', 'moon'],
  sunlight: ['Sunlight', 'sun'],
  stars: ['Stars', 'star'],
})
subjects('Nature', 'Weather', {
  snow: ['Snow', 'snow'],
  wind: ['Wind', 'wind'],
  cold: ['Cold', 'cold'],
  melting: ['Melting', 'water'],
})
subjects('Nature', 'Seasons', {
  winter: ['Winter', 'snow'],
  spring: ['Spring', 'seed'],
  summer: ['Summer', 'sun'],
  autumn: ['Autumn', 'leaf'],
})
subjects('Nature', 'Plants', {
  tree: ['Trees', 'tree'],
  leaves: ['Leaves', 'leaf'],
  flowers: ['Flowers', 'seed'],
  fruit: ['Fruit trees', 'apple'],
  shade: ['Shade', 'shadow'],
})
subjects('Nature', 'Water', {
  ocean: ['Ocean', 'sea'],
  pond: ['Ponds', 'water'],
  waves: ['Waves', 'sea'],
})
subjects('Nature', 'Life cycles', {
  growth: ['Growing', 'seed'],
  eggs: ['Eggs', 'egg'],
  cocoon: ['Cocoons', 'cocoon'],
  change: ['Transformation', 'butterfly'],
})
subjects('Places', '', {
  forest: ['Forest', 'woods'],
  farm: ['Farm', 'farm'],
  zoo: ['Zoo', 'elephant'],
  country: ['Countryside', 'village'],
  city: ['City', 'city'],
  garden: ['Gardens', 'seed'],
  classroom: ['School', 'school'],
  home: ['Home', 'home'],
})
subjects('Places', 'Buildings', {
  houses: ['Houses', 'home'],
  tall: ['Skyscrapers', 'building'],
  porch: ['Porches', 'door'],
})
subjects('Travel', '', {
  trains: ['Trains', 'train'],
  buses: ['Buses', 'bus'],
  trucks: ['Trucks', 'truck'],
  cars: ['Cars', 'car'],
  journey: ['Journeys', 'road'],
  tracks: ['Railroad tracks', 'rail'],
  tunnel: ['Tunnels', 'tunnel'],
  bridges: ['Bridges', 'bridge'],
  roads: ['Roads', 'road'],
})
subjects('Time', '', {
  night: ['Night', 'night'],
  day: ['Daytime', 'day'],
  week: ['Days of the week', 'clock'],
  morning: ['Morning', 'sun'],
  passing: ['Passing time', 'clock'],
})

subjects('Family', '', {
  parents: ['Parents', 'family'],
  kids: ['Children', 'child'],
  baby: ['Babies', 'baby'],
  generations: ['Generations', 'people'],
})
subjects('Relationships', '', {
  sharing: ['Sharing', 'together'],
  reunion: ['Reunions', 'hug'],
  friends: ['Friendship', 'heart'],
  teamwork: ['Teamwork', 'together'],
  caring: ['Kindness', 'heart'],
  helping: ['Helping', 'hand'],
  visits: ['Visits', 'door'],
  hugs: ['Hugs', 'hug'],
})
subjects('Feelings', '', {
  brave: ['Courage', 'star'],
  afraid: ['Fear', 'face'],
  lonely: ['Loneliness', 'face'],
  sad: ['Sadness', 'tears'],
  joy: ['Joy', 'smile'],
  wonder: ['Wonder', 'star'],
  wishes: ['Wishes', 'star'],
  patience: ['Patience', 'clock'],
  hope: ['Hope', 'heart'],
  curiosity: ['Curiosity', 'eye'],
  jealous: ['Jealousy', 'face'],
  shy: ['Shyness', 'face'],
  belonging: ['Belonging', 'together'],
  disappointment: ['Disappointment', 'face'],
})
subjects('Health', '', {
  sick: ['Feeling sick', 'cold'],
  rest: ['Rest', 'pillow'],
  hungry: ['Hunger', 'food'],
})
subjects('Activities', 'Moving', {
  walk: ['Walking', 'walk'],
  jump: ['Jumping', 'jump'],
  climb: ['Climbing', 'climb'],
  run: ['Running', 'run'],
  swim: ['Swimming', 'fish'],
  flying: ['Flying', 'wings'],
  dance: ['Dancing', 'dance'],
})
subjects('Activities', 'Play', {
  outdoors: ['Outdoor play', 'ball'],
  hiding: ['Hiding', 'eye'],
  pretend: ['Pretend play', 'star'],
  toys: ['Toys', 'box'],
  games: ['Games', 'ball'],
  snowplay: ['Snow play', 'snow'],
  swings: ['Swings', 'swing'],
})
subjects('Activities', 'Looking closely', {
  watching: ['Birdwatching', 'bird'],
  searching: ['Searching', 'eye'],
  tracksnow: ['Footprints', 'shoe'],
  waiting: ['Waiting', 'clock'],
  listening: ['Listening', 'ear'],
})
subjects('Activities', 'Routines', {
  sleep: ['Sleep', 'sleep'],
  bedtime: ['Bedtime', 'pillow'],
  bath: ['Bath time', 'bath'],
  breakfast: ['Breakfast', 'breakfast'],
  reading: ['Reading', 'book'],
})
subjects('Activities', 'Making things', {
  building: ['Building', 'building'],
  planting: ['Planting', 'seed'],
  weaving: ['Spinning webs', 'web'],
  packing: ['Moving house', 'truck'],
})
subjects('Activities', 'Food', {
  apples: ['Apples', 'apple'],
  pears: ['Pears', 'pear'],
  plums: ['Plums', 'fruit'],
  milk: ['Milk', 'milk'],
  cake: ['Cake', 'cupcake'],
  pie: ['Pie', 'pie'],
})

subjects('Colors', '', {
  blue: ['Blue', 'blueink'],
  yellow: ['Yellow', 'yellowink'],
  red: ['Red', 'redink'],
  green: ['Green', 'greenink'],
  purple: ['Purple', 'purpleink'],
  orange: ['Orange', 'orangeink'],
  brown: ['Brown', 'brownink'],
  black: ['Black', 'blackink'],
  white: ['White', 'whiteink'],
  mixing: ['Mixing colors', 'dots'],
  rainbow: ['Rainbow order', 'rainbow'],
})
subjects('Visual concepts', '', {
  shapes: ['Shapes', 'shape'],
  circles: ['Circles', 'circle'],
  small: ['Size', 'parts'],
  reflections: ['Reflections', 'reflection'],
  shadows: ['Shadows', 'shadow'],
  contrast: ['Contrast', 'contrast'],
})
subjects('Math', '', {
  count: ['Counting', 'counting'],
  order: ['Sequences', 'number'],
  patterns: ['Patterns', 'dots'],
})
subjects('Sounds', '', {
  hearing: ['Hearing', 'sound'],
  quiet: ['Silence', 'moon'],
  calls: ['Animal calls', 'sound'],
  echoes: ['Echoes', 'horn'],
})
subjects('Stories', 'Problem solving', {
  persistence: ['Persistence', 'climb'],
  working: ['Practice', 'run'],
  choice: ['Choices', 'hand'],
  ideas: ['Clever ideas', 'bulb'],
})
subjects('Music', '', {
  rhyme: ['Rhyme', 'notes'],
  beat: ['Rhythm', 'drum'],
})
subjects('Wordplay', '', {
  repeat: ['Repetition', 'words'],
  questions: ['Questions', 'question'],
  noises: ['Sound words', 'voice'],
})
subjects('Book features', '', {
  collage: ['Collage', 'collage'],
  holes: ['Page holes', 'holes'],
  raised: ['Raised textures', 'hand'],
  frames: ['Picture sequences', 'book'],
  hidden: ['Hidden pictures', 'eye'],
  watercolors: ['Watercolor', 'painting'],
})
subjects('Stories', '', {
  tales: ['Fairy tales', 'castle'],
  nursery: ['Nursery rhymes', 'notes'],
  magic: ['Magic', 'star'],
  dreams: ['Dreams', 'pillow'],
  mistake: ['Mistaken identity', 'face'],
  wishesGranted: ['Wishes come true', 'star'],
})

export const readings = new Map()
export const castArt = new Map()
function read(id, cast, scenes) {
  const lookup = new Map(vocabulary)
  for (const [name, [label, icon, category]] of Object.entries(cast)) {
    if (lookup.has(name)) throw Error('Duplicate name: ' + name)
    // The graph uses the icon as a classification hint. All the nursery
    // characters belong together, including Bo Peep and the Three Bears.
    const hint = category === tale ? 'storybook' : icon
    lookup.set(name, { group: 'Characters', label, icon: hint, category })
    if (hint !== icon) castArt.set(label, icon)
  }
  const notes = new Map()
  for (const [names, evidence] of scenes) {
    const keys = names.split(' ')
    const row = keys.map((name) => {
      if (!lookup.has(name)) throw Error('Unknown subject ' + name + ' in ' + id)
      return lookup.get(name)
    })
    for (const item of row) {
      if (!notes.has(item)) notes.set(item, { ...item, evidence, related: [] })
      const links = notes.get(item).related
      for (const other of row)
        if (other !== item && !links.includes(other.label)) links.push(other.label)
    }
  }
  for (const name of Object.keys(cast))
    if (!notes.has(lookup.get(name))) throw Error('Missing scene for ' + name)
  readings.set(id, [...notes.values()])
}

const animal = 'Animal characters'
const person = 'Story people'
const tale = 'Fairy tale characters'
const object = 'Make-believe'

// Owl Moon
read(
  'OL97376W',
  {
    daughter: ['The owling child', 'child', person],
    pa: ['Pa', 'father', person],
    great: ['Great Horned Owl', 'owl', animal],
  },
  [
    ['daughter pa parents kids watching', 'A child is finally old enough to go owling with Pa.'],
    [
      'pa daughter walk forest snow winter cold',
      'The two walk into the snowy woods on a cold winter night.',
    ],
    [
      'moon night shadows tree forest contrast',
      'Moonlight casts long tree shadows across the snow.',
    ],
    [
      'daughter quiet listening patience waiting hearing',
      'The child listens without speaking, even when nothing answers at first.',
    ],
    [
      'pa calls echoes great owls listening hearing',
      'Pa imitates an owl. A Great Horned Owl calls back from the trees.',
    ],
    [
      'daughter brave hope night',
      'In the dark woods, the child holds on to the hope of seeing an owl.',
    ],
    [
      'great owls flying watching wonder',
      'The owl flies in close enough for the child and Pa to see it.',
    ],
    ['watercolors moon snow', 'Pale washes of color leave room for the brightness of the snow.'],
  ],
)

// The Very Hungry Caterpillar
read(
  'OL52987W',
  {
    hungryOne: ['The Very Hungry Caterpillar', 'caterpillar', animal],
  },
  [
    ['eggs leaves moon night', 'A tiny egg rests on a leaf in the moonlight.'],
    [
      'hungryOne caterpillars hungry morning sunlight',
      'In the morning sun a hungry caterpillar hatches.',
    ],
    [
      'hungryOne week count order repeat',
      'With each weekday the caterpillar eats one more piece of fruit.',
    ],
    ['apples pears plums count', 'One apple, two pears and three plums start the count.'],
    [
      'holes apples pears plums',
      'Holes in the fruit pages mark the path the caterpillar has eaten.',
    ],
    [
      'hungryOne cake sick',
      'Cake is part of the Saturday feast that leaves him with a stomachache.',
    ],
    ['green leaves hungryOne', 'A green leaf helps the caterpillar feel better.'],
    [
      'growth cocoon passing caterpillars',
      'The caterpillar grows, makes a cocoon and stays inside for over two weeks.',
    ],
    ['hungryOne caterpillars change butterflies', 'The same little eater emerges as a butterfly.'],
    [
      'collage butterflies red green',
      'Pieces of painted paper give the butterfly its many-colored wings.',
    ],
  ],
)

// The Snowy Day
read(
  'OL831023W',
  {
    peter: ['Peter', 'child', person],
    mother: ['Peter’s mother', 'mother', person],
    boys: ['The big boys', 'boy', person],
    neighbor: ['Peter’s friend', 'child', person],
  },
  [
    ['peter snow morning winter city', 'Peter wakes to a city covered in fresh snow.'],
    [
      'peter red white cold contrast collage',
      'Peter’s red snowsuit stands out against the white paper snow.',
    ],
    [
      'peter tracksnow walk patterns noises hearing',
      'Peter turns his toes in and out, leaving different tracks as his boots crunch.',
    ],
    [
      'peter tree snowplay outdoors',
      'A tap with a stick brings snow down from a branch onto Peter.',
    ],
    [
      'boys peter kids snowplay small',
      'Peter watches the older boys throw snowballs and decides he is still too little.',
    ],
    [
      'peter pretend climb snowplay joy outdoors',
      'Peter becomes a mountain climber on a heap of snow.',
    ],
    [
      'peter mother parents bath home',
      'Back at home Peter tells his mother about the day and takes a warm bath.',
    ],
    [
      'peter melting snow sad disappointment',
      'The snowball Peter kept in his pocket has disappeared.',
    ],
    ['peter bedtime dreams melting', 'Peter dreams that the sun has melted all the snow outside.'],
    [
      'peter neighbor morning friends walk outdoors',
      'More snow has fallen by morning. Peter takes a friend out to play.',
    ],
  ],
)

// Swimmy
read(
  'OL2162545W',
  {
    swimmy: ['Swimmy', 'fish', animal],
    shoal: ['The little red fish', 'fish', animal],
    hunter: ['The hungry tuna', 'fish', animal],
  },
  [
    [
      'swimmy school red black contrast swim',
      'Swimmy is the only black fish among his red brothers and sisters.',
    ],
    [
      'hunter tuna swimmy afraid lonely sad',
      'A tuna swallows the other fish. Swimmy escapes and finds himself alone.',
    ],
    [
      'swimmy ocean waves swim wonder',
      'Swimming through the sea, Swimmy begins to notice its wonders.',
    ],
    [
      'jellyfish lobsters eels ocean',
      'Among the creatures he passes are a jellyfish, a lobster and a long eel.',
    ],
    [
      'swimmy shoal afraid school hiding',
      'Swimmy finds another school sheltering from larger fish.',
    ],
    [
      'swimmy shoal teamwork shapes small working ideas',
      'The little fish practice swimming in the shape of a single enormous fish.',
    ],
    [
      'swimmy brave black shoal teamwork choice',
      'Swimmy takes the place of the eye, and together the fish face the big fish.',
    ],
  ],
)

// A Tree Is Nice describes trees and their uses, without an individual protagonist.
read('OL114926W', {}, [
  ['tree forest leaves shade', 'Many trees make a forest, but even one tree gives shade.'],
  ['kids tree climb swings outdoors', 'Children climb onto branches and hang a swing from a tree.'],
  ['leaves autumn kids outdoors', 'Children rake the fallen leaves into piles to play in.'],
  ['fruit apples tree', 'Some of the trees grow apples that children can pick.'],
  ['tree cats dogs climb', 'A cat can get away from a dog by climbing a tree.'],
  ['cows baby shade rest summer', 'Cows and babies can rest out of the hot sun under a tree.'],
  ['tree houses wind', 'Trees help shelter a house when the wind blows.'],
  [
    'tree planting growth patience',
    'After planting a little tree, you can watch it grow year by year.',
  ],
  ['contrast frames', 'The pictures alternate between full color and black and white.'],
])

// Freight Train follows a vehicle. The train is not personified.
read('OL1739847W', {}, [
  ['tracks trains', 'The tracks stretch across the page before the train appears.'],
  ['trains red orange yellow', 'The caboose, tank car and hopper car each have a different color.'],
  ['trains green blue purple', 'The cattle car is green, the gondola blue and the boxcar purple.'],
  ['rainbow order trains', 'The cars line up in the order of the rainbow, starting with red.'],
  ['black trains', 'A black steam engine pulls the bright cars.'],
  [
    'trains journey tunnel city bridges',
    'The train moves through a tunnel, past a city and over a trestle.',
  ],
  ['trains night day contrast', 'The colors streak past in darkness and in daylight.'],
  [
    'frames beat repeat trains',
    'The page turns speed up as the passing train becomes a blur and disappears.',
  ],
])

// Kitten’s First Full Moon
read(
  'OL469272W',
  {
    kitten: ['Kitten', 'kitten', animal],
  },
  [
    ['kitten cats moon milk night mistake', 'Kitten mistakes the full moon for a saucer of milk.'],
    ['kitten porch jump curiosity', 'She leaps from the porch steps to try to reach it.'],
    [
      'kitten run climb tree searching',
      'Kitten chases the moon and climbs a tree for a better look.',
    ],
    [
      'kitten reflections pond moon circles',
      'From the tree she sees a second round moon reflected in the pond.',
    ],
    [
      'kitten jump pond cold afraid',
      'A leap toward the reflection leaves Kitten wet, cold and frightened.',
    ],
    [
      'kitten disappointment repeat persistence',
      'Each attempt leaves Kitten no closer to the milk she thinks she sees.',
    ],
    [
      'kitten home porch milk sleep',
      'A real bowl of milk is waiting on the porch when Kitten gets home.',
    ],
    [
      'black white contrast shadows night',
      'Black and white pictures pick out a bright kitten against deep night shadows.',
    ],
    ['frames jump', 'A series of small pictures breaks Kitten’s movements into steps.'],
  ],
)

// A Sick Day for Amos McGee
read(
  'OL15425907W',
  {
    amos: ['Amos McGee', 'person', person],
    elephant: ['Amos’s elephant', 'elephant', animal],
    turtle: ['The racing tortoise', 'turtle', animal],
    penguin: ['The shy penguin', 'penguin', animal],
    rhino: ['The sniffly rhino', 'rhino', animal],
    owl: ['Amos’s owl', 'owl', animal],
  },
  [
    ['amos morning breakfast buses zoo', 'After breakfast Amos takes the bus to work at the zoo.'],
    [
      'amos elephant elephants games patience waiting',
      'Amos waits for the elephant to decide on a chess move.',
    ],
    [
      'amos turtle tortoises run games friends zoo',
      'Amos makes time to run a race with the tortoise.',
    ],
    [
      'amos penguin penguins shy quiet friends zoo',
      'Amos keeps the shy penguin company without asking him to talk.',
    ],
    ['amos rhino rhinos caring', 'Amos always has a handkerchief for the rhino’s runny nose.'],
    ['amos owl owls reading bedtime afraid', 'Amos reads to an owl who is afraid of the dark.'],
    ['amos sick home rest', 'One morning a cold keeps Amos at home in bed.'],
    [
      'visits friends zoo buses journey reunion',
      'The zoo friends take the bus to visit Amos when he misses work.',
    ],
    [
      'rhino caring sick helping',
      'When Amos sneezes, the rhino offers him a handkerchief in return.',
    ],
    [
      'owl reading bedtime night sleep owls',
      'That night the owl takes a turn reading to Amos before everyone sleeps.',
    ],
  ],
)

// The Very Busy Spider
read(
  'OL52975W',
  {
    spinner: ['The Very Busy Spider', 'spider', animal],
    horse: ['The farm horse', 'horse', animal],
    cow: ['The farm cow', 'cow', animal],
    sheepFriend: ['The farm sheep', 'sheep', animal],
    goat: ['The farm goat', 'goat', animal],
    pig: ['The farm pig', 'pig', animal],
    dog: ['The farm dog', 'dog', animal],
    cat: ['The farm cat', 'cat', animal],
    duck: ['The farm duck', 'duck', animal],
    rooster: ['The rooster', 'bird', animal],
    visitor: ['The visiting owl', 'owl', animal],
    fly: ['The fly', 'insect', animal],
  },
  [
    [
      'spinner spiders farm wind morning weaving',
      'A breeze carries the spider to a fence beside a farmyard.',
    ],
    [
      'spinner weaving spiders patterns raised',
      'The web grows strand by strand. Raised lines let a finger follow the work.',
    ],
    [
      'horse horses cow cows calls questions farm noises',
      'The horse offers a ride and the cow invites the spider to eat grass.',
    ],
    [
      'sheepFriend sheep goat goats jump run calls noises questions',
      'The sheep invites her to run and the goat suggests jumping on rocks.',
    ],
    [
      'pig pigs dog dogs calls noises',
      'An oink and a bark announce invitations from the pig and the dog.',
    ],
    [
      'cat cats rest duck ducks swim calls questions',
      'The cat wants a nap and the duck wants a swim.',
    ],
    [
      'spinner repeat questions beat quiet persistence',
      'Each invitation meets the same silence as the spider works.',
    ],
    [
      'rooster roosters fly flies weaving questions calls',
      'The rooster suggests catching a fly just as the finished web does its job.',
    ],
    [
      'visitor owls night spinner sleep',
      'By the time the owl comes to admire the web, the spider is asleep.',
    ],
    ['collage farm', 'Painted paper gives each farm animal its own texture.'],
  ],
)

// Each Peach Pear Plum
read(
  'OL807816W',
  {
    tom: ['Tom Thumb', 'child', tale],
    hubbard: ['Mother Hubbard', 'mother', tale],
    cinderella: ['Cinderella', 'shoe', tale],
    three: ['The Three Bears', 'bear', tale],
    bunting: ['Baby Bunting', 'baby', tale],
    peep: ['Bo Peep', 'sheep', tale],
    pair: ['Jack and Jill', 'people', tale],
    witch: ['The Wicked Witch', 'hat', tale],
    robin: ['Robin Hood', 'hat', tale],
  },
  [
    [
      'tom tree fruit pears plums searching',
      'The opening fruit rhyme sends readers looking for Tom Thumb among the branches.',
    ],
    ['tom hubbard nursery hidden', 'Once Tom Thumb is in view, the picture hides Mother Hubbard.'],
    [
      'hubbard cinderella tales searching',
      'A glimpse of Cinderella leads out of Mother Hubbard’s kitchen.',
    ],
    ['cinderella three bears tales', 'Cinderella’s page gives a peek at the Three Bears.'],
    [
      'three bunting baby tree bears',
      'The bears dislodge Baby Bunting’s basket from a tree while hunting.',
    ],
    ['bunting peep nursery hidden', 'Baby Bunting floats past the hiding place of Bo Peep.'],
    ['peep pair nursery', 'Bo Peep’s page hides the next pair of rhyme characters, Jack and Jill.'],
    ['pair witch robin tales', 'The witch peers into the ditch before Robin Hood appears.'],
    ['three helping bunting', 'The bears catch up to Baby Bunting and come to the rescue.'],
    ['pie plums sharing', 'Everyone gathers in the last picture to share a plum pie.'],
    [
      'hiding games searching hidden',
      'Readers play I spy by finding someone tucked away in each illustration.',
    ],
    ['rhyme repeat beat order', 'The name at the end of one rhyme starts the next couplet.'],
  ],
)

// Little Blue and Little Yellow
read(
  'OL2162569W',
  {
    littleBlue: ['Little Blue', 'blueink', object],
    littleYellow: ['Little Yellow', 'yellowink', object],
    blueParents: ['Blue’s parents', 'blueink', object],
    yellowParents: ['Yellow’s parents', 'yellowink', object],
  },
  [
    [
      'littleBlue blueParents blue parents home',
      'Little Blue lives with two larger blue shapes, Mama Blue and Papa Blue.',
    ],
    [
      'littleYellow yellowParents yellow parents home',
      'Little Yellow’s family lives just across the street.',
    ],
    [
      'littleBlue littleYellow friends kids hiding games classroom',
      'The friends play hide-and-seek and sit in rows at school.',
    ],
    [
      'littleBlue searching littleYellow',
      'When Little Yellow is away, Little Blue goes looking for a friend.',
    ],
    [
      'littleBlue littleYellow hugs mixing blue yellow green joy reunion change',
      'The friends hug so closely that blue and yellow turn green.',
    ],
    [
      'green mistake parents belonging blueParents yellowParents',
      'Neither family recognizes the two friends when they come home green.',
    ],
    [
      'littleBlue littleYellow sad change',
      'The friends cry until their blue and yellow tears separate them again.',
    ],
    [
      'hugs parents mixing helping reunion',
      'A hug lets the parents discover what happened to the colors.',
    ],
    [
      'shapes collage small',
      'Torn pieces of colored paper become children and their larger parents.',
    ],
  ],
)

// The Little House
read(
  'OL3253362W',
  {
    house: ['The Little House', 'home', object],
    builder: ['The builder', 'person', person],
    descendant: ['The new owner', 'person', person],
  },
  [
    [
      'house builder building houses country home',
      'A man builds a sturdy little house for his family on a hill.',
    ],
    [
      'house day night curiosity city',
      'At night the Little House wonders about the glow of the distant city.',
    ],
    [
      'house moon stars night passing',
      'The Little House watches the moon change shape among the stars.',
    ],
    ['spring flowers tree fruit', 'In spring the apple trees fill with blossoms.'],
    ['summer kids pond swim', 'Children swim in the pond in summer.'],
    ['autumn leaves apples fruit', 'The apples ripen and the leaves change color as autumn comes.'],
    ['winter snow pond kids', 'In winter the children skate on the frozen pond.'],
    [
      'passing frames tree houses',
      'The house stays in place from picture to picture while trees and buildings change around her.',
    ],
    [
      'city roads cars building passing',
      'New roads bring more cars and more building to the hillside.',
    ],
    [
      'trains tracks tall city',
      'An elevated railway, a subway and tall buildings crowd around the house.',
    ],
    [
      'house lonely sad country wishes',
      'Surrounded by the city, the Little House misses the countryside.',
    ],
    [
      'descendant builder generations home',
      'A descendant recognizes the home her great-great-grandfather built.',
    ],
    [
      'descendant house helping trucks packing country',
      'The family has the Little House moved by road to another hill in the country.',
    ],
  ],
)

// Brown Bear, Brown Bear, What Do You See?
read(
  'OL59133W',
  {
    brownBear: ['Brown Bear', 'bear', animal],
    redBird: ['Red Bird', 'bird', animal],
    yellowDuck: ['Yellow Duck', 'bird', animal],
    blueHorse: ['Blue Horse', 'horse', animal],
    greenFrog: ['Green Frog', 'frog', animal],
    purpleCat: ['Purple Cat', 'cat', animal],
    whiteDog: ['White Dog', 'dog', animal],
    blackSheep: ['Black Sheep', 'sheep', animal],
    golden: ['The goldfish', 'fish', animal],
    teacher: ['The teacher', 'teacher', person],
    classGroup: ['The class', 'child', person],
  },
  [
    ['brownBear bears brown redBird', 'Brown Bear starts the chain by looking at Red Bird.'],
    ['redBird red yellowDuck', 'Red Bird looks toward Yellow Duck.'],
    ['yellowDuck ducks yellow blueHorse', 'Yellow Duck spots Blue Horse.'],
    ['blueHorse horses blue greenFrog', 'Blue Horse sees Green Frog.'],
    ['greenFrog frogs green purpleCat', 'Green Frog looks at Purple Cat.'],
    ['purpleCat cats purple whiteDog', 'Purple Cat spots White Dog.'],
    ['whiteDog dogs white blackSheep', 'White Dog looks at Black Sheep.'],
    ['blackSheep sheep black golden goldfish', 'Black Sheep looks at the goldfish.'],
    [
      'golden teacher classroom questions repeat',
      'The goldfish sees a teacher, bringing people into the chain.',
    ],
    [
      'teacher classGroup kids classroom questions repeat order',
      'The teacher sees the children, who name the whole cast.',
    ],
    [
      'repeat beat questions patterns',
      'Each question and answer repeats the same rhythm with a different animal.',
    ],
    ['order rhyme questions', 'The rhyme carries the reader through the animals in a fixed order.'],
    [
      'collage shapes',
      'Bright pieces of painted paper form the animals against a plain background.',
    ],
  ],
)

// Alexander and the Wind-Up Mouse
read(
  'OL2162453W',
  {
    alexander: ['Alexander', 'mouse', animal],
    willy: ['Willy', 'mouse', animal],
    annie: ['Annie', 'child', person],
    magician: ['The magic lizard', 'lizard', animal],
  },
  [
    [
      'alexander mice home afraid hungry',
      'When Alexander looks for crumbs in the house, people chase him away.',
    ],
    [
      'alexander willy mice toys friends',
      'Alexander meets Willy, a toy mouse with a winding key, and the two become friends.',
    ],
    ['annie willy kids toys hugs', 'Annie loves to cuddle Willy and take him to bed.'],
    [
      'alexander jealous wishes belonging',
      'Alexander wishes he could be a toy so someone would welcome him too.',
    ],
    [
      'magician lizards magic garden alexander',
      'A lizard in the garden offers to change Alexander into a wind-up mouse.',
    ],
    [
      'alexander searching purple moon night',
      'Alexander needs a purple pebble to take to the lizard at the full moon.',
    ],
    [
      'willy toys sad annie',
      'After Annie gets new toys, Willy ends up in a box of things to throw away.',
    ],
    [
      'alexander willy caring helping wishes choice friends',
      'Alexander uses his one wish to help Willy instead of himself.',
    ],
    [
      'magician willy change wishesGranted magic mice',
      'The lizard turns the toy into a living mouse.',
    ],
    [
      'alexander willy dance joy night friends reunion',
      'The two mice celebrate by dancing together through the night.',
    ],
    [
      'collage garden',
      'Layered scraps of paper give the garden a different texture from the rooms inside.',
    ],
  ],
)
