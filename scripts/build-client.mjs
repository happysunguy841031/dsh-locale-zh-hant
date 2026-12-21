import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const template = readFileSync(join(root, 'src', 'client.template.js'), 'utf8')
const table = JSON.parse(readFileSync(join(root, 'src', 's2t.json'), 'utf8'))
const overrides = JSON.parse(readFileSync(join(root, 'src', 'overrides.json'), 'utf8'))
const marker = '__S2T_DATA__'

const markerCount = template.split(marker).length - 1
if (markerCount !== 1) throw new Error(`client template must contain exactly one data marker (found ${markerCount})`)
if (!Array.isArray(table.chars) || !Array.isArray(table.phrases)) throw new Error('s2t.json is malformed')
if (!Array.isArray(overrides)) throw new Error('overrides.json is malformed')

// JSON inside JavaScript source: escape the two line separators some parsers
// reject, then substitute only the marker so template comments stay intact.
const data = JSON.stringify({ chars: table.chars, phrases: table.phrases.concat(overrides) })
  .replace(/\u2028/g, '\\u2028')
  .replace(/\u2029/g, '\\u2029')
const client = template.replace(marker, data)

writeFileSync(join(root, 'client.js'), client, 'utf8')
console.log(`client.js built: ${client.length} characters; ${table.chars.length} character pairs, ${table.phrases.length + overrides.length} phrases`)
