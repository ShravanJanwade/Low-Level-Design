# Content guide: writing Blueprint LLD lessons and problems

This is the working manual for anyone (person or agent) writing lessons or problems. Read it fully
before writing. The product spec is `Blueprint LLD — Build Prompt for a Low-Level Design Learning App in Java.md`
at the repo root; sections 2, 3, 5, 6, 9, 13, 16 and 18 apply to every lesson, and problems follow
spec section 7 and section 13 of this guide.

## 1. Copy the gold standard

- `content/lessons/strategy.ts` (lesson 7.1) and `content/lessons/equals-hashcode.ts` (lesson 1.4) are
  the reference lessons: depth, voice, structure. Match them.
- Their Java lives in `java-content/lessons/lesson-7-1-strategy/` and `lesson-1-4-equals-hashcode/`;
  their exercises in `java-content/exercises/strategy-loyalty-pricing/` and `equals-hashcode-point/`
  with metadata in `content/exercises/*.ts`.
- Types are in `content/types.ts`. Standard lessons are `StandardLesson`; Modules 0 and 10 use
  `WorkedLesson` (see section 9).

## 2. Files you create (and the only files you touch)

| What | Where | Notes |
| --- | --- | --- |
| Lesson | `content/lessons/<lesson-id>.ts` | `export default` the lesson. `<lesson-id>` is the id in `content/curriculum.ts`. Files are discovered automatically. |
| Exercise metadata | `content/exercises/<exercise-id>.ts` | `export default` the `Exercise`; build it from `exerciseBundle('<exercise-id>')` like the existing ones. |
| Lesson Java | `java-content/lessons/lesson-<a>-<b>-<slug>/<unit>/...` | One folder per unit, e.g. `lesson-1-6-inheritance/pain/dailygrind/menu/Drink.java`. |
| Exercise Java | `java-content/exercises/<exercise-id>/{starter,solution,test-visible,test-hidden,design-checks}/` plus `exercise.json` | |
| Quiz snippets | `java-content/snippets/<lesson-id>-<name>/Main.java` | Default package, one `Main`, deterministic output. |
| New glossary terms | `content/glossary/terms/<your-file>.ts` | Only the file named in your brief. Reuse existing terms first. |
| Pattern catalog entry | `content/patterns/<pattern-id>.ts` | Modules 5–7. `export default` a `PatternEntry`; see section 10. |
| Problem | `content/problems/bank/<problem-id>.ts` | Phase 6. `export default` a `Problem`; `<problem-id>` is the id in `content/problems/outline.ts`. See section 13. |
| Problem Java | `java-content/problems/<problem-id>/{p1,p2,p3}/` (exercise folders) and `ext-<slug>/` (units) | See section 13. |

Generated files you never edit by hand: `content/generated/java/`, `content/generated/content-meta.json`
and `content/generated/flashcards.json` (all written by `npm run content`).

Do **not** edit shared files: `content/types.ts`, `content/index.ts`, `content/pattern-catalog.ts`, `content/glossary/index.ts`,
existing files in `content/glossary/terms/`, `content/content.test.ts`, the shared files in
`content/problems/` (`outline.ts`, `helpers.ts`, `rubric.ts`, `framework.ts`, `roundStyles.ts`),
`content/patterns/`, anything in `apps/`, `tools/`, or another worker's lessons and problems. If you need a type, a component or a visualizer that does not exist,
finish everything else and report exactly what you need.

## 3. Workflow

1. Write the Java units, the exercise and the snippets.
2. Verify them (runs javac `--release 17`, every test, starter-must-fail, solution-must-pass, and
   captures every `Main`'s output):
   `node tools/verify-content.mjs lesson-1-6` (any substring of the ids; run it per prefix you used,
   e.g. once for `lesson-1-6`, once for the exercise id, once for your snippet prefix).
   It must end with "All content verified".
3. Rebuild the bundle: `npm run content` (merges every partial verification; safe to run in parallel).
   It writes the Java pieces and `content/generated/content-meta.json`, the small index the app loads up
   front. **Run it again after any edit to a lesson, exercise or drill file**, not only after Java
   changes: the "content metadata" test fails until the index matches your lesson.
4. Write the lesson and exercise TypeScript. Java code is never pasted into TypeScript: always pull it
   from the bundle with `unitFiles`, `unitFile`, `unitOutput`, `snippet`, `exerciseBundle`
   (`content/java.ts`). A missing unit shows up in the "java bundle" test.
   The app loads each lesson and its Java only when the lesson opens, so a lesson file must not
   import app code. It may import another content module (the generator records the extra Java), but
   prefer self-contained lessons.
5. Typecheck your files: `cd apps/web && npx tsc --noEmit -p tsconfig.json` (ignore errors in files
   that are not yours; other workers are mid-edit).
6. Run the definition-of-done tests for your lesson and exercise only:
   `cd apps/web && npx vitest run content -t "lesson 1.6"` and `npx vitest run content -t "exercise <id>"`.
7. Fix and repeat until both are green. Re-verify (step 2) after any Java change, then `npm run content`.

## 4. Definition of done (what `content/content.test.ts` enforces, plus what it cannot)

Every standard lesson:

- 15 parts in order: header, analogy, pain (working but messy Daily Grind code + change request +
  `hurts`), 3–6 steps each with one diagram block (at least one `uml`/`umlCode` and at least one runtime
  animation: `sequence`, `state` or `visualizer`), the example (complete, runs, has a `Main`, line notes
  on real non-blank lines), before/after (four snapshots; the improved design must edit fewer existing
  files than the messy one), try it (exercise + visualizer/drills), when to use / avoid / costs /
  alternatives, real JDK examples, interview (when to mention, say-it-like-this, exactly 3 follow-ups
  with model answers, red flags), 3–5 mistakes, 4–6 quiz questions with at least one predict-the-output
  and every option explained, exactly 3 takeaways, go deeper (variations, thread-safety notes, the
  modern-Java alternative, and the classic form of any modern feature used), 5–8 flashcards.
- 10–15 minutes, 2–3 outcomes, prerequisites and related ids from the outline.
- Every `[[glossary term]]` resolves; every acronym in the test's list is spelled out somewhere in the
  lesson ("Java Virtual Machine (JVM)"); no paragraph over four sentences; none of the banned words
  ("delve", "robust", "leverage", "seamless", "cutting-edge", "it's important to note", "in conclusion",
  hype phrases, "todo", "coming soon").
- Not machine-checked, still required: technically accurate; only real, verifiable JDK or library
  examples; simplifications flagged with a `simplification` callout; Daily Grind story where natural.

Every exercise: starter compiles and fails at least one test; solution passes every visible, hidden
and design test; three hints; solution notes; every `@Test` followed by a plain-English
`@DisplayName("...")` on the next line.

## 5. Writing style (spec section 13)

- A friendly senior engineer pairing at a whiteboard: second person, direct, calm, a little warm.
  Grade 8–10 reading level. Short sentences; at most four per paragraph; one idea per paragraph.
- Intuition before terminology; pain before the fix. Define every term on first use with a glossary
  link: `[[encapsulation]]`, or `[[getter-setter|setters]]` to show different text.
- Sentence case everywhere. No emoji, no exclamation marks, no middle-dot lists, no hype.
- Quiz explanations: 1–2 sentences per option that explain the reasoning, not just "correct".
- The supported Markdown is small: paragraphs (blank line between), `- ` lists, `1. ` lists,
  `**bold**`, `*italic*`, `` `code` ``, `[text](/learn/m1/encapsulation)`, `[[term]]`, `[[term|text]]`.
  No headings, no HTML, no tables in Markdown (use a `table` block).
- Inline code that looks like an identifier (`Checkout`, `totalCents()`) is hover-linked to code lines
  and diagram nodes with the same name, so name things consistently between prose, code and diagrams.

## 6. Java style (spec section 13)

- Java 17 (`--release 17`), no preview features; Java 21 only inside a labeled note. Solutions use only
  the JDK; tests use JUnit Jupiter (6.x) and ArchUnit 1.5. Code that needs Java 21 (for example switch
  pattern matching) goes in a unit or snippet folder whose name ends in `-java21`
  (`lesson-1-13-sealed/deeper-switch-java21/`); the verifier compiles exactly those with `--release 21`.
  Show such code only inside a `javaNote` callout or a Go deeper panel that says it needs Java 21.
- One public top-level type per file. A package per lesson under `dailygrind`, e.g.
  `dailygrind.accounts`, split into `model`/`service`/`repository`/`strategy`/`exception` only when the
  lesson is about structure.
- `private final` fields by default; constructor injection; validate with
  `Objects.requireNonNull(x, "x")`; records for values validated in compact constructors; enums for
  closed sets; money as `long` cents; inject `java.time.Clock` and seeded `Random`; `Optional` for
  lookups that may find nothing; unchecked domain exceptions for rule violations; no static mutable state.
- Short methods (about 20 lines), guard clauses, no magic numbers, a one-line Javadoc on every class.
  4-space indentation (google-java-format AOSP style, which the Format button uses).
- Every runnable unit has a `Main` whose printed output tells the story (it is captured and shown).
- Tests: `@DisplayName` in plain English, arrange–act–assert, one behavior per test.
- Starters: compile; unimplemented methods `throw new UnsupportedOperationException("Say what to do")`;
  fail at least one test. If the learner must *create* a class, the tests load it by name with a helpful
  `fail("Create a class named ... in package ...")` (see `LoyaltyPricingTest.loyaltyPricing()`), so the
  starter still compiles.
- Refactoring exercises may ask the learner to rename, move or delete a class. The workspace file tree
  has Rename (it renames the file, rewrites its `package` line, and replaces every whole-word use of
  the type inside that file) and Delete for every source file. Other files keep the old name until the
  learner changes them, so the brief must say which files still need updating. A design check can
  then require that the old class is gone (see `naming-rename-gift-card`).
- Design checks (`design-checks/`): reflection or ArchUnit tests with names such as "Point overrides
  equals(Object)" or "Checkout depends on the PricingStrategy interface, not on concrete pricing classes".
  For Open/Closed exercises, list files that must stay identical in `exercise.json` `unchangedFiles`.
- Predict-the-output snippets must print the same thing on every run: no identity hash codes, no
  `HashMap`/`HashSet` iteration order (unless the order is guaranteed), no timing, no threads racing.

## 7. Blocks and visualizers

Diagram coordinates are grid units of 8 px. Keep beginner diagrams to nine classes or fewer.

- `uml`: `{ kind: 'uml', diagram, caption, stage?, title }`. Relations: inheritance/realization point
  child → parent; aggregation/composition go whole → part (diamond at `from`); dependency/association go
  from the class that knows to the class it knows; `navigable: true` draws the open arrowhead.
  `stages` build the diagram up: each stage lists the class and relation ids it adds (and `focus`).
  Steps usually show one diagram at successive stages. Layout tips: a card is roughly
  `chars of the longest member x 7.8 px + 24 px` wide (13 px mono); leave at least 6 grid units between
  cards that have a labeled relation, and put children of a shared parent at least 4 grid units below it.
  Interface methods: `isAbstract: true`. Static members: `isStatic: true` (drawn underlined).
- `sequence`: participants and messages (`sync`, `async`, `return`, `create`), each message with a
  caption; activation bars are computed. A `return` with an empty label (a void method) draws an
  unlabeled dashed arrow.
- `state`: states with grid positions, transitions (event, guard, action), `initialAt`, `finals`
  (bullseyes), the `events` learners can fire, and `rejections` explaining rejected events. When an
  event's transitions out of the current state have guards, the runner asks the learner which guard
  holds (or "none of them", which rejects the event), so two guarded transitions on one event, or a
  single guard that fails, both work. Final states cannot carry an action label.
- `visualizer` with a typed `preset`:
  - `object-memory` (`ObjectMemoryPreset`): code lines plus steps of stack variables, heap objects and
    optional `==`/`equals` comparisons. Use it for 1.1–1.5.
  - `method-dispatch` (`MethodDispatchPreset`): a small class hierarchy and calls; each step names the
    static type, the runtime type, the signature the compiler picks and the class whose code runs.
    For 1.6.
  - `dependency-graph` (`DependencyGraphPreset`): two or more versions of a set of files; the graph is
    computed from which class names each file mentions and redraws per version. For 2.8.
  - `hashmap-buckets`, `strategy-swap`: existing; take no or a small preset.
  - Listing a visualizer in `visualizerIds` repeats it in Try it with the lesson's own preset (the first
    block of that visualizer in the lesson), or the registry's default when the lesson has none.
  - Object memory sizes each heap card for the most fields the object ever has, so an object may grow
    from step to step.
  - Pattern scenes (`PatternScenePreset`): the 16 pattern animations of spec section 10 and the
    general `object-scene` are all one player, fed by data. The reference example is
    `apps/web/src/components/visualizers/scene.sample.ts`; the ids and the lesson each belongs to are
    in `scene.ts` (`PATTERN_ANIMATIONS`). Put the scene in a step's `visualizer` block so it counts
    as the lesson's runtime animation.
    - `nodes`: `object` cards (a label such as `milk : MilkDecorator`, optional `lines` for fields or
      state), small `item` cards for list entries (commands, snapshots, collection cells), `frame`
      and `lane` regions (they need `w` and `h`; cards inside start at least 3 units below the top,
      where the label sits), signal-yellow `pointer` tags (a cursor, "current") and `note` text.
      Positions are grid units; cards size themselves to their text.
    - `links`: references, drawn as a line with an open arrowhead at `to`; `dashed` for a temporary
      one such as an argument; `via` bends a line through grid points.
    - `steps` build on each other. `add` shows nodes and links (anything a step adds is hidden before
      that step), `remove` hides them, `update` changes a node's label, lines, position or ghost style
      for good. `focus`, `badges` (a short label above a node, 28 characters at most) and `signals`
      last one step. A signal is a dot travelling through `path` (node ids), along the link between
      two nodes when there is one; signals with the same `wave` move together and waves run in order;
      `back: true` is a return value (a hollow dot). `code` shows the Java line running, and
      `caption` says what happens in at most three sentences.
    - The content tests run `checkScene`, which rejects anything that would draw badly: unknown ids,
      overlapping cards, a card half inside a frame or covering its label, a badge or signal label
      with no free spot, text wider than a fixed `w`, a hidden node in a signal, a scene wider than
      880 px, fewer than 3 or more than 12 steps. Each message names the step and the node.
    - Layout tips: stacked cards that get badges need about 4 units between them (a badge sits above
      a card's top-right corner); leave free space beside a labeled signal's path; preview at
      `/playground/<id>` or on the lesson page.
    - The same player draws four concurrency animations (`CONCURRENCY_SCENES` in `scene.ts`):
      `thread-pool` (9.2), `cas-retry` (9.7), `producer-consumer` (9.9) and `deadlock-cycle` (9.10).
  - Thread timelines (`ThreadTimelinePreset`, ids `thread-interleaving` for 9.3 and `lock-timeline`
    for 9.4, 9.6 and 9.10): one column per thread with time running down, one row per step, plus a
    column per lock (who holds it) and per shared variable (each write). The reference examples are
    in `apps/web/src/components/visualizers/timeline.sample.ts`.
    - A step names the acting `thread` and its `action` (20 characters at most, such as
      `read count → 5`); that thread is running at its own step. `states` set blocked, waiting or done,
      which last until changed; `owner` gives a lock to a thread or frees it (`null`); `shared` writes a
      variable (a write of the same value still shows: that is a lost update); `note` puts a short
      label at the end of the row.
    - The content tests run `checkTimeline`: 1–3 threads, at most 2 locks and 3 variables, 3–14 steps,
      880 px wide at most, and the story must be possible (a lock is released before another thread
      takes it; a finished thread neither acts nor holds a lock).
- `decision`: `{ kind: 'decision', title, tree, caption? }`, a question tree whose leaves give a
  recommendation and a reason, drawn left to right as a flowchart whose path lights up; buttons under
  it answer from the keyboard. To stay readable in an 880 px column: at most 3 levels of questions and
  8 leaves, questions of about 8 words, option labels of 1–3 words, short recommendations, and the
  explanation in `reason`. `content/decisions/which-arrow.ts` is a reusable "Which UML arrow?" tree.
- `umlCode`: `{ kind: 'umlCode', title, diagram, files, caption }` shows a diagram above its code.
  Clicking a class opens its file. Each relation is linked to one line of the `from` class's file: the
  line declaring `field` (a field or parameter name, which must appear in the code), else the
  `extends`/`implements` clause for inheritance and realization, else the first line after the class
  declaration that names the other class. Pointing at that line lights the arrow; a list of arrows
  under the code does the same from the keyboard. For a two-way association, set `reverseField` to
  the field in the `to` class that points back, and both lines light the same arrow.
- `umlBuilder`: `{ kind: 'umlBuilder', task }`, a drag-and-connect drill checked against
  `task.target` with partial credit (classes by name, arrows by the pair they connect; positions are
  ignored). `task.palette` starts the canvas with named cards (all of kind class), `task.given` shows
  code to draw, and the model answer appears after the first check. Options:
  - `hints[id]`, keyed by a target relation or class id, replaces the generated message for a wrong
    kind, e.g. "A parking lot *has* its floors: they are built with the lot, so this is composition."
    Hints must not name the learner's mistake, since any wrong kind shows them.
  - `checkMembers`: fields by name, visibility, type and static; methods by name, visibility,
    parameter types, return type, static, and abstract (except in interfaces).
  - `checkMultiplicity`: the multiplicities the target gives at each end, and whether an association
    is one-way (`navigable: true`, arrowhead at `to`) or two-way (no arrowheads).
  - The prompt must say everything the check needs, including any class kind that is not a plain class.
  - A test checks that every drill's target passes its own check. Put drills in a standard lesson's
    `tryItBlocks` or a worked example; standalone Practice drills go in `content/drills/`.
- `quickCheck`, `code`, `table`, `callout` (`intuition`, `interview`, `mistake`, `simplification`,
  `javaNote`), `prose`.

## 8. Before and after

Four snapshot units: `before` (working but messy), `before-changed` (the same change request applied to
it), `after` (the improved design), `after-changed`. Include the tests in each snapshot. "Files touched"
counts existing files that were edited or deleted; files a change adds are listed separately. The
improved version must touch fewer existing files, and the numbers come from the real snapshots
(`countTouched`), never typed by hand.

The lesson page draws these snapshots as the change-impact meter: two big counts of existing files
edited, then every file of each version as a chip (edited, deleted, added or untouched, with line
counts), and the diff of any file the learner picks. Every file in a snapshot appears, so keep the
snapshots to the files the story needs. In Module 3 the meter is the lesson's proof: aim for a change
that edits no existing file in the improved version when the principle allows it (Open/Closed,
Dependency Inversion), and make the before version's edits visibly scattered.

## 9. Worked lessons (Modules 0 and 10)

Spec section 5: "Module 0 and Module 10 lessons adapt steps 3–9 into worked examples." Use
`format: 'worked'` with 2–4 `workedExamples` (`{ title, intro, blocks }`) in place of pain, steps,
example, before/after, try it, when-to-use and JDK. Across the worked examples include at least one
diagram and at least one Java code block from java-content. Everything else (header, analogy,
interview, mistakes, quiz with a predict-the-output, takeaways, go deeper, flashcards) stays.
Lessons 0.1 and 0.2 have no exercise; 0.3 ends with the first exercise ("make a failing test pass").

**Module 10** (the interview playbook) uses the same format. Its examples come from the problem bank
(link a problem as `[the parking lot](/problems/parking-lot)`), not from Daily Grind. Each lesson's
practice goes in `tryItBlocks`, which worked lessons now have, with `tryIt` text to introduce it:

| Lesson | Practice (spec section 6) | How to build it |
| --- | --- | --- |
| 10.1 | Round-style quiz | At least five `quickCheck` blocks: a description of a round, "which style is this?", every option explained. Import `ROUND_STYLES` from `content/problems/roundStyles.ts` for any table of styles. |
| 10.2 | Interactive timeline | A `timeBudget` block with `phases: FRAMEWORK_PHASES` from `content/problems/framework.ts` (the test requires exactly that array, which mock interviews also time). |
| 10.3 | "Ask the interviewer" drill | An `askInterviewer` block: a prompt that is *not* one of the 46 problems, 6–14 questions with answers, each rated `mustAsk`, `useful` or `irrelevant` with the reason. |
| 10.4 | UML builder drill | A `umlBuilder` block, drawn from the prompt the lesson worked through. |
| 10.5 | API critique cards | A `cards` block (at least four): the front shows a method signature or call, the back the critique and a better version. |
| 10.6 | Timed kata | A Java exercise (`kind: 'kata'`, 20–25 minutes); the brief tells the learner to start the workspace timer. |
| 10.7 | Evolving-requirements kata | A Java exercise (`kind: 'extend'`): the brief gives Part 1 as done and Part 2 as the new requirement; the old tests still pass, and `unchangedFiles` guards the classes that should not change. |
| 10.8 | "What if two users…?" drills | At least four `quickCheck` blocks, each a race in a bank problem with the fix as the right option. |
| 10.9 | Phrase cards | A `cards` block: the situation on the front, the phrase on the back ("I'm using X here because Y varies independently of Z"). |
| 10.10 | Rubric grid | A `table` block: rubric areas down the side, entry, mid and senior across, one observable signal per cell. |
| 10.11 | "Spot the mistake" code reviews | At least three `quickCheck` blocks with `spotLines` questions over real files (`unitFile`), each line explained. |

The new blocks: `{ kind: 'askInterviewer', title, prompt, questions }`, `{ kind: 'timeBudget', title,
phases, caption? }` and `{ kind: 'cards', title, cards: { front, back }[] }`. Their text follows the
writing rules like any other block.

## 10. Pattern lessons and the catalog (Modules 5–7)

Spec section 6: "Every pattern lesson in Modules 5–7 includes the pattern's UML structure, a
runtime animation, a minimal Java implementation, real JDK examples, and when not to use it."

- **UML structure:** a `uml` or `umlCode` step whose classes are the lesson's own Daily Grind classes,
  with the pattern roles named in the caption ("`PricingStrategy` plays the strategy role"). Export
  the diagram (`export const decoratorDiagram`) so the catalog entry reuses it.
- **Runtime animation:** the lesson's pattern scene in a step. Lessons with no named animation
  (5.3, 5.4, 5.6, 5.7, 6.3, 6.6, 7.11, 7.12) use a sequence diagram, a state diagram, object memory
  (5.6's shallow and deep copies) or an `object-scene`.
- **Minimal implementation:** the example unit. **JDK examples:** real classes or methods, each with
  how it plays the pattern. **When not to use it:** `whenToUse.avoidWhen`, plus the cost of
  "pattern-itis" where it applies.
- **Lessons 5.1 and 7.13** have a quiz in place of a Java exercise, as their spec rows say:
  `exerciseId: null` and at least five `quickCheck` questions in `tryItBlocks` ("Which pattern
  fits?" scenarios, every option explained). Their quiz section still needs a predict-the-output.
- **Concurrency exercises (5.2, 5.7):** tag the racing tests `@Tag("concurrency")`, set
  `"repeat": { "tag": "concurrency", "runs": 50 }` in `exercise.json`, and pass
  `repeatRuns: bundle.meta.repeat?.runs` on in the exercise file. All 50 runs share a 30-second
  limit. Start threads together with a `CountDownLatch`; never rely on `Thread.sleep` for a race.

**Catalog entries** (`content/patterns/<pattern-id>.ts`, `export default` a `PatternEntry`). The id,
name, family and lesson must match `content/pattern-catalog.ts`; 7.11 writes two entries,
`specification` and `interpreter`.

- `intent`: one sentence. `analogy`: the lesson's analogy in a sentence or two.
- `diagram`: the lesson's exported structure diagram. `skeleton`: at most five files from the example
  unit, through `unitFiles(..., { only: [...] })`.
- `useWhen` and `avoidWhen`: two to four each. `inTheJdk`: at least one real API.
- `lookAlikes`: names exactly as in `pattern-catalog.ts`, each with a one-sentence difference.
- `problems`: titles exactly as in `content/problems/outline.ts`. Every problem whose `concepts` names
  the pattern (case-sensitive, such as "Observer") must be listed; add others where it clearly fits.
- The pattern page shows the lesson's animation under "At run time" automatically.
- Run `npm run content` after adding or editing an entry, then `npx vitest run content -t "pattern Decorator"`.

## 11. Real code and concurrency (Modules 8–9)

- **Module 8** lessons structure interview code: layers, repositories, services, errors, in-process
  events, extension points, tests and a driver. Use the dependency graph visualizer for layer
  diagrams, and ArchUnit design checks where the spec asks for "architecture checks" (8.1).
- **Module 9 visuals** (spec section 6): the interleaving stepper (`thread-interleaving`) in 9.3;
  lock timelines (`lock-timeline`) in 9.4, 9.6 and 9.10; `cas-retry` in 9.7; `producer-consumer` in
  9.9; `deadlock-cycle` in 9.10; `thread-pool` in 9.2. Other lessons pick a timeline, a sequence
  diagram, a state diagram or an `object-scene`. Each named visual goes in a step of its lesson.
- **Concurrency exercises** use kind `concurrency`, tag their racing tests `@Tag("concurrency")`, and
  set `"repeat": { "tag": "concurrency", "runs": 50 }` with `repeatRuns: bundle.meta.repeat?.runs` in
  the exercise file. The spec requires 50 of 50 runs; the verifier runs the solution that many times,
  and the tests check the settings. All runs share a 30-second limit, so each run must be quick.
- **The starter must fail every time,** not just sometimes: release threads together with a
  `CountDownLatch`, and wait until each one is where the test needs it (see section 12). A test that
  catches the bug in only some runs teaches the learner that "it passed once" means it works.
- **No thread may outlive its run.** The 50 runs share one Java process, and the Docker runner caps
  the whole container at 256 threads (`pids_limit` in docker-compose.yml), so a starter that strands a
  few threads per run crashes the run instead of failing it. Shut down executors in a `finally` or
  `@AfterEach` (`shutdownNow`, then a short `awaitTermination`), make test threads daemon threads, and
  when a starter can leave threads stuck (a deadlock, a worker that never stops), have the next run
  detect them and fail at once instead of starting more. 9.10's tests keep the threads they start
  in a static set and fail at once if one from an earlier run is still alive. Track only your own
  threads: other deliberate deadlocks may be alive in the same JVM during verification.
- **Captured output stays deterministic:** a `Main` joins its threads before printing, prints results
  in a fixed order, and never prints timings or thread names chosen by the pool.
- Java 21 virtual threads (9.2) go in a `-java21` unit shown in a labeled note.

## 12. Pitfalls found in phases 1 to 4

- Line numbers in line notes and spot-the-line questions count from 1 and include the `package` line,
  imports and Javadoc. Check them against the file in the bundle.
- A predict-the-output distractor must differ from the real output (the test checks).
- Exercise tests must compile against the starter, so reference not-yet-written classes by reflection.
- The improved design in before/after must edit fewer existing files than the messy one.
- If an acronym such as UML or IDE appears anywhere (including quiz explanations), spell it out once.
- Keep each `Main`'s output short and meaningful; it is shown as "what CI captured".
- `node tools/verify-content.mjs <text>` takes the filter as a plain argument and matches any id that
  contains it, so `lesson-1-1` also verifies 1.10 to 1.14. Use full folder names.
- Single and multiple choice options are shuffled per question, so the order you write them in does
  not matter.
- Very long shell heredocs get cut off; write large files in smaller pieces.
- Quiz question ids must be unique across every lesson and the placement quiz: the mixed quiz in
  Practice puts questions from many lessons on one page and keys each answer by its id. Prefix them
  with the lesson's initials (`srp-q1`).
- Captured output must not depend on the machine. The verifier and the runner pin the locale to en-US
  and the time zone to UTC, but code that reads the current time still prints something new on every
  run: inject a fixed `Clock`.
- Quick checks inside steps follow the quiz rules: every option explained, and spot-the-lines answers
  inside the file with a reason for each line.
- Repeated concurrency tests run inside one Java process, so static state survives from one run to the
  next. Reset it before each test (5.2 resets its singleton's static field by reflection), or keep it
  out of the design.
- A concurrency test must not depend on luck. Release threads together with a `CountDownLatch`, then
  wait until each one is where the test needs it (holding a resource, or parked inside a blocking
  call) before asserting, as 5.7's pool tests do. Check that the starter fails all 50 runs.

## 13. Problems (phase 6)

A problem is an interview round in two or three parts. Spec section 7 lists the 46 problems and
what each part adds; its "The problem page" lists what the page shows, and section 18 says when a
problem is done. `content/content.test.ts` checks everything below that a machine can check:
`cd apps/web && npx vitest run content -t "problem parking-lot"`.

### Files

| What | Where |
| --- | --- |
| The problem | `content/problems/bank/<problem-id>.ts`, `export default` a `Problem` (`content/types.ts`) |
| Part *n*'s Java | `java-content/problems/<problem-id>/p<n>/`: an exercise folder (`exercise.json`, `starter/`, `solution/`, `test-visible/`, `test-hidden/`, optional `design-checks/`), verified as exercise `<problem-id>-p<n>` |
| An extension's code | `java-content/problems/<problem-id>/ext-<slug>/`: a unit holding the final solution with the extension applied (it compiles; tests and a `Main` are optional), bundled as `problems/<problem-id>/ext-<slug>` |

Verify everything for a problem with `node tools/verify-content.mjs <problem-id>` (it matches the
parts and the extension units), then run `npm run content`.

### The Java, part by part

- **One package per problem**, named after it without dashes (`parkinglot`, `lrucache`), split into
  `model`, `service`, `strategy`, `repository` and `exception` as needed (spec section 13). All of
  section 6 applies: Javadoc on every class, `private final` fields, an injected `Clock` and `Random`,
  records for values, enums for closed sets, money as `long` cents, no static mutable state.
- **P1's starter** compiles and holds the public API the tests call, with bodies that throw
  `UnsupportedOperationException("Part 1: ...")`, plus any small given types (a `VehicleType` enum,
  a `Money` record) that are not the point of the round. Leave the design to the learner: fields,
  helper classes and strategies are theirs to choose, unless the part's brief names a variation point
  that a design check enforces.
- **A later part's starter is the previous part's solution**, every file at the same path, plus what
  this part's tests need in order to compile: new types, and stub methods added to existing classes.
  Copy the folder (`cp -r p1/solution p2/starter`), then add. The test checks the paths, because the
  problem page lets learners carry their own code into the next part. A later part may replace a
  constructor (to inject a strategy, say) as long as every path in the previous solution stays; the
  carried-over tests then build the object through one helper.
- **Tests per part.** Visible tests keep the earlier parts' behavior that still applies (copy them,
  updated only where the API had to change) and add the new part's main cases. Hidden tests hold the
  edge cases and validation. At least one part has design checks: a variation point behind an
  interface, no public mutable fields, or a layering rule in ArchUnit. Use `unchangedFiles` when a
  part says "without editing X" (snake and ladder's P3, for example).
- **Concurrency parts** follow section 11 exactly: racing tests tagged `@Tag("concurrency")`,
  `"repeat": { "tag": "concurrency", "runs": 50 }`, threads released together and checked in place,
  no thread outliving its run, and a starter that fails every run. Every problem whose outline row
  mentions shared state (several gates at once, two users, thread safety, concurrent requests) needs
  such tests in the part that asks for it.
- **Prove that the racing tests catch wrong fixes.** Hold one thread inside the critical step with a
  gated collaborator (a strategy, clock or key whose method waits at a latch) until the others have
  arrived or are blocked. Then check, in a scratch copy outside `java-content/`, that plausible wrong
  fixes fail every run too: locking only half the step, a concurrent map alone, one lock per object
  when the step spans two, or listeners called while the lock is held. One kind can't be forced: two
  separately locked calls with nothing in between, where no gate fits. Note it in your report rather
  than bend the design around it.
- **The solution's `Main`** (in the root package, such as `parkinglot.Main`) runs the main flows of
  every part so far, with short, readable output. The last part's output is the walkthrough's demo.
- **Keep parts the size of a round.** P1 is the core flow, finishable in about a third of the round;
  later parts add one idea each. Final solutions usually have 8–20 files, none much over 120 lines.
- **Extensions** (at least two): copy the last part's solution into `ext-<slug>/` and apply the
  change. The walkthrough shows the files it touches, before and after.

### The module

```ts
import type { Problem, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

/** One stage per part. Members a later part adds carry `since: 1` (P2) or `since: 2` (P3). */
const diagram: UmlDiagram = {
  classes: [/* ... */],
  relations: [/* ... */],
  stages: [
    { caption: 'Part 1: one floor', add: [/* class and relation ids */] },
    { caption: 'Part 2: floors, sizes and fees', add: [/* ... */], focus: [/* ... */] },
    { caption: 'Part 3: gates at once', add: [/* ... */] },
  ],
};

const parts = [
  problemPart('parking-lot', 1, diagram, { requirement: 'Part 1: ...', brief: `...`, hints: ['...', '...', '...'], solutionNotes: `...`, openFirst: 'parkinglot/service/ParkingLot.java' }),
  problemPart('parking-lot', 2, diagram, { /* ... */ }),
  problemPart('parking-lot', 3, diagram, { /* ... */ }),
];
const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'parking-lot', number: 2, title: 'Parking lot', tier: 1, flagship: true, styles: ['OOD', 'MC'], minutes: 90,
  prompt: '...',
  askTheInterviewer: [/* 10–14 */],
  parts,
  walkthrough: {
    /* the sections in the order below, including: */
    solution,
    solutionNotes: { 'parkinglot/service/ParkingLot.java:31': '...' },
    demoOutput: demoOutput('parking-lot-p3'),
    extensions: [
      { whatIf: '...', change: `...`, before: pickFiles(solution, ['FeeCalculator.java']), after: unitFiles('problems/parking-lot/ext-ev-charging', { only: ['FeeCalculator.java', 'EvChargingFee.java'] }) },
    ],
  },
  followUps: [/* five or more; mock interviews ask the first three */],
  rubric: [/* 6–10 items, weights summing to 100 */],
};

export default problem;
```

`problemPart` reads the part's Java, main class, repeat count and unchanged files from the bundle,
and cuts the part's diagram from the staged one, so the workspace's UML panel shows exactly what
exists at the end of that part. Never copy Java into TypeScript.

### What each field must hold

- **`number`, `title`, `tier`, `flagship`, `styles`, `minutes`:** exactly as in
  `content/problems/outline.ts`, with one part for each P*n* in its `parts` text.
- **`prompt`:** what the interviewer says, short and deliberately vague (60 words or fewer).
  "Design a parking lot." is fine; the clarifying questions do the rest.
- **`askTheInterviewer`:** 10–14 questions a candidate might ask, each with the interviewer's canned
  answer and a rating: at least three `mustAsk`, two `useful` and one `irrelevant`. `why` says what
  in the design depends on the answer, or why it doesn't matter here. The answers fix the scope that
  the parts then build.
- **Each part:** `requirement` is one sentence that starts "Part *n*: ", as the interviewer would add
  it. `brief` (markdown) says exactly what to build: the classes and methods the tests call, the rules,
  and what to throw, so the learner never has to read the tests to know what is asked. Three hints,
  from a nudge to nearly the answer. `solutionNotes`: the key move of the reference solution, in two
  to four sentences.
- **The walkthrough, in the page's order** (spec section 7):
  1. Clarifying questions: drawn from `askTheInterviewer` automatically.
  2. `requirements`: at least three functional, two non-functional (extensibility, thread safety,
     in-memory storage) and two out of scope.
  3. `useCases` (three or more, one sentence each) and `api` (three or more): `signature` is the Java
     signature, such as `Ticket park(Vehicle vehicle)`; `description` says what it does and throws.
  4. `entities` (three or more): each `name` is a class in the diagram; `why` is one line.
  5. `diagram`: one stage per part, every class and relation added in exactly one stage. Keep it to
     about twelve classes; show the classes that carry the design, not every exception. Lay it out
     for both member styles: the panel's "Java style" toggle writes members as Java
     (`private final Clock clock;`), and cards grow wider. Allow about 1.2 grid units per character
     of a card's longest Java-style line, plus 2. A straight vertical arrow runs down the middle of
     the width two cards share, so keep every other card, and the arrow's label just to its right,
     out of that path in both styles.
  6. `patternsUsed` and `patternsNotUsed`: names from `content/pattern-catalog.ts` or
     `DESIGN_TECHNIQUES` in `content/problems/rubric.ts`, each with why. Every catalog entry whose
     `problems` lists this problem must appear in one of the two lists (Singleton is usually a
     deliberate "not used").
  7. `sequence`: the main flow, four or more messages, each with a caption. `states`: required when
     the outline row names states or a lifecycle (vending machine, elevator, booking states). The
     state renderer joins every arrow to the middle of a box's side, so plan for about four arrows
     per state (three if it has a self-loop), and lay the states out so arrows don't cross. A ring
     often works, as in the vending machine's diagram. A transition's label sits at the middle of
     its arrow's longest segment: centred above a horizontal one, or starting 8 px right of a
     vertical one. Leave each longest segment longer than its label; long guards and actions fit
     best on vertical segments. The test lays the diagram out with estimated text widths and fails
     on a label on a state or on another label, or an arrow across a state, as it does for every
     state diagram in a lesson.
  8. `solution`, `solutionNotes` (three or more notes on real lines, keyed `path:line`) and `demoOutput`.
  9. `concurrency`: what is shared, what guards it and why that lock granularity. Every problem has
     this section; without shared state in its parts, say what would be shared if two requests
     arrived at once and how you would guard it.
  10. `edgeCases`: four or more.
  11. `testsExplained`: four or more, each `test` an exact `@DisplayName` from the last part's tests,
      with what it proves.
  12. `extensions`: two or more "what if…" changes, each with the design change and the code before
      and after. The page shows `followUps` here too.
  13. `complexity`: the cost of the core operations, two rows or more (three for data-structure
      problems).
  14. `mistakes`: three or more, specific to this problem.
  15. `levelSignals`: entry, mid and senior, in that order, two or more signals each.
  16. `rubric` (outside the walkthrough): 6–10 items, each in one area of the shared rubric
      (`RUBRIC_AREAS`), with a problem-specific `item`, a whole-number `weight` (all summing to 100)
      and the `lessonId` that teaches it. Include correctness, and thread safety when the problem has
      shared state. The page links each missed item to its lesson.
- **`followUps`:** five or more, each with a model answer. Mock interviews ask the first three near
  the end of the round, so put the most typical ones first, including a "two users at once" question
  when the problem has shared state.
- **Writing:** section 5 applies to every string, acronyms included (the problem test adds LRU, LFU,
  TTL and FIFO to the list). Never claim that a company asks a problem.

## 14. Reference sheets and practice sets (phase 7)

Spec section 11 lists the cheat sheets and the Java quick reference; section 9 lists the quick
practice types. `content/content.test.ts` checks what a machine can:
`cd apps/web && npx vitest run content -t "reference sheets|which pattern fits"`.

### Files

| What | Where |
| --- | --- |
| A cheat sheet | `content/cheatsheets/<id>.ts`, `export default` a `ReferenceSheet` with `kind: 'cheatSheet'` |
| The Java quick reference | `content/cheatsheets/java-quick-reference.ts` (`kind: 'quickRef'`), with its programs in `java-content/snippets/quickref-<topic>/Main.java` |
| Which pattern fits? | `content/practice/which-pattern.ts`, `export default` a `PatternScenario[]` |

Each sheet is a page at `/reference/<id>`. Two of the fourteen cheat sheets are app pages instead of
modules: the UML notation (drawn by the diagram engine) and the common javac errors (the table the
workspace uses). The other twelve have these ids: `solid`, `patterns`, `look-alike-patterns`,
`which-pattern`, `java-collections`, `concurrency-toolkit`, `code-smells`, `clarifying-questions`,
`machine-coding`, `problem-patterns`, `time-budgets` and `trade-off-phrases`.

### Cheat sheets

- **Short and dense, and it prints.** A cheat sheet is for the night before an interview: facts a
  learner checks, not lessons. Use tables and short lists, with phrases in the cells rather than
  paragraphs. The page sets sheets at the UI size (14/20) with tight rows, and prints them at 12 px.
  The test caps a sheet at 900 words, tables included. At that length a sheet is two to four
  screens at 1440×900 and one and a half to three printed pages; a decision tree adds the most
  height. It allows only blocks that print: prose, callouts, tables, UML diagrams, decision trees
  and code.
- **Sections:** two to five, each with a title. `lessons` lists the lessons the sheet condenses; the
  page links them at its foot.
- **Don't retype shared data; import it.** The time budgets come from `content/problems/framework.ts`
  (`FRAMEWORK_PHASES`, `MOCK_STYLES`), the "Which pattern?" tree from
  `content/decisions/which-pattern.ts`, and the problem-to-pattern map from
  `content/generated/content-meta.json` (each problem's `patterns`). Never import a problem module:
  each one pulls in its Java.
- **Pattern sheets** use the names in `content/pattern-catalog.ts`, and condense the text of each
  entry in `content/patterns/<id>.ts` rather than copying it. A sheet row is a phrase.
- Section 5 applies to every string: acronyms spelled out once, glossary links that resolve, and no
  paragraph over four sentences.

### The Java quick reference

- **At least 30 language features:** every feature the app's Java uses, from records, enums, sealed
  interfaces, switch expressions, text blocks and `var`, to lambdas, method references, streams,
  `Optional`, generics, default methods, try-with-resources, varargs and nested classes. Group them
  in sections, such as types, control flow, functional style, collections and concurrency.
- **`since`** is the first release where the feature is final, not a preview, as `javac --release`
  numbers it (1 for anything from Java 1.x).
- **Every example is one line copied exactly from a verified program.** Write a short program per
  topic in `java-content/snippets/quickref-<topic>/Main.java` that prints something, verify it with
  `node tools/verify-content.mjs quickref`, run `npm run content`, then build the block with
  `const { files, stdout } = snippet('quickref-<topic>')` and
  `{ kind: 'quickRef', entries, source: files, output: stdout }`. The test checks that each example
  is a line of its source.
- Snippets compile with `--release 17`. A Java 21 feature the app mentions (virtual threads, in
  lesson 9.2's labeled note) takes its example from that lesson's `-java21` unit instead.

### Which pattern fits?

- **At least 30 scenarios (aim for 40).** Each of the 26 catalog patterns is the right answer at
  least once; the common ones (Strategy, Observer, Decorator, State, Factory Method, Builder,
  Adapter, Composite, Command, Template Method) twice.
- **Three or four options,** named as in `content/pattern-catalog.ts`, exactly one marked
  `correct: true`. Make the wrong ones the real look-alikes: Strategy, State and Command; Decorator,
  Proxy and Adapter; Factory Method, Abstract Factory and Builder.
- **The scenario** is one to three concrete sentences, set in Daily Grind or the problem bank, saying
  what varies and what the code must allow. It never names its answer.
- **Each option's `why`** is one or two sentences: why it fits, or what it would get wrong here.
- **`lessonId`** is the lesson that teaches the right answer.
