import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  findNumberedDirectory,
  lessonDirectories,
  lessonIdFromDirectory,
  parseOptions,
  positiveInteger,
  reportError
} from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const chapterFiles = ['README.md', 'CHAPTER_NOTES.md', 'PROGRESS.md', 'INTERVIEW.md']
const lessonFiles = ['README.md', 'NOTES.md', 'EXPERIMENTS.md', 'INTERVIEW.md']

function collectMarkdown (directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const fullPath = path.join(directory, entry.name)
    return entry.isDirectory()
      ? collectMarkdown(fullPath)
      : entry.name.endsWith('.md') ? [fullPath] : []
  })
}

try {
  const options = parseOptions(process.argv.slice(2), ['--chapter'])
  const chapterNumber = positiveInteger(options['--chapter'], 'Chapter number')
  const chapterDirectory = findNumberedDirectory(root, chapterNumber, 'chapter')
  const checks = chapterFiles.map(file => [
    file,
    fs.existsSync(path.join(chapterDirectory, file)) && fs.statSync(path.join(chapterDirectory, file)).isFile()
  ])
  for (const entry of fs.readdirSync(chapterDirectory, { withFileTypes: true })) {
    if (entry.isDirectory() && /^\d/.test(entry.name) && !/^\d+[a-z]?-[a-z0-9][a-z0-9-]*$/i.test(entry.name)) {
      checks.push([`valid lesson directory name: ${entry.name}`, false])
    }
  }
  const lessons = lessonDirectories(chapterDirectory)
  const ids = new Map()

  for (const lesson of lessons) {
    const lessonDirectory = path.join(chapterDirectory, lesson)
    const id = lessonIdFromDirectory(lesson)
    ids.set(id, [...(ids.get(id) || []), lesson])
    for (const file of lessonFiles) {
      checks.push([`${lesson}/${file}`, fs.existsSync(path.join(lessonDirectory, file))])
    }

    const packagePath = path.join(lessonDirectory, 'package.json')
    if (fs.existsSync(packagePath)) {
      let validJson = false
      try {
        JSON.parse(fs.readFileSync(packagePath, 'utf8'))
        validJson = true
      } catch {}
      checks.push([`${lesson}/package.json (valid JSON)`, validJson])
    }
  }

  for (const [id, names] of ids) {
    if (names.length > 1) checks.push([`duplicate lesson ID ${id}: ${names.join(', ')}`, false])
  }

  const markdownFiles = collectMarkdown(chapterDirectory)
  const brokenLinks = []
  for (const file of markdownFiles) {
    const contents = fs.readFileSync(file, 'utf8')
    for (const [, target] of contents.matchAll(/\]\(([^)]+)\)/g)) {
      if (/^(?:[a-z]+:|#)/i.test(target)) continue
      const localTarget = target.split('#')[0]
      if (localTarget && !fs.existsSync(path.resolve(path.dirname(file), localTarget))) {
        brokenLinks.push(`${path.relative(chapterDirectory, file)} -> ${target}`)
      }
    }
  }
  checks.push(['relative Markdown links', brokenLinks.length === 0])

  for (const [name, passed] of checks) console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`)
  for (const broken of brokenLinks) console.error(`Broken link: ${broken}`)
  const failed = checks.filter(([, passed]) => !passed)
  if (failed.length) {
    console.error(`Chapter validation failed: ${failed.length} check(s) failed.`)
    process.exitCode = 1
  } else {
    console.log(`Chapter validation passed: ${path.relative(root, chapterDirectory)} (${lessons.length} lessons).`)
  }
} catch (error) {
  reportError(error)
}
