// Writes everyone who helped into the README files and CONTRIBUTORS.md: the names in `reviewedBy`
// of each language, and contributors.json for people who helped in another way.
import { readFileSync, writeFileSync } from 'node:fs'
import { load } from './build.js'
const root = new URL('../', import.meta.url), read = (p) => readFileSync(new URL(p, root), 'utf8').replace(/\r\n/g, '\n')
const repo = 'https://github.com/n3k4a-Edu/sameword', issues = repo + '/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22'
const languages = load(), keys = JSON.parse(read('scripts/keys.json')), arabic = new Intl.DisplayNames('ar', { type: 'language' })
const checked = languages.filter((l) => l.reviewedBy.length).length
const words = {
  en: { count: `People who read and write them have checked ${checked} of the ${languages.length} languages so far.`, did: (l) => 'checked ' + l.language, you: 'You', pick: 'Pick your language' },
  ar: { count: `اللغات التي راجعها من يقرؤها ويكتبها حتى الآن: ${checked} من ${languages.length}.`, did: (l) => 'مراجعة ' + arabic.of(l.code), you: 'أنت', pick: 'اختر لغتك' },
}
export function people() {
  const all = new Map(), add = (login, did) => {
    if (!/^[a-z\d](-?[a-z\d]){0,38}$/i.test(login)) throw new Error(`"${login}" is not a GitHub name`)
    const id = login.toLowerCase()
    if (!all.has(id)) all.set(id, { login, did: [] })
    all.get(id).did.push(did)
  }
  for (const l of languages) for (const login of l.reviewedBy) add(login, { key: keys[l.code] ?? [...l.native][0], en: words.en.did(l), ar: words.ar.did(l) })
  for (const { login, ...did } of JSON.parse(read('contributors.json'))) add(login, did)
  return [...all].sort(([a], [b]) => (a < b ? -1 : 1)).map(([, p]) => p)
}
function table(lang) {
  const t = words[lang]
  const cell = (href, image, name, lines) => `    <td align="center" valign="top" width="160"><a href="${href}"><img src="${image}" width="100" height="100" alt=""><br><sub><b>${name}</b></sub></a><br>${lines}</td>`
  const cells = people().map((p) => cell('https://github.com/' + p.login, `https://github.com/${p.login}.png?size=200`, p.login,
    p.did.map((d) => `<kbd>${d.key}</kbd><br><sub><a href="${repo}/pulls?q=is%3Apr+is%3Amerged+author%3A${p.login}">${d[lang]}</a></sub>`).join('<br>')))
  cells.push(cell(issues, repo + '/raw/main/docs/you.svg', t.you, `<kbd>?</kbd><br><sub>${t.pick}</sub>`))
  const rows = []
  for (let i = 0; i < cells.length; i += 5) rows.push('  <tr>\n' + cells.slice(i, i + 5).join('\n') + '\n  </tr>')
  return `${t.count}\n\n<table>\n${rows.join('\n')}\n</table>`
}
const start = '<!-- Made by scripts/contributors.js. -->', end = '<!-- End of the contributors. -->'
export const build = () => Object.fromEntries([['README.md', 'en'], ['README.ar.md', 'ar'], ['CONTRIBUTORS.md', 'en']].map(([file, lang]) => {
  const text = read(file), a = text.indexOf(start), b = text.indexOf(end)
  if (a < 0 || b < a) throw new Error(`${file} has lost the lines around its contributors`)
  return [file, text.slice(0, a) + start + '\n' + table(lang) + '\n' + text.slice(b)]
}))
if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/contributors.js')) {
  for (const [file, text] of Object.entries(build())) writeFileSync(new URL(file, root), text)
  console.log(`Wrote the names of ${people().length} contributors.`)
}
