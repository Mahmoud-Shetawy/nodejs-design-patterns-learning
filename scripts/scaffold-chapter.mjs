import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  findNumberedDirectory,
  lessonDirectories,
  lessonIdFromDirectory,
  paddedNumber,
  parseOptions,
  positiveInteger,
  renderChapterProgress,
  reportError,
  titleFromSlug
} from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function render (templatePath, replacements) {
  let content = fs.readFileSync(templatePath, 'utf8')
  for (const [key, value] of Object.entries(replacements)) content = content.replaceAll(`{{${key}}}`, value)
  return content
}

function writeIfMissing (filePath, content) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true })
  try {
    fs.writeFileSync(filePath, content, { flag: 'wx' })
    return true
  } catch (error) {
    if (error.code === 'EEXIST') return false
    throw error
  }
}

function sourceTitle (readmePath, folderName) {
  if (fs.existsSync(readmePath)) {
    const heading = fs.readFileSync(readmePath, 'utf8').match(/^#{1,6}\s+(.+)$/m)?.[1]?.trim()
    if (heading) return heading.replace(/^\d{1,3}[a-z]?[-.]\s*/i, '')
  }
  return titleFromSlug(folderName.replace(/^\d+[a-z]?-/i, ''))
}

function scaffoldLesson (chapterDirectory, chapterNumber, chapterTitle, lessonName) {
  const lessonDirectory = path.join(chapterDirectory, lessonName)
  const lessonId = lessonIdFromDirectory(lessonName)
  const replacements = {
    CHAPTER_NUMBER: paddedNumber(chapterNumber),
    CHAPTER_NUMBER_RAW: String(chapterNumber),
    CHAPTER_TITLE: chapterTitle || 'Title pending',
    LESSON_NUMBER: lessonId.replace(/[a-z]+$/i, '').padStart(2, '0'),
    LESSON_ID: lessonId,
    LESSON_SLUG: lessonName.replace(/^\d+[a-z]?-/i, ''),
    LESSON_TITLE: sourceTitle(path.join(lessonDirectory, 'README.md'), lessonName),
    SOURCE_FOLDER: lessonName
  }
  const readmePath = path.join(lessonDirectory, 'README.md')
  let hasSourceReadme = false
  if (fs.existsSync(readmePath)) {
    const existing = fs.readFileSync(readmePath, 'utf8')
    if (!existing.includes('**Source distinction:**')) {
      hasSourceReadme = writeIfMissing(path.join(lessonDirectory, 'BOOK_README.md'), existing)
      const readme = `# ${replacements.CHAPTER_NUMBER}.${lessonId} — ${replacements.LESSON_TITLE}

> **Learning status:** Not started
> **Implementation/test status:** Not verified
> **Source distinction:** Original example files in this folder are from Packt. Personal work and findings belong in the sections below.

## What this example contains

<!-- Inspect the original files and summarize what they demonstrate in your own words. See BOOK_README.md for the retained source README. -->

## Learning objectives

- [ ] <!-- Add an observable objective after studying the source. -->

## My implementation and decisions

<!-- Link personal code, explain modifications, and distinguish them from original files. -->

## Run and verify

<!-- Record exact commands, runtime, and observed output only after running them. -->

## Engineering connections and trade-offs

<!-- Add relevant implications after inspecting the example; avoid unrelated scenarios. -->

## Related lessons and references

- Original example folder: \`${lessonName}\`
- Source README: [BOOK_README.md](BOOK_README.md)
- *Node.js Design Patterns*, Third Edition, Chapter ${chapterNumber}.

## Completion

- Learning: Not started
- Implementation: Not verified
- Tests: Not run
- Personal reflections: Prompts only
`
      fs.writeFileSync(readmePath, readme)
    }
  } else {
    const template = render(path.join(root, 'templates/lesson-template/README.md'), replacements)
    writeIfMissing(readmePath, template)
  }

  const templateFiles = ['NOTES.md', 'EXPERIMENTS.md', 'INTERVIEW.md']
  for (const file of templateFiles) {
    writeIfMissing(path.join(lessonDirectory, file), render(path.join(root, 'templates/lesson-template', file), replacements))
  }
  if (hasSourceReadme) console.log(`Preserved source README: ${path.relative(root, path.join(lessonDirectory, 'BOOK_README.md'))}`)
}

try {
  const options = parseOptions(process.argv.slice(2), ['--chapter'])
  const number = positiveInteger(options['--chapter'], 'Chapter number')
  const catalog = JSON.parse(fs.readFileSync(path.join(root, 'chapters/catalog.json'), 'utf8'))
  const chapter = catalog.find(entry => entry.number === number)
  if (!chapter) throw new Error(`Chapter ${number} is not in chapters/catalog.json.`)
  const directoryName = `${paddedNumber(number)}-${chapter.slug}`
  const chapterDirectory = chapter.source === 'unavailable'
    ? path.join(root, directoryName)
    : findNumberedDirectory(root, number, 'chapter')
  fs.mkdirSync(chapterDirectory, { recursive: true })
  const title = chapter.title || 'Title and source inventory pending'
  const replacements = {
    CHAPTER_NUMBER: paddedNumber(number),
    CHAPTER_NUMBER_RAW: String(number),
    CHAPTER_SLUG: chapter.slug,
    CHAPTER_TITLE: title
  }

  writeIfMissing(path.join(chapterDirectory, 'README.md'), chapter.source === 'unavailable'
    ? `# Chapter ${paddedNumber(number)} — source inventory pending

This folder is a placeholder only. The original source checkout contains no Chapter ${number} directory, and the exact Third Edition title and lesson inventory have not been confirmed. No example folders or learning claims are included.

## Learning objectives

- [ ] Add objectives only after confirming the chapter source and studying it.

## Source status

${chapter.note}
`
    : render(path.join(root, 'templates/chapter-template/README.md'), replacements))
  writeIfMissing(path.join(chapterDirectory, 'CHAPTER_NOTES.md'), render(path.join(root, 'templates/chapter-template/CHAPTER_NOTES.md'), replacements))
  writeIfMissing(path.join(chapterDirectory, 'INTERVIEW.md'), render(path.join(root, 'templates/chapter-template/INTERVIEW.md'), replacements))

  const lessons = lessonDirectories(chapterDirectory)
  for (const lesson of lessons) scaffoldLesson(chapterDirectory, number, title, lesson)

  const chapterReadmePath = path.join(chapterDirectory, 'README.md')
  if (chapter.source !== 'unavailable' && fs.existsSync(chapterReadmePath)) {
    const readme = fs.readFileSync(chapterReadmePath, 'utf8')
    if (readme.includes('<!-- Link source/example folders here; do not mark learning complete because files exist. -->')) {
      const lessonIndex = lessons.map(lesson => {
        const id = lessonIdFromDirectory(lesson)
        const title = sourceTitle(path.join(chapterDirectory, lesson, 'README.md'), lesson)
        return `- [${id} — ${title}](${lesson}/README.md)`
      }).join('\n')
      fs.writeFileSync(chapterReadmePath, readme.replace(
        '<!-- Link source/example folders here; do not mark learning complete because files exist. -->',
        lessonIndex || 'No source lesson folders are available in this checkout.'
      ))
    }
  }

  fs.writeFileSync(path.join(chapterDirectory, 'PROGRESS.md'), renderChapterProgress(chapterDirectory))
  console.log(`Prepared chapter ${paddedNumber(number)} (${lessons.length} lesson folders).`)
} catch (error) {
  reportError(error)
}
