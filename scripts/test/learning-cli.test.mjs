import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  paddedNumber,
  slugFromNumberedDirectory,
  titleFromSlug
} from '../lib/learning-cli.mjs'

test('extracts chapter slug and title across supported chapter numbers', async t => {
  for (const number of [6, 10, 99, 100, 101]) {
    await t.test(`chapter ${number}`, () => {
      const directoryName = `${paddedNumber(number)}-coding-with-streams`
      const slug = slugFromNumberedDirectory(directoryName, number, 'Chapter')

      assert.equal(slug, 'coding-with-streams')
      assert.equal(titleFromSlug(slug), 'Coding With Streams')
    })
  }
})

test('rejects a chapter directory with a mismatched numeric prefix', () => {
  assert.throws(
    () => slugFromNumberedDirectory('100-coding-with-streams', 99, 'Chapter'),
    /must start with "99-"/
  )
})
