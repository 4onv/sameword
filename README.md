<p align="center"><a href="https://n3k4a-edu.github.io/sameword/"><img src="docs/banner.png" alt="A keyboard with one key for each of 75 languages. Typing the Arabic word without its hamza finds the word with it." width="100%"></a></p>

<p align="center"><b>Search that finds the word, however people type it.</b><br>75 languages, no dependencies, about 2.7 KB.</p>

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/">Try it</a> · <a href="#add-it-to-the-search-you-have">Add it to your search</a> · <a href="#test-your-own-search">Test your search</a> · <a href="CONTRIBUTING.md">Check your language</a> · <a href="README.ar.md">العربية</a></p>

People leave out accents, swap look-alike letters and type on the wrong keyboard. Most search boxes then say there is nothing to find.

| Someone types | They mean | Why ordinary search misses it |
|---|---|---|
| احمد | أحمد | the hamza is usually not typed |
| lodz | Łódź | `ł` has no Unicode decomposition, so stripping marks does not help |
| mueller | Müller | `ü` is typed `ue` |
| हिंदी | हिन्दी | both spellings are correct |
| とうきょう | トウキョウ | two scripts for the same sounds |
| ㅅㅇ | 서울 | people search by first consonants |
| beograd | Београд | Serbian is written in two alphabets |

Stripping every mark is not the answer either. It turns दिन (day) and दान (donation) into the same word.

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/film-en.mp4"><img src="docs/film-en.jpg" alt="The number 74 above a keyboard with one key for each language, nearly all of them lit" width="80%"></a><br><a href="https://n3k4a-edu.github.io/sameword/film-en.mp4">Watch the film, 53 seconds</a></p>

## Use it

```sh
npm install github:n3k4a-Edu/sameword
```

It will be on npm soon. Until then, install it from here.

```js
import { includes, filter, parts, find, same, fold } from 'sameword'

includes('أحمد عبد الرحمن', 'احمد')     // true
filter(cities, 'lodz', (c) => c.name)   // every city that fits, best match first
parts('Anna Müller', 'mueller')         // [{ text: 'Anna ', match: false }, { text: 'Müller', match: true }]
find('Anna Müller', 'mueller')          // [[5, 11]], positions in the original text
same('Straße', 'STRASSE')               // true
fold('Łódź')                            // 'lodz', a key to store and search in a database
```

Simplified and traditional Chinese find each other once you add their table, which is about 14 KB:

```js
import { use } from 'sameword'
import { chinese } from 'sameword/chinese'
use(chinese)
```

## Add it to the search you have

```jsx
import { cmdkFilter, reactSelectFilter } from 'sameword/adapters'

<Command filter={cmdkFilter}>
<Select filterOption={reactSelectFilter} />
```

```js
import { fuseGetFn, miniSearchOptions, fold, folds } from 'sameword/adapters'

const fuse = new Fuse(people, { keys: ['name'], getFn: fuseGetFn(Fuse) })
fuse.search(fold(typed))

new MiniSearch({ fields: ['name'], ...miniSearchOptions })

matchSorter(people, fold(typed), { keys: [(p) => folds(p.name)] })
```

## Scores

How many languages each library gets completely right, on its own and with sameword. The settings are in [engines.js](scoreboard/engines.js). If a library deserves better ones, please send them.

<!-- scoreboard -->
| | Downloads a month | Languages right | With sameword | Words not found | Words confused |
|---|--:|--:|--:|--:|--:|
| [cmdk](https://www.npmjs.com/package/cmdk) | 217M | 5 | **74** | 127 | 7 |
| [fuzzysort](https://www.npmjs.com/package/fuzzysort) | 99M | 34 | **69** | 69 | 3 |
| [fuse.js](https://www.npmjs.com/package/fuse.js) | 87M | 26 | **72** | 79 | 17 |
| [remove-accents](https://www.npmjs.com/package/remove-accents) | 71M | 28 |  | 94 | 3 |
| [react-select](https://www.npmjs.com/package/react-select) | 50M | 27 | **74** | 97 | 0 |
| [minisearch](https://www.npmjs.com/package/minisearch) | 31M | 1 | **72** | 138 | 0 |
| [diacritics](https://www.npmjs.com/package/diacritics) | 20M | 28 |  | 93 | 0 |
| [match-sorter](https://www.npmjs.com/package/match-sorter) | 20M | 29 | **69** | 88 | 3 |
| [flexsearch](https://www.npmjs.com/package/flexsearch) | 6M | 25 | **72** | 71 | 16 |
| [@stll/text-normalize](https://www.npmjs.com/package/@stll/text-normalize) | 18K | 31 |  | 61 | 5 |
| [accent-folding](https://www.npmjs.com/package/accent-folding) | 8K | 30 |  | 87 | 0 |
| [@talkbar/search-text](https://www.npmjs.com/package/@talkbar/search-text) | 251 | 29 |  | 69 | 1 |
| `Intl.Collator` |  | 35 |  | 63 | 3 |
| `normalize("NFD")` |  | 22 |  | 98 | 4 |
| `normalize("NFD") and \p{M}` |  | 21 |  | 90 | 17 |
| **sameword** |  | 74 |  | 2 | 0 |
<!-- /scoreboard -->

"Words confused" counts different words that were taken for each other. The examples were written for this project, so sameword passes nearly all of them by design. The one language it misses is Chinese, which needs the extra table.

## Test your own search

Write a file that says whether a typed word is found in a text:

```js
// my-search.js
import { mySearch } from './search.js'
export default (text, typed) => mySearch([text], typed).length > 0
```

```sh
npx github:n3k4a-Edu/sameword check ./my-search.js
```

```
Polish (pl)
  "lodz" does not find "Łódź": ł has no Unicode decomposition, so stripping marks does not help
Hindi (hi)
  "दिन" wrongly finds "दान": day, donation
```

It also runs inside your own tests, so a language that works keeps working:

```js
import { check } from 'sameword/check'

const report = await check((text, typed) => mySearch([text], typed).length > 0)
assert.ok(report.passed >= 60)
```

The examples are plain JSON in [languages/](languages), so you can use them from any programming language.

## Is your language right?

Each language is one small file. Turkish has been checked by [someone who reads it](https://github.com/n3k4a-Edu/sameword/pull/22). The other 74 still need that, and it is the most useful thing you can do here. Pick your language from the [open issues](https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22): each one lists the examples to check. [CONTRIBUTING.md](CONTRIBUTING.md) has the details. It takes a few minutes and no setup.

## What it does not do

- It does not correct typos. Use it together with a fuzzy search library for that.
- It does not know word forms: "run" does not find "ran".
- It is generous with accents. Typing "año" also finds "ano".

## License

MIT. The Chinese table comes from [OpenCC](https://github.com/BYVoid/OpenCC), Apache-2.0. See [NOTICE](NOTICE).
