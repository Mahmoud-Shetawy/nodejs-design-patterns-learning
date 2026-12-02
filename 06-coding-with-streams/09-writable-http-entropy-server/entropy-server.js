import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import Chance from 'chance'

const chance = new Chance()

export function createEntropyServer () {
  return createServer((req, res) => {
    res.on('error', error => console.error('Response stream error:', error))
    res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.once('finish', () => console.log('All data sent'))

    while (chance.bool({ likelihood: 95 })) {
      res.write(`${chance.string()}\n`)
    }

    res.end('\n\n')
  })
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createEntropyServer()
  server.on('error', error => {
    console.error('HTTP server error:', error)
    process.exitCode = 1
  })

  server.listen(8080, () => {
    console.log('listening on http://localhost:8080')
  })
}
