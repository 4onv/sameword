// Makes src/chinese.js from OpenCC's table of traditional characters (Apache-2.0).
// Usage: node scripts/chinese.js path/to/TSCharacters.txt
import { readFileSync, writeFileSync } from 'node:fs'
const pairs = readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => !l.startsWith('#')).map((l) => l.trim().split(/[\t ]+/)).filter(([t, s]) => t && s && t !== s && [...t].length === 1 && [...s].length === 1)
writeFileSync(new URL('../src/chinese.js', import.meta.url), `// Traditional characters, each followed by its simplified form. From OpenCC (https://github.com/BYVoid/OpenCC), Apache-2.0.
// Made by scripts/chinese.js.
const PAIRS = '${pairs.map(([t, s]) => t + s).join('')}'
const letters = {}
const all = [...PAIRS]
for (let i = 0; i < all.length; i += 2) letters[all[i]] = all[i + 1]
export const chinese = { letters }
`)
console.log(pairs.length, 'characters')
