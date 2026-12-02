import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { lessonDirectories, lessonStatus, paddedNumber } from './lib/learning-cli.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const catalog = JSON.parse(fs.readFileSync(path.join(root, 'chapters', 'catalog.json'), 'utf8'))
let localBranches = []

try {
  localBranches = execFileSync('git', ['branch', '--format=%(refname:short)'], {
    cwd: root,
    encoding: 'utf8'
  }).trim().split('\n').filter(Boolean)
} catch (error) {
  console.error(`Unable to list local Git branches: ${error.message}`)
  process.exitCode = 1
}

for (const chapter of catalog) {
  const branch = `chapter/${paddedNumber(chapter.number)}-${chapter.slug}`
  const directoryPrefix = `${paddedNumber(chapter.number)}-`
  const directory = fs.readdirSync(root, { withFileTypes: true })
    .find(entry => entry.isDirectory() && entry.name.startsWith(directoryPrefix))
  const lessons = directory ? lessonDirectories(path.join(root, directory.name)) : []
  const statuses = lessons.reduce((counts, lesson) => {
    const status = lessonStatus(path.join(root, directory.name, lesson))
    counts[status] = (counts[status] || 0) + 1
    return counts
  }, {})
  const availability = chapter.source === 'unavailable'
    ? 'source inventory unavailable'
    : directory ? `${lessons.length} source example folders` : 'chapter content not checked out'
  const progress = lessons.length
    ? `; learning: ${statuses.Completed || 0} completed, ${statuses['In progress'] || 0} in progress, ${statuses['Not started'] || 0} not started`
    : ''
  console.log(`${paddedNumber(chapter.number)} ${chapter.title || 'Title pending'} | ${branch} | ${localBranches.includes(branch) ? 'branch ready' : 'branch missing'} | ${availability}${progress}`)
}
