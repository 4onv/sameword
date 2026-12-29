// Writes scoreboard/results.json. Run with `npm run scoreboard`.
import { readFileSync, writeFileSync } from 'node:fs'
import { check, languages } from '../src/check.js'
import { engines } from './engines.js'
const here = new URL('./', import.meta.url), old = (() => { try { return JSON.parse(readFileSync(new URL('results.json', here))) } catch { return { rows: [] } } })()
const downloads = async (name) => {
  for (let attempt = 0; attempt < 3; attempt++) try {
    const d = await (await fetch('https://registry.npmjs.org/-/v1/search?size=50&text=' + encodeURIComponent(name))).json()
    return d.objects.find((o) => o.package.name === name).downloads.monthly
  } catch { await new Promise((r) => setTimeout(r, 2000)) }
  return old.rows.find((r) => r.name === name)?.downloads ?? null
}
const version = (name) => JSON.parse(readFileSync(new URL(`node_modules/${name}/package.json`, here))).version
const score = (r) => ({ passed: r.passed, missed: r.missed, confused: r.confused, failing: Object.fromEntries(r.languages.filter((l) => !l.passed).map((l) => [l.code, l.failed.map((f) => [f.typed, f.stored, f.expected === 'same' ? 0 : 1])])) })
const rows = []
for (const e of engines) {
  // A word stored exactly as typed must be found, or the fault is in engines.js.
  for (const l of languages) for (const x of l.same) if (!e.alone(x.stored, x.stored)) throw new Error(`${e.name} cannot find "${x.stored}" in itself`)
  const listed = !e.native && !e.own
  rows.push({ name: e.name, settings: e.settings, ...(e.native && { native: true }), ...(e.own && { own: true }), ...(listed && { version: version(e.name), downloads: await downloads(e.name) }), alone: score(await check(e.alone)), ...(e.together && { together: score(await check(e.together)) }) })
}
rows.sort((a, b) => (b.downloads ?? -1) - (a.downloads ?? -1))
const out = { date: new Date().toISOString().slice(0, 10), languages: languages.length, examples: languages.reduce((n, l) => n + l.same.length + l.different.length, 0), rows }
writeFileSync(new URL('results.json', here), JSON.stringify(out, null, 1) + '\n')

const n = (d) => (d == null ? '' : d >= 1e6 ? Math.round(d / 1e6) + 'M' : d >= 1e3 ? Math.round(d / 1e3) + 'K' : String(d))
const table = ['| | Downloads a month | Languages right | With sameword | Words not found | Words confused |', '|---|--:|--:|--:|--:|--:|', ...rows.map((r) => `| ${r.own ? '**sameword**' : r.native ? '`' + r.name + '`' : `[${r.name}](https://www.npmjs.com/package/${r.name})`} | ${n(r.downloads)} | ${r.alone.passed} | ${r.together ? `**${r.together.passed}**` : ''} | ${r.alone.missed} | ${r.alone.confused} |`)].join('\n')
for (const f of ['README.md', 'README.ar.md']) try { const u = new URL('../' + f, here), t = readFileSync(u, 'utf8'); writeFileSync(u, t.replace(/<!-- scoreboard -->[\s\S]*?<!-- \/scoreboard -->/, `<!-- scoreboard -->\n${table}\n<!-- /scoreboard -->`)) } catch {}
console.log(table)
