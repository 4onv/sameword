# Contributing

The most useful thing you can do is check a language you read and write. You can do it in the browser, without installing anything.

بالعربي: افتح ملف لغتك في مجلد `languages`، وصحّح الأمثلة وأضف ما ينقصها، ثم اكتب اسم حسابك في `reviewedBy`. يمكنك أن تكتب طلبك بالعربية.

You may write issues and pull requests in your own language.

## Check a language

1. Open its file in [languages/](languages), such as [`ar.json`](languages/ar.json), and press the pencil.
2. Read every example. Is that how people really type? Are the words real and spelled right?
3. Add what is missing. Two or three good examples are better than twenty similar ones.
4. Put your GitHub name in `reviewedBy`, and open a pull request.

After the merge, your name and picture appear in the [README](README.md#contributors) by themselves.

```json
{
  "language": "Polish",
  "native": "Polski",
  "reviewedBy": ["your-github-name"],
  "letters": { "ł": "l" },
  "same": [
    { "typed": "lodz", "stored": "Łódź", "why": "ł has no Unicode decomposition, so stripping marks does not help" }
  ],
  "different": [
    { "typed": "kot", "stored": "kod", "why": "cat, code" }
  ]
}
```

| Field | What it holds |
|---|---|
| `same` | What people type, the word they mean, and why the two differ. A search must find `stored` when someone types `typed`. |
| `different` | Two different words that a careless search takes for one. `why` gives their meanings in English. |
| `letters` | Letters that are compared as another letter: `"ł": "l"`. Marks that Unicode can split off, such as é, need no rule. |
| `also` | A second way to write a letter: `"ü": "ue"`. Both ways are found. |
| `latin` | The Latin letters that stand for a letter of another alphabet: `"ж": "z"` in Serbian. Used only between the two alphabets, never inside one. |
| `keep` | Letters that have a mark but are letters of their own, such as й in Russian. |

The rules apply to every language at once, since a search box does not know which language a name is in. If your rule breaks another language, the tests say which one.

The tests also know the alphabet of every language. When a new rule makes two letters count as one, a test fails and names them. If that is what you want, add the pair to `"together"` for your language in [`test/alphabets.json`](test/alphabets.json). You can do it in the browser too.

Good examples:

- **Real habits.** What do people type on a phone, on an English keyboard, or in a hurry?
- **Real words.** A `different` pair should be two words people know.
- **One reason each.** If two examples have the same `why`, one is enough.

Please send only languages you read and write yourself. A list made by a translation tool or an AI model looks right and hides the mistakes this project is here to find.

## Add a language

Copy a file, name it with the [language code](https://en.wikipedia.org/wiki/List_of_ISO_639_language_codes), and fill it in. To choose the letter on its key, add it to [`scripts/keys.json`](scripts/keys.json).

## Change the code

```sh
npm run build   # after every change to languages/ or src/
npm test
npm run types
```

There is nothing to install. `src/index.js` applies the rules, `src/check.js` scores a search, and `src/adapters.js` connects other libraries. The files `src/letters.js`, `src/languages.js` and everything in `docs/lib/` are made by the build.

`npm run checks` downloads word lists of other projects, about 200 MB, and tries every word in them. It takes about three minutes. Run it after a change to `src/index.js` or to the rules.

Good first changes to the code:

- An adapter for a library you use, such as Downshift, Algolia Autocomplete or AG Grid, in `src/adapters.js`, with a test.
- An example app in [`examples/`](examples).
- The rules in another programming language. The JSON files and `test/alphabets.json` are made to be shared.

To add a library to the scores, add it to [`scoreboard/engines.js`](scoreboard/engines.js) with the settings its documentation recommends, then run `npm run scoreboard`.

## Translate the site

The words of the site are in [`translations/`](translations), one file for each language, with about 30 short sentences.

1. [Open a new file with the English words in it](https://github.com/n3k4a-Edu/sameword/new/main?filename=translations/xx.json&value=%7B%0A%20%20%22name%22%3A%20%22English%22%2C%0A%20%20%22watch%22%3A%20%22Watch%20the%20film%22%2C%0A%20%20%22all%22%3A%20%22Show%20all%20%7Bn%7D%22%2C%0A%20%20%22title%22%3A%20%22Search%20that%20finds%20the%20word%2C%20however%20people%20type%20it%22%2C%0A%20%20%22lead%22%3A%20%22People%20leave%20out%20accents%2C%20swap%20look-alike%20letters%20and%20type%20on%20the%20wrong%20keyboard.%20Most%20search%20boxes%20then%20say%20there%20is%20nothing%20to%20find.%22%2C%0A%20%20%22plain%22%3A%20%22Ordinary%20search%22%2C%0A%20%20%22none%22%3A%20%22Nothing%20found%22%2C%0A%20%20%22hint%22%3A%20%22One%20key%20for%20each%20language.%20Press%20one.%22%2C%0A%20%20%22navScores%22%3A%20%22Scores%22%2C%0A%20%20%22navLanguages%22%3A%20%22Languages%22%2C%0A%20%20%22navUse%22%3A%20%22Use%20it%22%2C%0A%20%20%22boardTitle%22%3A%20%22Popular%20search%20libraries%20get%20most%20languages%20wrong%22%2C%0A%20%20%22boardLead%22%3A%20%22Languages%20with%20every%20example%20right.%20Open%20a%20row%20to%20see%20what%20goes%20wrong.%22%2C%0A%20%20%22alone%22%3A%20%22on%20its%20own%22%2C%0A%20%20%22together%22%3A%20%22with%20one%20line%20of%20sameword%22%2C%0A%20%20%22boardNote%22%3A%20%22The%20examples%20were%20written%20for%20this%20project%2C%20so%20sameword%20passes%20nearly%20all%20of%20them%20by%20design.%20Chinese%20needs%20an%20extra%20table.%20If%20a%20library%20deserves%20better%20settings%2C%20send%20them.%22%2C%0A%20%20%22proof%22%3A%20%22It%20is%20also%20run%20on%20words%20that%20other%20people%20collected%3A%20%7Bnames%7D%20names%20from%20Unicode%20in%20all%20%7Ball%7D%20languages%2C%20and%20%7Bwords%7D%20words%20from%20%7Bbooks%7D%20spelling%20dictionaries.%20Every%20one%20was%20found.%22%2C%0A%20%20%22how%22%3A%20%22How%20it%20is%20tested%22%2C%0A%20%20%22demo%22%3A%20%22See%20cmdk%20with%20and%20without%20it%2C%20side%20by%20side%22%2C%0A%20%20%22perMonth%22%3A%20%22downloads%20a%20month%22%2C%0A%20%20%22builtin%22%3A%20%22built%20into%20JavaScript%22%2C%0A%20%20%22langTitle%22%3A%20%22Is%20your%20language%20right%3F%22%2C%0A%20%20%22langLead%22%3A%20%22Each%20language%20is%20one%20small%20file.%20If%20you%20read%20and%20write%20it%2C%20check%20the%20file%2C%20add%20what%20is%20missing%2C%20and%20put%20your%20name%20on%20it.%22%2C%0A%20%20%22needs%22%3A%20%22Needs%20a%20native%20speaker%22%2C%0A%20%20%22reviewed%22%3A%20%22Checked%20by%22%2C%0A%20%20%22useTitle%22%3A%20%22Add%20it%20to%20the%20search%20you%20have%22%2C%0A%20%20%22copy%22%3A%20%22Copy%22%2C%0A%20%20%22copied%22%3A%20%22Copied%22%2C%0A%20%20%22checkTitle%22%3A%20%22Test%20your%20own%20search%22%2C%0A%20%20%22checkLead%22%3A%20%22Export%20a%20function%20that%20says%20whether%20a%20typed%20word%20is%20found%20in%20a%20text.%20The%20test%20tells%20you%20which%20languages%20it%20gets%20wrong%2C%20and%20why.%22%2C%0A%20%20%22contribute%22%3A%20%22Contribute%22%0A%7D%0A). GitHub makes a copy for you.
2. Change `xx` in the name to the code of your language, such as `pt`.
3. Translate what is on the right of each line, and leave what is on the left. Keep `{n}` and the other words in braces.
4. Open a pull request. The site gets the language as soon as it is merged.

Please translate only into a language you speak well. To fix a translation, open its file and press the pencil.

## What happens to your pull request

The tests run on it by themselves. A language file is read word by word before it is merged, and you may get a question about a word. After the merge the site and the built files are updated by themselves, your name appears on your language's card, and you are added to [CONTRIBUTORS.md](CONTRIBUTORS.md).

## Be kind

People here speak many languages and write in English as a second or third one. Correct words, not people. See the [code of conduct](CODE_OF_CONDUCT.md).
