// Turns languages/*.json into the two files the library loads. Run with `npm run build`.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
const root = new URL('../', import.meta.url)
export function load() {
  return readdirSync(new URL('languages/', root)).filter((f) => f.endsWith('.json')).sort()
    .map((f) => ({ code: f.slice(0, -5), ...JSON.parse(readFileSync(new URL('languages/' + f, root), 'utf8')) }))
}
export function build(languages = load()) {
  const letters = {}, also = {}, latin = {}, keep = new Set(), owner = {}
  for (const l of languages) {
    for (const [name, table] of [['letters', letters], ['also', also], ['latin', latin]]) for (const [k, v] of Object.entries(l[name] ?? {})) {
      if (k in table && table[k] !== v) throw new Error(`${l.code} and ${owner[name + k]} disagree about "${k}" in "${name}": "${v}" and "${table[k]}"`)
      table[k] = v; owner[name + k] = l.code
    }
    for (const c of l.keep ?? '') keep.add(c)
  }
  const note = '// Made by scripts/build.js from languages/*.json. Edit those files, then run `npm run build`.\n'
  const cases = languages.map(({ code, language, native, reviewedBy, same, different }) => ({ code, language, native, reviewedBy, same, different }))
  return {
    'src/letters.js': `${note}export const LETTERS = ${JSON.stringify(letters)}\nexport const ALSO = ${JSON.stringify(also)}\nexport const LATIN = ${JSON.stringify(latin)}\nexport const KEEP = ${JSON.stringify([...keep].join(''))}\n`,
    'src/languages.js': `${note}export const languages = [\n${cases.map((c) => '  ' + escape(JSON.stringify(c))).join(',\n')}\n]\n`,
  }
}
// Keep invisible and decomposed characters visible in the built file too.
const escape = (s) => s.replace(/[\u0300-\u036f\u200b-\u200f\u1100-\u11ff\u202f\u00ad]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  for (const [f, text] of Object.entries(build())) writeFileSync(new URL(f, root), text)
  console.log(`Built the rules of ${load().length} languages.`)
}
