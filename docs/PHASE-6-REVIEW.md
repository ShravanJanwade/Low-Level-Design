# Phase 6 review: the interview

The spec's build plan (section 17) says to stop after each phase, summarize what was built and list
what changed from the spec. This is that summary for phase 6. Phase 7 has not been started.

Phase 6 asks for Module 10, the problem page with "Ask the interviewer" and parts, mock interview
mode, and the problem bank: the ten flagship problems in full, then the other 36. It is done when
every problem meets its definition of done (section 18).

All 46 problems pass the 16 automated problem checks. Every part's starter fails its tests while its
solution passes them, and every racing test passes the solution 50 of 50 times. All 11 Module 10
lessons pass the lesson definition of done, which makes 106 lessons in all: the whole curriculum.

## What was built

| Area | Where | Status |
| --- | --- | --- |
| Module 10 lessons | `content/lessons/` (11 new, 106 in all) | Done. 10.1 (the five round styles) to 10.11 (mistakes that sink candidates) use the worked-lesson format, with examples drawn from the problem bank. Each lesson's practice is the one spec section 6 names: a round-style quiz, an interactive time budget, an "Ask the interviewer" drill, a UML builder drill, API critique cards, a timed kata, an evolving-requirements kata, "What if two users…?" drills, phrase cards, a rubric grid and "spot the mistake" code reviews. |
| Problem bank | `content/problems/bank/` (46), `java-content/problems/` | Done. 138 parts and 95 extension units. Every part has a brief, a starter, visible and hidden tests, three hints, a reference solution with notes, and its stage of the class diagram. 135 parts add design checks. 28 parts in 22 problems have racing tests that run 50 times. |
| Problem page | `pages/ProblemPage.tsx`, `components/interview/`, `components/problem/` | Done. **Try it first** (the default) shows the vague prompt, the "Ask the interviewer" drill and the parts. **Walkthrough** has the 16 sections of spec section 7, in order: the class diagram in stages, a sequence diagram, a state diagram where states matter, the full solution with line notes and its demo output, extensions as before-and-after diffs, and the rubric self-check. Missed rubric items link to their lessons. |
| Parts in the workspace | `pages/WorkspacePage.tsx`, `lib/problemParts.ts` | Done. Each part opens at `/workspace/<problem>-p<n>` with the editor, visible tests, three hints and the timer. A later part unlocks when the previous part's visible tests pass, or on request. Starting it offers a choice: carry your own code over, or start from the reference. |
| Mock interviews | `pages/MockInterviewPage.tsx`, `lib/mock.ts`, `store/problems.ts` | Done: all seven steps of spec section 9. Pick a round style and a problem, or a random one from a tier. A phase timer follows lesson 10.2's framework for the style, and each phase opens with the interviewer's question. Clarifying answers come from the problem's list, later parts arrive during the Code phase, and three follow-ups come near the end. When time is up, the hidden tests and design checks run, you score yourself with the rubric, and your code and diagram appear beside the reference. Sessions are saved, with a score history. |
| Problems list | `pages/ProblemsPage.tsx` | Done. Filters for tier, round style, length, pattern and flagship, plus a search over titles, concepts and patterns (spec section 4's concept filter), and how many parts of each problem pass. The five round styles show a "last reviewed" date and link to the lessons that prepare for each. |
| Shared rubric | `content/problems/rubric.ts`, `components/problem/RubricCheck.tsx` | The ten areas of spec section 9, each linked to its lesson. Every problem has 6–10 weighted items (summing to 100) in those areas; problems and mocks score against them. |
| Diagram layout | `components/diagram/umlLayout.ts`, `components/diagram/stateLayout.ts` | Class diagrams now spread their cards so arrows and labels fit in both member styles (UML and Java). Checkers for class and state diagrams report overlaps, and the content tests run them on every class and state diagram in the app. |
| Java | `java-content/` | 747 lesson and extension units, 231 exercises (93 lesson exercises and the 138 problem parts) and 122 predict-the-output snippets compile with `javac --release 17`, run, and match the bundle the app shows. |
| Glossary | `content/glossary/terms/` | 125 new terms, 619 in all. |
| Authoring guide | `docs/CONTENT-GUIDE.md` | New: Module 10's practice blocks (section 9) and a section on writing problems (section 13), with the layout and testing rules this phase learned. |

## The problem bank

Every problem has three parts. Racing tests run in every problem whose outline row mentions shared
state, in the part that asks for it.

| # | Problem | Parts | Patterns used | Racing tests |
| --- | --- | --- | --- | --- |
| 1 | Tic-tac-toe | 3 | Command, Strategy, Value Object | – |
| 2 | ★ Parking lot | 3 | Strategy, Static Factory Method, Dependency Injection, Value Object | P3 |
| 3 | ★ Vending machine | 3 | State, Strategy, Facade, Value Object | – |
| 4 | Library management | 3 | Repository, Specification, Strategy, Observer, Decorator, Dependency Injection | – |
| 5 | Snake and ladder | 3 | Strategy, Composite, Builder, Value Object | – |
| 6 | Coffee machine (Daily Grind) | 3 | Builder, Decorator, Template Method, Observer, Facade, Value Object | – |
| 7 | Logger framework | 3 | Chain of Responsibility, Strategy, Decorator, Value Object | P3 |
| 8 | Shopping cart and discounts | 3 | Strategy, Specification, Composite, Null Object, Value Object, Static Factory Method | – |
| 9 | Task manager | 3 | Command, Specification, Strategy, Value Object, Repository | – |
| 10 | Traffic signal controller | 3 | State, Mediator, Value Object | – |
| 11 | Notification service | 3 | Adapter, Strategy, Observer, Decorator, Dependency Injection | – |
| 12 | Hit counter | 3 | Dependency Injection, Pessimistic Locking | P3 |
| 13 | ★ Elevator system | 3 | State, Strategy, Mediator, Value Object | P3 |
| 14 | ★ Splitwise | 3 | Strategy, Value Object | – |
| 15 | ★ Movie ticket booking | 3 | Facade, Strategy, Value Object, Pessimistic Locking, Static Factory Method, Dependency Injection | P3 |
| 16 | ★ LRU cache | 3 | Observer, Dependency Injection | P3 |
| 17 | LFU cache | 3 | Strategy, Dependency Injection | – |
| 18 | ★ Rate limiter | 3 | Strategy, Factory Method, Static Factory Method, Dependency Injection | P3 |
| 19 | ATM | 3 | State, Chain of Responsibility, Pessimistic Locking, Dependency Injection, Value Object | P3 |
| 20 | Chess | 3 | Template Method, Command, Flyweight, Value Object | – |
| 21 | Snake game | 3 | Strategy, Decorator, Dependency Injection, Value Object | – |
| 22 | Hotel booking | 3 | Strategy, Value Object, Dependency Injection, Static Factory Method | P3 |
| 23 | Car rental | 3 | Decorator, Strategy, Value Object, Dependency Injection | – |
| 24 | Food delivery | 3 | Facade, Specification, Observer, Strategy, Value Object | P3 |
| 25 | Ride sharing | 3 | Strategy, Dependency Injection, Value Object | P3 |
| 26 | Meeting room scheduler | 3 | Strategy, Value Object, Dependency Injection, Service Layer | – |
| 27 | In-memory pub-sub | 3 | Iterator, Strategy, Repository, Dependency Injection | P3 |
| 28 | Digital wallet | 3 | Specification, Repository, Value Object, Dependency Injection | P3 |
| 29 | ★ In-memory file system | 3 | Composite, Visitor, Specification, Value Object, Static Factory Method | – |
| 30 | ★ Key-value store with transactions | 3 | Memento, Value Object, Pessimistic Locking, Dependency Injection | P3 |
| 31 | Q&A site (Stack Overflow-style) | 3 | Strategy, Template Method, Value Object, Dependency Injection | – |
| 32 | Online auction | 3 | Observer, Strategy, Value Object, Dependency Injection | P3 |
| 33 | ★ Task scheduler | 3 | Command, Strategy, Dependency Injection, Value Object, Static Factory Method | P3 |
| 34 | Thread pool from scratch | 3 | Command, Object Pool, Strategy, Producer–Consumer, Dependency Injection | P1, P2, P3 |
| 35 | Bounded blocking queue | 3 | Producer–Consumer, Pessimistic Locking | P1, P2, P3 |
| 36 | Connection pool | 3 | Object Pool, Proxy, Dependency Injection | P2, P3 |
| 37 | In-memory database | 3 | Builder, Specification, Value Object | – |
| 38 | Order matching engine | 3 | Observer, Value Object | P3 |
| 39 | Spreadsheet with formulas | 3 | Interpreter, Composite, Observer | – |
| 40 | Rule engine | 3 | Specification, Interpreter, Composite, Strategy | – |
| 41 | HTTP router with middleware | 3 | Chain of Responsibility, Value Object | – |
| 42 | Text editor with undo | 3 | Command, Composite | – |
| 43 | Workflow engine | 3 | Strategy, Domain Events, Value Object | – |
| 44 | Multi-level cache | 3 | Chain of Responsibility, Strategy, Dependency Injection | P3 |
| 45 | In-process event bus | 3 | Observer, Mediator, Producer–Consumer, Strategy, Dependency Injection | P2, P3 |
| 46 | Payment flow | 3 | State, Adapter, Strategy, Decorator, Dependency Injection, Value Object | – |

Each walkthrough also lists the patterns it deliberately does not use, and why. Singleton is one of
them almost everywhere.

## Fixes and changes to shared code

- **Class diagram layout.** Problem diagrams have 8–14 classes, and the "Java style" member toggle
  makes cards much wider. The layout now spreads columns and rows apart until each arrow's label
  fits, keeps cards out of the paths of straight arrows, and moves a label to the free side of its
  line. A new checker (`layoutIssues`) finds overlapping cards, labels under cards and lines through
  cards. Content tests run it on every class diagram in both member styles, and on every stage of a
  problem's diagram. It found 43 older diagrams in lessons, patterns, exercises and drills that
  clipped in Java style; all were fixed by moving cards, with no change to their content.
- **State diagrams are checked too.** The state layout moved into
  `components/diagram/stateLayout.ts`, with a checker (`stateLayoutIssues`) for labels on states or
  on each other and arrows across states. The content tests run it on every state diagram, in
  problems and lessons. It found eight that had never been measured: three problems (traffic
  signal, car rental, thread pool) and five lessons (5.7, 7.1, 9.2, 9.4 and 9.14). All were fixed by
  moving states and arrows, with no change to their wording. A failing layout test now lists every
  issue in its message.
- **One half-written module no longer stops everyone's tests.** Several writers worked at once, and
  a module that failed to load broke the metadata build and every content test. `content-meta.mjs`
  and `content/all.ts` now skip such a module and name it; `--check` and a new content test still
  fail on it, so CI stays strict.
- **Worked lessons have a practice section** (`tryItBlocks`), which Module 10 needs for its drills.
  The lesson page's sections, contents panel and reading progress moved into
  `components/lesson/pageParts.tsx`, which the problem page shares.
- **The workspace grew options for parts and mocks:** a back link, a parts bar, a banner, extra side
  tabs, a hidden solution, and a reference diagram that stays hidden until asked for.
- **The UML builder has a free mode** for the mock round's diagram, with no target to check against.
- **Diagram members can arrive in a later stage** (`since`), so a part's diagram shows only the
  fields and methods that exist at the end of that part.
- **Study plans tick off problems themselves.** Since phase 2, plan problems were ticked off by hand
  "until the problem bank arrives". A problem now counts as done when every part passes its tests;
  ticking it by hand still works.
- **Problem links lead to the problem page** from Home, the study plan, the Patterns catalog (which
  now lists every problem whose walkthrough uses the pattern) and the command palette.
- **Settings → Reset progress now clears problems too:** each problem's progress, the mock history
  and any round in progress. Export and import already carried them.
- Lessons 0.1 and 0.2, which have no exercise, showed "In progress" before they were ever opened.
  Fixed, with a test.
- On a phone, a long file name in a before-and-after diff's file tabs pushed its "unchanged" badge
  past the panel's edge (lesson 9.4). The tabs now wrap long names.
- The Learn and Problems pages no longer say how many items are "written in full" once all of them
  are. New content tests fail if a lesson or problem from the outline is ever missing.

## Changes from the spec, and judgment calls

1. **The reference class diagram is hidden in "Try it first".** The spec puts a UML panel in the
   problem's workspace; showing the reference there would give the design away. The panel holds it
   behind a "Show the reference diagram" button and asks you to sketch your own first.
2. **Each part has a precise brief, while the prompt stays vague.** Automated tests need fixed class
   and method names, so each part's brief names what the tests call, the rules and the exceptions.
   The interviewer's prompt is still one or two vague sentences, and the clarifying questions do the
   rest.
3. **Each part is its own exercise.** A later part's starter is the previous part's reference
   solution plus stubs for what is new. Learners who carry their own code over get their files plus
   any new files. The stubs added to existing classes are not merged in, so the compiler names the
   methods the new tests need.
4. **"Or on demand", in both places.** A locked part has a "Show Part N now" button, and the
   walkthrough opens after any part's tests have run, or on request.
5. **The mock compares diagrams by class name.** The learner draws in the UML builder, and the
   review counts matching classes and relationships, but a different name for the same idea counts
   as a miss. The review says so and shows the two diagrams side by side.
6. **When parts arrive in a mock.** Part 1 is there from the start. A second part arrives halfway
   through the Code phase; with three parts, they arrive at 40% and 70% of it. The follow-ups are the
   problem's first three, so each problem lists its most typical ones first.
7. **Every problem has working code and tests,** OOD-discussion problems included. The spec says
   working code is a bonus in those rounds, but its definition of done asks every problem for a full
   solution with tests. The mock's OOD timing gives more minutes to the diagram than to code.
8. **Every problem has a concurrency section.** Where no part has shared state, the section says
   what would be shared if two requests arrived at once and how to guard it.
9. **Diagrams show the classes that carry the design,** about twelve each, not every exception or
   small value type. The workflow engine shows its transition table only as a composition arrow,
   because its nested map type is too wide for a card.
10. **Some reference classes run long.** The guide asks for files of about 120 lines; six final
    classes are longer: TaskScheduler (214 lines), FileSystem (176), LruCache (165), Elevator and
    ElevatorController (about 155 each) and QaSite (153, a facade of 13 short methods). Their methods
    stay short, as spec section 13 asks.
11. **Renderer limits.** The state renderer joins arrows to the middle of a box's side, which allows
    about four arrows per state. The elevator's diagram therefore draws its four in-service states
    as one "In service" box and describes them in words. The class renderer has no
    self-associations, so the notification service's decorators show the wrapped channel as a field
    rather than an arrow back to their interface. The parking lot's diagram is about 1,470 px wide at
    full size and scrolls sideways.
12. **Round styles were last reviewed on November 22, 2026,** and list where each is commonly
    reported, as the spec's table does. No page claims that a company asks a specific problem. The
    payment flow's providers are in-process fakes with made-up names, so no real API is described.

## Checks run at the end of the phase

- `node tools/verify-content.mjs` from scratch, with the writers' partial reports set aside: units
  747/747, exercises 231/231 and snippets 122/122, including every racing test's 50 runs. Then
  `npm run content` and `npm run content:check` pass.
- `npm test`: 3,856 tests in 13 files pass. Besides the definition of done for 106 lessons, 93
  exercises and 46 problems (16 checks each), they cover:
  - every class diagram in both member styles, each problem part's stage, and every state diagram,
    laid out without overlaps;
  - the interview framework, the round styles and the mock clock;
  - a complete curriculum and a complete problem bank;
  - lesson status and counting a problem's passing parts.
- `npm run typecheck` is clean and `npm run build` succeeds. Startup JavaScript is 429 KB gzipped,
  up from 394 KB at the end of phase 5, for 11 more lessons and the index of 46 problems.
- The runner's own tests pass, 36 of 36 (`node tools/gradlew.mjs runnerTest`).
- In the browser:
  - Every problem's walkthrough at 1280 px and 375 px, 92 page loads: all 16 sections, no
    horizontal overflow and no console errors. The class diagrams, measured on the rendered page,
    have no overlapping cards, labels or arrows.
  - Seven of the eight state diagrams the layout fix changed, measured on the rendered page with the
    real fonts. Lesson 7.1's sits in a section that is collapsed by default; it passes the automated
    check.
  - All 106 lessons at 375 px: no horizontal overflow, no console errors and no stubs. One element
    was clipped; its fix is in the list above.
  - Early in the phase, with the parking lot as the reference: the "Ask the interviewer" ratings,
    part unlocking and its banner, carrying Part 1's code into Part 2, the walkthrough and its rubric
    self-check, and a mock round from start to finish through the runner, at phone width too.
  - The study plan's problem rows, before and after ticking one off by hand, and the lesson statuses
    on Learn.
- Not checked in this phase: the Docker images and the CI workflow (this folder isn't a git
  repository), a mock round in every round style (they share the parking lot's code, and the clock
  has unit tests), and a screen-reader pass.

## Known limitations and suggested next steps

- **Racing tests can't force every wrong fix.** The typical wrong fixes fail every run: no lock, a
  concurrent map alone, half the step locked, one lock where two are needed. But a fix that splits one
  step into two separately locked calls leaves no gap where a test can hold a thread:
  - Food delivery: a lock taken in three separate blocks is caught in 3 of 50 runs.
  - Ride sharing: a surge quoted in its own locked step is caught in 2 of 50 runs.
  - Online auction: reading the old leader in a separate call is caught by the stress test in 23 of
    50 runs, and closing after an unlocked status check is not caught.
- **The optional AI design review** (spec section 9) is phase 7 work and isn't built.
- **Mock diagram matching is by name.** Matching by structure (the same fields and relationships
  under another name) would make the comparison fairer.
- The workspace chunk is still about 4 MB (1 MB gzipped), almost all Monaco.
- The class renderer still has no self-associations, and the state renderer still joins arrows only
  at the middles of sides.
- The Docker image and CI weren't run in this folder, and there was no screen-reader pass.

## Next: phase 7

Per section 17: the quick-practice types, cheat sheets, the glossary page, full search, the optional
AI review, and accessibility and responsive QA. Done when the app-wide checklist in section 18 passes.
