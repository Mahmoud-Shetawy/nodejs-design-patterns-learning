# 06.09 — experiments

## Experiment: Verify the HTTP writable response lifecycle

### Objective

Verify that the example runs on the available Node.js runtime and completes an HTTP response with the expected status, media type, and terminator.

### Hypothesis

The server should return status `200`, a plain-text content type, and a response body ending in two newline characters. The generated text and total body length should vary because the generator uses random values and probabilistic termination.

### Setup

- Node.js `v22.23.5` and `v24.22.1`
- Existing `chance@1.1.4` dependency
- Built-in `node:test` runner
- The automated test binds to an ephemeral loopback port to avoid relying on port `8080`.

### Implementation

The test imports `createEntropyServer()`, sends an HTTP request with Node's `fetch`, and checks the stable response contract. It does not modify the generation loop.

### Expected behavior (theory)

`write()` submits the generated chunks, `end()` terminates the response, and the HTTP client can read the complete body. A successful response should have status `200` and a plain-text media type.

### Actual observations (verified)

The `npm test` command completed successfully on Node.js `v22.23.5` and `v24.22.1`: 1 test passed on each runtime. Assertions observed status `200`, the expected `text/plain; charset=utf-8` header, and a body ending in two newline characters. The test did not record or compare the random payload or exercise a slow client.

### Results

The tested stable response contract matched the hypothesis. Random payload size remains variable and was intentionally not asserted.

### Conclusion

This verifies the example responds correctly through Node's HTTP server on the tested runtime. It does not establish a memory bound, verify client receipt after `finish`, or test backpressure; those require separate experiments.
