// Checks sameword against sources this project did not write: the names and alphabets of Unicode CLDR, and spelling dictionaries.
// Run with `npm run checks`. It stops with an error when a word is lost. The counts go to results.json.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fold, includes, same } from '../src/index.js'
import { load } from '../scripts/build.js'

const here = new URL('./', import.meta.url)
const read = (path) => readFileSync(new URL('node_modules/' + path, here), 'utf8')
const cldr = (path) => (existsSync(new URL('node_modules/' + path, here)) ? JSON.parse(read(path)) : null)
const version = (name) => JSON.parse(read(name + '/package.json')).version
const languages = load()
const lost = []

/** A word must be found however a keyboard, a file system or a hurry changes it. */
function check(code, word) {
  const ways = { itself: word, 'in capitals': word.toLocaleUpperCase(code), 'in decomposed characters': word.normalize('NFD') }
  if (/^\p{Script=Latin}+$/u.test(word)) ways['without accents'] = word.normalize('NFD').replace(/\p{M}/gu, '')
  for (const [how, typed] of Object.entries(ways)) if (!includes(word, typed) || !includes(`x ${typed} y`, word)) lost.push(`${code}: ${word} ${how}`)
}

/** How many of the words have the same folded form as another word that is more than a capital or an encoding away. */
function shared(code, words) {
  const groups = new Map()
  for (const w of words) { const k = fold(w); if (!groups.has(k)) groups.set(k, new Set()); groups.get(k).add(w.toLocaleLowerCase(code).normalize('NFC')) }
  return [...groups.values()].reduce((n, g) => n + (g.size > 1 ? g.size : 0), 0)
}

// 1. The names of countries, languages, scripts, months and days, in every language.
const names = {}
for (const { code } of languages) {
  const list = new Set(), add = (id, v) => typeof v === 'string' && v !== id && /\p{L}/u.test(v) && list.add(v)
  for (const kind of ['territories', 'languages', 'scripts']) for (const [id, v] of Object.entries(cldr(`cldr-localenames-full/main/${code}/${kind}.json`)?.main[code].localeDisplayNames[kind] ?? {})) add(id, v)
  const calendar = cldr(`cldr-dates-full/main/${code}/ca-gregorian.json`)?.main[code].dates.calendars.gregorian
  for (const kind of ['months', 'days']) for (const [id, v] of Object.entries(calendar?.[kind]?.['stand-alone']?.wide ?? {})) add(id, v)
  for (const w of list) check(code, w)
  names[code] = { words: list.size, shared: shared(code, list) }
}

// 2. Serbian names in one alphabet, found by typing the other, with and without accents.
let serbian = 0
for (const kind of ['territories', 'languages']) {
  const [cyrillic, latin] = ['sr', 'sr-Latn'].map((c) => cldr(`cldr-localenames-full/main/${c}/${kind}.json`).main[c].localeDisplayNames[kind])
  for (const id in cyrillic) if (/\p{Script=Cyrillic}/u.test(cyrillic[id]) && latin[id]) {
    serbian++
    const quick = latin[id].replace(/đ/g, 'dj').replace(/Đ/g, 'Dj').normalize('NFD').replace(/\p{M}/gu, '')
    if (!same(cyrillic[id], latin[id]) || !includes(cyrillic[id], quick)) lost.push(`sr: ${latin[id]} for ${cyrillic[id]}`)
  }
}

// 3. Spelling dictionaries.
const dictionaries = {}
for (const folder of readdirSync(new URL('node_modules/', here)).filter((d) => d.startsWith('dictionary-')).sort()) {
  const code = folder.slice(11), list = new Set()
  for (const line of read(folder + '/index.dic').split('\n').slice(1)) { const w = line.split('\t')[0].replace(/(?<!\\)\/.*$/, '').replace(/\\\//g, '/').trim(); if (/\p{L}/u.test(w)) list.add(w) }
  for (const w of list) check(code, w)
  dictionaries[code] = { words: list.size, shared: shared(code, list) }
}

const sum = (table) => Object.values(table).reduce((n, x) => n + x.words, 0)
const results = { date: new Date().toISOString().slice(0, 10), cldr: version('cldr-localenames-full'), lost: lost.length, names: { words: sum(names), languages: names }, serbian, dictionaries: { words: sum(dictionaries), languages: dictionaries } }
writeFileSync(new URL('results.json', here), JSON.stringify(results).replace(/("[a-z]{2,3}":\{"words")/g, '\n  $1').replace(/,"(names|serbian|dictionaries)":/g, ',\n"$1":') + '\n')
console.log(`${results.names.words} names in ${Object.keys(names).length} languages, ${serbian} Serbian names in two alphabets, and ${results.dictionaries.words} dictionary words in ${Object.keys(dictionaries).length} languages.`)
console.log(lost.length ? `${lost.length} were not found:\n${lost.slice(0, 40).join('\n')}` : 'Every one was found.')
process.exitCode = lost.length ? 1 : 0
