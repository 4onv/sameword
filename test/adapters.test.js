import test from 'node:test'
import assert from 'node:assert/strict'
import { cmdkFilter, reactSelectFilter, fuseGetFn, miniSearchOptions } from '../src/adapters.js'

test('cmdk gets a score between 0 and 1', () => {
  assert.equal(cmdkFilter('José', 'josé'), 1); assert.equal(cmdkFilter('Ana', 'jose'), 0); assert.equal(cmdkFilter('user-12', 'josé', ['José']), 1)
  const order = ['José', 'José Pérez', 'Pérez José', 'Majosé'].map((name) => cmdkFilter(name, 'jose'))
  assert.deepEqual(order, order.toSorted((a, b) => b - a)); assert.equal(new Set(order).size, 4); assert.ok(order.every((s) => s > 0 && s < 1))
})
test('react-select looks at the label and the value', () => {
  assert.ok(reactSelectFilter({ label: 'Łódź', value: 'ldz' }, 'lodz')); assert.ok(reactSelectFilter({ label: 'Łódź', value: 'ldz' }, 'LDZ')); assert.ok(reactSelectFilter({ label: 'a', value: 'b' }, ''))
})
test('fuse.js values are folded, lists and missing values included', () => {
  const get = fuseGetFn({ config: { getFn: (item, path) => item[path] } })
  assert.deepEqual(get({ n: 'Müller' }, 'n'), ['muller', 'mueller']); assert.deepEqual(get({ n: ['É', 'a'] }, 'n'), ['e', 'a']); assert.equal(get({}, 'n'), undefined)
})
test('minisearch splits words after folding', () => {
  assert.deepEqual(miniSearchOptions.tokenize('O’Brien, Łódź'), ['obrien', 'lodz']); assert.deepEqual(miniSearchOptions.tokenize('عبد الرحمن'), ['عبد', 'عبدالرحمن', 'الرحمن']); assert.deepEqual(miniSearchOptions.searchOptions.tokenize('Müller'), ['muller'])
})
