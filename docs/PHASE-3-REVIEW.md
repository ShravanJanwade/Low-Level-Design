# Phase 3 review: principles and clean code

The spec's build plan (section 17) says to stop after each phase, summarize what was built and list
what changed from the spec. This is that summary for phase 3. Phase 4 has not been started.

Phase 3 asks for all lessons in Modules 3–4, with the change-impact meter. It is done when every
lesson meets the definition of done (section 18). All 18 lessons of Modules 3 and 4 now pass it.
That makes 47 lessons in all: Modules 0–4, plus lesson 7.1 from phase 1.

## What was built

| Area | Where | Status |
| --- | --- | --- |
| Lessons | `content/lessons/` (47 files) | Done. Module 3 has all 12 principle lessons, from 3.1 (Single Responsibility) to 3.12 (minimizing mutability). Module 4 has all 6 clean-code lessons, from 4.1 (names that explain) to 4.6 (testing your design). Each passes the 16 definition-of-done checks in `content/content.test.ts`. |
| Exercises | `content/exercises/`, `java-content/exercises/` (45) | Done. 18 new exercises: 14 refactorings, 2 extensions (3.2 adds a meal deal without editing any existing class; 3.8 plugs in a second announcer), and 2 katas (3.11 adds invariant checks, 4.6 writes the tests). Every starter fails at least one test. Every solution passes its visible tests, hidden tests and design checks. |
| Change-impact meter | `components/lesson/ChangeImpact.tsx`, `lib/diff.ts` | Done, on all 18 lessons. Before and after applies one change request to both versions. Two big numbers count the existing files each version had to edit, and a row of chips shows every file of each version: edited, deleted, added or untouched, with lines added and removed, and tests marked. Picking a chip shows that file's diff. The numbers come from the real snapshots (`compareSnapshots`), never typed by hand, and the full refactor diff stays in its own tab. |
| Java | `java-content/` | Done. 308 lesson units (113 new), 45 exercises and 61 predict-the-output snippets (18 new) compile with `javac --release 17`, run, and match the bundle the app shows. |
| Glossary | `content/glossary/terms/m3-*.ts`, `m4-*.ts` | 64 new terms, 354 in all, each 25 words or fewer, with unique ids and names. |
| Per-lesson loading | `content/meta-build.ts`, `tools/content-meta.mjs`, `content/java-chunks.ts`, `content/index.ts` | Done first, as phase 2 recommended. A small generated index (`content/generated/content-meta.json`: titles, minutes, flashcards, quiz references, and the Java each lesson needs) loads up front. Each lesson, exercise, drill and pattern loads when it opens, after its own Java chunk. Startup JavaScript fell from a 2.84 MB main script (667 KB gzipped) to 1.14 MB (347 KB gzipped), while the content grew from 29 lessons to 47. A lesson adds about 20–30 KB plus its Java. Most pages load lazily too. |
| Rename and delete in the workspace | `components/workspace/FileTree.tsx`, `draft.ts`, `Workspace.tsx` | Done (an extension). Every source file in an exercise has Rename (pick a package and a name) and Delete, each behind a dialog. Rename moves the file, rewrites its `package` line and renames the type everywhere inside that file. Other files keep the old name until the learner changes them, and the compiler points at each one. Reset to starter brings every starter file back. Lesson 4.1 uses Rename. |
| Authoring guide | `docs/CONTENT-GUIDE.md` | Updated with the meter, the generated index (run `npm run content` after any lesson edit), rename-based exercises, `reverseField`, guard choices, and the pitfalls found in this phase. |

## The meter, lesson by lesson

The counts are existing files the change request edited or deleted, computed from the snapshots.
Tests count, because a change that forces a test edit has touched that test.

| Lesson | Title | Before | After |
| --- | --- | --- | --- |
| 3.1 | Single Responsibility Principle | 4 | 2 |
| 3.2 | Open/Closed Principle | 4 | 0 (+2 added) |
| 3.3 | Liskov Substitution Principle | 3 (+1 added) | 0 (+2 added) |
| 3.4 | Interface Segregation Principle | 6 | 4 |
| 3.5 | Dependency Inversion Principle | 3 (+1 added) | 0 (+2 added) |
| 3.6 | Dependency injection by hand | 3 | 1 |
| 3.7 | Composition over inheritance | 4 | 2 |
| 3.8 | Program to an interface | 3 (+3 added) | 0 (+2 added) |
| 3.9 | Encapsulate what varies | 3 (+1 added) | 0 (+2 added) |
| 3.10 | DRY, KISS and YAGNI | 3 (+1 added) | 1 (+1 added) |
| 3.11 | Design by contract, failing fast | 3 (+1 added) | 1 (+1 added) |
| 3.12 | Minimizing mutability | 3 (+1 added) | 1 (+1 added) |
| 4.1 | Names that explain | 4 | 2 |
| 4.2 | Small methods and guard clauses | 3 | 2 |
| 4.3 | Code smells to recognize | 4 | 2 |
| 4.4 | Replacing conditionals with polymorphism | 4 | 1 (+2 added) |
| 4.5 | Refactoring safely | 3 | 2 |
| 4.6 | Testing your design | 4 (+1 added) | 1 (+3 added) |

## Fixes and changes to shared code

- **Phase 2's three known limitations are resolved.**
  - Bundle size: see per-lesson loading above.
  - State-machine guards were labels only. Now, when an event's transitions have guards, the runner
    asks which guard holds, or "none of them", which rejects the event and keeps the state. Lesson
    2.7's guards work for real.
  - A two-way association lit up from one side only. `reverseField` now links the field in the other
    class too (lesson 2.4).
- **Captured output no longer depends on the machine.** The verifier and the runner's child JVM both
  pin the locale to en-US and the time zone to UTC. "What CI captured" now matches what a learner
  sees anywhere.
- **Quiz question ids are unique across all lessons.** Lessons 1.1 and 1.10 both used `co-q1` to
  `co-q5`, which clashed in Practice's mixed quiz. They are renamed, and a test now covers every
  lesson and the placement quiz.
- **Quick checks follow the quiz rules.** The tests now check every option's explanation,
  predict-the-output answers, and spot-the-lines answers (inside the file, with a reason per line).
- **Unchanged-file checks read neutrally.** The check was worded for Open/Closed ("you added the
  feature without editing X"). It now reads "X stays exactly as it was", so any exercise can protect a
  file. A new test makes sure each exercise passes on the files its `exercise.json` lists. That test
  found 4.6 dropping them, and 4.6 now protects its two seam files.
- **Diffs on phones show a legend** (− Before, + Before, with the change) instead of the clumsy
  "Before to Before, with the change".
- The metadata generator uses its own Vite cache. Sharing the dev server's cache had caused "Outdated
  Optimize Dep" errors in the running app.
- Renaming or deleting a file disposes its editor model, so a reopened name never shows stale text.

## Changes from the spec, and judgment calls

1. **Module 4 lessons have the meter too.** The spec asks for it on principle lessons. Every standard
   lesson already has the four snapshots, so all 18 lessons show it.
2. **Not every improved version reaches zero, and the numbers say so.** Some changes really do land
   in one place in a good design:
   - 3.4: a new capability for one client;
   - 3.6: the composition root;
   - 3.7: price assertions change in both designs;
   - 3.10–3.12: the one class that owns the rule;
   - 4.4: the one switch kept in the factory that turns text into objects.

   Module 4's refactorings make a change local rather than free. Each lesson's summary under the
   meter names the files the change edits and says why.
3. **3.5 and 3.8 leave `Main` out of their snapshots.** In both, a new test file wires in the new
   class, and the lesson explains that the choice is made where objects are created. Including `Main`
   would add the one edit that wires the class into the running app.
4. **4.1 renames through the workspace.** The writer first had learners copy the class and empty the
   old file, because the workspace couldn't rename. I added Rename and Delete instead, and the brief
   and first hint now use them. Rename rewrites only the renamed file on purpose: finding the other
   uses is part of the exercise.
5. **4.2 and 4.3 check the bytecode.** Nesting depth and method length are read from the compiled
   class with `javap`, through `java.util.spi.ToolProvider`, so `&&` and `||` don't count as nesting.
   This needs a full JDK in the runner, which the Docker image (`eclipse-temurin:21-jdk`) and the local
   setup both have.
6. **4.6 grades the learner's tests.**
   - A nested JUnit launcher runs the learner's tests against the real calculator, where every test
     must pass.
   - Then it runs them against five broken calculators, and each one must make a test fail.
   - Every test must first pass against a reference copy of the rules, so a test that always fails
     can't "catch" anything.
   - `ParkingFees` holds a static, swappable calculator source. That deliberately breaks the "no
     static mutable state" style rule, because it is the only seam that survives learner edits.
     `unchangedFiles` protects it and the real calculator.
7. **3.6 reads the real clock where that is the problem.** Its pain and snapshot code read the
   system clock, which is what the lesson fixes. So those `Main`s print only the item name, which
   never varies. The example, whose output the lesson shows, uses fixed clocks.
8. **Content model extensions:** `reverseField` on relations, guard choices in state diagrams, and
   `unchangedFiles` for seams as well as Open/Closed checks. Rename and Delete in the workspace go
   beyond the spec's workspace section.

## Checks run at the end of the phase

- `node tools/verify-content.mjs` from scratch, with the locale and time zone pinned: units 308/308,
  exercises 45/45, snippets 61/61. After the 4.6 change, that exercise was re-verified: the starter
  fails 5 tests and the solution passes 10 of 10. `npm run content` and `npm run content:check` pass.
- `npm test`: 1148 tests in 9 files pass. Besides the definition of done for 47 lessons and 45
  exercises, they check:
  - the generated index against every lesson and exercise;
  - that each lesson loads only its own Java;
  - unique quiz ids and the quick-check rules;
  - each exercise's unchanged files;
  - the rename helper and line counts for the meter.
- `npm run typecheck` is clean and `npm run build` succeeds. The runner's tests pass, 36 of 36.
- In the browser:
  - All 47 lessons at 375 px, with no horizontal overflow, no console errors and no stubs.
  - The meter on 3.2 and 4.3 at 375 px, including picking a file to see its diff.
  - The 4.3 spot-the-lines checks.
  - Workspace rename, delete and reset, surviving a reload.
  - With the runner: after renaming `GcData` in 4.1, the compiler flags `Main`. Editing a protected
    file in 4.6 fails its check with the new message.
- Not checked in this phase: the Docker images and the CI workflow (this folder isn't a git
  repository), the `javap` checks inside the Docker image (run only on the local JDK), opening an
  exported project in IntelliJ, and a screen-reader pass.

## Known limitations and suggested next steps

- **The workspace chunk is 4 MB (1 MB gzipped)**, almost all Monaco with every editor feature
  registered (`monaco-editor/features/register.all`). It loads only when a workspace opens, but
  registering just the features a Java editor needs should shrink it a lot. The build prints a
  large-chunk warning for it.
- **Two shared modules still load at startup:** the glossary (201 KB) and the javac error
  explanations (168 KB). Lesson prose and run output import them directly. Loading both on first use
  would cut startup JavaScript by about a third.
- **The generated index grows with every lesson.** It is 182 KB now (41 KB gzipped). If it keeps
  growing, flashcards can move to their own file.
- **Rename works inside one file only.** That suits 4.1, but there is no project-wide "rename
  symbol".
- In this environment Vite's dev server still sometimes misses lesson files created after it
  started. Restart `npm run dev` after adding lessons; production builds are unaffected.

## Next: phase 4

Per section 17: all lessons in Modules 5–7, the Patterns catalog and every pattern animation, done
when every lesson meets the definition of done. Lesson 7.1 (Strategy) and its animation already exist
from phase 1.
