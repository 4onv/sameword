# Contributing

The most useful thing you can do is check a language you read and write. You can do it in the browser, without installing anything.

بالعربي: افتح ملف لغتك في مجلد `languages`، وصحّح الأمثلة وأضف ما ينقصها، ثم اكتب اسم حسابك في `reviewedBy`. يمكنك أن تكتب طلبك بالعربية.

You may write issues and pull requests in your own language.

## Check a language

1. Open its file in [languages/](languages), such as [`ar.json`](languages/ar.json), and press the pencil.
2. Read every example. Is that how people really type? Are the words real and spelled right?
3. Add what is missing. Two or three good examples are better than twenty similar ones.
4. Put your GitHub name in `reviewedBy`, and open a pull request.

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
| `keep` | Letters that have a mark but are letters of their own, such as й in Russian. |

`letters`, `also` and `keep` apply to every language at once, since a search box does not know which language a name is in. If your rule breaks another language, the tests say which one.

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

There is nothing to install. `src/index.js` applies the rules, `src/check.js` scores a search, and `src/adapters.js` connects other libraries.

To add a library to the scores, add it to [`scoreboard/engines.js`](scoreboard/engines.js) with the settings its documentation recommends, then run `npm run scoreboard`.

## Translate the site

Copy a block in [`docs/i18n.js`](docs/i18n.js) and translate it.

## Be kind

People here speak many languages and write in English as a second or third one. Correct words, not people.
