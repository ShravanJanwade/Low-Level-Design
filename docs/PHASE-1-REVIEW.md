# Phase 1 review: Foundation

Spec section 17 says to stop after each phase, summarize what was built and what changed from the
spec, and wait for review. This is that summary. Phase 2 has not been started.

## What was built

| Spec item (phase 1) | Where | State |
| --- | --- | --- |
| Project setup: Vite, React, TypeScript strict, React Router | `apps/web` | Done (React 19, React Router 8, TypeScript 7, Vite 8) |
| Tokens, fonts, both themes | `apps/web/src/styles/index.css`, `main.tsx` | Done. Every color is a CSS variable; Tailwind's default palette is removed. Barlow Semi Condensed and Atkinson Hyperlegible Next and Mono are self-hosted. Light, dark and match-system. |
| App shell and routing | `components/shell`, `App.tsx` | Done. All 14 routes from section 4, a sidebar on desktop with section-specific navigation, a bottom tab bar with More on phones, focus mode, and a ⌘K / Ctrl+K command palette (cmdk + MiniSearch). |
| Diagram engine: UML class, sequence, state | `components/diagram` | Done. A custom SVG engine on the blueprint panel. UML notation follows the section 10 table: compartments, stereotypes, visibility, static underlined, abstract italic, all six relationships, multiplicity, stages that animate in, a UML/Java member toggle, "Describe this diagram", and the legend link. Sequence diagrams have activation bars, numbered sync, async and return messages, and step playback. State diagrams have an interactive runner that explains rejected events. |
| Lesson renderer, callouts, glossary popovers, quiz, progress store | `components/lesson`, `components/quiz`, `store` | Done. All 15 lesson parts in order. The right rail has "On this page" with scrollspy and key terms. The curriculum nav is in the sidebar, and both become drawers on mobile. There is a reading-progress bar, dotted-underline term popovers, and hover linking from prose code to code lines and diagram nodes. The quiz supports single, multi, predict-the-output (answer key from CI), order and spot-the-lines. Zustand state is persisted to IndexedDB. |
| Java workspace | `components/workspace` | Done. Monaco is bundled locally with the code theme. The file tree is grouped by package, with Add class, interface, enum or record. There are editor tabs; Brief, UML and Notes panels; and Console, Tests, Design checks and Problems output tabs. The toolbar has Run, Run tests (Ctrl/Cmd+Enter), Submit, Format, Reset to starter, View solution with a diff, History, Export project (a Gradle zip) and an interview timer. Compile errors appear as squiggles, with plain-English help for 34 common javac errors (46 diagnostic codes, counting variants). Code autosaves and every run is snapshotted. VS Code or IntelliJ keybindings; snippets `psvm`, `sout` and `fori`. |
| Docker runner with tests and design checks | `apps/runner` (built by a parallel worker) | Done locally. Endpoints: `/run`, `/test`, `/submit`, `/format` and `/health` (contract in `apps/runner/API.md`). The time limit, memory flags, output, file-count and size caps, and repeat runs for concurrency tests all work. The Dockerfile and compose setup were not run (see below). |
| `java-content` project with CI | `java-content`, `.github/workflows/ci.yml` | Done. One Gradle build. `verifyContent` compiles every unit with `--release 17`, runs every test, checks that each starter fails and each solution passes, and captures every output. |
| Lessons 1.4 and 7.1 in full, with exercises and visualizers | `content/lessons`, `content/exercises`, `java-content` | Done. 7.1 follows the gold-standard lesson. Visualizers: object memory, HashMap buckets, Strategy swapping, plus sequence and state players. |

Pulled forward because phase 1 features needed them: the flashcard review queue (the lesson footer adds
cards to it), project export, a simple Home page, the settings page with progress export and import, a
starter glossary of 75 terms with its page, the UML legend, the javac errors page, the Strategy entry in
the Patterns catalog, and a Playground listing the seven visualizers.

## "Done when" checklist

| Criterion | Result |
| --- | --- |
| Both lessons meet the definition of done | `content/content.test.ts` checks section 18 for every lesson: the 15-part structure, diagrams, the example's captured output, line notes, 4–6 questions with a predict-the-output, 5–8 flashcards, 3 takeaways, glossary links, acronyms spelled out, paragraphs of four sentences or fewer, and banned words. It passes. |
| Both exercises compile, run and test through the runner | Verified in the browser against the live runner. Strategy: starter 0 of 3 → added `LoyaltyPricing` → Format → 3 of 3 and 4 of 4 design checks → Submit: 8 of 8 tests and 4 of 4 design checks, including "You added the feature without editing Checkout.java". A typo showed javac's error with plain-English help and a squiggle. The Point exercise was verified by the content verifier and by the worker's HTTP tests (16 of 16). |
| CI compiles all Java content | `npm run verify:java`: units 17 of 17, exercises 2 of 2 (starters fail 11 and 9 tests; solutions pass 16 of 16 and 11 of 11), snippets 3 of 3. Runner tests: 36 of 36. |
| Works at 375 px and 1440 px in both themes | Checked in the browser at both widths, light and dark: Home, both lessons, the workspace, Settings, Reference and Practice. Fixed along the way: card overflow at 375 px, diagram scaling, the header wrap, and the workspace title. |

Also checked: typecheck clean; Vitest 56 of 56 (Leitner scheduler, HashMap step logic, definition of
done); production build succeeds; no console errors on a fresh load.

## Changes from the spec

1. **Compile and test run in one child JVM.** The spec says "javac and the JUnit console launcher as child
   processes". Instead, the runner starts one child JVM per run that uses the javac API (`javax.tools`) and
   the JUnit Platform Launcher API. This gives javac's diagnostic codes (which drive the plain-English
   errors), `@DisplayName` and expected/actual values straight from the test framework, and repeated
   concurrency runs without 50 JVM starts. It is still a separate, killable process under the sandbox user.
2. **Docker networking uses a gateway.** The runner sits on an `internal: true` network with no internet.
   A small nginx gateway publishes port 8787 to the browser. The service runs as root with only the
   SETUID, SETGID and KILL capabilities, and starts learner code as an unprivileged `sandbox` user through
   `setpriv`. The image is read-only, `/tmp` is a tmpfs, and memory, CPUs and process count are capped.
3. **Memory per run** is set with JVM flags (256 MB heap plus metaspace and code-cache caps, about 512 MB),
   inside a 1 GB container.
4. **Content model extensions**, all marked "Extension" in `content/types.ts`:
   - steps are `{ title, md, diagram, callout? }` instead of a flat block list;
   - lessons gain `number`, `pain.hurts`, the example's captured output and notes, `beforeAfter.beforeChanged` and `afterChanged`, and `tryIt`;
   - questions gain ids and `distractorWhy`;
   - exercises gain `mainClass`, `testLessons`, `diagram`, `minutes` and `openFirst`;
   - UML classes gain `constants`, `typeParams` and `minWidth`; relations gain `fromSide` and `toSide`.
5. **Files touched** counts existing files that were edited, computed from the real snapshots; added
   files are listed separately. So 7.1's "after" adds two files (the rule and its test) and edits none,
   where the gold standard says "adds one new file". The meter shows 2 edited against 0 edited.
6. **The 7.1 exercise starter has no `LoyaltyPricing` stub.** The tests load it by name, so learners
   genuinely add the class, and the starter still compiles and fails.
7. **The formatter uses google-java-format's AOSP style** (4-space indent), to match every example in the
   app.
8. **Versions:** JUnit 6.1.3 (current stable) and ArchUnit 1.5.1. This machine has JDK 27, compiling with
   `--release 17`; Docker and CI use JDK 21.
9. **Unbuilt parts are labeled.** Learn lists the whole 106-lesson outline, with unbuilt lessons in grey.
   Problems says the bank arrives in phase 6. These labels go away as their phases land.

## Not verified here

- The Docker images, the compose file and the `setpriv` sandbox path: Docker is not installed on this
  machine. The CI `docker` job builds the images, smoke-tests the runner and checks that
  `sandboxUser` is `"sandbox"`.
- The CI workflow itself (it has not run on GitHub yet).
- Contrast was not measured with a tool. The colors are the spec's tokens, which the spec states meet WCAG AA.
- Not tested with a screen reader, in Safari, or in Firefox. Keyboard paths were spot-checked: palette, quiz, step players and tabs.

## Known limitations

- The UML router does not avoid obstacles. Layouts are placed on the grid by hand, which suits
  beginner diagrams of nine classes or fewer.
- The main bundle is 935 KB (284 KB gzipped) because all content is bundled. Monaco loads lazily.
  Phase 2 should load content per lesson.
- The decision-flowchart block renders as a simple question stepper. The full SVG flowchart belongs to
  lessons 1.10 and 7.13 (phases 2 and 4).

## Next: phase 2 (Java and objects)

All lessons in Modules 0–2, the placement quiz, onboarding and study plans, the full Home page, the
flashcards practice mode, the UML builder (React Flow), and project export polish.
