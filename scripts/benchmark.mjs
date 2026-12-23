import { createProvider, difficulty, MODEL, promptVersion } from '../server/vision.mjs'
import { mkdirSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createHash } from 'node:crypto'
import sharp from 'sharp'
const [dir, ...paths] = process.argv.slice(2)
if (!process.env.OPENAI_API_KEY || !paths.length || !dir)
  throw Error('Supply OPENAI_API_KEY, a private results directory and one or more authorized photos.')
if (resolve(dir).startsWith(process.cwd() + '/'))
  throw Error('Use a private directory outside the checkout')
mkdirSync(dir, { recursive: true, mode: 0o700 })
const provider = createProvider(() => process.env.OPENAI_API_KEY)
for (const [i, path] of paths.entries()) {
  const photo = await sharp(path).rotate().jpeg({ quality: 94 }).toBuffer()
  const id = createHash('sha256').update(photo).digest('hex')
  const reasons = []
  for (const effort of ['low', 'medium']) {
    const file = join(dir, id + '-' + promptVersion + '-' + effort + '.json')
    if (!existsSync(file)) {
      const start = Date.now()
      const result = await provider({ stage: 'scan', photo, effort })
      writeFileSync(
        file,
        JSON.stringify({
          id,
          model: MODEL,
          promptVersion,
          effort,
          detail: 'original',
          ms: Date.now() - start,
          reasons,
          ...result,
        }),
        { mode: 0o600 },
      )
    }
    const row = JSON.parse(readFileSync(file))
    console.log({
      photo: i + 1,
      effort,
      books: row.data?.books.length,
      time: row.ms,
      usd: row.usage?.usd,
      reasons: difficulty(row.data),
    })
    if (effort === 'low') reasons.push(...difficulty(row.data))
    if (!reasons.length) break
  }
}
