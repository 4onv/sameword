#!/usr/bin/env node
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'
import { check } from '../src/check.js'

const HELP = `sameword check <file> [--only ar,tr] [--min 40] [--json]

  Scores your search. <file> exports a function (text, typed) that says whether
  \`typed\` is found in \`text\`, for example:

    export default (text, typed) => mySearch([text], typed).length > 0

  --only   check these language codes only
  --min    fail when fewer languages pass than this (default: all of them)
  --json   print the full report`

const args = process.argv.slice(2), value = (flag) => { const i = args.indexOf(flag); return i < 0 ? undefined : args[i + 1] }
if (args[0] !== 'check' || !args[1] || args.includes('--help')) { console.log(HELP); process.exit(args.includes('--help') ? 0 : 2) }
const module = await import(pathToFileURL(resolve(args[1])).href)
const matcher = typeof module.default === 'function' ? module.default : module.matcher
if (typeof matcher !== 'function') { console.error(`${args[1]} has no default export that is a function.`); process.exit(2) }
const report = await check(matcher, { only: value('--only')?.split(',') })
if (args.includes('--json')) console.log(JSON.stringify(report, null, 2))
else {
  for (const l of report.languages.filter((l) => !l.passed)) {
    console.log(`\n${l.language} (${l.code})`)
    for (const f of l.failed) console.log(f.expected === 'same' ? `  "${f.typed}" does not find "${f.stored}": ${f.why}` : `  "${f.typed}" wrongly finds "${f.stored}": ${f.why}`)
  }
  console.log(`\n${report.passed} of ${report.total} languages pass. ${report.missed} words not found, ${report.confused} words confused, ${report.examples} examples.`)
}
process.exitCode = report.passed >= Number(value('--min') ?? report.total) ? 0 : 1
