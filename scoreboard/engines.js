// How each library is called. `alone` uses the settings its own documentation gives for this job.
// `together` is the same library with one line of sameword. If a library deserves better settings, please open a pull request.
import Fuse from 'fuse.js'
import fuzzysort from 'fuzzysort'
import MiniSearch from 'minisearch'
import FlexSearch from 'flexsearch'
import { matchSorter } from 'match-sorter'
import { defaultFilter } from 'cmdk'
import { createFilter } from 'react-select'
import removeAccents from 'remove-accents'
import diacritics from 'diacritics'
import AccentFolding from 'accent-folding'
import { arabicNormalize, foldToAscii } from '@stll/text-normalize'
import { createSearchMatcher } from '@talkbar/search-text'
import { fold, folds, includes } from '../src/index.js'
import { cmdkFilter, reactSelectFilter, fuseGetFn, miniSearchOptions } from '../src/adapters.js'

const low = (clean) => (text, typed) => clean(text).toLowerCase().includes(clean(typed).toLowerCase())
const fuseOptions = { keys: ['t'], threshold: 0, ignoreLocation: true, ignoreDiacritics: true }
const mini = (options) => (text, typed) => { const m = new MiniSearch({ fields: ['t'], ...options }); m.add({ id: 1, t: text }); return m.search(typed, { ...options.searchOptions, prefix: true, combineWith: 'AND' }).length > 0 }
const flex = (text, typed, options) => { const i = new FlexSearch.Index({ tokenize: 'forward', ...options }); i.add(1, text); return i.search(typed).length > 0 }
const reactSelect = createFilter({})
const folding = new AccentFolding()
const collator = new Intl.Collator('en', { usage: 'search', sensitivity: 'base' })

export const engines = [
  { name: 'cmdk', settings: 'the default filter', alone: (text, typed) => defaultFilter(text, typed, []) > 0, together: (text, typed) => cmdkFilter(text, typed) > 0 },
  { name: 'fuzzysort', settings: 'fuzzysort.go()', alone: (text, typed) => fuzzysort.go(typed, [text]).length > 0, together: (text, typed) => folds(text).some((t) => fuzzysort.go(fold(typed), [t]).length > 0) },
  { name: 'fuse.js', settings: 'ignoreDiacritics, threshold 0, ignoreLocation', alone: (text, typed) => new Fuse([{ t: text }], fuseOptions).search(typed).length > 0, together: (text, typed) => new Fuse([{ t: text }], { ...fuseOptions, ignoreDiacritics: false, getFn: fuseGetFn(Fuse) }).search(fold(typed)).length > 0 },
  { name: 'remove-accents', settings: 'on both sides, then toLowerCase()', alone: low(removeAccents) },
  { name: 'react-select', settings: 'the default filter', alone: (text, typed) => reactSelect({ label: text, value: 'x', data: {} }, typed), together: (text, typed) => reactSelectFilter({ label: text, value: 'x' }, typed) },
  { name: 'minisearch', settings: 'prefix search', alone: mini({}), together: mini(miniSearchOptions) },
  { name: 'diacritics', settings: 'on both sides, then toLowerCase()', alone: low(diacritics.remove) },
  { name: 'match-sorter', settings: 'threshold CONTAINS', alone: (text, typed) => matchSorter([text], typed, { threshold: matchSorter.rankings.CONTAINS }).length > 0, together: (text, typed) => matchSorter([text], fold(typed), { keys: [folds], threshold: matchSorter.rankings.CONTAINS }).length > 0 },
  { name: 'flexsearch', settings: 'tokenize: forward', alone: (text, typed) => flex(text, typed), together: (text, typed) => flex(folds(text).join(' '), fold(typed), { encode: (s) => s.split(/\s+/) }) },
  { name: '@stll/text-normalize', settings: 'arabicNormalize and foldToAscii on both sides', alone: low((s) => foldToAscii(arabicNormalize(s))) },
  { name: 'accent-folding', settings: 'matchPositions()', alone: (text, typed) => folding.matchPositions(text, typed).length > 0 },
  { name: '@talkbar/search-text', settings: 'createSearchMatcher()', alone: (text, typed) => Boolean(createSearchMatcher(typed)?.(text)) },
  { name: 'Intl.Collator', native: true, settings: 'usage: search, sensitivity: base, sliding over the text', alone: (text, typed) => { text = text.normalize('NFC'); typed = typed.normalize('NFC'); for (let i = 0; i + typed.length <= text.length; i++) if (!collator.compare(typed, text.slice(i, i + typed.length))) return true; return false } },
  { name: 'normalize("NFD")', native: true, settings: 'the usual snippet: strip U+0300 to U+036F, then toLowerCase()', alone: low((s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')) },
  { name: 'normalize("NFD") and \\p{M}', native: true, settings: 'strip every mark, then toLowerCase()', alone: low((s) => s.normalize('NFD').replace(/\p{M}/gu, '')) },
  { name: 'sameword', own: true, settings: 'includes()', alone: includes },
]
