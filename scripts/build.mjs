import { copyFileSync } from 'node:fs'
copyFileSync('node_modules/heic-to/dist/csp/heic-to.js', 'public/ui/heic.js')
copyFileSync('node_modules/heic-to/LICENSE', 'public/ui/heic-LICENSE.txt')

await import('./sample.mjs')
