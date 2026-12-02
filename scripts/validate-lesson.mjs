import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  findLessonDirectory,
  findNumberedDirectory,
  lessonIdentifier,
  parseOptions,
  positiveInteger,
  reportError
} from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const requiredFiles = ['README.md', 'NOTES.md', 'INTERVIEW.md', 'EXPERIMENTS.md']

try {
  const options = parseOptions(process.argv.slice(2), ['--chapter', '--lesson'])
  const chapterNumber = positiveInteger(options['--chapter'], 'Chapter number')
  const lessonNumber = lessonIdentifier(options['--lesson'])
  const chapterDirectory = findNumberedDirectory(root, chapterNumber, 'chapter')
  const lessonDirectory = findLessonDirectory(chapterDirectory, lessonNumber)
  const checks = [
    ...requiredFiles.map(file => [file, fs.existsSync(path.join(lessonDirectory, file)) && fs.statSync(path.join(lessonDirectory, file)).isFile()])
  ]
  const packagePath = path.join(lessonDirectory, 'package.json')
  if (fs.existsSync(packagePath)) {
    try {
      JSON.parse(fs.readFileSync(packagePath, 'utf8'))
      checks.push(['package.json (valid JSON)', true])
    } catch {
      checks.push(['package.json (valid JSON)', false])
    }
  }

  for (const [name, passed] of checks) {
    console.log(`${passed ? 'PASS' : 'FAIL'} ${name}`)
  }
  for (const directory of ['src', 'test']) {
    if (fs.existsSync(path.join(lessonDirectory, directory))) {
      console.log(`INFO ${directory} present`)
    }
  }

  const failed = checks.filter(([, passed]) => !passed)
  if (failed.length > 0) {
    console.error(`Lesson validation failed: ${failed.length} required check(s) did not pass.`)
    process.exitCode = 1
  } else {
    console.log(`Lesson validation passed: ${path.relative(root, lessonDirectory)}`)
  }
} catch (error) {
  reportError(error)
}
