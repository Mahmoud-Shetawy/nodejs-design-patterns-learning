import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'
import { paddedNumber } from '../lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const chapterNumber = 900000000 + (process.pid % 1000000)
const chapterName = `cli-regression-${process.pid}`
const chapterDirectory = path.join(root, `${paddedNumber(chapterNumber)}-${chapterName}`)

function runScript (script, args) {
  return spawnSync(process.execPath, [path.join(root, 'scripts', script), ...args], {
    cwd: root,
    encoding: 'utf8'
  })
}

test('chapter and lesson CLI generation preserves existing work', async t => {
  assert.equal(fs.existsSync(chapterDirectory), false, `refusing to use existing test path: ${chapterDirectory}`)
  t.after(() => fs.rmSync(chapterDirectory, { recursive: true, force: true }))

  const chapter = runScript('create-chapter.mjs', [
    '--number', String(chapterNumber),
    '--name', chapterName
  ])
  assert.equal(chapter.status, 0, chapter.stderr)
  assert.match(fs.readFileSync(path.join(chapterDirectory, 'README.md'), 'utf8'), /Cli Regression/)

  const lesson = runScript('create-lesson.mjs', [
    '--chapter', String(chapterNumber),
    '--number', '1',
    '--name', 'generated lesson'
  ])
  assert.equal(lesson.status, 0, lesson.stderr)
  const generatedLesson = path.join(chapterDirectory, '01-generated-lesson')
  assert.equal(fs.existsSync(path.join(generatedLesson, 'package.json')), false)
  const withPackage = runScript('create-lesson.mjs', [
    '--chapter', String(chapterNumber),
    '--number', '3',
    '--name', 'with package',
    '--with-package'
  ])
  assert.equal(withPackage.status, 0, withPackage.stderr)
  assert.equal(JSON.parse(fs.readFileSync(path.join(chapterDirectory, '03-with-package', 'package.json'), 'utf8')).name, 'with-package')
  const lessonReadme = fs.readFileSync(path.join(generatedLesson, 'README.md'), 'utf8')
  assert.match(lessonReadme, new RegExp(`^# ${chapterNumber}\\.01 — Generated Lesson`, 'm'))
  assert.doesNotMatch(lessonReadme, /\{\{[A-Z_]+\}\}/)

  const docsOnly = runScript('create-lesson.mjs', [
    '--chapter', String(chapterNumber),
    '--number', '2',
    '--name', 'docs only',
    '--without-package'
  ])
  assert.equal(docsOnly.status, 0, docsOnly.stderr)
  const docsOnlyLesson = path.join(chapterDirectory, '02-docs-only')
  assert.equal(fs.existsSync(path.join(docsOnlyLesson, 'package.json')), false)
  assert.equal(runScript('validate-lesson.mjs', ['--chapter', String(chapterNumber), '--lesson', '2']).status, 0)
  const experiment = runScript('add-experiment.mjs', [
    '--chapter', String(chapterNumber),
    '--lesson', '1',
    '--name', 'custom observation'
  ])
  assert.equal(experiment.status, 0, experiment.stderr)
  assert.equal(fs.existsSync(path.join(generatedLesson, 'experiments', '01-custom-observation.md')), true)
  assert.match(fs.readFileSync(path.join(generatedLesson, 'EXPERIMENTS.md'), 'utf8'), /experiments\/01-custom-observation\.md/)

  const chapterValidation = runScript('validate-chapter.mjs', ['--chapter', String(chapterNumber)])
  assert.equal(chapterValidation.status, 0, chapterValidation.stderr)

  const originalReadme = fs.readFileSync(path.join(generatedLesson, 'README.md'), 'utf8')
  const duplicateChapter = runScript('create-chapter.mjs', [
    '--number', String(chapterNumber),
    '--name', 'replacement'
  ])
  assert.notEqual(duplicateChapter.status, 0)
  assert.match(duplicateChapter.stderr, /already in use/)
  const duplicateLesson = runScript('create-lesson.mjs', [
    '--chapter', String(chapterNumber),
    '--number', '1',
    '--name', 'replacement'
  ])
  assert.notEqual(duplicateLesson.status, 0)
  assert.match(duplicateLesson.stderr, /already in use/)
  assert.equal(fs.readFileSync(path.join(generatedLesson, 'README.md'), 'utf8'), originalReadme)

  const existingLessonReadmePath = path.join(root, '06-coding-with-streams', '09-writable-http-entropy-server', 'README.md')
  if (fs.existsSync(existingLessonReadmePath)) {
    const existingLessonReadme = fs.readFileSync(existingLessonReadmePath, 'utf8')
    const existingLesson = runScript('create-lesson.mjs', [
      '--chapter', '6',
      '--number', '9',
      '--name', 'replacement'
    ])
    assert.notEqual(existingLesson.status, 0)
    assert.match(existingLesson.stderr, /already in use/)
    assert.equal(fs.readFileSync(existingLessonReadmePath, 'utf8'), existingLessonReadme)
  }

  const invalid = runScript('create-chapter.mjs', ['--number', '0', '--name', 'invalid'])
  assert.notEqual(invalid.status, 0)
  assert.match(invalid.stderr, /positive whole number/)
  const missing = runScript('create-chapter.mjs', ['--number', '14'])
  assert.notEqual(missing.status, 0)
  assert.match(missing.stderr, /Missing required option: --name/)
  const unknown = runScript('create-chapter.mjs', ['--number', '14', '--name', 'valid', '--unexpected'])
  assert.notEqual(unknown.status, 0)
  assert.match(unknown.stderr, /Unknown option: --unexpected/)
  const progress = runScript('update-progress.mjs', [
    '--chapter', String(chapterNumber),
    '--lesson', '2',
    '--status', 'in-progress'
  ])
  assert.equal(progress.status, 0, progress.stderr)
  assert.match(fs.readFileSync(path.join(docsOnlyLesson, 'README.md'), 'utf8'), /Learning status:\*\* In progress/)
  assert.match(fs.readFileSync(path.join(chapterDirectory, 'PROGRESS.md'), 'utf8'), /In progress: 1 lessons/)
})
