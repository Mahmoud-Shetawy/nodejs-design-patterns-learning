import fs from 'node:fs'
import path from 'node:path'

export function parseOptions (args, valueOptions, booleanOptions = []) {
  const options = {}

  for (let index = 0; index < args.length; index += 1) {
    const option = args[index]

    if (booleanOptions.includes(option)) {
      if (options[option] !== undefined) {
        throw new Error(`Option ${option} was provided more than once.`)
      }
      options[option] = true
      continue
    }

    if (!valueOptions.includes(option)) {
      throw new Error(`Unknown option: ${option}`)
    }
    if (options[option] !== undefined) {
      throw new Error(`Option ${option} was provided more than once.`)
    }

    const value = args[index + 1]
    if (value === undefined || value.startsWith('--')) {
      throw new Error(`Option ${option} requires a value.`)
    }
    options[option] = value
    index += 1
  }

  for (const option of valueOptions) {
    if (options[option] === undefined) {
      throw new Error(`Missing required option: ${option}`)
    }
  }

  return options
}

export function positiveInteger (value, label) {
  const number = Number(value)
  if (!Number.isSafeInteger(number) || number < 1) {
    throw new Error(`${label} must be a positive whole number.`)
  }
  return number
}

export function toSlug (value) {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')

  if (!slug) {
    throw new Error('Name must contain at least one letter or number.')
  }
  return slug
}

export function titleFromSlug (slug) {
  return slug.split('-').filter(Boolean).map(word => word[0].toUpperCase() + word.slice(1)).join(' ')
}

export function paddedNumber (number) {
  return String(number).padStart(2, '0')
}

export function slugFromNumberedDirectory (directoryName, number, label) {
  const prefix = `${paddedNumber(number)}-`
  if (!directoryName.startsWith(prefix) || directoryName.length === prefix.length) {
    throw new Error(`${label} directory name must start with "${prefix}" and include a name.`)
  }
  return directoryName.slice(prefix.length)
}

export function findNumberedDirectory (parent, number, label) {
  if (!fs.existsSync(parent) || !fs.statSync(parent).isDirectory()) {
    throw new Error(`${label} directory does not exist: ${path.relative(process.cwd(), parent)}`)
  }

  const prefix = `${paddedNumber(number)}-`
  const matches = fs.readdirSync(parent, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && entry.name.startsWith(prefix))

  if (matches.length === 0) {
    throw new Error(`No ${label} numbered ${paddedNumber(number)} was found in ${path.relative(process.cwd(), parent)}.`)
  }
  if (matches.length > 1) {
    throw new Error(`More than one ${label} numbered ${paddedNumber(number)} was found; resolve the duplicate names first.`)
  }

  return path.join(parent, matches[0].name)
}

export function assertNumberAvailable (parent, number, label) {
  const prefix = `${paddedNumber(number)}-`
  const existing = fs.readdirSync(parent, { withFileTypes: true })
    .find(entry => entry.isDirectory() && entry.name.startsWith(prefix))

  if (existing) {
    throw new Error(`${label} number ${paddedNumber(number)} is already in use: ${existing.name}`)
  }
}

function listFiles (directory, relative = '') {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap(entry => {
    const nextRelative = path.join(relative, entry.name)
    const fullPath = path.join(directory, entry.name)
    return entry.isDirectory()
      ? listFiles(fullPath, nextRelative)
      : [{ fullPath, relativePath: nextRelative }]
  })
}

export function renderTemplateDirectory (templateDirectory, destination, replacements, options = {}) {
  if (fs.existsSync(destination)) {
    throw new Error(`Refusing to overwrite an existing destination: ${path.relative(process.cwd(), destination)}`)
  }

  const files = listFiles(templateDirectory).filter(file => {
    return !(options.withoutPackage && file.relativePath === 'package.json')
  })

  for (const file of files) {
    let content = fs.readFileSync(file.fullPath, 'utf8')
    for (const [placeholder, value] of Object.entries(replacements)) {
      content = content.replaceAll(`{{${placeholder}}}`, value)
    }

    const target = path.join(destination, file.relativePath)
    fs.mkdirSync(path.dirname(target), { recursive: true })
    fs.writeFileSync(target, content, { flag: 'wx' })
  }
}

export function lessonDirectories (chapterDirectory) {
  return fs.readdirSync(chapterDirectory, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && /^\d+[a-z]?-.+/.test(entry.name))
    .map(entry => entry.name)
    .sort((left, right) => left.localeCompare(right, undefined, { numeric: true }))
}

export function lessonIdFromDirectory (directoryName) {
  const match = directoryName.match(/^(\d+[a-z]?)-/)
  if (!match) {
    throw new Error(`Lesson directory must start with a numbered identifier: ${directoryName}`)
  }
  return match[1]
}

export function lessonIdentifier (value) {
  const match = String(value).match(/^(0*[1-9]\d*)([a-z]?)$/i)
  if (!match || !Number.isSafeInteger(Number(match[1]))) {
    throw new Error('Lesson identifier must be a positive number with an optional letter suffix.')
  }
  return `${paddedNumber(Number(match[1]))}${match[2].toLowerCase()}`
}

export function findLessonDirectory (chapterDirectory, identifier) {
  const normalized = lessonIdentifier(identifier)
  const lesson = lessonDirectories(chapterDirectory).find(name => lessonIdFromDirectory(name) === normalized)
  if (!lesson) throw new Error(`No lesson numbered ${normalized} was found.`)
  return path.join(chapterDirectory, lesson)
}

export function lessonStatus (lessonDirectory) {
  const readme = path.join(lessonDirectory, 'README.md')
  if (!fs.existsSync(readme)) return 'Not started'
  const content = fs.readFileSync(readme, 'utf8')
  const match = content.match(/(?:Learning status|Learning):(?:\*\*)?\s*(Not started|In progress|Completed)\b/i)
  if (!match) return 'Not started'
  const statuses = {
    'not started': 'Not started',
    'in progress': 'In progress',
    completed: 'Completed'
  }
  return statuses[match[1].toLowerCase()]
}

export function renderChapterProgress (chapterDirectory) {
  const lessons = lessonDirectories(chapterDirectory).map(name => ({
    name,
    status: lessonStatus(path.join(chapterDirectory, name))
  }))
  const count = status => lessons.filter(lesson => lesson.status === status).length
  const rows = lessons.length
    ? lessons.map(lesson => `| [${lesson.name}](./${lesson.name}/README.md) | ${lesson.status} | Not inferred | Not inferred | Prompts only |`).join('\n')
    : '| No lesson inventory | Unavailable or not started | — | — | — |'

  const chapterNumber = path.basename(chapterDirectory).match(/^\d+/)?.[0] || 'Chapter'
  return `# ${chapterNumber} progress

Learning progress is derived from each lesson README. Source files being present does not mean a lesson was completed, verified, or tested.

## Learning status

- Completed: ${count('Completed')} lessons
- In progress: ${count('In progress')} lessons
- Not started: ${count('Not started')} lessons

## Lesson tracker

| Lesson | Learning status | Implementation verified | Tests executed | Personal responses |
|---|---|---|---|---|
${rows}

Update status explicitly with \`npm run update:progress\`. Record implementation or test verification separately, with actual commands and runtime versions.
`
}

export function createExperiment (lessonDirectory, name) {
  const slug = toSlug(name)
  const experimentsDirectory = path.join(lessonDirectory, 'experiments')
  const indexPath = path.join(lessonDirectory, 'EXPERIMENTS.md')
  if (!fs.existsSync(indexPath) || !fs.statSync(indexPath).isFile()) {
    throw new Error(`Lesson experiment index is missing: ${path.relative(process.cwd(), indexPath)}`)
  }

  fs.mkdirSync(experimentsDirectory, { recursive: true })
  const existing = fs.readdirSync(experimentsDirectory)
    .filter(file => /^\d{2,}-.*\.md$/.test(file))
  let number = existing.length + 1
  let experimentName = `${paddedNumber(number)}-${slug}.md`
  while (fs.existsSync(path.join(experimentsDirectory, experimentName))) {
    number += 1
    experimentName = `${paddedNumber(number)}-${slug}.md`
  }
  const experimentPath = path.join(experimentsDirectory, experimentName)
  const title = titleFromSlug(slug)
  const content = `# Experiment ${number}: ${title}

## Objective

<!-- What behavior am I investigating? -->

## Hypothesis

<!-- What do I expect, and why? -->

## Setup

<!-- Record Node.js version, commands, inputs, and relevant environment. -->

## Implementation

<!-- Link code or describe the smallest relevant change. -->

## Expected behavior (theory)

<!-- State the documented or reasoned expectation, not an observed result. -->

## Actual observations (verified)

<!-- Fill in only after running the experiment. -->

## Results

<!-- Compare observed behavior with the hypothesis. -->

## Conclusion

<!-- What did this establish, and what remains uncertain? -->
`

  fs.writeFileSync(experimentPath, content, { flag: 'wx' })
  const index = fs.readFileSync(indexPath, 'utf8')
  const link = `- [${title}](experiments/${experimentName})`
  const nextIndex = index.includes('No experiment files recorded yet.')
    ? index.replace('No experiment files recorded yet.', link)
    : `${index.trimEnd()}\n${link}\n`
  fs.writeFileSync(indexPath, nextIndex)
  return experimentPath
}

export function reportError (error) {
  console.error(`Error: ${error.message}`)
  process.exitCode = 1
}
