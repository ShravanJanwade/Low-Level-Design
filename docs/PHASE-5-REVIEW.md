# Phase 5 review: real code and concurrency

The spec's build plan (section 17) says to stop after each phase, summarize what was built and list
what changed from the spec. This is that summary for phase 5. Phase 6 has not been started.

Phase 5 asks for all lessons in Modules 8–9, the concurrency visualizers and repeated-run tests. It
is done when every lesson meets the definition of done (section 18) and the concurrency tests pass 50
of 50 runs. All 22 new lessons pass the definition of done, and every concurrency exercise's solution
passes its repeated tests 50 of 50 times, both in the verifier and through the runner service. That
makes 95 lessons in all.

## What was built

| Area | Where | Status |
| --- | --- | --- |
| Lessons | `content/lessons/` (95 files) | Done. Module 8 has all 7 lessons on structuring interview code, from 8.1 (layers) to 8.7 (testing and demoing). Module 9 has all 15 concurrency lessons, from 9.1 (why concurrency shows up) to 9.15 (testing concurrent code). Each passes the 16 definition-of-done checks. |
| Exercises | `content/exercises/`, `java-content/exercises/` (91) | Done. 22 new exercises, 13 of them concurrency exercises whose racing tests run 50 times. Every starter fails at least one test, and every solution passes its visible tests, hidden tests and design checks. |
| Concurrency visualizers | `components/visualizers/ThreadTimeline.tsx`, `timeline.ts`, `scene.ts` | Done: everything spec section 10 lists for concurrency. A new thread timeline gives each thread a column with time running down, plus a column per lock (who holds it) and per shared variable (every write). It draws the interleaving stepper (9.3) and the lock timelines (9.4, 9.6, 9.10), with blocked and waiting states. The scene player from phase 4 draws the thread pool (9.2), the compare-and-set retry (9.7), the producer–consumer belt (9.9) and the deadlock cycle (9.10). The Playground has a new Concurrency group with all six. |
| Repeated-run tests | `content/content.test.ts`, the runner, the verifier | The runner and verifier already repeated tagged tests. New tests require every concurrency exercise to run its tagged tests 50 times. A runner fix (below) makes learners' runs behave like the verifier's. |
| Startup index | `content/generated/flashcards.json`, `content/index.ts` | Flashcards moved out of the index the app loads at startup, as phase 4 recommended: at the split it fell from 296 KB to 195 KB (65 KB to 38 KB gzipped). With the 22 new lessons it is now 255 KB (50 KB gzipped), and startup JavaScript is 394 KB gzipped, where phase 4 ended despite 22 more lessons. Practice loads the cards when you review. |
| Java | `java-content/` | Done. 633 lesson units (151 new), 91 exercises and 111 predict-the-output snippets (23 new) compile with `javac --release 17`, run, and match the bundle the app shows. |
| Glossary | `content/glossary/terms/m8-a.ts` to `m9-d.ts` | 68 new terms, 494 in all. |
| Authoring guide | `docs/CONTENT-GUIDE.md` | New: thread timelines and the concurrency scenes (section 7), and a section on real code and concurrency (section 11), with the rules this phase learned. |

## Every lesson's meter

The meter counts existing files the lesson's change request edits, computed from the snapshots.

| Lesson | Before → after | Lesson | Before → after |
| --- | --- | --- | --- |
| 8.1 Layers | 3 → 0 | 9.5 Visibility and volatile | 4 → 2 |
| 8.2 Repositories | 4 → 1 | 9.6 Explicit locks | 4 → 1 |
| 8.3 The service layer | 4 → 2 | 9.7 Atomics and compare-and-set | 3 → 1 |
| 8.4 Error handling | 4 → 2 | 9.8 Concurrent collections | 4 → 1 |
| 8.5 Events | 3 → 1 | 9.9 Producer–consumer | 2 → 1 |
| 8.6 Extension points | 3 → 1 | 9.10 Deadlock | 3 → 1 |
| 8.7 Testing and demoing | 3 → 1 | 9.11 Coordination tools | 2 → 1 |
| 9.1 Why concurrency | 2 → 1 | 9.12 Thread-safe classes | 3 → 1 |
| 9.2 Threads and executors | 3 → 1 | 9.13 Optimistic vs. pessimistic | 3 → 0 |
| 9.3 Race conditions | 4 → 2 | 9.14 CompletableFuture | 2 → 1 |
| 9.4 synchronized | 4 → 2 | 9.15 Testing concurrent code | 2 → 1 |

## Fixes and changes to shared code

- **The runner now uses the normal JIT.** The runner's test JVM ran with `-XX:TieredStopAtLevel=1`
  (the quick C1 compiler only) since phase 1. That has two costs for Module 9:
  - The visibility bug in 9.5 needs the optimizing compiler, so the starter's "press Run and watch the
    worker never stop" didn't happen in the app. Its worker stopped every time under C1.
  - The verifier runs on a normal JVM, so the "starter fails 50 of 50" results were proven under
    different compilers than learners get.

  The flag is gone. The starter now hangs as the lesson says, and all 15 concurrency exercises were
  checked through the runner service (below).
- **No thread may outlive its run.** The 50 repeats share one Java process, and the Docker runner caps
  its container at 256 threads. 9.10's deadlocked starter stranded 2–5 threads per run, enough to
  reach the cap by run 50 and turn clean failures into crashes. Every concurrency exercise now shuts
  its executors down, uses daemon threads, and fails at once if an earlier run left threads stuck.
  9.10's starter now strands at most 5 threads in a whole session.
- **Flashcards load on demand** (above). Lesson status uses a card count from the index.
- **Playground demos prefer the lesson that owns each visual.** 9.3's interleaving stepper, not
  8.2's, even though 8.2 uses it too.
- **New tests:** timelines through `checkTimeline`, concurrency exercises at 50 runs with tagged
  tests, every named concurrency visual in a step of its own lesson, and `flashcards.json` kept in
  step with the lessons.
- The runner's API doc still named the unchanged-file check by its pre-phase-3 wording; fixed.
- The glossary's `layer` term no longer claims the alias "layered architecture", which is now a term
  of its own.

## Changes from the spec, and judgment calls

1. **Two players instead of one per visual.** The interleaving stepper and the lock timelines share
   the new thread timeline. The thread pool, compare-and-set retry, producer–consumer belt and
   deadlock cycle are presets for the phase 4 scene player.
2. **Time runs down the page.** The spec says "one lane per thread"; the timeline's lanes are columns
   with one row per step, like the two-column interleaving tables in textbooks. Left-to-right lanes
   couldn't fit readable action text such as `read count → 5`.
3. **Shared read locks appear as a reader count.** A lock column shows one owner, so 9.6 shows a read
   lock's holders as a "readers in" counter next to the write lock. 9.11 draws a semaphore's permits
   as lock columns, flagged as a simplification.
4. **When a bug can't fail on demand, a design check catches it.** A missing `volatile` (9.5) can't
   be made to fail on every run, so its starter fails three design checks every time, and its
   behavior tests pass against both versions. The brief says so.
5. **Tests that judge the learner's tests.** 8.7, 9.3 and 9.15 have the learner write tests. Each
   runs them through a nested JUnit launcher against a correct implementation (they must pass) and
   broken ones (they must catch them), as lesson 4.6 did.
6. **Making races fail every run.** A test that only starts threads together caught 9.3's `count++`
   race in just 4 of 50 runs, because the compiled loop finished before the next thread woke. The
   racing tests now spin at the start line and write a volatile after each sale, which catches it
   50 of 50. 9.7 and 9.8 pause one thread in the middle of an operation through an injected clock
   or a key's `hashCode()`, so any locking starter fails every run.
7. **9.10 detects the deadlock rather than waiting it out:** `ThreadMXBean.findDeadlockedThreads()`
   finds it within milliseconds. It needs the `java.management` module, which the runner's JVM has.
8. **Concurrent `Main` programs print the same thing every time.** 9.7's pain replays the race step
   by step on one thread, and other drivers join their threads before printing.
9. **9.13's improved version edits no file.** An optimistic seat board never holds a lock while
   someone edits, so "an abandoned edit must not block anyone" needs no change at all. The after
   version only adds a test that proves it.
10. **9.14 and 9.15 are katas, not repeated exercises.** Their checks are deterministic: 9.14 uses
    fake futures that finish, fail or never complete; 9.15 runs the learner's stress test against a
    correct counter and three broken ones that misbehave reliably. Repeating those nested runs 50
    times would only make them slow.
11. **8.2 checks thread-safe IDs with design checks**, not racing tests (an `AtomicLong` or a
    synchronized `nextId`, plus a `ConcurrentHashMap`), while deterministic tests catch the
    `size() + 1` bug. Module 9 does the racing.
12. **8.1's wrong-way dependency is a method call, not a constant.** javac copies a `static final`
    constant into the class that uses it, so ArchUnit can't see a dependency through one; quiz
    question `lay-q4` teaches exactly that.

## Checks run at the end of the phase

- `node tools/verify-content.mjs` from scratch: units 633/633, exercises 91/91, snippets 111/111,
  including every concurrency exercise's 50 repeats. Then `npm run content` and `npm run content:check`
  pass.
- `npm test`: 2573 tests in 11 files pass. Besides the definition of done for 95 lessons and 91
  exercises, they cover:
  - every scene and timeline, through `checkScene` and `checkTimeline`;
  - the 50-run rule and racing-test tags for concurrency exercises;
  - every named visual appearing in a step of its own lesson;
  - `flashcards.json`, and the timeline player's own unit tests.
- `npm run typecheck` is clean and `npm run build` succeeds. The runner's tests pass, 36 of 36, after
  the JIT change.
- Through the runner service, the way the workspace calls it, all 15 concurrency exercises:
  - Every solution passes all its tests, its repeated ones 50 of 50, in 2–7 seconds.
  - Every starter fails cleanly in 2–12 seconds, with no crash or timeout.
  - The 9.5 starter's Run shows the worker never stopping.
- In the browser:
  - All 95 lessons at 375 px, with no horizontal overflow and no stubs. Every Module 8–9 lesson draws
    at least two diagram panels.
  - A second pass over the 22 new lessons and the six concurrency visuals, hooking each page's console
    errors, found none.
  - All six concurrency visuals, stepped from the first step to the last at 375 px.
  - Closer looks at both timeline samples, 8.2's and 9.3's interleavings, 9.6's lock timeline, the
    thread pool, compare-and-set and deadlock scenes, 8.1's dependency graph and class diagram, and
    8.3's class diagram (one clipped arrow label fixed by spacing the cards).
  - Flashcard review with the deck loaded on demand.
- Not checked in this phase: the Docker images and the CI workflow (this folder isn't a git
  repository), so the 256-thread cap was reasoned about rather than observed; opening an exported
  project in IntelliJ; and a screen-reader pass.

## Known limitations and suggested next steps

- **A broken solution can still strand a few threads.** A thread deadlocked on `synchronized` inside
  learner code can't be interrupted. The guards stop each later run from adding more, but they can't
  reclaim those threads, so a run can carry two or three of them.
- The workspace chunk is still 4 MB (1 MB gzipped), almost all Monaco.
- The class diagram renderer still has no self-associations.
- The Docker image and CI weren't run in this folder, so the 256-thread cap was reasoned about, not
  observed. The runner service was exercised locally, without that cap.

## Next: phase 6

Per section 17: Module 10 (the interview playbook), the problem page with "Ask the interviewer" and
parts, mock interview mode, and the problem bank: the ten flagship problems in full, then the other
36. Done when every problem meets its definition of done.
