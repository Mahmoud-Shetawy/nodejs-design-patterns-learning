# Node.js Design Patterns — Personal Learning Workspace

This independent workspace supports my study of *Node.js Design Patterns*, Third Edition, by Mario Casciaro and Luciano Mammino. Original examples retain Packt attribution and the included MIT license; personal work and learning notes are identified separately. See [ATTRIBUTION.md](ATTRIBUTION.md).

## Book chapters and branch roadmap

The available example inventory comes from the original Packt repository. Chapter 1 is intentionally unavailable: the checkout has no Chapter 1 source, and its exact Third Edition title and examples still need confirmation. No progress is inferred from source files being present.

| Chapter | Branch | Source / status |
|---|---|---|
| 1 — title and lesson inventory pending | `chapter/01-nodejs-platform` | Unavailable pending confirmation |
| 2 — The Module System | `chapter/02-the-module-system` | 16 source examples |
| 3 — Callbacks and Events | `chapter/03-callbacks-and-events` | 13 source examples |
| 4 — Asynchronous Control Flow Patterns with Callbacks | `chapter/04-asynchronous-control-flow-patterns-with-callbacks` | 11 source examples |
| 5 — Asynchronous Control Flow Patterns with Promises and Async/Await | `chapter/05-asynchronous-control-flow-patterns-with-promises-and-async-await` | 12 source examples |
| 6 — Coding with Streams | `chapter/06-coding-with-streams` | 26 source examples |
| 7 — Creational Design Patterns | `chapter/07-creational-design-patterns` | 9 source examples |
| 8 — Structural Design Patterns | `chapter/08-structural-design-patterns` | 11 source examples |
| 9 — Behavioral Design Patterns | `chapter/09-behavioral-design-patterns` | 14 source examples |
| 10 — Universal JavaScript | `chapter/10-universal-javascript` | 10 source examples |
| 11 — Advanced Recipes | `chapter/11-advanced-recipes` | 8 source examples |
| 12 — Scalability and Architectural Patterns | `chapter/12-scalability-and-architectural-patterns` | 8 source examples |
| 13 — Messaging and Integration Patterns | `chapter/13-messaging-and-integration-patterns` | 10 source examples |

Counts are source directories, not completed lessons. Chapter 6 has two related source variants for lesson 15; the alternative is identified as `15a` in this workspace to keep lesson IDs unique.

## Repository layout

```text
chapters/catalog.json             Verified chapter/source inventory
templates/chapter-template/       Reusable chapter documentation
templates/lesson-template/        Reusable lesson documentation
scripts/                          Scaffolding, progress, and validation commands
NN-chapter-slug/                  Present only on its chapter branch
  README.md
  CHAPTER_NOTES.md
  PROGRESS.md
  INTERVIEW.md
  NN-lesson-slug/
    README.md
    NOTES.md
    EXPERIMENTS.md
    INTERVIEW.md
    (optional package.json, src/, test/, experiments/)
```

`main` holds shared tooling, the chapter catalog, and this roadmap. Each `chapter/*` branch is based on the seed `main` and contains only that chapter’s source and learning workspace. This keeps chapter work isolated and makes chapter PRs additive rather than competing edits to one shared chapter tree.

## Switch chapters and update them

```bash
git switch main
git switch chapter/06-coding-with-streams
```

Branches are local until explicitly pushed. To incorporate a newer `main` into a chapter branch, use a merge (no history rewrite):

```bash
git switch chapter/06-coding-with-streams
git merge main
```

When a chapter is ready, push that branch and open a Pull Request into `main`. Review conflicts normally; never force-push or merge unfinished learning work.

## Learning commands

Run from the repository root with Node.js `>=22`:

```bash
npm run chapters                       # Inventory, branch names, and local progress
npm run scaffold:chapter -- --chapter 6 # Prepare docs for source folders on this branch
npm run create:lesson -- --chapter 6 --number 26 --name "my-example"
npm run create:lesson -- --chapter 6 --number 27 --name "docs-only" --with-package
npm run add:experiment -- --chapter 6 --lesson 9 --name "slow-client-observation"
npm run validate:lesson -- --chapter 6 --lesson 9
npm run validate:chapter -- --chapter 6
npm run validate:all                   # Validate chapter folders in the current branch
npm run update:progress -- --chapter 6 --lesson 9 --status in-progress
npm run test:scripts
npm test                               # ESLint
```

Lesson scaffolds omit a package manifest by default; use `--with-package` only when the lesson needs isolated dependencies or runnable scripts. `create:chapter` generates a new chapter scaffold and never creates Git branches. Scripts do not commit, switch branches, push, or publish.

Progress changes are explicit and local. `update:progress` updates only the lesson learning status and rebuilds the chapter tracker from lesson README statuses; it does not mark implementations or tests as verified.

## Adding, editing, and removing work

- **Add a lesson:** on its chapter branch, choose an unused lesson number and run `create:lesson`. Keep original book files intact; add personal work under `src/` and tests under `test/` when needed. Identify copied source in the lesson README.
- **Add an experiment:** run `add:experiment`; complete objective, hypothesis, setup, implementation, expected behavior, actual observations, results, and conclusion yourself. Delete the generated experiment file and remove its index entry if it is no longer useful.
- **Add notes or diagrams:** edit that chapter/lesson’s Markdown in your own words. Store diagram source inline as Mermaid or a nearby `.mmd` file and link it.
- **Remove files:** remove only files you own or no longer need. Do not remove upstream source/license notices without checking attribution requirements; update links and run validation.
- **Rename a lesson:** rename its numbered folder while preserving its source number, update lesson README references and chapter links, then run `validate:chapter`. Do not reuse a number. For variants, use a letter suffix such as `15a`.
- **Reorder lessons:** change chapter index ordering, not source lesson IDs. Source numbers remain stable for attribution and cross-reference.

## Validation and tests

```bash
npm ci
npm test
npm run test:scripts
npm run validate:all
```

Chapter validation checks required chapter documents, lesson documents, numbered folder format, duplicate IDs, and unresolved local Markdown links. `npm test` lints the repository automation only; original examples are independently sourced and may use different styles. Validation does not claim that a lesson was understood, that source examples work on every runtime, or that unrun tests passed. Original examples may have their own package commands and external service requirements; inspect their retained `BOOK_README.md` before running them.

## Attribution and dependencies

The Packt MIT license remains in [LICENSE](LICENSE), with source boundaries described in [ATTRIBUTION.md](ATTRIBUTION.md). Do not apply a license to personal notes without a separate decision. Preserve original package versions and lockfiles; only change a dependency when a verified technical requirement calls for it.
