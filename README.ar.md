<p align="center"><a href="https://n3k4a-edu.github.io/sameword/"><img src="docs/banner.png" alt="لوحة مفاتيح فيها مفتاح لكل لغة من 75 لغة. كتابة أحمد من غير همزة تجد الاسم بالهمزة." width="100%"></a></p>

<div dir="rtl">

<p align="center"><b>بحث يجد الكلمة كيفما كُتبت.</b><br>75 لغة، من غير أي اعتماديات، وحجمه نحو 2.7 كيلوبايت.</p>

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/">جرّبه</a> · <a href="#أضفه-إلى-بحثك">أضفه إلى بحثك</a> · <a href="#اختبر-بحثك">اختبر بحثك</a> · <a href="CONTRIBUTING.md">راجع لغتك</a> · <a href="README.md">English</a></p>

الناس يكتبون من غير همزات ولا علامات، ويبدّلون الحروف المتشابهة، ويكتبون بلوحة مفاتيح لغة أخرى. وأغلب مربعات البحث ترد وقتها بأنه لا توجد نتائج.

| ما يكتبه المستخدم | ما يقصده | لماذا لا يجده البحث العادي |
|---|---|---|
| احمد | أحمد | الهمزة لا تُكتب غالبًا |
| مكتبه | مكتبة | التاء المربوطة تُكتب هاءً |
| مسئول | مسؤول | الكتابتان مستعملتان |
| 2026 | ٢٠٢٦ | أرقام عربية وأرقام هندية |
| lodz | Łódź | الحرف ł لا يتفكك في يونيكود |
| istanbul | İstanbul | حرف i الكبير في التركية فوقه نقطة |

وحذف كل العلامات ليس حلًّا، لأنه يجعل كلمتين هنديتين مختلفتين، दिन (يوم) و दान (تبرع)، كلمة واحدة.

<p align="center"><a href="https://n3k4a-edu.github.io/sameword/film-ar.mp4"><img src="docs/film-ar.jpg" alt="الرقم 74 فوق لوحة مفاتيح فيها مفتاح لكل لغة، وكلها تقريبًا مضاءة" width="80%"></a><br><a href="https://n3k4a-edu.github.io/sameword/film-ar.mp4">شاهد الفيديو، 53 ثانية</a></p>

## الاستخدام

</div>

```sh
npm install github:n3k4a-Edu/sameword
```

<div dir="rtl">

سيكون على npm قريبًا. وحتى ذلك الحين ثبّته من هنا.

</div>

```js
import { includes, filter, parts, fold } from 'sameword'

includes('أحمد عبد الرحمن', 'احمد')     // true
filter(cities, 'lodz', (c) => c.name)   // كل المدن المطابقة، والأفضل أولًا
parts('الأستاذ أحمد', 'احمد')            // أجزاء النص، ومعها علامة على الجزء المطابق
fold('مكتبة')                           // مفتاح تخزنه في قاعدة البيانات وتبحث فيه
```

<div dir="rtl">

## أضفه إلى بحثك

</div>

```jsx
import { cmdkFilter, reactSelectFilter, fuseGetFn, miniSearchOptions, fold } from 'sameword/adapters'

<Command filter={cmdkFilter}>
<Select filterOption={reactSelectFilter} />

const fuse = new Fuse(people, { keys: ['name'], getFn: fuseGetFn(Fuse) })
fuse.search(fold(typed))

new MiniSearch({ fields: ['name'], ...miniSearchOptions })
```

<div dir="rtl">

## النتائج

عدد اللغات التي تنجح فيها كل مكتبة نجاحًا كاملًا، وحدها ثم مع sameword. الإعدادات في [engines.js](scoreboard/engines.js).

</div>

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

<div dir="rtl">

الأمثلة مكتوبة لهذا المشروع، فمن الطبيعي أن ينجح sameword في أغلبها. واللغة الوحيدة التي تفوته هي الصينية، لأنها تحتاج جدولًا إضافيًا.

## اختبر بحثك

اكتب ملفًا يقول هل الكلمة المكتوبة موجودة في النص، ثم شغّل الاختبار:

</div>

```js
// my-search.js
export default (text, typed) => mySearch([text], typed).length > 0
```

```sh
npx github:n3k4a-Edu/sameword check ./my-search.js
```

<div dir="rtl">

## هل لغتك صحيحة هنا؟

كل لغة ملف صغير واحد، وقد راجع التركية [شخص يقرؤها ويكتبها](https://github.com/n3k4a-Edu/sameword/pull/22). أما اللغات الـ74 الباقية فما زالت تحتاج إلى مراجعة، وهذه أنفع مساهمة يمكنك تقديمها. اختر لغتك من [الطلبات المفتوحة](https://github.com/n3k4a-Edu/sameword/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)، ففي كل طلب الأمثلة التي تحتاج إلى مراجعة. والتفاصيل في [CONTRIBUTING.md](CONTRIBUTING.md)، ولا تحتاج إلى تثبيت أي شيء.

## الرخصة

MIT. جدول الصينية من [OpenCC](https://github.com/BYVoid/OpenCC) برخصة Apache-2.0.

</div>
