import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createEntropyServer } from '../entropy-server.js'

test('writes generated text to an HTTP response', async t => {
  const server = createEntropyServer()
  await new Promise((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })

  t.after(async () => {
    await new Promise((resolve, reject) => {
      server.close(error => error ? reject(error) : resolve())
    })
  })

  const address = server.address()
  const response = await fetch(`http://127.0.0.1:${address.port}/`)
  const body = await response.text()

  assert.equal(response.status, 200)
  assert.match(response.headers.get('content-type'), /^text\/plain;\s*charset=utf-8$/)
  assert.ok(body.endsWith('\n\n'))
})
