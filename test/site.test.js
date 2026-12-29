import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { load } from '../scripts/build.js'
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n')

test('the site has the current library, scores and keys', async () => {
  for (const f of ['index.js', 'letters.js', 'languages.js', 'chinese.js']) assert.equal(read('docs/lib/' + f), read('src/' + f), `docs/lib/${f} is out of date. Run \`npm run build\`.`)
  const { board, keys } = await import('../docs/data.js')
  assert.deepEqual(board, JSON.parse(read('scoreboard/results.json')))
  for (const l of load()) assert.ok(keys[l.code], `${l.code} has no key`)
})

test('every translation of the site has every sentence', async () => {
  const { text } = await import('../docs/i18n.js')
  for (const [lang, t] of Object.entries(text)) for (const k of Object.keys(text.en)) assert.ok(t[k]?.trim(), `${lang} has no "${k}"`)
  for (const [, k] of read('docs/index.html').matchAll(/data-t="(\w+)"/g)) assert.ok(text.en[k], `the page asks for "${k}"`)
})
