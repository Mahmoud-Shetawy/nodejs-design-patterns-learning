import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const chapters = fs.readdirSync(root, { withFileTypes: true })
  .filter(entry => entry.isDirectory() && /^\d{2,}-.+/.test(entry.name))
  .map(entry => entry.name)
  .sort()

if (chapters.length === 0) {
  console.log('No chapter directories in this checkout.')
}

for (const chapter of chapters) {
  const number = Number(chapter.match(/^\d+/)[0])
  const result = spawnSync(process.execPath, [
    path.join(root, 'scripts', 'validate-chapter.mjs'),
    '--chapter',
    String(number)
  ], { cwd: root, stdio: 'inherit' })
  if (result.error) {
    console.error(`Could not validate ${chapter}: ${result.error.message}`)
    process.exitCode = 1
  } else if (result.status !== 0) {
    process.exitCode = 1
  }
}
