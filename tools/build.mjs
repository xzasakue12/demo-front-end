// Builds the static site into dist/.
// - copies src/index.html, src/styles and src/scripts
// - copies everything in public/ (images, third-party licence)
// - bundles the three.js scene (src/three/parts.js) into scripts/model.js
import { build } from 'esbuild'
import { cp, mkdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const path = (relative) => fileURLToPath(new URL(`../${relative}`, import.meta.url))
const dist = path('dist')

await rm(dist, { recursive: true, force: true })
await mkdir(dist, { recursive: true })

await cp(path('public'), dist, { recursive: true })
await cp(path('src/index.html'), path('dist/index.html'))
await cp(path('src/styles'), path('dist/styles'), { recursive: true })
await cp(path('src/scripts'), path('dist/scripts'), { recursive: true })

await build({
  entryPoints: [path('src/three/parts.js')],
  bundle: true,
  minify: true,
  outfile: path('dist/scripts/model.js'),
  logLevel: 'info',
})

console.log('Built dist/')
