// Writes cjs/, the library for `require`, which Jest and older tools still need. Runs before the package is packed.
// It knows only the few forms of `import` and `export` that src/ uses, and stops at any other.
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
const src = new URL('../src/', import.meta.url), out = new URL('../cjs/', import.meta.url)

export function convert(code) {
  const names = new Set()
  code = code
    .replace(/^import \{ (.+) \} from '(\..+)\.js'$/gm, (_, list, from) => `const { ${list.replace(/ as /g, ': ')} } = require('${from}.cjs')`)
    .replace(/^export (async function|function|const) (\w+)/gm, (_, kind, name) => { names.add(name); return `${kind} ${name}` })
    .replace(/^export \{ (.+) \}$/gm, (_, list) => { for (const name of list.split(', ')) names.add(name); return '' })
  if (/^\s*(import|export)\b/m.test(code)) throw new Error('scripts/cjs.js does not know this import or export:\n' + code.match(/^\s*(import|export)\b.*/m)[0].slice(0, 200))
  return `'use strict'\n${code}\nmodule.exports = { ${[...names].join(', ')} }\n`
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('scripts/cjs.js')) {
  rmSync(out, { recursive: true, force: true }); mkdirSync(out)
  for (const f of readdirSync(src)) {
    const code = readFileSync(new URL(f, src), 'utf8')
    if (f.endsWith('.d.ts')) writeFileSync(new URL(f.replace('.d.ts', '.d.cts'), out), code.replace(/'(\.\/\w+)\.js'/g, "'$1.cjs'"))
    else writeFileSync(new URL(f.replace('.js', '.cjs'), out), convert(code))
  }
  console.log('Wrote cjs/.')
}
