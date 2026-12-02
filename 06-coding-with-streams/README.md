# Chapter 6 — Coding with Streams

> **Learning status:** In progress

## Chapter overview

This chapter's original examples explore Node.js streams through readable, writable, and transform operations, then use streams in composition and parallel-processing examples. This guide links to the original lesson folders without treating source presence as completed personal study.

## Learning objectives

- Explain the roles and lifecycles of readable, writable, and transform streams.
- Recognize when stream buffering and backpressure affect memory and throughput.
- Compare direct stream operations with composition helpers such as `pipeline`.
- Relate stream behavior to HTTP, files, and concurrent data processing.

## Lesson index

The source lesson directories are listed below. Lesson 09 is the current personal learning focus.

- [01 — Gzip: buffer vs stream](01-gzip-buffer-vs-stream/README.md)
- [02 — Gzip server](02-gzip-server/README.md)
- [03 — Crypto gzip server](03-crypto-gzip-server/README.md)
- [04 — Readable non-flowing mode](04-readable-non-flowing/README.md)
- [05 — Readable flowing mode](05-readable-flowing/README.md)
- [06 — Readable async iterator](06-readable-async-iterator/README.md)
- [07 — Custom readable](07-custom-readable/README.md)
- [08 — Custom readable from iterable](08-custom-readable-from-iterable/README.md)
- [09 — Writable HTTP entropy server](09-writable-http-entropy-server/README.md)
- [10 — Writable HTTP entropy server with backpressure](10-writable-http-entropy-server-backpressure/README.md)
- [11 — Custom writable to file stream](11-custom-writable-to-file-stream/README.md)
- [12 — Transform stream replace](12-transform-stream-replace/README.md)
- [13 — Transform filter and reduce](13-transform-filter-reduce/README.md)
- [14 — PassThrough monitoring](14-passthrough-monitoring/README.md)
- [15 — PassThrough late piping](15-passthrough-late-piping/README.md)
- [15a — PassThrough late piping alternative](15a-passthrough-late-piping-alternative/README.md)
- [16 — Connecting streams using pipes](16-connecting-streams-using-pipes/README.md)
- [17 — Pipeline helper](17-pipeline-helper/README.md)
- [18 — Sequential execution](18-sequential-execution/README.md)
- [19 — Unordered parallel execution](19-unordered-parallel-execution/README.md)
- [20 — Unordered limited parallel execution](20-unordered-limited-parallel-execution/README.md)
- [21 — Ordered parallel execution](21-ordered-parallel-execution/README.md)
- [22 — Combined stream](22-combined-stream/README.md)
- [23 — Forking streams](23-forking-streams/README.md)
- [24 — Merging streams](24-merging-streams/README.md)
- [25 — Multiplexing](25-multiplexing/README.md)

## Key connections

Streams are useful where data can be consumed incrementally, but the streaming API alone does not guarantee bounded memory. Producers, consumers, and error/cancellation paths must cooperate. The lesson 09/10 pair makes the backpressure distinction concrete.

## References

- *Node.js Design Patterns*, Third Edition, Chapter 6, “Coding with Streams.”
- [Original Packt Chapter 6 source](https://github.com/PacktPublishing/Node.js-Design-Patterns-Third-Edition/tree/master/06-coding-with-streams).
