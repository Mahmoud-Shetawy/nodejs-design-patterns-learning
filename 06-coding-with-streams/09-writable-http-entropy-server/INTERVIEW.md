# 06.09 — interview preparation

Use the reasoning prompts to build my own answers. The answer checkpoints are technical study aids, not personal experience claims.

## Fundamental questions

### Why is an HTTP response a writable stream?

`http.ServerResponse` exposes the writable interface because the server produces response bytes over time. That lets code submit chunks with `write()` and signal completion with `end()` without building the entire response as one string first.

### What is the difference between `write()` and `end()`?

`write()` submits a chunk while keeping the writable side open. `end()` optionally submits a final chunk and indicates that no more chunks will follow. The response can then complete its writable lifecycle.

## Intermediate questions

### What does `res.write()` returning `false` mean?

It means the writable buffer has reached its high-water threshold and the producer should slow down. The chunk was accepted; it is not a failed write. A producer normally pauses and resumes when the writable emits `drain`.

### What does the `finish` event guarantee?

It indicates that all data has been handed to the underlying system for the writable stream. It does not confirm that the client received, parsed, or acted on the response.

## Advanced questions

### Why can ignoring backpressure increase memory usage?

When a producer continues after `write()` returns `false`, more chunks are queued while the consumer is still behind. The queued memory can grow with the amount produced. With concurrent HTTP responses, this cost can multiply across clients.

### Why is the synchronous generator unsuitable for an unbounded production response?

The loop blocks the event loop until it ends, and its probabilistic termination does not impose a strict output limit. This can delay unrelated requests and offers no hard per-response memory bound. A production producer should yield work, respect backpressure, and apply explicit limits or cancellation.

## Practical backend engineering scenarios

### A report endpoint streams a large export to a slow client. What should the implementation do?

The producer should stop when `write()` returns `false` and resume on `drain`, while also handling client disconnects and errors. The service should bound work and memory per request and ensure cancellation releases upstream resources.

## Implementation trade-offs

- **Buffer then respond:** simpler and can set a content length, but consumes memory proportional to the complete result and delays the first byte.
- **Stream chunks:** can reduce time to first byte and avoid retaining the whole result, but requires correct backpressure, cancellation, and partial-response error handling.
- **This example's ignored return value:** acceptable only as a bounded teaching demonstration; it should not be generalized to arbitrary output.

## Common misconceptions

- `write()` returning `false` does not mean the current chunk was discarded.
- `finish` does not prove end-to-end delivery to the client.
- Using a stream API alone does not guarantee bounded memory; the producer must honor backpressure.

## My answers

### Question

<!-- My answer: explain the reasoning, assumptions, and trade-offs in my own words. -->
