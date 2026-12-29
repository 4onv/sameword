/** cmdk: `<Command filter={cmdkFilter}>` */
export function cmdkFilter(value: string, search: string, keywords?: string[]): number
/** react-select: `<Select filterOption={reactSelectFilter} />` */
export function reactSelectFilter(option: { label: string; value: string }, input: string): boolean
/** fuse.js: `new Fuse(items, { ...options, getFn: fuseGetFn(Fuse) })`, then `fuse.search(fold(typed))`. Leave `ignoreDiacritics` off. */
export function fuseGetFn(Fuse: unknown): (item: any, path: string | string[]) => string[]
/** minisearch: `new MiniSearch({ ...options, ...miniSearchOptions })` */
export const miniSearchOptions: {
  tokenize: (text: string) => string[]
  processTerm: (term: string) => string
  searchOptions: { tokenize: (text: string) => string[]; processTerm: (term: string) => string }
}
export { fold, folds } from './index.js'
