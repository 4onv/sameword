// Copies the library and the scores into docs/, which GitHub Pages serves.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
const root = new URL('../', import.meta.url), at = (p) => new URL(p, root)
mkdirSync(at('docs/lib/'), { recursive: true })
for (const f of ['index.js', 'letters.js', 'languages.js', 'chinese.js']) copyFileSync(at('src/' + f), at('docs/lib/' + f))
const checks = JSON.parse(readFileSync(at('checks/results.json'), 'utf8'))
const names = readdirSync(at('languages/')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5))
const board = JSON.parse(readFileSync(at('scoreboard/results.json'), 'utf8')), keys = JSON.parse(readFileSync(at('scripts/keys.json'), 'utf8'))
// A language without a letter of its own gets the first letter of its name.
for (const c of names) keys[c] ??= [...JSON.parse(readFileSync(at(`languages/${c}.json`), 'utf8')).native][0]
writeFileSync(at('docs/data.js'), `// Made by scripts/site.js.\nexport const board = ${JSON.stringify(board)}\nexport const keys = ${JSON.stringify(keys)}\nexport const checks = ${JSON.stringify({ names: checks.names.words, words: checks.dictionaries.words, dictionaries: Object.keys(checks.dictionaries.languages).length })}\n`)
// The words of the site, one file for each language. English comes first.
const text = Object.fromEntries(readdirSync(at('translations/')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, -5)).sort((a, b) => (b === 'en') - (a === 'en') || (a < b ? -1 : 1)).map((c) => [c, JSON.parse(readFileSync(at(`translations/${c}.json`), 'utf8'))]))
writeFileSync(at('docs/i18n.js'), `// Made by scripts/site.js from translations/*.json. Edit those files.\nexport const text = ${JSON.stringify(text, null, 1)}\n`)
console.log('Updated docs/.')
