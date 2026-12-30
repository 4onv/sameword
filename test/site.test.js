import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { load } from '../scripts/build.js'
const read = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n')

test('the site has the current library, scores and keys', async () => {
  for (const f of ['index.js', 'letters.js', 'languages.js', 'chinese.js']) assert.equal(read('docs/lib/' + f), read('src/' + f), `docs/lib/${f} is out of date. Run \`npm run build\`.`)
  const { board, keys } = await import('../docs/data.js')
  assert.deepEqual(board, JSON.parse(read('scoreboard/results.json')))
  for (const l of load()) assert.ok(keys[l.code], `${l.code} has no key`)
})

const files = readdirSync(new URL('../translations/', import.meta.url))
const text = Object.fromEntries(files.map((f) => [f.replace('.json', ''), JSON.parse(read('translations/' + f))]))
for (const [lang, t] of Object.entries(text)) test(`translations/${lang}.json has every sentence of the site`, () => {
  assert.notEqual(new Intl.DisplayNames('en', { type: 'language', fallback: 'none' }).of(lang), undefined, 'Name the file after the code of your language, such as pt.json')
  if (lang !== 'en') assert.notEqual(t.title, text.en.title, 'The sentences are still in English')
  const holes = (s) => (s.match(/\{\w+\}/g) ?? []).sort().join(' ')
  for (const k of Object.keys(text.en)) {
    assert.ok(t[k]?.trim(), `"${k}" is missing`)
    assert.equal(holes(t[k]), holes(text.en[k]), `Keep the words in { } as they are in "${k}"`)
  }
  for (const k of Object.keys(t)) assert.ok(k in text.en, `"${k}" is not in en.json. Translate only what is on the right.`)
})

test('the page has a sentence for everything it asks for, and the build has every translation', async () => {
  assert.deepEqual((await import('../docs/i18n.js')).text, text, 'docs/i18n.js is out of date. Run `npm run build`.')
  for (const [, k] of read('docs/index.html').matchAll(/data-t="(\w+)"/g)) assert.ok(text.en[k], `the page asks for "${k}"`)
})
