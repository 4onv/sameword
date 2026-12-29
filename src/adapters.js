// One-line fixes for the search libraries people already use.
import { fold, folds, rank, includes } from './index.js'

/** cmdk: `<Command filter={cmdkFilter}>` */
export const cmdkFilter = (value, search, keywords) => Math.max(rank(value, search), ...(keywords ?? []).map((k) => rank(k, search))) / 4

/** react-select: `<Select filterOption={reactSelectFilter} />` */
export const reactSelectFilter = (option, input) => !input || includes(`${option.label} ${option.value}`, input)

/** fuse.js: `new Fuse(items, { ...options, getFn: fuseGetFn(Fuse) })`, then `fuse.search(fold(typed))`. Leave `ignoreDiacritics` off. */
export const fuseGetFn = (Fuse) => (item, path) => {
  const value = Fuse.config.getFn(item, path)
  return value == null ? value : [value].flat().flatMap(folds)
}

const words = (text) => text.split(/[\s\p{P}]+/u).filter(Boolean)
const asIs = (term) => term

/** minisearch: `new MiniSearch({ ...options, ...miniSearchOptions })` */
export const miniSearchOptions = {
  tokenize: (text) => folds(text).flatMap(words),
  processTerm: asIs,
  searchOptions: { tokenize: (text) => words(fold(text)), processTerm: asIs },
}

export { fold, folds }
