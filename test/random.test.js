import test from 'node:test'
import assert from 'node:assert/strict'
import { find, fold, includes, parts, rank, same } from '../src/index.js'
import { languages } from '../src/languages.js'

// Words of all languages in random mixtures. A failure prints the text, and the same seed makes the same texts again.
let seed = 1
const random = (n) => { seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n }
const words = [...new Set(languages.flatMap((l) => [l.native, ...[...l.same, ...l.different].flatMap((x) => [x.typed, x.stored])]))]
const between = [' ', '-', ', ', '. ', '\n', ' (', ') ', '/', '\u00a0', '😀', '👩‍👩‍👧 ', '\u200f', '"']
const letters = new Intl.Segmenter('und', { granularity: 'grapheme' })

test('10,000 random texts keep every promise', () => {
  for (let i = 0; i < 10000; i++) {
    const list = Array.from({ length: 1 + random(5) }, () => words[random(words.length)])
    const text = list.map((w, k) => (k ? between[random(between.length)] : '') + w).join('')
    const typed = random(3) ? list[random(list.length)] : words[random(words.length)]
    const hits = find(text, typed), told = JSON.stringify({ text, typed, hits })
    if (list.includes(typed)) assert.ok(hits.length, `a word of the text is not found: ${told}`)
    let last = 0
    for (const [a, b] of hits) { assert.ok(a >= last && b > a && b <= text.length, `wrong positions: ${told}`); last = b }
    if (hits.length) { const cuts = new Set([text.length, ...[...letters.segment(text)].map((x) => x.index)]); for (const [a, b] of hits) assert.ok(cuts.has(a) && cuts.has(b), `a character is cut: ${told}`) }
    assert.equal(parts(text, typed).map((p) => p.text).join(''), text, `the parts are not the text: ${told}`)
    assert.equal(includes(text, typed), hits.length > 0, told)
    if (hits.length) assert.ok(rank(text, typed) > 0, `found, but without a rank: ${told}`)
    for (const form of ['NFC', 'NFD']) {
      assert.equal(find(text.normalize(form), typed).length, hits.length, `the text changes in ${form}: ${told}`)
      assert.equal(find(text, typed.normalize(form)).length, hits.length, `the typed word changes in ${form}: ${told}`)
    }
    assert.equal(fold(fold(text)), fold(text), `folding twice changes it: ${told}`)
  }
})

test('same does not depend on the order', () => {
  for (const a of words) for (const b of words) if (a < b) assert.equal(same(a, b), same(b, a), `${a} ${b}`)
})
