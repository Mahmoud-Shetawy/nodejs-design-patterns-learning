import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  findLessonDirectory,
  findNumberedDirectory,
  lessonIdentifier,
  parseOptions,
  positiveInteger,
  renderChapterProgress,
  reportError
} from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const statuses = new Map([
  ['not-started', 'Not started'],
  ['in-progress', 'In progress'],
  ['completed', 'Completed']
])

try {
  const options = parseOptions(process.argv.slice(2), ['--chapter', '--lesson', '--status'])
  const chapterNumber = positiveInteger(options['--chapter'], 'Chapter number')
  const lessonNumber = lessonIdentifier(options['--lesson'])
  const status = statuses.get(options['--status'])
  if (!status) throw new Error('--status must be not-started, in-progress, or completed.')
  const chapterDirectory = findNumberedDirectory(root, chapterNumber, 'chapter')
  const lessonDirectory = findLessonDirectory(chapterDirectory, lessonNumber)
  const readmePath = path.join(lessonDirectory, 'README.md')
  const readme = fs.readFileSync(readmePath, 'utf8')
  const updated = readme.replace(/(Learning status:\*\*\s*|Learning status:\s*|Learning:\s*)(Not started|In progress|Completed)\b/i, `$1${status}`)
  if (updated === readme) throw new Error(`Could not find a learning status field in ${path.relative(root, readmePath)}.`)
  fs.writeFileSync(readmePath, updated)
  fs.writeFileSync(path.join(chapterDirectory, 'PROGRESS.md'), renderChapterProgress(chapterDirectory))
  console.log(`Updated ${path.relative(root, readmePath)} to ${status}; rebuilt chapter progress.`)
} catch (error) {
  reportError(error)
}
