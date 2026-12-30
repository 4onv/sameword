import test from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { existsSync } from 'node:fs'

execFileSync(process.execPath, ['scripts/cjs.js'], { cwd: new URL('../', import.meta.url) })
const require = createRequire(import.meta.url)

for (const path of ['sameword', 'sameword/adapters', 'sameword/check', 'sameword/chinese']) test(`${path} is the same for import and require`, async () => {
  const a = await import(path), b = require(path)
  assert.deepEqual(Object.keys(b).sort(), Object.keys(a).sort())
})

test('the library works through require', async () => {
  const { includes } = require('sameword'), { check } = require('sameword/check')
  assert.equal((await check(includes)).passed, 74)
})

test('every path in package.json leads to a file', () => {
  const { exports, main, types, bin } = require('../package.json')
  const paths = (x) => (typeof x === 'string' ? [x] : Object.values(x).flatMap(paths))
  for (const p of [...paths(exports), main, types, bin.sameword]) if (!p.includes('*')) assert.ok(existsSync(new URL('../' + p, import.meta.url)), p)
})
