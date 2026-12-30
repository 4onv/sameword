import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { load } from '../scripts/build.js'
import { fold, same } from '../src/index.js'
import { together } from './together.js'

// Letters and digits from Unicode CLDR, so a rule for one language cannot quietly change another. checks/alphabets.js writes this file.
const alphabets = JSON.parse(readFileSync(new URL('alphabets.json', import.meta.url), 'utf8'))
const APOSTROPHES = /^[ʼʻ]$/ // letters in Hausa, Hawaiian, Tongan, Uzbek and Ukrainian, and usually not typed

for (const { code, language } of load()) test(`${language} (${code}): the whole alphabet`, () => {
  const known = alphabets[code]
  assert.ok(known, `"${code}" is missing from test/alphabets.json. A maintainer can add it with \`node checks/alphabets.js\`.`)
  const letters = known.letters.split(' ').filter(Boolean)
  for (const c of letters) {
    assert.ok(same(c, c.toLocaleUpperCase(code)), `${c} is not found by its capital`)
    assert.ok(same(c, c.normalize('NFD')), `${c} is not found when it is decomposed`)
    if (!APOSTROPHES.test(c)) assert.ok(fold(c), `${c} disappears`)
    if (/^\p{Script=Latin}/u.test(c)) assert.match(fold(c), /^[a-z]+$/, `${c} cannot be typed on an English keyboard`)
  }
  for (const digits of known.digits ?? []) assert.equal(fold(digits), '0123456789')
  assert.deepEqual(together(letters), known.together, `The letters that count as one have changed in ${language}. If that is right, change "together" for "${code}" in test/alphabets.json.`)
})
