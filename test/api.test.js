import test from 'node:test'
import assert from 'node:assert/strict'
import { find, includes, same, parts, rank, filter, fold } from '../src/index.js'
import { check, languages } from '../src/check.js'

const marked = (text, typed) => parts(text, typed).map((p) => (p.match ? `[${p.text}]` : p.text)).join('')

test('matches are marked in the original text', () => {
  assert.equal(marked('الأستاذ أحمد في المكتبة', 'احمد'), 'الأستاذ [أحمد] في المكتبة')
  assert.equal(marked('مُحَمَّد علي', 'محمد'), '[مُحَمَّد] علي')
  assert.equal(marked('Anna Müller, Straße 5', 'strasse'), 'Anna Müller, [Straße] 5')
  assert.equal(marked('Anna Müller', 'mueller'), 'Anna [Müller]')
  assert.equal(marked('हिन्दी फ़िल्म', 'हिंदी'), '[हिन्दी] फ़िल्म')
  assert.equal(marked('新宿カフェ', 'かふぇ'), '新宿[カフェ]')
  assert.equal(marked('서울특별시', 'ㅅㅇ'), '[서울]특별시')
  assert.equal(marked('cafe\u0301 noir', 'cafe'), '[cafe\u0301] noir')
})

test('a match never cuts a letter in half', () => {
  assert.equal(marked('Straße', 'stras'), '[Straß]e')
  assert.equal(marked('दिन', 'द'), '[दि]न')
  assert.deepEqual(find('ßß', 's'), [[0, 1], [1, 2]])
})

test('every match is found', () => {
  assert.deepEqual(find('Ana, ana, ANÁ', 'ana'), [[0, 3], [5, 8], [10, 13]])
  assert.deepEqual(find('aaaa', 'aa'), [[0, 2], [2, 4]])
})

test('the parts always add up to the text', () => {
  for (const l of languages) for (const { typed, stored } of [...l.same, ...l.different]) {
    const text = `x ${stored}, ${stored} y`
    assert.equal(parts(text, typed).map((p) => p.text).join(''), text)
  }
})

test('any text finds itself', () => {
  for (const l of languages) for (const { typed, stored } of [...l.same, ...l.different]) for (const t of [typed, stored]) assert.ok(includes(t, t), `${l.code}: ${t}`)
})

test('folding twice changes nothing', () => {
  for (const l of languages) for (const { typed, stored } of [...l.same, ...l.different]) for (const t of [typed, stored]) assert.equal(fold(fold(t)), fold(t), `${l.code}: ${t}`)
})

test('same compares whole words', () => {
  assert.ok(same('أحمد', 'احمد')); assert.ok(same('Müller', 'MUELLER')); assert.ok(!same('أحمد', 'احمدي')); assert.ok(same(' Zoë ', 'zoe'))
})

test('filter needs every word and puts the best first', () => {
  const people = ['سلمى أحمد', 'أحمد علي', 'محمد أحمد علي', 'Zoë Müller']
  assert.deepEqual(filter(people, 'احمد'), ['أحمد علي', 'سلمى أحمد', 'محمد أحمد علي'])
  assert.deepEqual(filter(people, 'علي محمد'), ['محمد أحمد علي'])
  assert.deepEqual(filter([{ n: 'Łódź' }, { n: 'Lublin' }], 'lodz', (x) => x.n), [{ n: 'Łódź' }])
  assert.deepEqual(filter(people, '  '), people)
})

test('rank tells a start from a middle', () => {
  assert.deepEqual(['zoe', 'Zoë Müller', 'Anna Zoë', 'Azoe', 'Anna'].map((t) => rank(t, 'zoe')), [4, 3, 2, 1, 0])
})

test('empty and odd input', () => {
  assert.deepEqual(find('', 'a'), []); assert.deepEqual(find('a', ''), []); assert.deepEqual(find(null, undefined), [])
  assert.deepEqual(find("it's", "'"), [[2, 3]]); assert.ok(includes('a\ud800b', 'b')); assert.ok(includes('😀 ok', 'ok')); assert.deepEqual(find('😀 ok', 'ok'), [[3, 5]])
})

test('check reports missed and confused words', async () => {
  const none = await check(() => false), all = await check(() => true), broken = await check(() => { throw new Error('no') })
  assert.equal(none.passed, 0); assert.equal(none.confused, 0); assert.equal(all.missed, 0); assert.ok(all.confused > 20); assert.equal(broken.passed, 0)
  assert.equal(broken.languages[0].failed[0].error, 'no')
  assert.equal((await check(async (t, q) => includes(t, q), { only: ['ar', 'tr'] })).passed, 2)
})

test('a long list is searched quickly', () => {
  const list = Array.from({ length: 10000 }, (_, i) => `أحمد محمود رقم ${i}`)
  filter(list, 'احمد 99'); const start = performance.now(); filter(list, 'احمد 999')
  assert.ok(performance.now() - start < 500)
})
