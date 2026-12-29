// sameword: find a word however people type it.
// The letter rules live in languages/*.json. This file only knows how to apply them.
import { LETTERS, ALSO, KEEP } from './letters.js'

const letters = new Map(Object.entries(LETTERS))
const also = new Map(Object.entries(ALSO))
const keep = new Set(KEEP)

// One unit of writing: a base character with everything attached to it.
const UNIT = /[\u1100-\u115f][\u1160-\u11a7]?[\u11a8-\u11ff]?|[\uff66-\uff9d][\uff9e\uff9f]?|\P{M}\p{M}*|\p{M}+/gu
// Marks people leave out when they type, and characters nobody can see.
const DROP = /[\u0300-\u036f\u0483-\u0487\u0591-\u05bd\u05bf\u05c1\u05c2\u05c4\u05c5\u05c7\u0610-\u061a\u0640\u064b-\u065f\u0670\u06d6-\u06ed\u093c\u1ab0-\u1aff\u1dc0-\u1dff\u20d0-\u20f0\ufe00-\ufe0f\ufe20-\ufe2f\u00ad\u061c\u200b\u200d-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/
const APOSTROPHE = /['`\u00b4\u02b9\u02bb-\u02bf\u02c8\u2018-\u201b\u2032\u05f3\u05f4\u00b7]/
const DASH = /[\u05be\u2010-\u2015\u2212]/
const DIGIT = /\p{Nd}/u
const KANA = /^[\u3041-\u30ff]+$/
const HANGUL = /^[\uac00-\ud7a3]$/
const INITIALS_ONLY = /^[\u3131-\u314e]+$/
const PLAIN = /^[\x00-\x26\x28-\x5f\x61-\x7f]*$/ // ASCII without apostrophes
// In Devanagari a nasal before a consonant of its own row is also written as a dot.
const NASAL = { 'ङ्': /^[क-ङ]/, 'ञ्': /^[च-ञ]/, 'ण्': /^[ट-ण]/, 'न्': /^[त-न]/, 'म्': /^[प-म]/ }
const INITIALS = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'

function digit(c) {
  let n = c.codePointAt(0), value = 0
  while (value < 9 && DIGIT.test(String.fromCodePoint(n - 1))) { n--; value++ }
  return String(value)
}

/** Fold one unit into the letters it is compared by. */
function foldUnit(unit, next, second) {
  const low = unit.toLowerCase().normalize('NFC')
  if (second && also.has(low)) return also.get(low)
  if (keep.has(low)) return low
  if (unit === '\u200c') return ' '
  const wide = unit.toLowerCase().normalize('NFKC')
  if (KANA.test(wide)) return [...wide].map((c) => (c >= '\u30a1' && c <= '\u30f6' ? String.fromCharCode(c.charCodeAt(0) - 0x60) : c)).join('')
  if (HANGUL.test(wide)) return wide
  if (next && NASAL[unit]?.test(next)) return 'ं'
  let out = ''
  for (let c of unit.toLowerCase().normalize('NFKD').toLowerCase()) {
    if (DROP.test(c) || APOSTROPHE.test(c)) continue
    if (DASH.test(c)) c = '-'
    else if (c > '\x7f' && DIGIT.test(c)) c = digit(c)
    c = letters.get(c) ?? c
    out += (second && also.get(c)) || c
  }
  return out
}

/** The folded text, with the place in the original that every folded character came from. */
function build(text, second) {
  if (PLAIN.test(text)) return { key: text.toLowerCase(), from: null, to: null }
  const units = text.replace(/([\u0e4d\u0ecd])([\u0e48-\u0e4b\u0ec8-\u0ecb])/g, '$2$1').match(UNIT) ?? []
  const from = [], to = []
  let key = '', at = 0
  units.forEach((unit, i) => {
    const start = at; at += unit.length
    // The double quote is a letter mark inside Hebrew abbreviations.
    const folded = unit === '"' && /[\u05d0-\u05ea]$/.test(key) && /^[\u05d0-\u05ea]/.test(units[i + 1] ?? '') ? '' : foldUnit(unit, units[i + 1], second)
    if (!folded) { if (to.length && start === to[to.length - 1]) to[to.length - 1] = at; return }
    for (let k = 0; k < folded.length; k++) { from.push(start); to.push(at) }
    key += folded
  })
  return { key, from, to }
}

const LIMIT = 20000
const caches = [new Map(), new Map()]
function index(text, way) {
  const cache = caches[way]
  let entry = cache.get(text)
  if (entry) return entry
  entry = build(text, way === 1)
  // Most text has no second spelling. Share one entry so that callers can skip the second pass.
  if (way === 1) { const first = index(text, 0); if (first.key === entry.key) entry = first }
  if (cache.size >= LIMIT) cache.clear()
  cache.set(text, entry)
  return entry
}

function initials(text) {
  let key = ''
  for (const c of text) { const n = c.charCodeAt(0); key += HANGUL.test(c) ? INITIALS[Math.floor((n - 0xac00) / 588)] : c }
  return { key, from: null, to: null }
}

function locate({ key, from, to }, needle) {
  const hits = [], size = needle.length, last = needle.charCodeAt(size - 1)
  // A Korean syllable without a final consonant may still be in the middle of being typed.
  const open = last >= 0xac00 && last <= 0xd7a3 && (last - 0xac00) % 28 === 0
  const head = open ? needle.slice(0, -1) : needle
  for (let p = key.indexOf(head); p > -1 && p + size <= key.length; p = key.indexOf(head, p + 1)) {
    if (open) { const c = key.charCodeAt(p + size - 1); if (c < last || c > last + 27) continue }
    const start = from ? from[p] : p, end = to ? to[p + size - 1] : p + size
    if (!hits.length || start >= hits[hits.length - 1][1]) hits.push([start, end])
  }
  return hits
}

/** Every place `typed` occurs in `text`, as [start, end] positions in the original text. */
export function find(text, typed) {
  text = String(text ?? ''); typed = String(typed ?? '').trim()
  if (!typed) return []
  if (INITIALS_ONLY.test(typed)) { const hits = locate(initials(text.normalize('NFC') === text ? text : ''), typed); if (hits.length) return hits }
  const t = index(text, 0), q = index(typed, 0)
  if (!q.key) { const p = text.indexOf(typed); return p < 0 ? [] : [[p, p + typed.length]] } // only marks were typed
  const hits = locate(t, q.key)
  if (hits.length) return hits
  const t2 = index(text, 1), q2 = index(typed, 1)
  return t2 === t && q2 === q ? [] : locate(t2, q2.key)
}

/** Whether `typed` occurs in `text`. */
export const includes = (text, typed) => find(text, typed).length > 0

/** Whether two words are the same word, typed differently. */
export function same(a, b) {
  a = String(a ?? '').trim(); b = String(b ?? '').trim()
  return index(a, 0).key === index(b, 0).key || index(a, 1).key === index(b, 1).key
}

/** The text cut into matching and other parts, ready to be drawn. */
export function parts(text, typed) {
  text = String(text ?? '')
  const out = []; let p = 0
  for (const [a, b] of find(text, typed)) { if (a > p) out.push({ text: text.slice(p, a), match: false }); out.push({ text: text.slice(a, b), match: true }); p = b }
  if (p < text.length) out.push({ text: text.slice(p), match: false })
  return out
}

/** How well `typed` fits: 4 the whole text, 3 its start, 2 the start of a word, 1 inside a word, 0 not at all. */
export function rank(text, typed) {
  text = String(text ?? ''); const words = String(typed ?? '').trim().split(/\s+/u).filter(Boolean)
  if (!words.length) return 1
  if (same(text, typed)) return 4
  const whole = find(text, typed)
  if (whole.length) return whole[0][0] === 0 ? 3 : whole.some(([a]) => !/[\p{L}\p{M}\p{N}]/u.test(text[a - 1])) ? 2 : 1
  return words.length > 1 && words.every((w) => includes(text, w)) ? 1 : 0
}

/** The items that contain every typed word, best first. */
export function filter(items, typed, text = (item) => item) {
  if (!String(typed ?? '').trim()) return [...items]
  return [...items].map((item) => [rank(text(item), typed), item]).filter(([r]) => r).sort((a, b) => b[0] - a[0]).map(([, item]) => item)
}

/** The form words are compared by. Store it beside a text to search in a database. Never show it. */
export const fold = (text) => index(String(text ?? ''), 0).key

/** Every form a text can be compared by: `fold(text)`, and a second one when the text has a second spelling. */
export function folds(text) {
  text = String(text ?? '')
  const a = index(text, 0), b = index(text, 1)
  return a === b ? [a.key] : [a.key, b.key]
}

/** Add letter rules, such as those of `sameword/chinese`. */
export function use(rules) {
  for (const [k, v] of Object.entries(rules.letters ?? {})) letters.set(k, v)
  for (const [k, v] of Object.entries(rules.also ?? {})) also.set(k, v)
  for (const k of rules.keep ?? '') keep.add(k)
  for (const c of caches) c.clear()
}
