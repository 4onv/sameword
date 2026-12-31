import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { load, build } from '../scripts/build.js'
import { includes, use } from '../src/index.js'
import { chinese } from '../src/chinese.js'

const languages = load()

test('the built files match languages/*.json', () => {
  for (const [file, text] of Object.entries(build(languages))) assert.equal(readFileSync(new URL('../' + file, import.meta.url), 'utf8').replace(/\r\n/g, '\n'), text, `${file} is out of date. Run \`npm run build\`.`)
})

for (const l of languages) test(`${l.language} (${l.code})`, () => {
  assert.match(l.code, /^[a-z]{2,3}(-[A-Z][a-z]{3})?$/, 'the file name is a language code')
  for (const k of ['language', 'native']) assert.ok(l[k]?.trim(), `"${k}" is missing`)
  assert.ok(Array.isArray(l.reviewedBy), '"reviewedBy" is a list of GitHub names')
  assert.ok(l.same.length > 0, 'at least one example under "same"')
  const seen = new Set()
  for (const kind of ['same', 'different']) for (const { typed, stored, why } of l[kind]) {
    assert.ok(typed && stored && why, `every example has "typed", "stored" and "why": ${typed} ${stored}`)
    assert.notEqual(typed, stored, `"${typed}" is stored exactly as typed, so any search finds it`)
    assert.ok(!seen.has(typed + '|' + stored), `"${typed}" and "${stored}" are listed twice`); seen.add(typed + '|' + stored)
  }
  if (l.code === 'zh') use(chinese)
  for (const { typed, stored, why } of l.same) assert.ok(includes(stored, typed), `"${typed}" should find "${stored}": ${why}`)
  for (const { typed, stored, why } of l.different) assert.ok(!includes(stored, typed), `"${typed}" should not find "${stored}": ${why}`)
})

test('the README files name everyone who helped', async () => {
  const { build, people } = await import('../scripts/contributors.js')
  for (const [file, text] of Object.entries(build())) assert.equal(readFileSync(new URL('../' + file, import.meta.url), 'utf8').replace(/\r\n/g, '\n'), text, `${file} is out of date. Run \`npm run build\`.`)
  for (const p of people()) for (const d of p.did) assert.ok(d.key && d.en && d.ar, `Say what ${p.login} did, in contributors.json`)
})
