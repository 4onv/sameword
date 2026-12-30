import { same } from '../src/index.js'
/** The groups of letters that sameword takes for one letter, such as "е ё". */
export function together(letters) {
  const groups = [], done = new Set()
  for (const a of letters) {
    if (done.has(a)) continue
    const group = letters.filter((b) => b === a || same(a, b))
    for (const b of group) done.add(b)
    if (group.length > 1) groups.push(group.join(' '))
  }
  return groups
}
