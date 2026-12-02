import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  createExperiment,
  findLessonDirectory,
  findNumberedDirectory,
  lessonIdentifier,
  parseOptions,
  positiveInteger,
  reportError
} from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

try {
  const options = parseOptions(process.argv.slice(2), ['--chapter', '--lesson', '--name'])
  const chapterNumber = positiveInteger(options['--chapter'], 'Chapter number')
  const lessonNumber = lessonIdentifier(options['--lesson'])
  const chapterDirectory = findNumberedDirectory(root, chapterNumber, 'chapter')
  const lessonDirectory = findLessonDirectory(chapterDirectory, lessonNumber)
  const experimentPath = createExperiment(lessonDirectory, options['--name'])
  console.log(`Created experiment: ${path.relative(root, experimentPath)}`)
} catch (error) {
  reportError(error)
}
