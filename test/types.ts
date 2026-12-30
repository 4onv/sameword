import { find, filter, parts, rank, score as closeness, same, fold, folds, use } from 'sameword'
import { check, type Report } from 'sameword/check'
import { cmdkFilter, reactSelectFilter, miniSearchOptions } from 'sameword/adapters'
import { chinese } from 'sameword/chinese'
use(chinese)
const hits: [number, number][] = find('أحمد', 'احمد')
const names: { n: string }[] = filter([{ n: 'Łódź' }], 'lodz', (x) => x.n)
const report: Promise<Report> = check((text, typed) => text.includes(typed), { only: ['ar'] })
const score: number = cmdkFilter('José', 'jose', ['Pepe']) + rank('a', 'a') + closeness('a', 'a')
const flags: boolean[] = [same('a', 'b'), reactSelectFilter({ label: 'a', value: 'b' }, 'a'), parts('a', 'a')[0]!.match]
const key: string[] = [...miniSearchOptions.tokenize(fold('É')), ...folds('É')]
export { hits, names, report, score, flags, key }
