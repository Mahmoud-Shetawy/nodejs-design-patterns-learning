import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertNumberAvailable,
  findNumberedDirectory,
  paddedNumber,
  parseOptions,
  positiveInteger,
  renderTemplateDirectory,
  reportError,
  slugFromNumberedDirectory,
  titleFromSlug,
  toSlug
} from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

try {
  const options = parseOptions(
    process.argv.slice(2),
    ['--chapter', '--number', '--name'],
    ['--with-package', '--without-package']
  )
  if (options['--with-package'] && options['--without-package']) {
    throw new Error('Use either --with-package or --without-package, not both.')
  }
  const chapterNumber = positiveInteger(options['--chapter'], 'Chapter number')
  const lessonNumber = positiveInteger(options['--number'], 'Lesson number')
  const chapterDirectory = findNumberedDirectory(root, chapterNumber, 'chapter')
  const lessonSlug = toSlug(options['--name'])
  const lessonDirectoryName = `${paddedNumber(lessonNumber)}-${lessonSlug}`
  const destination = path.join(chapterDirectory, lessonDirectoryName)
  const template = path.join(root, 'templates', 'lesson-template')

  assertNumberAvailable(chapterDirectory, lessonNumber, 'Lesson')
  const chapterSlug = slugFromNumberedDirectory(path.basename(chapterDirectory), chapterNumber, 'Chapter')
  renderTemplateDirectory(template, destination, {
    CHAPTER_NUMBER: paddedNumber(chapterNumber),
    CHAPTER_NUMBER_RAW: String(chapterNumber),
    CHAPTER_SLUG: chapterSlug,
    CHAPTER_TITLE: titleFromSlug(chapterSlug),
    LESSON_NUMBER: paddedNumber(lessonNumber),
    LESSON_NUMBER_RAW: String(lessonNumber),
    LESSON_ID: paddedNumber(lessonNumber),
    LESSON_SLUG: lessonSlug,
    LESSON_TITLE: titleFromSlug(lessonSlug),
    SOURCE_FOLDER: lessonDirectoryName
  }, { withoutPackage: !options['--with-package'] })

  console.log(`Created lesson: ${path.relative(root, destination)}`)
} catch (error) {
  reportError(error)
}
