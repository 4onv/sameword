// One-line fixes for the search libraries people already use.
import { fold, folds, score, includes } from './index.js'

/** cmdk: `<Command filter={cmdkFilter}>` */
export const cmdkFilter = (value, search, keywords) => Math.max(score(value, search), ...(keywords ?? []).map((k) => score(k, search))) / 4.5

/** react-select: `<Select filterOption={reactSelectFilter} />` */
export const reactSelectFilter = (option, input) => !input || includes(`${option.label} ${option.value}`, input)

/** fuse.js: `new Fuse(items, { ...options, getFn: fuseGetFn(Fuse) })`, then `fuse.search(fold(typed))`. Leave `ignoreDiacritics` off. */
export const fuseGetFn = (Fuse) => (item, path) => {
  const value = Fuse.config.getFn(item, path)
  return value == null ? value : [value].flat().flatMap(folds)
}

const words = (text) => text.split(/[\s\p{P}]+/u).filter(Boolean)
const asIs = (term) => term
// A name is written عبد الرحمن or عبدالرحمن, Da Nang or Danang. In a short text a short word is also kept joined to the next one.
const spaced = (list) => (list.length > 8 ? list : list.flatMap((w, i) => (w.length <= 3 && list[i + 1] ? [w, w + list[i + 1]] : [w])))

/** minisearch: `new MiniSearch({ ...options, ...miniSearchOptions })` */
export const miniSearchOptions = {
  tokenize: (text) => folds(text).flatMap((form) => spaced(words(form))),
  processTerm: asIs,
  searchOptions: { tokenize: (text) => words(fold(text)), processTerm: asIs },
}

export { fold, folds }
