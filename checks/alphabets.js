// Writes test/alphabets.json: the letters and digits of every language from Unicode CLDR, and which letters sameword takes for one.
// Run with `node checks/alphabets.js` after `npm run checks`, then read what changed under "together" before you commit it.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { load } from '../scripts/build.js'
import { together } from '../test/together.js'
const cldr = (path) => { const u = new URL('node_modules/' + path, import.meta.url); return existsSync(u) ? JSON.parse(readFileSync(u, 'utf8')) : null }
const systems = cldr('cldr-core/supplemental/numberingSystems.json').supplemental.numberingSystems

/** The single letters of a CLDR set such as "[a b {ch} d-f \\u02BC]". */
function lettersOf(set) {
  const out = new Set(), item = /\{([^}]+)\}|\\u([0-9A-F]{4})|\\(.)|(\S)-(\S)|(\S\p{M}*)/gu
  for (const m of set.slice(1, -1).matchAll(item)) {
    if (m[4]) for (let c = m[4].codePointAt(0); c <= m[5].codePointAt(0); c++) out.add(String.fromCodePoint(c))
    else { const c = m[1] ?? (m[2] ? String.fromCharCode(parseInt(m[2], 16)) : m[3] ?? m[6]); if (/^\p{L}\p{M}*$/u.test(c)) out.add(c.normalize('NFC')) }
  }
  return [...out]
}

const lines = load().map(({ code }) => {
  let letters = lettersOf(cldr(`cldr-misc-full/main/${code}/characters.json`).main[code].characters.exemplarCharacters)
  if (code === 'ja') letters = letters.filter((c) => /[\u3041-\u30ff]/.test(c)) // its kana; Chinese characters are not compared one by one
  if (code === 'zh' || code === 'ko') letters = []
  const numbers = cldr(`cldr-numbers-full/main/${code}/numbers.json`).main[code].numbers
  const digits = [...new Set([numbers.defaultNumberingSystem, numbers.otherNumberingSystems.native])].map((s) => systems[s]._digits).filter((d) => d && !/[〇一]/.test(d) && d !== '0123456789')
  return `  ${JSON.stringify(code)}: ${JSON.stringify({ letters: letters.join(' '), ...(digits.length && { digits }), together: together(letters) })}`
})
writeFileSync(new URL('../test/alphabets.json', import.meta.url), `{\n${lines.join(',\n')}\n}\n`)
console.log('Wrote test/alphabets.json.')
