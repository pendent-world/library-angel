import { writeFileSync, readFileSync, existsSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
// Work and jacket identifiers come from Open Library. The final fields are
// editorial indexing for read-aloud fit and topic connections, not age claims.
const titles = `Owl Moon|Jane Yolen|John Schoenherr|1988M|3|owl,bird,night,winter,forest,family,snow,silence|A father and child listen for an owl on a still winter walk.|watercolor
Swimmy|Leo Lionni||1964H|2|fish,water,sea,ocean,teamwork,color,courage,animals|A little black fish shows a school of red fish how to swim as one.|collage
Frederick|Leo Lionni||1968H|3|mouse,winter,animals,words,poetry,colors,friends|One field mouse stores up words and color for the cold months.|collage
Alexander and the Wind-Up Mouse|Leo Lionni||1970H|3|mouse,friendship,magic,animals,change,wishes|A real mouse envies the welcome given to a wind-up mouse.|collage
The Snowy Day|Ezra Jack Keats||1963M|1|snow,winter,weather,city,footprints,melting,walking,exploration|Peter experiments with the tracks his feet can make in fresh snow.|collage
Freight Train|Donald Crews||1979H|0|trains,train,color,vehicles,travel,movement,transportation|A line of bright train cars blurs into motion.|bold shapes
Where the Wild Things Are|Maurice Sendak||1964M|2|monsters,bedtime,imagination,adventure,home,feelings,anger,night|Max sails away from his room and returns to a waiting supper.|pen and ink
Tuesday|David Wiesner||1992M|3|frog,flying,night,magic,animals,imagination,humor,water|Frogs drift through a sleeping town on flying lily pads.|wordless
Flotsam|David Wiesner||2007M|4|sea,ocean,beach,camera,pictures,fish,imagination,discovery|A camera washed up on a beach reveals extraordinary worlds under the sea.|wordless
The Lion & the Mouse|Jerry Pinkney||2010M|2|lion,mouse,mammals,animals,kindness,friendship,help,size,fable|A small mouse finds a way to free a lion from a net.|wordless,watercolor
My Friend Rabbit|Eric Rohmann||2003M|2|rabbit,mouse,animals,friendship,help,airplane,problem solving|Rabbit enlists an improbable stack of animals to rescue a toy airplane.|humor
Olivia|Ian Falconer||2001H|2|pig,family,art,painting,bedtime,play,imagination,animals|A small pig brings her own ideas about art home from the museum.|humor
The Gardener|Sarah Stewart|David Small|1998H|4|garden,flowers,plants,family,city,letters,kindness,growing|Lydia Grace quietly turns a city rooftop into a garden.|letters
Jumanji|Chris Van Allsburg||1982M|5|games,adventure,jungle,animals,home,magic,imagination|A board game brings the jungle into a quiet house.|pencil
Mirette on the High Wire|Emily Arnold McCully||1993M|4|balance,courage,practice,friendship,fear,travel|A girl learning to walk a tightrope helps her teacher face his fear.|watercolor
Hush! A Thai Lullaby|Minfong Ho|Holly Meade|1997H|0|sleep,bedtime,animals,baby,sounds,family,mother,repetition,rhyme|A mother tries to quiet each noisy animal while her baby rests.|repetition,collage
Kitten’s First Full Moon|Kevin Henkes||2005M|1|cat,moon,night,animals,milk,reflection,light,water|A kitten mistakes the full moon for a bowl of milk.|black and white
Don’t Let the Pigeon Drive the Bus!|Mo Willems||2004H|2|bird,pigeon,vehicles,bus,feelings,persuasion,transportation,humor|A pigeon keeps changing his argument to get behind the wheel.|humor,dialogue
Inch by Inch|Leo Lionni||1961H|2|insects,worm,birds,measuring,math,size,animals,problem solving,number|An inchworm can measure a bird’s tail, but what about its song?|collage
How I Learned Geography|Uri Shulevitz||2009H|4|maps,travel,family,imagination,places,world|A boy travels in his imagination across a map his father brings home.|watercolor
Brown Bear, Brown Bear, What Do You See?|Bill Martin|Eric Carle||0|color,bear,animals,repetition,questions,bird,horse|One animal after another takes a turn as the observer.|collage,repetition
Goodnight Moon|Margaret Wise Brown|Clement Hurd||0|night,bedtime,sleep,moon,rabbit,home,room,rhyme,repetition|The same room gets darker as each object receives its goodnight.|rhyme
The Very Hungry Caterpillar|Eric Carle|||0|caterpillar,butterfly,food,fruit,counting,days,change,insects,animals,life cycle|A caterpillar eats through a week of foods before becoming a butterfly.|collage
Chicka Chicka Boom Boom|Bill Martin|John Archambault and Lois Ehlert||1|alphabet,letters,tree,rhyme,rhythm,climbing,falling|Letters race to the top of a coconut tree, then tumble down.|rhyme,collage
Each Peach Pear Plum|Janet Ahlberg|Allan Ahlberg||1|rhyme,search,characters,pictures,nursery rhymes,hidden objects|A rhyme points to a character hiding in the next picture.|rhyme
The Carrot Seed|Ruth Krauss|Crockett Johnson||1|plant,garden,seeds,growing,patience,food,vegetables,family|A boy keeps watering his seed even as everyone doubts it will grow.|repetition
Caps for Sale|Esphyr Slobodkina|||2|monkeys,hats,imitation,animals,counting,colors,repetition,humor|A peddler discovers what happens when the monkeys copy his every move.|repetition
The Little Engine That Could|Watty Piper|||2|train,vehicles,transportation,help,mountains,determination,repetition|A small engine takes on a hill after bigger engines refuse.|repetition
The Doorbell Rang|Pat Hutchins|||3|sharing,numbers,math,division,cookies,food,friends,counting|Every ring of the doorbell changes how many cookies each child can have.|repetition
The Book with No Pictures|B. J. Novak|||3|words,reading,humor,language,sounds,books,nonsense|The printed words make the reader say increasingly silly things aloud.|typography
The Dot|Peter H. Reynolds|||3|painting,art,drawing,creativity,confidence,color|A single mark becomes the beginning of an artist’s experiments.|watercolor
A Chair for My Mother|Vera Williams||1983H|3|mother,saving,family,home,community,money,kindness|A family fills a jar with coins for a comfortable chair after a fire.|watercolor
Rain|Donald Crews|||0|weather,rain,water,colors,sky,rainbow|Stripes of rain move across a landscape before a rainbow appears.|bold shapes
Hand, Hand, Fingers, Thumb|Al Perkins|Eric Gurney||0|hands,body,monkeys,drums,music,rhythm,rhyme,animals|Drumming hands grow from a solo beat into a crowd of monkeys.|rhyme
Harold and the Purple Crayon|Crockett Johnson|||2|drawing,art,imagination,moon,night,adventure,home,color|Harold draws the road he travels and the window that gets him home.|line drawing
Elmer|David McKee|||2|elephants,colors,animals,differences,friends,patterns|A patchwork elephant tries on the color of the rest of his herd.|bold shapes
Elephants Cannot Dance!|Mo Willems|||3|elephant,pig,dance,movement,friendship,animals|Piggie teaches Gerald a dance, and his steps take on a life of their own.|dialogue,humor
I Want My Hat Back|Jon Klassen|||2|bear,animals,hats,questions,search,humor,forest|A bear asks each animal the same question while the pictures give away the answer.|dialogue,repetition
Little Owl’s Night|Divya Srinivasan|||1|owl,birds,moon,night,forest,animals,bedtime|An owl watches the other animals settle down as his day begins.|bold shapes
Dear Zoo|Rod Campbell|||0|zoo,animals,elephants,lions,giraffes,pets,size,letters|A child opens a series of surprising deliveries while searching for the right pet.|repetition
Giraffes Can’t Dance|Giles Andreae|Guy Parker-Rees||2|giraffes,music,dance,rhythm,animals,confidence|Gerald finds his own rhythm after a cricket plays for him.|rhyme
Good Night, Gorilla|Peggy Rathmann|||1|zoo,gorilla,elephant,animals,night,bedtime,keeper|A gorilla quietly unlocks the cages on the zookeeper’s evening rounds.|visual humor
A Sick Day for Amos McGee|Philip C. Stead|Erin E. Stead|2011M|3|zoo,elephant,friendship,care,kindness,animals,sickness|When the zookeeper stays home, the animals bring their familiar routines to him.|woodblock
The Little House|Virginia Lee Burton||1943M|3|city,community,changes,house,time,travel,buildings,home|A city grows up around a country house as the seasons turn.|detailed illustration
The Rabbit Listened|Cori Doerrfeld|||2|animals,rabbit,feelings,emotions,kindness,relationships,friendship|While other animals offer solutions, a rabbit sits close and listens.|repetition
The Day the Crayons Quit|Drew Daywalt|Oliver Jeffers||4|letters,drawing,color,feelings,art,humor|Each crayon writes a letter to Duncan with a different request.|letters
The Gruffalo|Julia Donaldson|Axel Scheffler||2|mouse,forest,fox,owl,animals,monsters,imagination,rhyme|A mouse invents a frightening companion and then meets him on the path.|rhyme
The Paper Bag Princess|Robert Munsch|Michael Martchenko||3|princess,castles,dragon,adventure,courage,characters,problem solving|Elizabeth uses a dragon’s love of showing off to get past him.|humor
The Little Red Caboose|Marian Potter|Tibor Gergely||1|trains,travel,vehicles,transportation,help,community|The last car on a train gets its chance to help on a steep hill.|repetition
The Very Busy Spider|Eric Carle|||1|spider,web,animals,farm,work,patience,repetition,sounds|A spider keeps spinning her web as a parade of farm animals calls to her.|collage,repetition
The Very Quiet Cricket|Eric Carle|||1|crickets,insects,sounds,hearing,communication,repetition,nature|A little cricket keeps trying to answer the insects that greet him.|collage,repetition
The Grouchy Ladybug|Eric Carle|||2|ladybugs,insects,size,animals,aphids,time,sharing|A ladybug picks a fight with bigger and bigger animals as the hours pass.|collage,repetition
Waiting for Wings|Lois Ehlert|||2|butterfly,caterpillar,metamorphosis,life cycles,insects,garden,nature,plants|Watch caterpillars change into butterflies and return to the flowers.|collage,rhyme
A Butterfly Is Patient|Dianna Hutts Aston|Sylvia Long||4|butterfly,insects,caterpillar,life cycles,metamorphosis,nature|Detailed paintings follow different butterflies through their life cycles.|watercolor
Fish Is Fish|Leo Lionni|||3|fish,frog,pond,friendship,imagination,animals,life cycles|A fish imagines a frog’s descriptions of life outside the pond.|collage
Actual Size|Steve Jenkins|||3|animals,measurement,measuring,size,comparison,math,insects|A gorilla hand and other animal features appear at their actual size.|collage
Measuring Penny|Loreen Leedy|||4|dogs,pets,measurement,measuring,math,comparison,size|A girl tries different units to measure her dog Penny.|humor
Mouse Paint|Ellen Stoll Walsh|||1|color,painting,art,mixing,mouse,animals,experiments|Three mice wade through paint and discover what happens when colors mix.|collage
Ten Black Dots|Donald Crews|||1|numbers,math,counting,dots,shapes,imagination|Black dots become wheels, eyes and other parts of everyday pictures.|bold shapes
Round Is a Mooncake|Roseanne Thong|Grace Lin||2|moon,shape,shapes,geometry,math,traditions,family|A child spots circles, squares and rectangles in the objects around her.|rhyme
The Listening Walk|Paul Showers|Aliki||2|senses,hearing,sounds,walking,city,dog,family|A quiet walk with a father and dog reveals layers of sound on the street.|sound words
The Important Book|Margaret Wise Brown|Leonard Weisgard||3|words,poetry,contrasts,observation,language,repetition,rain|Each description returns to one important thing about a familiar object.|repetition
Mr. Brown Can Moo! Can You?|Dr. Seuss|||1|sounds,imitating,sound imitation,onomatopoeia,rhyme,animals|Mr. Brown copies the noises of a cow, a train and a thunderstorm.|rhyme
Whistle for Willie|Ezra Jack Keats|||2|city,walking,dog,practice,pets,sounds,play|Peter practices whistling so he can call his dog.|collage
Peter’s Chair|Ezra Jack Keats|||2|family,babies,baby,siblings,home,growing up,feelings|Peter tries to save a little blue chair from being painted for his new sister.|collage
Little Blue and Little Yellow|Leo Lionni|||2|colors,friends,friendship,shapes,identity,differences|Two friends hug so closely that they turn green.|collage
The Runaway Bunny|Margaret Wise Brown|Clement Hurd||1|rabbit,family,mother,relationships,imagination,home,animals|A mother rabbit imagines how she would find her bunny wherever he went.|repetition
On the Night You Were Born|Nancy Tillman|||0|babies,family,moon,birth,night,celebration,animals|The moon and animals join a celebration of a baby’s arrival.|rhyme
The Baby Goes Beep|Rebecca O’Connell|Ken Wilson-Max||0|baby,babies,sounds,routines,day,play,body|A baby makes the noises of a busy day from breakfast to bedtime.|repetition
The Little Mouse, the Red Ripe Strawberry, and the Big Hungry Bear|Don Wood|Audrey Wood||2|mouse,bear,fruit,berries,food,sharing|A mouse tries to keep a ripe strawberry safe from a hungry bear.|humor
The Mitten|Jan Brett|||2|animals,winter,snow,mitten,forest,clothes,sharing|One woodland animal after another squeezes into a lost mitten.|detailed illustration
The Story of Snow|Mark Cassino|Jon Nelson||4|snow,snowfall,weather,ice,nature,crystals,winter|Close photographs show how tiny crystals take on different shapes in a cloud.|photography
Planting a Rainbow|Lois Ehlert|||1|colors,plants,flowers,garden,season,growing,nature|A family plants flowers of every color and waits for the garden to bloom.|collage
A Tree Is Nice|Janice May Udry|Marc Simont||2|tree,plants,nature,climbing,shade,seasons|A child lists ways a tree changes play, shade and everyday life.|watercolor
The Little Island|Margaret Wise Brown|Leonard Weisgard||3|island,ocean,sea,nature,weather,seasons,animals|An island changes through the seasons and receives a visit from a curious kitten.|watercolor
Night in the Country|Cynthia Rylant|Mary Szilagyi||2|night,animals,sounds,quiet,senses,hearing,nature|The country grows still enough to hear small sounds in the dark.|poetic prose
The Little Old Lady Who Was Not Afraid of Anything|Linda Williams|Megan Lloyd||3|clothes,body,sounds,imitation,scarecrow,courage,repetition|A pair of shoes and other noisy clothes follow a woman through the woods.|repetition
The Napping House|Audrey Wood|Don Wood||1|bedtime,sleep,pets,family,animals,bed,grandmother,accumulation|A cat, a dog and more sleepers pile up on a grandmother’s bed.|repetition
Where Is Baby’s Belly Button?|Karen Katz|||0|body,body parts,baby,babies,questions,search|Lifting flaps reveals a baby’s eyes, hands and other body parts.|repetition
A House Is a House for Me|Mary Ann Hoberman|Betty Fraser||3|home,house,habitats,animals,relationships,places,wordplay|The rhyme moves from animal homes to the surprising things that house everyday objects.|rhyme
The Philharmonic Gets Dressed|Karla Kuskin|Marc Simont||4|music,jobs,clothes,community,work,routines,city|An orchestra’s musicians get ready at home before meeting to play a concert.|humor
Last Stop on Market Street|Matt de la Peña|Christian Robinson||3|bus,city,community,grandmother,music,travel,kindness|CJ and his grandmother listen to a musician on their Sunday bus ride.|collage
The Little Fire Engine|Lois Lenski|||2|vehicles,trucks,emergency services,firefighters,work,community|Fireman Small drives his engine to help at a burning house.|line drawing
Machines at Work|Byron Barton|||1|vehicles,construction,building houses,jobs,work,trucks|A construction crew clears a site and builds through the workday.|bold shapes
Little Blue Truck|Alice Schertle|Jill McElmurry||1|vehicles,road,truck,animals,help,sounds,friendship|Farm animals help a little truck pull a dump truck out of the mud.|rhyme`
const file = 'server/catalog.json'
const out = existsSync(file) ? JSON.parse(readFileSync(file)) : []
for (const line of titles.split('\n')) {
  const [title, author, artist, medal, min, tags, summary, craft] = line.split('|')
  if (out.some((b) => b.title === title)) continue
  await delay(1150)
  try {
    let query = new URLSearchParams({
      title: title.split(/[:!,?]/)[0].replaceAll('’', "'"),
      author,
      limit: '4',
      fields: 'key,title,cover_i,author_name',
    })
    const r = await fetch('https://openlibrary.org/search.json?' + query, {
      headers: { 'User-Agent': 'ShelfMap/1.0 (bibliographic lookup)' },
      signal: AbortSignal.timeout(15000),
    })
    const rec = (await r.json()).docs.find(
      (x) =>
        x.cover_i &&
        x.title.toLowerCase().split(/[:!,?]/)[0] ===
          title
            .toLowerCase()
            .replaceAll('’', "'")
            .split(/[:!,?]/)[0],
    )
    if (!rec) {
      console.log('miss', title)
      continue
    }
    console.log(title, rec.title, rec.author_name?.join(','))
    out.push({
      id: rec.key.split('/').pop(),
      title,
      creator: [author, artist].filter(Boolean).join(' · '),
      source: 'https://openlibrary.org' + rec.key,
      cover: rec.cover_i,
      award: medal ? medal.slice(0, 4) + ' Caldecott ' + (medal.endsWith('M') ? 'Medal' : 'Honor') : '',
      min: +min,
      tags: tags.split(','),
      summary,
      craft: craft.split(','),
    })
    writeFileSync(file, JSON.stringify(out, null, 2) + '\n')
  } catch {
    console.log('failed', title)
  }
}
