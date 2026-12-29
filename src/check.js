// Scores any search against the examples in languages/*.json.
import { languages } from './languages.js'
export { languages }

/**
 * Run every example through `matcher(text, typed)`, which says whether `typed` is found in `text`.
 * A language passes when all of its examples are right.
 */
export async function check(matcher, { only } = {}) {
  const chosen = only ? languages.filter((l) => only.includes(l.code)) : languages
  const report = { passed: 0, total: chosen.length, missed: 0, confused: 0, examples: 0, languages: [] }
  for (const l of chosen) {
    const failed = []
    for (const kind of ['same', 'different']) for (const example of l[kind]) {
      report.examples++
      let found, error
      try { found = Boolean(await matcher(example.stored, example.typed)) } catch (e) { error = String(e?.message ?? e) }
      if (error !== undefined || found !== (kind === 'same')) { failed.push({ ...example, expected: kind, ...(error !== undefined && { error }) }); kind === 'same' ? report.missed++ : report.confused++ }
    }
    if (!failed.length) report.passed++
    report.languages.push({ code: l.code, language: l.language, native: l.native, passed: !failed.length, failed })
  }
  return report
}
