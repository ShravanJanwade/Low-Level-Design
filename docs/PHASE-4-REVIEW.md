# Phase 4 review: patterns

The spec's build plan (section 17) says to stop after each phase, summarize what was built and list
what changed from the spec. This is that summary for phase 4. Phase 5 has not been started.

Phase 4 asks for all lessons in Modules 5–7, the Patterns catalog and every pattern animation. It is
done when every lesson meets the definition of done (section 18). All 26 new lessons pass it: 5.1–5.7,
6.1–6.7 and 7.2–7.13 (lesson 7.1, Strategy, came from phase 1). That makes 73 lessons in all.

## What was built

| Area | Where | Status |
| --- | --- | --- |
| Lessons | `content/lessons/` (73 files) | Done. Module 5 has all 7 creational lessons, from 5.1 (what design patterns are) to 5.7 (Object Pool). Module 6 has all 7 structural lessons, from Adapter to Flyweight. Module 7 adds 12 behavioral lessons, from 7.2 (Observer) to 7.13 (choosing the right pattern). Every pattern lesson shows the pattern's UML structure, a runtime animation, a minimal Java implementation, real JDK examples and when not to use it, and passes the 16 definition-of-done checks. |
| Exercises | `content/exercises/`, `java-content/exercises/` (69) | Done. 24 new exercises, including two concurrency exercises (5.2 and 5.7) whose tagged tests run 50 times. Every starter fails at least one test, and every solution passes its visible tests, hidden tests and design checks. Lessons 5.1 and 7.13 have a quiz in place of a Java exercise, as their spec rows say (see the changes below). |
| Pattern animations | `components/visualizers/PatternScene.tsx`, `scene.ts` | Done: all 16 animations spec section 10 names, besides Strategy's from phase 1. One data-driven player draws them all. A lesson describes its objects as cards, frames, lanes, pointers and references, and each step moves signal dots, changes text and shows badges. A validator (`checkScene`) runs on every scene in the content tests and rejects anything that would draw badly. The Playground lists all 17 pattern animations, plus "Objects at work", the same player for lessons with no named animation. |
| Patterns catalog | `content/patterns/` (26), `content/pattern-catalog.ts`, `pages/PatternsPages.tsx` | Done: all 26 patterns. The index groups them by family and loads nothing but the metadata. Each entry gives the intent in one sentence, the analogy, the UML structure, the lesson's animation under "At run time", a minimal skeleton, when to use it and when not, JDK examples, linked look-alikes, and links into the problem bank. Tests check every entry against the master list, require look-alikes to name catalog patterns, and require every bank problem whose concepts name the pattern. |
| Java | `java-content/` | Done. 482 lesson units (174 new), 69 exercises and 88 predict-the-output snippets (27 new) compile with `javac --release 17`, run, and match the bundle the app shows. |
| Glossary | `content/glossary/terms/m5-a.ts` to `m7-b.ts` | 72 new terms, 426 in all, each 25 words or fewer, with unique ids and names. |
| Decision trees | `content/decisions/which-pattern.ts` | The "Which pattern?" flowchart for 7.13, at the guide's limit of eight leaves. 5.1, 5.3, 6.3 and 7.6 add smaller trees of their own. |
| Authoring guide | `docs/CONTENT-GUIDE.md` | New: pattern scenes (section 7) and pattern lessons and the catalog (section 10). |

## Every pattern lesson's animation and meter

The meter counts existing files the lesson's change request edits, computed from the snapshots.

| Lesson | Runtime animation | Files edited, before → after |
| --- | --- | --- |
| 5.1 What design patterns are | Sequence diagram, two decision trees | 3 → 2 |
| 5.2 Singleton | `singleton-race`: two thread lanes, the unguarded race, then `synchronized` | 5 → 0 |
| 5.3 Factory Method | Sequence diagram | 2 → 0 |
| 5.4 Abstract Factory | Sequence diagram | 2 → 0 |
| 5.5 Builder | `builder-assembly` | 4 → 2 |
| 5.6 Prototype | Object memory (shallow, then deep copy), sequence diagram | 4 → 2 |
| 5.7 Object Pool | Objects at work (lease and return), sequence, state diagram of the permits | 4 → 2 |
| 6.1 Adapter | `adapter-convert`: the value is translated hop by hop | 3 → 0 |
| 6.2 Decorator | `decorator-layers`: nested layers, the price adding up on the way out | 3 → 0 |
| 6.3 Facade | Sequence diagram (10 messages), decision tree | 4 → 2 |
| 6.4 Proxy | `proxy-cache`: a miss goes through, a hit comes straight back | 4 → 2 |
| 6.5 Composite | `composite-recursion` | 3 → 0 |
| 6.6 Bridge | Sequence diagram | 4 → 2 |
| 6.7 Flyweight | `flyweight-sharing`, object memory of the `Integer.valueOf` cache | 5 → 3 |
| 7.2 Observer | `observer-broadcast`, with the forgotten listener as a ghost | 2 → 0 |
| 7.3 Command | `command-undo`: queue, undo and redo stacks, a macro | 2 → 0 |
| 7.4 State | `state-transitions` | 3 → 2 |
| 7.5 Template Method | `template-skeleton` | 4 → 2 |
| 7.6 Chain of Responsibility | `chain-pass` | 3 → 1 |
| 7.7 Iterator | `iterator-cursor` | 4 → 2 |
| 7.8 Mediator | `mediator-hub` | 4 → 2 |
| 7.9 Memento | `memento-timeline` | 3 → 2 |
| 7.10 Visitor | `visitor-dispatch`: `accept`, then the matching `visit` | 4 → 0 |
| 7.11 Specification and Interpreter | Objects at work: a parsed rule tree checking two products | 2 → 0 |
| 7.12 Null Object and Optional | Sequence diagram | 3 → 2 |
| 7.13 Choosing the right pattern | Objects at work (Decorator, Proxy and Adapter side by side), the decision flowchart | 4 → 0 |

## Fixes and changes to shared code

- **The scene player and its validator** (above). Looking at the first finished scenes found one
  flaw: a signal's label could land on a frame's own label. Labels now avoid cards, badges, other
  labels and frame labels, and the validator rejects a badge that covers a frame label.
- **`exerciseId` may be `null`**, for the two quiz lessons.
- **`npm run content` is safe to run in parallel.** Six writers ran it at once and hit two failures:
  a rename refused on Windows while another process had the file open, and two runs deleting the
  same stale file. Renames now retry, deletes tolerate a missing file, and each run gets its own Vite
  cache.
- **New tests:** every exercise passes its repeated-run setting on to the workspace (the same trap as
  phase 3's unchanged files); every catalog pattern has an entry; every named animation appears in a
  step of its lesson; the two quiz lessons have at least five quiz questions in Try it. The check that
  every test has a plain-English `@DisplayName` now accepts escaped quotes inside the name.
- The Patterns sidebar groups entries by family, and every list shows patterns in catalog order.
- **Diagram controls fit on phones.** The row of stage tabs and buttons under a staged class diagram
  could not shrink, so on a phone it pushed the page about 200 px sideways. Lessons never show that
  row, but 23 of the 26 pattern pages did. The row now wraps. Its caption also no longer shrinks to
  one word per line beside the buttons in a narrow column. Both bugs dated from phase 1.

## Changes from the spec, and judgment calls

1. **5.1 and 7.13 have quizzes, not Java exercises.** Spec section 18 asks every lesson for a Java
   exercise, but section 6 gives these two "Match problems to pattern families (quiz)" and "Scenario
   quiz: pick a pattern and justify it". I followed section 6: each has six scenario questions in
   Try it, every option explained, and the tests enforce at least five.
2. **One player for every animation**, rather than a component per pattern. Strategy's keeps its
   phase 1 component. Lessons with no named animation use a sequence or state diagram, object memory,
   or the same player under "Objects at work".
3. **Singleton's concurrency test.**
   - The runner repeats tests inside one Java process, so static state survives from run to run.
     Each test resets the singleton's static field by reflection before it runs. The lesson names
     this as the testing cost of a singleton.
   - The constructor pauses 50 ms (standing in for loading saved data) to widen the race, and the
     threads start together on a latch.
   - The starter fails 50 runs of 50. The solution (the holder idiom) passes 50 of 50, and so do a
     synchronized method, double-checked locking, eager creation and an enum.
4. **Object Pool's tests don't rely on luck.** They wait until every thread either holds a reader or
   is parked inside `lease()`, so the starter fails 50 runs of 50. A hidden stress test catches
   near-misses (it failed 49 of 50 runs on the starter).
5. **Examples and exercises differ**, so an exercise can't be copied from the lesson: 6.3 teaches a
   `CoffeeMachine` facade and asks for a `CheckoutFacade`; 6.5 teaches catering boxes and asks for
   the menu; 6.6 teaches reports by format and asks for notifications by channel.
6. **Honest meter numbers.** Flyweight's payoff is memory, which a file count can't show, so its
   change adds shared data (5 → 3). State's change still edits one state class (3 → 2).
7. **JDK examples where the JDK has no textbook case:** State points at state machines
   (`Thread.State`, `ThreadPoolExecutor`) and says so; Mediator uses `ButtonGroup` (in the
   `java.desktop` module); Chain of Responsibility mentions servlet filters only in Go deeper, labeled
   as a library.
8. **Chain of Responsibility draws `next` as a field.** The class diagram renderer can't draw a class
   pointing to itself; an attribute typed as the class is valid UML for the same thing.
9. **Problems for patterns no bank problem names:** Template Method lists Coffee machine, Snake and
   ladder and Chess; Prototype lists Meeting room scheduler.
10. **The "Which pattern?" tree** folds Abstract Factory into the Factory Method leaf to stay within
    eight leaves; a table in 7.13 covers the three creational look-alikes fully.
11. **Glossary terms beyond the assignments:** 5.2 defined `race-condition`, `synchronized-keyword`
    and `volatile-keyword`, and 7.5 defined `hollywood-principle`. Module 9 should link them rather
    than define them again.
12. **Content model extensions:** `PatternScenePreset` and the animation ids, `exerciseId: null`, and
    `content/pattern-catalog.ts`. All are marked in `content/types.ts` or documented in the guide.

## Checks run at the end of the phase

- `node tools/verify-content.mjs` from scratch: units 482/482, exercises 69/69, snippets 88/88,
  including both concurrency exercises at 50 runs. Then `npm run content` and `npm run content:check`
  pass.
- `npm test`: 1945 tests in 10 files pass. Besides the definition of done for 73 lessons and 69
  exercises, they cover:
  - every pattern scene, through `checkScene`;
  - every catalog entry, and that the catalog is complete;
  - every named animation appearing in its lesson;
  - the quiz-lesson rule and the repeated-run settings;
  - the scene player's own unit tests.
- `npm run typecheck` is clean and `npm run build` succeeds. The runner didn't change in this phase;
  its 36 tests passed at the end of phase 3.
- In the browser:
  - All 73 lessons at 375 px, with no horizontal overflow, no console errors and no stubs. Every
    Module 5–7 lesson draws at least two diagram panels.
  - The catalog index and all 26 pattern pages at 375 px, each with its "At run time" animation,
    linked look-alikes and links into the problem bank. This found the controls-row overflow listed
    above, now fixed.
  - All 18 pattern animations in the Playground, each stepped from the first step to the last.
  - Closer looks at the Decorator, Builder, State and Memento scenes and the sample scene.
- Not checked in this phase: the Docker images and the CI workflow (this folder isn't a git
  repository), the concurrency exercises through the runner service (the verifier ran their 50
  repeats on the local JDK), opening an exported project in IntelliJ, and a screen-reader pass.

## Known limitations and suggested next steps

- **The up-front index keeps growing.** `content-meta.json` is 296 KB (65 KB gzipped) with 73
  lessons, up from 182 KB, and startup JavaScript is 1.31 MB (393 KB gzipped), up from 1.14 MB.
  Phase 5 adds 22 more lessons. Moving flashcards and quiz references into a file that loads on
  first use should come first in phase 5.
- The workspace chunk is still 4 MB (1 MB gzipped), almost all Monaco with every editor feature.
- The class diagram renderer has no self-associations (see judgment call 8).
- A signal into a nested frame travels only a short way (Decorator's layers), so that animation
  tells its story mostly through focus and badges.

## Next: phase 5

Per section 17: all lessons in Modules 8–9, the concurrency visualizers and repeated-run tests, done
when every lesson meets the definition of done and the concurrency tests pass 50 of 50 runs.
