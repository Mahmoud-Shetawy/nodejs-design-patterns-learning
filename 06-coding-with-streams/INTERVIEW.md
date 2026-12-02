# Chapter 6 — stream interview preparation

## Fundamental questions

### What problem do streams solve?

Streams expose data incrementally, allowing producers and consumers to work without requiring the complete dataset to be materialized at once. This can reduce memory use and improve time to first result, provided the producer respects flow control.

### What are the main stream categories?

Readable streams produce data, writable streams consume data, duplex streams do both independently, and transform streams consume input and produce corresponding output. The distinction matters because each side has its own lifecycle and error paths.

## Intermediate questions

### What is backpressure?

Backpressure is flow control when a destination cannot consume data as quickly as a source produces it. Writable `write()` returning `false` asks the producer to pause until `drain`; without that cooperation, queued buffers can grow.

### Why use `pipeline()` rather than manually connecting streams?

`pipeline()` coordinates stream completion and propagates errors across the chain, reducing the chance of leaving a partially functioning pipeline. Manual `pipe()` connections can still be useful, but require careful error and cleanup handling.

## Advanced questions

### Does streaming automatically make an endpoint memory-bounded?

No. The producer may ignore backpressure, transform stages may buffer, and concurrency can multiply per-request memory. A bounded design needs limits, correct flow control, and cancellation behavior at every stage.

### What should be considered when a client disconnects during a stream?

The service should stop producing when the destination is no longer usable, cancel upstream work where possible, release resources, and avoid treating a partial response as a successful completed transfer.

## Practical backend engineering scenarios

- Explain how to stream a large database export to HTTP while limiting memory and handling client cancellation.
- Diagnose rising memory under slow downstream consumers in a multi-stage pipeline.

## Implementation trade-offs

- Buffering simplifies retries and content-length calculation but may retain the whole payload.
- Streaming can reduce initial latency and retained data, but complicates partial failures, cancellation, and resource ownership.
- Parallelism can improve throughput but increases in-flight data and requires explicit concurrency limits.

## Common misconceptions

- Stream usage by itself does not ensure bounded memory.
- `finish` does not confirm that a remote client processed data.
- A `false` return from `write()` does not mean the submitted chunk was rejected.

## My answers

### Question

<!-- Write my answer, including reasoning, assumptions, and trade-offs. -->
