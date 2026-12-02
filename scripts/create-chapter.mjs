import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  assertNumberAvailable,
  paddedNumber,
  parseOptions,
  positiveInteger,
  renderTemplateDirectory,
  reportError,
  titleFromSlug,
  toSlug
} from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

try {
  const options = parseOptions(process.argv.slice(2), ['--number', '--name'])
  const number = positiveInteger(options['--number'], 'Chapter number')
  const slug = toSlug(options['--name'])
  const directoryName = `${paddedNumber(number)}-${slug}`
  const destination = path.join(root, directoryName)
  const template = path.join(root, 'templates', 'chapter-template')

  assertNumberAvailable(root, number, 'Chapter')
  renderTemplateDirectory(template, destination, {
    CHAPTER_NUMBER: paddedNumber(number),
    CHAPTER_NUMBER_RAW: String(number),
    CHAPTER_SLUG: slug,
    CHAPTER_TITLE: titleFromSlug(slug)
  })

  console.log(`Created chapter: ${directoryName}`)
} catch (error) {
  reportError(error)
}
