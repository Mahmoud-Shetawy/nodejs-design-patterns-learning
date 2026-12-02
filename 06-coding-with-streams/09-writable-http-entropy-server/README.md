# 06.09 — Writable HTTP Entropy Server

> **Learning status:** In progress
>
> **Source distinction:** The request handler is based on the original Packt example. The exported server factory, executable-entry guard, error listeners, test, and this learning documentation are additions for this learning repository.

## 1. Lesson overview

This example creates an HTTP server that writes a sequence of generated strings to each response. The `http.ServerResponse` is a writable stream, so the handler can produce response chunks with `write()` and finish the response with `end()`.

The original educational objective is to show writing to a stream. This lesson deliberately does **not** implement backpressure; the following [Lesson 10](../10-writable-http-entropy-server-backpressure/README.md) demonstrates that concern.

## 2. Learning objectives

- [ ] Identify `http.ServerResponse` as a writable stream.
- [ ] Follow the `write()` → `end()` → `finish` response lifecycle.
- [ ] Explain what a `false` return from `write()` means and why this example does not act on it.
- [ ] Record my own explanation and remaining questions in [NOTES.md](NOTES.md).

## 3. Prerequisites

- Basic JavaScript modules and HTTP request/response concepts.
- Familiarity with asynchronous I/O and Node.js event listeners.
- The [previous stream lessons](../) introduce readable streams and custom streams.

## 4. Core concepts

- `http.createServer()` passes an `IncomingMessage` and an `http.ServerResponse` to its request handler.
- `ServerResponse` implements a writable stream interface.
- `write(chunk)` submits a chunk; `end(chunk)` optionally submits a final chunk and signals that no more data will be written.
- `write()` returning `false` signals that the writable buffer has reached its backpressure threshold. A producer should stop and wait for `drain` before continuing.
- `finish` indicates that the final data was handed to the underlying system. It does not prove that the remote client received or processed it.

## 5. Technical explanation

The server sets a plain-text response header, then repeatedly calls `chance.bool({ likelihood: 95 })`. While that condition is true, it generates a string and passes the string plus a newline to `res.write()`. The loop ends probabilistically, after which `res.end('\n\n')` terminates the response.

`write()` is not a network-delivery acknowledgement. Node.js may queue chunks in the writable implementation while the socket and operating system handle transport. If `write()` returns `false`, the chunk was still accepted, but the producer must pause to avoid growing the buffer without bound. The next lesson pauses on `drain`.

The generator is synchronous: the JavaScript loop runs to completion before the event loop can perform more I/O. Its expected output is small (the continuation probability is 95%), but there is no hard upper bound. This is a demonstration, not a memory-bounded production stream. Concurrent slow clients can retain response buffers, and generated work blocks the event loop while each loop runs.

The example listens for response-stream errors and server-level errors. A response's `finish` event is useful for observing completion of the writable lifecycle, but it is not an end-to-end delivery guarantee. Real services should also define how they handle client disconnects, request cancellation, observability, and bounded output.

## 6. Implementation walkthrough

1. `createEntropyServer()` returns an HTTP server. Exporting the factory makes it possible to bind an ephemeral port in tests without starting a listener during import.
2. The request handler registers response error and `finish` listeners, then sets the response status and content type.
3. The loop generates and writes chunks. It intentionally ignores `write()`'s boolean result to preserve the lesson's contrast with Lesson 10.
4. `end()` submits the final delimiter and closes the writable side of the response.
5. The module starts the example on port `8080` only when run directly. Importing it in the test suite does not start a server.

## 7. Important code decisions

- **Backpressure is intentionally absent.** This is the point of comparison with Lesson 10, not a pattern to copy for unbounded output.
- **The generation loop remains probabilistic and synchronous.** Adding a strict byte limit or asynchronous producer would change the original demonstration.
- **No dependency upgrade was made.** The existing `chance@1.1.4` dependency is retained.
- **Testability was added without changing the protocol:** the same handler is returned by a factory and still listens on port `8080` when run directly.

## 8. Installation and execution

From this lesson directory:

```bash
npm install
npm start
```

The server listens at `http://localhost:8080`. Stop it with `Ctrl-C`.

## 9. Expected output

The terminal reports:

```text
listening on http://localhost:8080
```

Request the endpoint from another terminal:

```bash
curl -i http://localhost:8080/
```

The response has status `200`, a `text/plain` content type, generated text lines, and a final blank-line delimiter. The generated strings and response length vary between requests.

## 10. Testing instructions

```bash
npm test
```

The built-in Node.js test runner starts the server on an ephemeral local port and verifies the HTTP status, content type, and final delimiter. It does not assert a fixed random payload or exercise slow-client backpressure; that behavior belongs to Lesson 10.

## 11. Real-world backend applications

The same writable-response API is used when a service streams exports, generated reports, or incremental results to an HTTP client. For those workloads, producers should respect `write()` backpressure, bound per-request memory, handle cancellation, and avoid long synchronous work on the event loop. This random generator itself is not a production entropy or cryptography source.

## 12. Related lessons

- [Lesson 08: Custom Readable from Iterable](../08-custom-readable-from-iterable/README.md)
- [Lesson 10: Writable HTTP Entropy Server with Backpressure](../10-writable-http-entropy-server-backpressure/README.md)
- [Lesson 11: Custom Writable to File Stream](../11-custom-writable-to-file-stream/README.md)

## 13. Book reference

- *Node.js Design Patterns*, Third Edition, Chapter 6, “Coding with Streams,” writable-stream example.
- Original example: [PacktPublishing/Node.js-Design-Patterns-Third-Edition](https://github.com/PacktPublishing/Node.js-Design-Patterns-Third-Edition/tree/master/06-coding-with-streams/09-writable-http-entropy-server).

## 14. Completion status

- Learning: In progress; personal reflections are still prompts.
- Implementation: Verified on Node.js `v22.23.5` and `v24.22.1`.
- Tests: Automated HTTP response test added and run with `node --test`.
- Technical documentation: Complete for the current implementation.
- Personal documentation: [NOTES.md](NOTES.md), [INTERVIEW.md](INTERVIEW.md), and [EXPERIMENTS.md](EXPERIMENTS.md) contain prompts for my own input.

## Source and modifications

- **Original book material:** The random response generation, HTTP status, writes, response terminator, and port are retained from the example. The original source is distributed under the repository's [MIT license](../../LICENSE).
- **My changes:** Corrected the package description; added a server factory and direct-execution guard, response/server error listeners, a test, and learning documentation. No book text has been copied into these notes.
