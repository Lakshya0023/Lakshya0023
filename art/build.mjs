// Draws every picture in a dark and a light version.
//   node art/build.mjs [output folder]
// Set ART_DATA=some-file.json to save the data once and redraw without downloading it again.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { THEMES } from './config.mjs'
import { collect } from './data.mjs'
import { city } from './city.mjs'
import { galaxy } from './galaxy.mjs'
import { radar } from './radar.mjs'

const out = process.argv[2] ?? 'dist'
const saved = process.env.ART_DATA
const data = saved && existsSync(saved) ? JSON.parse(readFileSync(saved, 'utf8')) : await collect()
if (saved) writeFileSync(saved, JSON.stringify(data))

mkdirSync(out, { recursive: true })
for (const [name, draw] of Object.entries({ city, radar, galaxy })) {
  for (const [mode, theme] of Object.entries(THEMES)) {
    const file = join(out, `${name}-${mode}.svg`)
    const svg = draw(data, theme)
    // Stop before publishing a picture with a missing number or a stray < or & in it.
    if (/NaN|undefined|<(?![a-zA-Z/])|&(?!(amp|lt|gt|quot);)/.test(svg)) throw new Error(`${file} has a broken value in it`)
    writeFileSync(file, svg)
    console.log(file, `${Math.round(svg.length / 1024)} KB`)
  }
}
