# Blueprint LLD — Build Prompt for a Low-Level Design Learning App in Java

Nov 20, 2026 · @Shravankumar Janawade

## 1. Your role and the mission

You are a senior Java engineer, interviewer and teacher who has run low-level design (LLD) rounds at large tech companies. Build **Blueprint LLD**: a complete React web app that takes someone who knows Java syntax, but has never designed an object model, to confident performance in the hardest LLD rounds, from FAANG object-oriented design interviews to 90-minute machine-coding rounds.

**Java only.** Every code example, exercise, problem, reference solution and test in the app is Java. Learners write Java in the browser, and the app compiles it, runs it and checks it with JUnit tests for real (section 8). Pseudocode never counts as an answer.

A learner who finishes Blueprint LLD has solved 46 interview problems in Java, each with tests, plus timed mock rounds, and can:

- turn a vague prompt into clear requirements, entities and relationships;
- draw a correct UML class diagram and explain every arrow;
- apply SOLID and the classic design patterns where they fit, and explain why (or why not);
- write clean, working, tested Java under time pressure;
- make shared state thread-safe and justify the locking choices;
- extend a design when new requirements arrive, without rewriting it.

**Companion app.** This is the low-level design companion to Blueprint, a system design learning app. If Blueprint already exists in this codebase, build this as a second track inside it and reuse its design system, diagram engine, quiz, flashcard and progress components. Otherwise build it standalone; this document is complete on its own.

**Quality bar:** the clarity of the best interactive explainers, the typographic care of a well-made technical book, and the feel of a good IDE. If a screen looks like a generic AI-generated template, it is wrong.

Read this whole document before writing any code. Then build in the phases in section 17, and stop after each phase for review.

## 2. Who this is for

Blueprint LLD assumes learners can write Java, and assumes nothing else.

- **Primary:** CS students and new grads who know Java syntax (classes, loops, collections) but have never designed a set of classes from a vague prompt.
- **Secondary:** working engineers preparing for OOD, machine-coding or code-design rounds, including harder rounds with concurrency and evolving requirements.
- **Habits:** they study in 20–90 minute sessions, mostly on a laptop. Heavy jargon overwhelms them.

**Never assumed:** design vocabulary, UML, design patterns, SOLID, concurrency, or how interview rounds are judged. Every term is defined the first time it appears, and every lesson links back to anything it builds on. Even the Java features that matter most for design (equals and hashCode, generics, enums with behavior) get a short refresher, which learners can skip after a placement quiz.

## 3. How Blueprint LLD teaches

These twelve rules apply to every lesson, exercise and problem. When in doubt, choose the option that makes the idea easier to understand.

1. **Intuition before terminology.** Start with a real-life analogy and the problem being solved. Name the principle or pattern only after the idea makes sense.
2. **Pain before pattern.** Show working but messy Java first, then a change request that makes it hurt ("add a new payment method"). The pattern arrives as relief, not as a rule to memorize.
3. **One idea per lesson.** Each lesson teaches one idea in 10–15 minutes, with at most three new terms per section.
4. **Three views of every idea.** An analogy, a diagram (UML structure plus a runtime animation), and real Java that compiles and runs.
5. **Learn by doing, in Java.** Every lesson ends with a Java exercise checked by JUnit tests. Reading about a pattern is not the same as building one.
6. **Build up, never dump.** Designs start with the smallest version that works and evolve as requirements change: Part 1, then Part 2, then Part 3, as in real interviews.
7. **Nothing assumed.** Define every term on first use, link the glossary, and link back to earlier lessons. Java refreshers are always available but skippable.
8. **Progressive disclosure.** The main path stays simple. Advanced detail lives in collapsed "Go deeper" panels.
9. **Honest simplification.** When a lesson simplifies, a "Simplification" note says what was left out. Simple is fine; wrong is not.
10. **Active recall.** Quizzes, predict-the-output questions and spaced-repetition flashcards bring ideas back days later.
11. **Always connect to the interview.** Every lesson says when to use the idea in an interview, how to say it, which follow-ups to expect, and which answers raise red flags.
12. **One story throughout.** A running example, *Daily Grind*, is a fictional café whose ordering software grows lesson by lesson: orders (Builder), payments (Strategy, Adapter), order status (State, Observer), menus (Composite), add-ons (Decorator), and many baristas working at once (concurrency).

## 4. App structure and navigation

The app has seven top-level sections, shown in a left sidebar on desktop and a bottom tab bar (with a "More" menu) on mobile.

| Section | What's there |
| --- | --- |
| Home | Continue where you left off, today's flashcard reviews, progress by module, the next recommended lesson or problem, and this week of the study plan. No marketing hero. |
| Learn | The curriculum path: modules, then lessons, each with reading time, status (not started, in progress, done, mastered) and prerequisites. |
| Patterns | A catalog of every pattern: intent in one sentence, analogy, UML structure, a minimal Java skeleton, when to use it and when not to, JDK examples, look-alike patterns, and the problems that use it. |
| Playground | Every visualizer in one place: object memory, method dispatch, pattern animations, concurrency timelines, data-structure views. |
| Problems | The 46-problem bank, filterable by tier, round style, pattern, concept and length. |
| Practice | Java katas, refactoring and bug-hunt exercises, flashcards, quizzes and timed mock interviews. |
| Reference | Cheat sheets, the glossary, the UML legend and a Java quick reference. |

**Global features:** a ⌘K / Ctrl+K command palette (lessons, patterns, glossary terms, problems, exercises); light and dark themes; focus mode; and settings for the code runner's address, editor font size, editor keybindings (VS Code or IntelliJ style), reduced motion, and progress export/import as JSON.

**Onboarding** happens on first visit, and every step is skippable.

1. A 12-question Java placement quiz. Module 1 lessons whose topics the learner answers correctly are marked "known", but stay open for review.
2. Interview timeline: 2, 4, 8 or 12 weeks.
3. Target level: entry, mid or senior.
4. Round styles to prepare for (multi-select): OOD discussion, machine coding, code design, practical multi-part, data-structure design.

Generate a weekly study plan from the answers, and let the learner change it anytime. An entry-level plan covers Modules 0–8 and 10, lessons 9.1–9.8, and Tier 1–2 problems. A senior plan covers everything, including all of Module 9 and Tier 3.

**Routes:** `/`, `/learn`, `/learn/:moduleId/:lessonId`, `/patterns`, `/patterns/:patternId`, `/playground`, `/playground/:vizId`, `/problems`, `/problems/:problemId`, `/problems/:problemId/mock`, `/practice/:mode`, `/workspace/:exerciseId`, `/reference/:page`, `/settings`.

## 5. The lesson page

Every lesson uses one fixed layout and one fixed order, so learners always know where they are.

**Layout.** On desktop (1280 px and up): a collapsible curriculum nav on the left, a reading column in the center (max 70 characters wide), and a right rail with "On this page" and the lesson's key terms. Code blocks and diagrams may break out wider than the text, and any code block can open in the full workspace. Focus mode hides both rails; on mobile, the rails become drawers.

**Order.** Every lesson follows this sequence exactly:

1. **Header:** module, title, the idea in one sentence, reading time, prerequisite chips, and "You'll be able to…" with 2–3 outcomes.
2. **The analogy:** a short real-life comparison in an "Intuition" callout.
3. **The pain:** a short piece of working but messy Daily Grind Java, plus a change request that shows why it hurts.
4. **The idea, step by step:** 3–6 short steps, each paired with a diagram: the UML structure, then a runtime animation of the objects at work.
5. **The code:** a minimal, complete Java example that compiles and runs, with a toggle for line-by-line notes and a Run button.
6. **Before and after:** a side-by-side diff of the refactor, with the same change request applied to both versions and the files each one had to touch.
7. **Try it:** the lesson's Java exercise in the workspace, plus a visualizer where one exists.
8. **When to use it, and when not:** a table with use it when, avoid it when, what it costs, and simpler alternatives.
9. **In the JDK and real code:** real, verifiable examples from the Java standard library, such as `Comparator` for Strategy or a `BufferedReader` wrapping a `Reader` for Decorator.
10. **In the interview:** when to bring it up, "Say it like this" sample sentences, three follow-up questions with model answers, and red flags.
11. **Common mistakes:** 3–5 items.
12. **Check yourself:** 4–6 mixed questions, including at least one predict-the-output question; every option is explained.
13. **Key takeaways:** exactly three.
14. **Go deeper** (collapsed): variations, thread-safety notes, the modern-Java alternative, and the classic form of any modern feature used (records, sealed types, switch expressions) for interview environments on older Java.
15. **Footer:** previous and next lesson, mark complete, and add this lesson's flashcards to the review deck.

Module 0 and Module 10 lessons adapt steps 3–9 into worked examples; every other lesson uses all fifteen steps.

**Inline behavior.**

- Every glossary term gets a dotted underline. Hover or tap shows a one-line plain-English definition with a link to the glossary.
- Every acronym is spelled out on first use in each lesson.
- Class and method names in the prose (`FeeStrategy`) highlight the matching code lines and diagram node on hover.
- A thin reading-progress bar sits at the top of the page.

## 6. Curriculum

All 106 lessons below ship, across eleven modules. Each row gives what the lesson must cover, the analogy to open with, and its Java exercise. Treat these as minimums: add whatever a complete, correct explanation needs. Every exercise is real Java with starter code and JUnit tests (section 9).

### Module 0 — Start here

| # | Lesson | Must cover |
| --- | --- | --- |
| 0.1 | What low-level design is | LLD vs. high-level design: high-level design picks the services and data stores; LLD designs the classes, interfaces and code inside one of them. What interviewers evaluate: clarifying, modeling, principles, patterns with reasons, working code, extensibility, concurrency. Analogy: system design plans the city; LLD draws one building's floor plan and wiring. |
| 0.2 | How to use Blueprint LLD | Study plans, the placement quiz, and how lessons, exercises, problems and mock rounds fit together |
| 0.3 | Your Java workspace | How code runs here (compile, run, test); reading compiler errors; JUnit basics (a test, an assertion, a failure message); packages in the file tree; exporting a project to IntelliJ. Ends with the first exercise: make a failing test pass. |

### Module 1 — Java you'll lean on

The placement quiz can mark these lessons as known. Each one focuses on how the feature is used in design, not on syntax alone.

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 1.1 | Classes, objects and constructors | Fields, methods, `this`, constructor overloading and chaining, static vs. instance members | A cookie cutter (class) and its cookies (objects) | Model a `BankAccount` with deposit and withdraw |
| 1.2 | Encapsulation and access modifiers | private, package-private, protected, public; protecting invariants; behavior methods instead of setters | A TV remote hides the circuitry | Fix a class with public fields so its balance can never go negative |
| 1.3 | References, aliasing, == vs. equals | Reference semantics; Java passes references by value; mutation through aliases; defensive copies | Two remotes controlling the same TV | Find and fix an aliasing bug in `Order.getItems()` |
| 1.4 | equals, hashCode and toString | The contracts; why HashMap and HashSet break without them; records generate them | Two copies of the same book edition go on the same shelf | Make `Point` work correctly as a map key |
| 1.5 | Immutability and records | final fields, unmodifiable collections, defensive copying, records with validation in compact constructors | A printed receipt vs. a whiteboard | Make `Money` immutable and validated |
| 1.6 | Inheritance and polymorphism | extends, overriding, `super`, dynamic dispatch, overloading (decided at compile time) vs. overriding (decided at run time), final classes | "Play" means something different for a song, a podcast and an audiobook | Predict-the-output set, then implement `Shape.area()` polymorphically |
| 1.7 | Abstract classes vs. interfaces | Default and static methods, implementing several interfaces, how to choose between the two | A half-built house template vs. a building code everyone must follow | Model `Notifier` as an interface with email and SMS implementations |
| 1.8 | Enums with behavior | Fields, constructors and methods on enums; per-constant behavior; EnumMap and EnumSet; switch on enums | Traffic-light colors that each know what comes next | Build `OrderStatus` with allowed transitions |
| 1.9 | Generics for reusable designs | Type parameters, bounded types (`<T extends Comparable<T>>`), wildcards and PECS, type erasure in one paragraph | A labeled box that only holds one kind of thing | Write a generic `InMemoryRepository<T, ID>` |
| 1.10 | Choosing the right collection | List, Set, Map, Deque, PriorityQueue, TreeMap, LinkedHashMap; their costs; iteration and ConcurrentModificationException; comparators | A playlist, a guest list, a dictionary, a stack of plates, an ER triage line | Build a leaderboard with TreeMap or PriorityQueue |
| 1.11 | Exceptions and error handling | Checked vs. unchecked, custom exceptions, try-with-resources, throwing vs. returning Optional, failing fast | A fire alarm, and the evacuation plan you must have | Add `InsufficientFundsException` and handle it at the right layer |
| 1.12 | Lambdas, functional interfaces, streams | Function, Predicate, Supplier, Consumer; method references; when streams read better than loops, and when they don't | Handing someone a recipe card instead of hiring a chef | Replace anonymous classes with lambdas; filter orders with a stream |
| 1.13 | Sealed types and pattern matching | Sealed interfaces, records, `instanceof` patterns, switch expressions, exhaustiveness; Java 21 switch patterns in a labeled note | A closed menu: the kitchen knows every dish that exists | Model `PaymentResult` as a sealed hierarchy |
| 1.14 | Packages and project structure | Packages, naming conventions, one public class per file, the standard layout for interview code (model, service, repository, strategy, exception) | Folders in a filing cabinet | Reorganize a one-file solution into packages |

Visuals: an object-memory visualizer (stack frames, heap objects, references as arrows) for 1.1–1.5, a HashMap bucket visualizer for 1.4, a method-dispatch visualizer for 1.6, and a "Which collection?" flowchart for 1.10.

### Module 2 — Thinking in objects

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 2.1 | From requirements to objects | Noun and verb analysis and its limits; candidate classes vs. real ones; attributes vs. classes | Underlining the characters and actions in a story | Pick the classes for Daily Grind's ordering from a requirements paragraph |
| 2.2 | Assigning responsibilities | Who should own each behavior: information expert, creator and controller (GRASP in plain words); CRC cards | In a restaurant, the chef cooks and the waiter takes orders | Move misplaced methods to the classes that own the data |
| 2.3 | Relationships between classes | Association, aggregation, composition, dependency, inheritance, realization, and how each one looks in Java code | Teacher and students; a team and its players; a house and its rooms; a chef and a borrowed knife | Write the fields and parameters for a given diagram |
| 2.4 | Multiplicity and navigability | 1, 0..1, *, 1..*; one-way vs. two-way references, and what two-way links cost | One-way vs. two-way streets | Decide which side holds each reference |
| 2.5 | Reading and drawing UML class diagrams | Compartments, visibility symbols (+ - # \~), abstract and interface notation, static members, generics, the legend | The symbols on a building's floor plan | Draw the diagram for given code in the UML builder (auto-checked) |
| 2.6 | Sequence diagrams | Lifelines, activation bars, synchronous vs. asynchronous messages, returns; diagramming one use case | A comic strip of who talks to whom, in order | Put the messages for "place order" in the right order |
| 2.7 | State diagrams | States, transitions, events, guards, actions; turning a diagram into code | A board game's rules for moving between squares | Implement `Order` transitions from a state diagram |
| 2.8 | Cohesion and coupling | The two dials of design: how focused a class is, and how much it depends on others | A drawer that holds only utensils; appliances on standard plugs vs. hard-wired | Split a low-cohesion class into two focused ones |
| 2.9 | Entities, value objects and services | Identity vs. value; where business rules live; anemic vs. rich domain models | A person stays the same person after a name change; any $20 bill is as good as another | Replace `double price` with a `Money` value object |
| 2.10 | Tell, don't ask; the Law of Demeter | Avoiding `a.getB().getC().doX()` chains; pushing behavior to the data's owner | Ask a friend to pay; don't reach into their wallet | Refactor a chain of getters into one well-named method |
| 2.11 | Designing a class's public API | Clear names, small surfaces, command–query separation, no boolean flag parameters, Optional vs. exceptions, static factory methods | A good appliance has few buttons, each clearly labeled | Redesign a confusing `ReservationManager` API |

Visuals: a UML-to-code linker for 2.3–2.5, the sequence and state diagram players for 2.6–2.7, and a dependency graph that redraws as the code changes for 2.8.

### Module 3 — Design principles

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 3.1 | Single Responsibility Principle | One reason to change; spotting mixed responsibilities | A receipt printer that also calculates tax | Split `Invoice` into calculation, formatting and storage |
| 3.2 | Open/Closed Principle | Extend without modifying; variation points; the switch-on-type smell | A power strip: plug in new devices without rewiring the house | Add a discount type without editing existing classes (a design check confirms) |
| 3.3 | Liskov Substitution Principle | Subtypes must keep the parent's promises; rectangle vs. square; stronger preconditions; surprise exceptions | A toy duck that needs batteries isn't a drop-in duck | Fix a `Bird.fly()` hierarchy where penguins throw |
| 3.4 | Interface Segregation Principle | Small, role-based interfaces; clients depend only on what they use | An 80-button remote vs. a simple one | Split a fat `Machine` interface (print, scan, fax) |
| 3.5 | Dependency Inversion Principle | High-level policy depends on abstractions, not on low-level details | A lamp plugs into a socket, not straight into the power plant | Decouple `OrderService` from a concrete database class |
| 3.6 | Dependency injection by hand | Constructor injection; a composition root; why services shouldn't `new` their collaborators; frameworks like Spring in one paragraph | A restaurant gets ingredients from suppliers instead of farming | Inject a fake `Clock` and repository to make a service testable |
| 3.7 | Composition over inheritance | The fragile base class problem, class explosions, delegation | LEGO bricks vs. a single molded toy | Replace an inheritance explosion (`ElectricSportsCar`, …) with composition |
| 3.8 | Program to an interface | Declaring variables and parameters by role; swapping implementations | Hiring "a licensed driver," not "my cousin Bob" | Swap a concrete type for an interface and plug in a second implementation |
| 3.9 | Encapsulate what varies | Finding the part that changes and isolating it | A camera body with interchangeable lenses | Isolate tax rules that differ by country |
| 3.10 | DRY, KISS and YAGNI | Avoiding duplication, keeping it simple, not building for imaginary needs; the rule of three; when the principles conflict | Don't build a six-lane highway to a village | Remove speculative generality from an over-built design |
| 3.11 | Design by contract, failing fast | Preconditions, postconditions, invariants; validating at the boundary; `Objects.requireNonNull` | A vending machine's deal: enough money in, item and change out | Add invariant checks to `Account` |
| 3.12 | Minimizing mutability | Why immutable objects are simpler and safe to share; controlled state changes through methods | A signed contract vs. a sticky note | Make order lines immutable while status changes go through methods |

Visuals: every principle lesson includes a change-impact meter. The same change request is applied to the before and after versions, and the meter counts the files each one touched.

### Module 4 — Clean code and refactoring

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 4.1 | Names that explain | Intention-revealing names, consistent vocabulary, no cryptic abbreviations or noise words | A labeled spice jar vs. an unlabeled one | Rename a cryptic class until its tests read like sentences |
| 4.2 | Small methods and guard clauses | Extract method, early returns, flattening nested ifs | A recipe split into clear, numbered steps | Flatten a nested if pyramid |
| 4.3 | Code smells to recognize | Long method, large class, feature envy, data clumps, primitive obsession, switch statements, shotgun surgery, divergent change | A mechanic's list of warning sounds | Spot the smells by clicking the offending lines |
| 4.4 | Replacing conditionals with polymorphism | Turning switch-on-type into strategies, states or subclasses | Sorting mail into departments instead of one clerk reading every letter | Refactor a `switch (vehicleType)` |
| 4.5 | Refactoring safely | Characterization tests, small steps, IDE refactorings, keeping tests green | Renovating one room at a time while living in the house | Refactor legacy code while every test stays green |
| 4.6 | Testing your design | JUnit basics, arrange–act–assert, readable test names, fakes vs. mocks (Mockito in one paragraph), testing through interfaces | Crash-testing a car before anyone drives it | Write tests for a parking-fee calculator |

### Module 5 — Creational patterns

Every pattern lesson in Modules 5–7 includes the pattern's UML structure, a runtime animation, a minimal Java implementation, real JDK examples, and when not to use it.

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 5.1 | What design patterns are | Intent, structure and participants; the 23 classic patterns in three families; the cost of "pattern-itis" | Recipes in a cookbook: proven, but you don't cook them all at once | Match problems to pattern families (quiz) |
| 5.2 | Singleton | One instance; eager, lazy, holder idiom and enum singleton; thread safety; why singletons hurt testing; prefer injection | One control tower per airport | Make a lazy singleton thread-safe (a concurrency test checks) |
| 5.3 | Factory Method and simple factories | Separating creation from use; static factory methods | Ordering "a pizza" and letting the kitchen decide how to make that type | Build a `VehicleFactory` for the parking lot |
| 5.4 | Abstract Factory | Creating families of related objects that must match | Furniture sold as matching collections | Create matching payment-provider parts (client, validator, refunder) |
| 5.5 | Builder | Telescoping constructors, readable construction, validation in `build()`, immutable results | Ordering a custom sandwich step by step | Write `Order.Builder` for Daily Grind |
| 5.6 | Prototype | Copying objects; shallow vs. deep copies; copy constructors over `Cloneable` | Photocopying a filled form, then editing a few fields | Deep-copy a document with nested lists |
| 5.7 | Object Pool | Reusing expensive objects; leasing and returning | A library lends books instead of printing new ones | A small pool guarded by a Semaphore (links to Module 9) |

### Module 6 — Structural patterns

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 6.1 | Adapter | Making an incompatible interface fit what your code expects | A travel plug adapter | Adapt a `LegacyPaymentGateway` to `PaymentProcessor` |
| 6.2 | Decorator | Adding behavior by wrapping; Java I/O streams as the classic example | Adding milk and syrup to a coffee; wrapping a gift in layers | Price and describe drink add-ons by wrapping |
| 6.3 | Facade | One simple entry point over a complicated subsystem | A hotel concierge | Write a `CheckoutFacade` over inventory, payment and notifications |
| 6.4 | Proxy | Controlling access: virtual, protection, caching and remote proxies; `java.lang.reflect.Proxy` in one paragraph | A receptionist who screens visitors | Add a caching proxy in front of a slow `PriceService` |
| 6.5 | Composite | Treating single objects and groups the same way | Folders that hold files and other folders | A menu of categories and items that computes totals |
| 6.6 | Bridge | Splitting two dimensions that vary independently to avoid a class explosion | Any style of remote works with any brand of TV | Separate `Notification` types from delivery `Channel`s |
| 6.7 | Flyweight | Sharing common state across many objects; `Integer.valueOf` caching | A font: every "e" on the page reuses the same glyph | Share piece data across a chess board's 32 pieces |

### Module 7 — Behavioral patterns

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 7.1 | Strategy | Swappable algorithms behind one interface; lambdas as strategies | Choosing fastest, shortest or no-tolls in a maps app | Add a pricing strategy without editing `Checkout` |
| 7.2 | Observer | Subscribers notified of changes; push vs. pull; leaks from forgotten listeners | Subscribing to a channel and getting upload alerts | Notify the kitchen and the customer when an order's status changes |
| 7.3 | Command | Requests as objects: queueing, logging, undo and redo, macro commands | A written order ticket in a restaurant | Undoable order edits (add item, remove item, change size) |
| 7.4 | State | Behavior that changes with internal state; the State pattern vs. an enum-based state machine | A phone's ring, vibrate and silent modes | A coffee machine's idle, brewing and out-of-water states |
| 7.5 | Template Method | A fixed sequence of steps with overridable steps and hooks; how it differs from Strategy | A recipe where only the filling changes | A report exporter with shared steps and format-specific ones |
| 7.6 | Chain of Responsibility | Passing a request along handlers until one handles it; middleware; cash dispensers | Support escalation: agent, supervisor, manager | An expense approval chain by amount |
| 7.7 | Iterator | Walking a collection without exposing its insides; `Iterable` and `Iterator`; fail-fast iterators | A TV's "next channel" button | Make a custom playlist iterable, including a shuffle order |
| 7.8 | Mediator | Objects talk through a hub instead of to each other | An air traffic control tower | A chat room mediator |
| 7.9 | Memento | Saving and restoring snapshots without exposing internals | Save points in a video game | Save and restore a cart's state, with a history limit |
| 7.10 | Visitor | Adding operations to a fixed set of types; double dispatch; when sealed types and switch replace it | A tax inspector applying different rules to different businesses | Two visitors over the menu tree: total price and an allergen report |
| 7.11 | Specification and Interpreter | Business rules as composable objects (and, or, not); evaluating tiny expressions | Shop filters: brand is X and price under Y | Filter products with composed specifications; evaluate `price < 100 AND brand = "X"` |
| 7.12 | Null Object and Optional | Replacing null checks with a do-nothing object or an explicit Optional | A placeholder card that holds a seat | Replace null discounts with `NoDiscount` |
| 7.13 | Choosing the right pattern | The "Which pattern?" flowchart; look-alikes: Strategy vs. State vs. Command, Decorator vs. Proxy vs. Adapter, Factory Method vs. Abstract Factory vs. Builder | Choosing a tool by the job, not by how shiny it is | Scenario quiz: pick a pattern and justify it |

### Module 8 — Structuring real code

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 8.1 | Layers for interview code | model, repository, service, strategy, exception and a driver; which way dependencies point | Departments with clear reporting lines | Sort given classes into layers (architecture checks verify) |
| 8.2 | Repositories with in-memory storage | Repository interfaces and map-backed implementations; generating IDs; why storage stays swappable | A warehouse clerk who fetches items so you never walk the shelves | Implement an in-memory repository with safe ID generation |
| 8.3 | The service layer | Orchestrating use cases while business rules stay in the domain objects | A conductor who cues the musicians but doesn't play their parts | Implement `BookingService.book()` |
| 8.4 | Error handling strategy | An exception hierarchy, validation vs. domain errors, clear messages, where to catch | A hospital triage desk deciding where each problem goes | Design the exceptions for a booking flow |
| 8.5 | Events inside one application | Domain events and an in-process event bus that decouple side effects | A school bell that everyone reacts to in their own way | Publish `OrderPlaced` and handle it in two listeners |
| 8.6 | Extension points | Registries of strategies (`Map<Key, Supplier<…>>`), configuration-driven behavior, avoiding giant factories | A power strip with labeled sockets | Register strategies in a map instead of a switch |
| 8.7 | Testing and demoing in machine coding | What to test in 90 minutes, tests as the demo, fake clocks and seeded randomness, a readable driver | A cooking show: the finished dish proves the recipe | Write a driver and tests for a small library system |

### Module 9 — Concurrency for LLD

| # | Lesson | Must cover | Analogy | Java exercise |
| --- | --- | --- | --- | --- |
| 9.1 | Why concurrency shows up in LLD | Shared mutable state; many users acting at once; what interviewers expect at each level | Two people withdrawing from a joint account at the same moment | Spot the shared state in a booking service |
| 9.2 | Threads and executors | Thread, Runnable, Callable, ExecutorService, thread pools, Futures; virtual threads (Java 21) in one paragraph | A fixed team of cashiers serving one line | Process orders on a fixed thread pool |
| 9.3 | Race conditions | Read–modify–write and check-then-act; why `count++` isn't safe | Two people editing the same spreadsheet cell at once | Expose a race in a counter with a test, then fix it |
| 9.4 | synchronized and intrinsic locks | Mutual exclusion, reentrancy, choosing what to lock and for how long | A single-occupancy restroom with one key | Make `BankAccount` thread-safe |
| 9.5 | Visibility, volatile, happens-before | Why one thread may not see another's write; volatile flags; safe publication with final fields | A shared whiteboard vs. a private notepad | Fix a stop flag that never stops the worker |
| 9.6 | Explicit locks | ReentrantLock, tryLock with timeouts, fairness, Conditions, ReadWriteLock | A library reading room: many readers, but a writer works alone | Make a read-heavy cache use a ReadWriteLock |
| 9.7 | Atomics and compare-and-set | AtomicInteger, AtomicReference, compare-and-set retry loops, LongAdder | "Save only if nobody changed it since I looked" | A lock-free ID generator |
| 9.8 | Concurrent collections | ConcurrentHashMap (`computeIfAbsent`, `merge`), CopyOnWriteArrayList, ConcurrentLinkedQueue, BlockingQueue; why synchronized wrappers don't make compound actions safe | A bank with many tellers serving different accounts in parallel | A thread-safe per-user counter using `merge` |
| 9.9 | Producer–consumer | BlockingQueue, poison pills, backpressure; wait and notify in one paragraph | A conveyor belt between a baker and a packer | An order-processing pipeline |
| 9.10 | Deadlock, livelock, starvation | The four conditions for deadlock; consistent lock ordering; tryLock with timeouts | Two cars meeting on a one-lane bridge | Fix a money transfer that deadlocks |
| 9.11 | Coordination tools | Semaphore, CountDownLatch, CyclicBarrier; Phaser in one paragraph | A parking-gate counter; a launch countdown; friends who leave once everyone arrives | Limit concurrent downloads with a Semaphore |
| 9.12 | Designing thread-safe classes | Immutability, confinement, lock granularity (one global lock vs. per-entity locks), lock striping, thread-safe lazy initialization | One key for the whole hotel vs. one key per room | Per-show locks in a ticket booking service |
| 9.13 | Optimistic vs. pessimistic locking | Version numbers, retry loops, compare-and-set on domain objects; when each one wins | Checking whether a shared doc changed before saving vs. locking it while you edit | Optimistic seat booking with versions |
| 9.14 | Async workflows with CompletableFuture | thenApply, thenCompose, allOf, error handling, timeouts | Ordering delivery and tracking it while you do other things | Query three suppliers concurrently and pick the best price |
| 9.15 | Testing concurrent code | Starting threads together with a latch, repeated runs, timeouts; why "it passed once" proves nothing | Crash-testing a car many times, not once | Write a stress test for a thread-safe counter |

Visuals: a thread-interleaving stepper for 9.3, lock timelines with one lane per thread for 9.4, 9.6 and 9.10, a compare-and-set retry animation for 9.7, a producer–consumer belt for 9.9, and a deadlock cycle diagram for 9.10.

### Module 10 — The LLD interview playbook

| # | Lesson | Must cover | Practice |
| --- | --- | --- | --- |
| 10.1 | The five round styles | OOD discussion, machine coding, code design, practical multi-part, data-structure design: what each looks like and how it's judged (section 7 lists where each is commonly reported) | Round-style quiz |
| 10.2 | The framework | Clarify → entities → relationships → public API → class diagram → patterns → code → edge cases and concurrency → extensions → tests; time budgets for 45, 60 and 90 minutes | Interactive timeline |
| 10.3 | Clarifying requirements | The checklist: actors, core use cases, constraints, limits, concurrency, persistence, input and output, extensibility, out of scope | "Ask the interviewer" drill |
| 10.4 | Finding entities and relationships live | A worked example from prompt to first diagram, thinking aloud | UML builder drill |
| 10.5 | Designing the public API | The service methods a driver calls; command–query separation; return types; errors | API critique cards |
| 10.6 | Coding under time pressure | A walking skeleton first, compiling every few minutes, the core flow before extras, in-memory repositories, a readable driver | Timed kata |
| 10.7 | Handling new requirements | Spotting variation points early without over-engineering; changing code safely when Part 2 arrives | Evolving-requirements kata |
| 10.8 | Concurrency questions in LLD | Where they come up, what to lock, how to answer at entry vs. senior level | "What if two users…?" drills |
| 10.9 | Explaining your choices | Templates such as "I'm using X here because Y varies independently of Z"; naming the patterns you chose not to use, and why | Phrase cards |
| 10.10 | What each level is expected to show | Entry: clean object-oriented code that works. Mid: principles, patterns with reasons, extensibility, basic thread safety. Senior: trade-offs, concurrency depth, API design, driving the session. Level names differ by company (entry level is L3 at Google, E3 at Meta, SDE I at Amazon). | Rubric grid |
| 10.11 | Mistakes that sink candidates | God classes, anemic models or over-engineering, pattern stuffing, inheritance for reuse, ignoring invalid input, public mutable state, no driver or tests, compiling only at the end, poor time management | "Spot the mistake" code reviews |

## 7. Problem bank

The bank holds 46 problems in three tiers, from easy to hard, all solved in Java with tests. Build the ten flagship problems (★) first; together they cover the widest range of patterns, data structures and concurrency.

### Round styles

| Style | What happens | Typical length | Commonly reported at |
| --- | --- | --- | --- |
| OOD discussion | Clarify, draw the class diagram, write the key classes and methods; working code is a bonus | 45–60 min | Amazon, Microsoft, Bloomberg, Adobe, Salesforce and many others |
| Machine coding | Build a modular, runnable solution in an IDE with a demo or tests; judged on correctness, extensibility and readability | 90–120 min | Indian product companies such as Flipkart, Swiggy, PhonePe and Razorpay; Uber's India offices |
| Code design | Design and implement a component, then extend it as new requirements arrive | About 60 min | Atlassian |
| Practical multi-part | A realistic problem in parts that build on each other; clean, extensible code matters as much as passing cases | 45–60 min | Stripe, Databricks, Rippling, Coinbase |
| Data-structure design | Implement a class with performance guarantees, such as O(1) operations, and explain the choices | About 45 min | Google, Meta, Amazon and others, inside coding rounds |

These patterns come from candidate reports, and formats vary by team, level and year. Show them with a "last reviewed" date, link each style to the lessons that prepare for it, and never claim that a company asks a specific question.

**Legend for the tables below.** OOD = OOD discussion, MC = machine coding, CD = code design, PM = practical multi-part, DS = data-structure design. ★ marks a flagship problem. Each problem has two or three parts (P1, P2, P3). Later parts arrive as new requirements, exactly as in real rounds, and each part has its own tests.

### Tier 1 — Foundations

| # | Problem | Styles | Patterns and concepts | Parts |
| --- | --- | --- | --- | --- |
| 1 | Tic-tac-toe | DS, MC | Board, Player and Game classes; O(1) win check with row, column and diagonal counters; player strategies | P1: 3×3, two players. P2: N×N board, still O(1) per move. P3: undo (Command) and a simple bot (Strategy). |
| 2 | ★ Parking lot | OOD, MC | Spot-allocation and fee strategies, factories, enums | P1: one floor; park, unpark, tickets. P2: many floors, spot sizes, hourly fee rules. P3: several entry gates at once, never double-assigning a spot. |
| 3 | ★ Vending machine | OOD, MC | State pattern, enums, inventory | P1: select, pay, dispense, return change. P2: stock tracking and sold-out handling. P3: refill mode and several payment methods (Strategy). |
| 4 | Library management | OOD | Entities and relationships, repositories, search specifications, Observer | P1: add, borrow, return. P2: reservations and fine policies (Strategy). P3: notify the next reader when a reserved book comes back. |
| 5 | Snake and ladder | MC | Board, dice strategy, a turn queue, polymorphic cells | P1: the classic game. P2: configurable board and several dice. P3: new special cells added without editing the game loop. |
| 6 | Coffee machine (Daily Grind) | OOD, MC | Builder, Decorator for add-ons, inventory, Observer | P1: recipes and ingredients. P2: priced add-ons. P3: low-ingredient alerts. |
| 7 | Logger framework | OOD, CD | Chain of Responsibility for levels, sink and formatter strategies | P1: levels and a console sink. P2: several sinks and formats. P3: asynchronous logging on a background thread. |
| 8 | Shopping cart and discounts | CD, PM | Strategy, Specification, composing discounts; money as `long` cents | P1: cart totals. P2: coupon rules (percent off above a threshold, buy one get one). P3: stacking vs. best-discount rules. |
| 9 | Task manager | OOD, MC | Filters as specifications, comparator strategies, Command for undo | P1: create, update, tag, complete. P2: filter and sort. P3: undo, redo and an activity log. |
| 10 | Traffic signal controller | OOD | State, timers, Mediator | P1: cycle through the states. P2: pedestrian requests. P3: coordinate several intersections. |
| 11 | Notification service | OOD, CD | Observer, channel strategies, templates, retries | P1: email, SMS and push channels. P2: user preferences and templates. P3: retries with backoff and per-channel rate limits. |
| 12 | Hit counter | DS | Sliding time window, circular buffer, injected clock | P1: hits in the last 5 minutes. P2: counts per key. P3: thread-safe with bounded memory. |

### Tier 2 — Core interview problems

| # | Problem | Styles | Patterns and concepts | Parts |
| --- | --- | --- | --- | --- |
| 13 | ★ Elevator system | OOD, MC | State, scheduling strategies (first-come, SCAN, LOOK), a dispatcher | P1: one elevator. P2: several elevators with a dispatch strategy. P3: concurrent requests, plus maintenance and emergency modes. |
| 14 | ★ Splitwise | MC | Split strategies (equal, exact, percent), a balance sheet, debt simplification | P1: equal splits and balances. P2: exact and percent splits with validation. P3: simplify a group's debts. |
| 15 | ★ Movie ticket booking | MC, OOD | Show, Screen, Seat and Booking; seat holds that expire; booking states | P1: search shows and book seats. P2: temporary holds that expire. P3: two users, one seat, never a double booking. |
| 16 | ★ LRU cache | DS | HashMap plus a doubly linked list, generics, O(1) operations | P1: get and put with a capacity. P2: per-entry TTL with an injected clock. P3: thread safety and an eviction listener. |
| 17 | LFU cache | DS | Frequency buckets, O(1) eviction, tie-breaking | P1: get and put. P2: least-recent tie-breaking. P3: a pluggable eviction policy shared with the LRU cache. |
| 18 | ★ Rate limiter | CD, PM, DS | Token bucket, fixed window and sliding window strategies; an injected clock | P1: a token bucket for one client. P2: per-client limits with configurable algorithms. P3: correct under concurrent requests. |
| 19 | ATM | OOD | State, Chain of Responsibility for banknotes, a bank interface | P1: balance, withdraw, deposit. P2: dispense by denomination. P3: daily limits and safe concurrent access to one account. |
| 20 | Chess | OOD, MC | Piece polymorphism, move validation, Command for history | P1: board and legal moves. P2: check and checkmate. P3: undo and move notation. |
| 21 | Snake game | CD | A deque for the body, a set for O(1) collision checks, food strategies | P1: move and grow. P2: walls and self-collision. P3: food types and scoring rules. |
| 22 | Hotel booking | OOD | Room types, availability by date range, pricing and cancellation strategies | P1: search and book. P2: cancellation policies. P3: concurrent bookings and overbooking limits. |
| 23 | Car rental | OOD | Inventory, reservations, pricing strategies, Decorator for add-ons | P1: reserve, pick up, return. P2: late fees and insurance add-ons. P3: several branches and transfers between them. |
| 24 | Food delivery | MC | Order states, restaurant search specifications, assignment strategies, Observer | P1: browse and order. P2: order lifecycle and status updates. P3: assign delivery partners without double assignment. |
| 25 | Ride sharing | MC, OOD | Trip states, matching and surge-pricing strategies | P1: request a ride and match the nearest driver. P2: trip lifecycle and fares. P3: concurrent requests without double-assigning a driver. |
| 26 | Meeting room scheduler | MC, DS | Interval conflicts with TreeMap, a room-selection strategy | P1: book without conflicts. P2: recurring meetings. P3: find the earliest common free slot. |
| 27 | In-memory pub-sub | MC, CD | Topics, partitions, offsets, consumer groups | P1: publish and subscribe with offsets. P2: consumer groups. P3: concurrent producers and consumers, and replay from an offset. |
| 28 | Digital wallet | MC, PM | Accounts, transactions, idempotency keys, statements | P1: add money and transfer. P2: history with filters. P3: concurrent transfers without deadlock, and idempotent retries. |
| 29 | ★ In-memory file system | DS, OOD | Composite, path parsing, Visitor, search specifications | P1: mkdir, ls, write and read files. P2: find by name, size and extension with composable filters. P3: move, rename and permissions. |
| 30 | ★ Key-value store with transactions | CD, PM, DS | A transaction stack; nested begin, rollback and commit | P1: get, set, delete. P2: nested transactions. P3: TTLs and thread safety. |
| 31 | Q&A site (Stack Overflow-style) | OOD | Questions, answers, votes, reputation rules, tags | P1: post and vote. P2: reputation and accepted answers. P3: search and sort by tags and votes. |
| 32 | Online auction | OOD, MC | Auction states, bid rules, outbid notifications | P1: create auctions and bid. P2: closing and picking winners. P3: concurrent bids, applied in the right order. |

### Tier 3 — Hard and senior-level

| # | Problem | Styles | Patterns and concepts | Parts |
| --- | --- | --- | --- | --- |
| 33 | ★ Task scheduler | MC, CD | Priority and delay queues, ScheduledExecutorService, retry strategies | P1: one-off tasks. P2: recurring tasks. P3: a worker pool with retries and cancellation. |
| 34 | Thread pool from scratch | DS, CD | Worker threads, BlockingQueue, rejection policies | P1: run Runnables on N workers. P2: Callables with Futures. P3: graceful vs. immediate shutdown. |
| 35 | Bounded blocking queue | DS | ReentrantLock with two Conditions | P1: blocking put and take. P2: offer and poll with timeouts. P3: many producers and consumers under stress. |
| 36 | Connection pool | CD | Object pool, Semaphore, leases, a Proxy that returns connections on close | P1: acquire and release. P2: timeouts and a size cap. P3: validate and evict broken connections. |
| 37 | In-memory database | MC, PM | Tables, typed columns, indexes, a query builder, filter specifications | P1: create, insert, select with where. P2: indexes and order by. P3: simple transactions. |
| 38 | Order matching engine | MC, DS | An order book of TreeMap price levels with FIFO queues, price–time priority, trade events | P1: limit orders and matching. P2: market orders and cancellations. P3: concurrent submissions with one writer per symbol. |
| 39 | Spreadsheet with formulas | CD, PM | Interpreter for formulas, a dependency graph, topological recompute | P1: set and get values. P2: formulas like `=A1+B2` that recompute. P3: cycle detection and incremental updates. |
| 40 | Rule engine | CD, PM | Specification, Interpreter, rule priority, explanations | P1: evaluate expense rules. P2: composite rules loaded from data. P3: explain which rule fired; add rule types without editing the engine. |
| 41 | HTTP router with middleware | CD, DS | A trie of path segments, path parameters, wildcards, Chain of Responsibility | P1: exact routes. P2: `/users/:id` and wildcards. P3: ordered middleware that can short-circuit. |
| 42 | Text editor with undo | DS, CD | Command, Memento, a gap buffer | P1: insert, delete, move the cursor. P2: undo and redo. P3: find-and-replace that undoes as one step. |
| 43 | Workflow engine | CD | A table-driven state machine, guards, actions, event history | P1: define and run a workflow. P2: guards and actions. P3: history and replay. |
| 44 | Multi-level cache | CD | Chain of Responsibility (L1, then L2, then the store), write-policy and eviction strategies | P1: two-level reads. P2: write-through and write-back. P3: thread safety and hit-ratio stats. |
| 45 | In-process event bus | CD | Observer, Mediator, typed events with generics, executors | P1: synchronous publish by event type. P2: async delivery, ordered per subscriber. P3: retries and a dead-letter list. |
| 46 | Payment flow | CD, PM | State, provider strategies, Adapter for third-party APIs, idempotency | P1: authorize, capture, refund. P2: several providers behind adapters, with routing. P3: idempotency keys and safe retries. |

### The problem page

Every problem page has two modes.

**Try it first** is the default.

- The interviewer's prompt, short and deliberately vague.
- An "Ask the interviewer" panel with 10–14 candidate clarifying questions and canned answers. The learner picks the ones they would ask; afterwards, each question is marked must-ask, useful or irrelevant, with the reason.
- The workspace (section 8): a UML panel, the multi-file Java editor, visible tests and a timer.
- Parts unlock in order. P2's requirement appears once P1's tests pass (or on demand), just as an interviewer adds requirements mid-round.
- Three progressive hints per part.

**Walkthrough** opens after an attempt, or on demand, and always follows this order:

1. Clarifying questions and the answers that shaped the design.
2. Requirements: functional, non-functional (extensibility, thread safety, in-memory storage) and out of scope.
3. Use cases and the public API: the service methods a driver calls, with Java signatures.
4. Entities and relationships, with one line on why each class exists.
5. The class diagram in stages (P1, then P2, then P3), with additions animated in.
6. Patterns used and why, plus patterns deliberately not used and why.
7. A sequence diagram of the main flow, and a state diagram wherever states matter.
8. The full Java solution, file by file, with line notes and a runnable demo.
9. Concurrency: what is shared, what guards it, and why that lock granularity.
10. Edge cases and validation.
11. Tests, and what each one proves.
12. Extensions: "what if…" follow-ups, each with the design change and a code diff.
13. The time and space cost of the core operations, where relevant.
14. Common mistakes on this problem.
15. What a strong answer shows at entry, mid and senior level.
16. A self-assessment rubric, with misses linked to the lessons that teach them.

## 8. The Java workspace and code runner

The workspace is where learners write, compile, run and test real Java. Every exercise, problem and mock interview opens in it.

**Layout.**

- Left: a file tree organized by package, with buttons to add a class, interface, enum or record from a template.
- Center: editor tabs.
- Right (collapsible): the requirements panel (P1, P2, P3), the UML panel and notes.
- Bottom: an output panel with Console, Tests, Design checks and Problems (compile errors) tabs.
- Toolbar: Run (the driver's `main` method), Run tests, Submit (adds the hidden tests), Reset to starter, Format, View solution (after an attempt) and Export project. Interview mode adds a timer.

**Editor.** Monaco with Java highlighting, bracket matching, auto-indent, multiple cursors, and VS Code or IntelliJ keybindings. Ctrl/Cmd+Enter runs the tests. Compile errors appear as squiggles with javac's message, and clicking one in the Problems tab jumps to its line. Full Java IntelliSense is out of scope; offer keyword and snippet completion instead (`psvm`, `sout`, `fori`).

**Compiler errors in plain English.** For the 30 most common javac errors (cannot find symbol, incompatible types, missing return statement, unreported exception, non-static method referenced from a static context, and so on), show a one-line explanation and the usual fix under the raw message.

**Tests.**

- Visible tests are readable and editable by the learner; hidden tests run on Submit.
- Results list each test by its `@DisplayName` in plain English, with expected vs. actual and a link to the lesson that covers it.
- Concurrency tests run many times (for example, 50) and report "Passed 50 of 50 runs."

**Design checks.** Structural tests written with reflection and ArchUnit appear in their own tab, each with an explanation.

- Examples: "`PricingStrategy` is an interface with at least two implementations"; "`ParkingLot` depends on `FeeStrategy`, not on concrete fee classes"; "no public mutable fields"; "classes in `model` don't depend on `service`".
- A file-unchanged check supports Open/Closed exercises: "You added the feature without editing `Checkout.java`."
- Design checks never claim to judge everything. The self-review rubric covers the rest.

**Saving and history.** Code autosaves per exercise in IndexedDB, and every run stores a snapshot the learner can return to. After an attempt, "View solution" shows the reference beside the learner's code, with a diff.

**Export.** "Export project" downloads a Gradle project as a zip (src/main/java, src/test/java, JUnit configured, and a README with the problem and its parts) that opens directly in IntelliJ, since many machine-coding rounds happen in an IDE.

**The runner.**

- The frontend talks to a `JavaRunner` interface. It sends the files and a mode (run, test or submit), and gets back compile errors with file and line, stdout, stderr, test results, design-check results, the duration, and whether the run timed out.
- Default implementation: a small runner service in Docker with JDK 21 (or 25), JUnit Jupiter with its console launcher, ArchUnit and google-java-format. It writes the files to a temporary folder, compiles them, runs the tests, parses the report and returns JSON.
- Language level is a setting: Java 17 by default (`javac --release 17`, which matches most interview environments), with Java 21 as an option.
- Sandbox limits: about 10 seconds of wall time per run, 512 MB of memory, 1–2 CPUs, no network, a non-root user, a read-only image, a temporary folder wiped after every run, and caps on output size, file count and total source size.
- Local-first: `docker compose up` starts the web app and the runner on the learner's own machine. If the runner is ever hosted publicly, put it behind authentication and rate limiting.
- Alternatives can sit behind the same interface: a self-hosted execution engine such as Judge0, if it runs multi-file Java with JUnit; or an in-browser JVM such as CheerpJ, only after verifying that it supports the Java version and license you need.
- When the runner is offline, lessons still work, and the workspace says exactly what to do: "The code runner isn't running. Start it with `docker compose up runner`."

## 9. Exercises, practice and mock interviews

Every lesson ends in a Java exercise, and the Practice section adds quick drills and timed mock rounds on top.

**Java exercise types.** Each ships with starter files, visible tests, hidden tests, design checks where relevant, three hints, a reference solution and an explanation of that solution.

- **Kata:** implement a class or feature until the tests pass.
- **Refactor:** messy code with passing tests. Improve the design while the tests stay green and the design checks pass.
- **Bug hunt:** code with a real defect, such as broken equals and hashCode, a ConcurrentModificationException, an aliasing leak or a race condition. Find it, fix it, and make the failing test pass.
- **Extend the design:** a Part 2 requirement arrives. Implement it while the old tests still pass, ideally without editing old classes.
- **Concurrency:** make shared state safe. Tests run many times, with threads started together.

**Quick-practice types.**

- **Predict the output:** a short Java snippet and a question. The answer key comes from actually running the snippet in CI, so it can't be wrong.
- **Spot the smell or violation:** click the lines that break a principle; the reveal explains each one.
- **Which pattern fits?:** a scenario with 3–4 options, every option explained.
- **UML builder:** drag classes and interfaces, add members, and connect relationships. A rule-based checker gives partial credit and specific feedback, such as "A parking lot *has* floors; use composition, not inheritance."
- **Order the steps:** drag to reorder sequence-diagram messages or framework steps, with full keyboard support.
- **Flashcards:** spaced repetition (a simple Leitner box system is fine) with a daily review queue on Home. Each lesson contributes 5–8 cards.

**Mastery.**

- A lesson is "done" when it has been read and its exercise attempted.
- It is "mastered" when its exercise passes all hidden tests, its quiz score is at least 80%, and its flashcards have reached a review interval of a week or more.
- Each module shows a progress ring. Streaks are optional and can be switched off.
- No badges, confetti or sound effects. Completion gets a small, quiet check animation.

**Self-review rubric.** Exercises, problems and mocks share one rubric, and each item links to the lesson that teaches it: correctness; clear responsibilities; extensibility at the right variation points; naming and readability; patterns used for a reason, and not overused; encapsulation, with no public mutable state; validation and error handling; thread safety when required; tests and a demo; time management.

**Mock interview mode.**

1. The learner picks a round style and a problem (or a random one from a tier): OOD discussion (45 min), data-structure design (45 min), code design or practical multi-part (60 min), or machine coding (90 min).
2. A phase timer follows the framework from lesson 10.2, adjusted to the style. Each phase opens with a short interviewer prompt, such as "What would you like to clarify?"
3. The "Ask the interviewer" panel answers clarifying questions from the problem's canned list.
4. New requirements arrive mid-round at set times ("Part 2: support several floors"), as they do in real code-design and machine-coding rounds.
5. Near the end, 2–3 follow-ups appear, such as "Two cars reach the last spot at the same moment. What happens?"
6. At the end, hidden tests and design checks run. The learner scores the session with the rubric, then compares their code and diagram side by side with the reference.
7. "Review next" links point to the lessons behind any missed rubric items, and session history shows scores over time.

**Optional AI design review** (off by default). An endpoint on the runner service sends the learner's code and the rubric to an LLM and returns comments that cite rubric items and line numbers. The API key lives in a server environment variable, never in the browser. The review appears only after the learner's own self-review, and it never replaces the tests.

## 10. Diagrams, UML and visualizers

Diagrams are the app's one bold visual element. Build a small custom SVG diagram engine instead of using Mermaid or generic libraries: every diagram is data (section 15), rendered by the same components, and able to animate step by step.

**The blueprint panel.** Every diagram sits on a deep blueprint-blue panel with a fine white grid. Line work is white, nodes are white cards, and anything that moves (method calls, events, requests) travels as a signal-yellow dot. The interface around the panels stays quiet.

**UML class diagrams use correct notation, always.**

| Element | How it's drawn |
| --- | --- |
| Class | A white card with three compartments: name, fields, methods |
| Abstract class | Name in italics, plus «abstract» |
| Interface | «interface» above the name |
| Enum or record | «enum» or «record» above the name (the second is a Java-specific label) |
| Visibility | + public, - private, # protected, \~ package-private |
| Static member | Underlined |
| Association | Solid line; an open arrowhead shows navigability |
| Aggregation | Solid line with a hollow diamond at the whole |
| Composition | Solid line with a filled diamond at the whole |
| Inheritance | Solid line with a hollow triangle pointing to the parent |
| Realization | Dashed line with a hollow triangle pointing to the interface |
| Dependency | Dashed line with an open arrowhead |
| Multiplicity | Labels such as 1, 0..1, \* and 1..\* at each end |

- Members switch between UML style (`- balance: Money`) and Java style (`private Money balance;`), since learners know Java first.
- The UML legend is always one click away.
- Code and diagram are linked: hovering a class highlights its file, and hovering a field that creates a relationship highlights that arrow.
- Diagrams build up in stages (P1, P2, P3), with new classes and arrows animating in.

**Other diagram types**, all in the same style:

- **Sequence diagrams:** lifelines, activation bars and numbered messages. Synchronous calls are solid lines with filled arrowheads, asynchronous messages have open arrowheads, and returns are dashed. They animate step by step.
- **State diagrams:** rounded states, transitions labeled event \[guard\] / action, a filled circle for the start and a bullseye for the end. An interactive runner lets learners fire events, watch transitions, and see rejected events explained.
- **Decision flowcharts:** "Which pattern?", "Which collection?", "Abstract class or interface?" The learner answers, the path lights up, and the end node gives a recommendation with the reason.

**Runtime visualizers** are data-driven step players, also collected in the Playground:

- **Object memory:** stack frames and heap objects, with references as arrows; aliasing, mutation, defensive copies, == vs. equals.
- **Method dispatch:** static type vs. runtime type; which overload and which override run, and why.
- **HashMap buckets:** hashing, collisions, and what happens to lookups when hashCode is broken.
- **Pattern animations:** Strategy swapping, Observer broadcasting, Decorator layers wrapping as prices add up, Chain of Responsibility passing a request along, State transitions, a Command queue with its undo stack, Composite recursion, Proxy interception with cache hits, Adapter conversion, Builder assembly, the Mediator hub, a Memento timeline, Visitor double dispatch, an Iterator cursor, Template Method's fixed skeleton with highlighted hooks, Flyweight sharing, and two threads racing to create a Singleton.
- **Concurrency:** one lane per thread; a step-through interleaving of `count++`; lock ownership bars; waiting and blocked states; a deadlock cycle; a compare-and-set retry loop; a producer–consumer belt; a thread pool's queue and workers.
- **Problem data structures:** the LRU cache's map and linked list, an order book's price levels, a router's trie, an elevator's SCAN path.

**Step player.** Previous, Play, Next and Restart controls, a "Step 3 of 7" counter, and a caption under the panel for each step. The ← and → keys step through.

**Layout and accessibility.** Nodes snap to an 8 px grid, edges route orthogonally and never cross labels, and beginner diagrams hold at most about nine classes. Every diagram has a text description, and a "Describe this diagram" toggle lists its classes and relationships (or its steps) as text. With reduced motion on, animations become discrete numbered states.

## 11. Reference: cheat sheets and glossary

The Reference section is for fast lookup, especially the night before an interview.

**Cheat sheets** fit on one screen each and print cleanly. Ship these fourteen: UML notation; SOLID on one page; all 23 classic patterns plus Object Pool, Specification and Null Object (intent, analogy, when to use, when not); look-alike patterns side by side; the "Which pattern?" flowchart; Java collections and their costs; the Java concurrency toolkit; code smells and the refactorings that fix them; the clarifying-questions checklist; the machine-coding checklist; a problem-to-pattern map; time budgets per round style; common javac errors explained; and trade-off phrases.

**The glossary** holds 250+ terms across Java, object-oriented design, UML, patterns, concurrency and interviews. Each has a plain-English definition of 25 words or fewer, a one-line Java example where it helps, and links to the lessons that use it. It is alphabetical, searchable and filterable by module, and the same data powers the inline term popovers.

**The Java quick reference** lists every language feature the app uses, each with a tiny example and the minimum Java version it needs.

## 12. Design system: premium, no AI slop

The direction is an engineering blueprint made for a learner, shared with the Blueprint system design app. The blueprint diagram panels are the single bold element; everything around them is quiet, precise and cool-toned, and the editor feels like a calm, well-set IDE.

**Typography.** Use two clearly distinct families, self-hosted.

| Role | Typeface | Size / line height |
| --- | --- | --- |
| Lesson titles | Barlow Semi Condensed, 600 | 40/44 px |
| Section headings | Barlow Semi Condensed, 600 | 28/34 px |
| Subheadings | Atkinson Hyperlegible Next, 700 | 19/28 px |
| Body text | Atkinson Hyperlegible Next, 400 | 18/30 px |
| UI and small text | Atkinson Hyperlegible Next, 400–700 | 14/20 px |
| Code, editor, UML members | Atkinson Hyperlegible Mono | 15/24 px; 14/22 px in the editor |

- Sentence case everywhere. No all-caps labels, and no single accented word inside a headline.
- Prose is left-aligned, at most 70 characters per line.
- Numbers use tabular figures.
- Monospace is only for real code (the editor, inline identifiers, UML members), never for decorative labels.

**Color tokens.** Every color comes from CSS variables; nothing uses a default framework palette.

| Token | Light | Dark | Use |
| --- | --- | --- | --- |
| Canvas | #F2F4F7 | #0D1726 | App background |
| Paper | #FFFFFF | #142238 | Reading surface, editor, node cards |
| Ink | #13233A | #E6ECF5 | Primary text |
| Graphite | #4E5D73 | #9AA9BF | Secondary text, captions |
| Rule | #D9DEE6 | #26364F | Hairlines and borders |
| Blueprint | #1D4E89 | #7FA8E0 | Links, primary buttons, progress |
| Blueprint panel | #173A63 | #173A63 | Diagram panels, in both themes |
| Signal | #FFC832 | #FFC832 | Moving dots, the active step, key-phrase highlights at about 45% opacity; use sparingly |
| Alert | #C8372A | #FF7A6B | Errors, failing tests |
| Success | #1A7A4D | #5BD39A | Passing tests, correct answers |

**Code theme.** Restrained, and derived from the same tokens.

| Token | Light | Dark |
| --- | --- | --- |
| Keywords | #1D4E89 | #7FA8E0 |
| Types and class names | #0F6E7A | #5CC8D4 |
| Strings | #1A7A4D | #5BD39A |
| Numbers | #B35C00 | #F5B14C |
| Annotations | #B0306A | #F08CB4 |
| Comments | #4E5D73, italic | #9AA9BF, italic |

Body text and code meet WCAG AA (4.5:1) in both themes.

**UML styling.** Class cards are white on the blueprint panel, with a thin top edge that marks the kind: ink for classes, graphite for abstract classes, teal for interfaces, amber for enums, green for records. Stereotypes are graphite, class names are Barlow Semi Condensed 600, and members use the code font. Relationship lines are white, with diamonds and triangles drawn exactly to the notation table in section 10.

**Shape and space.**

- A 4 px spacing scale.
- Radius by hierarchy: 6 px for buttons and inputs, 8 px for node cards, 12 px for panels, fully rounded only for chips.
- Separation by space and 1 px rules. No card shadows; only popovers, dialogs and the command palette get one soft shadow.
- Asymmetric, left-aligned layouts, never centered stacks of identical cards.

**Motion.** Diagram animations are the one orchestrated motion. Interface motion only answers an action (opening, expanding, running tests, stepping a diagram) and lasts 150–200 ms with ease-out. No fade-and-slide-up entrances, no hover lift on cards, no bouncy springs. Respect `prefers-reduced-motion` everywhere.

**Callouts.** A 3 px left rule in the callout's color, with its type as the bold first word of the text: **Intuition.** (blueprint), **In the interview.** (success green), **Common mistake.** (alert red), **Simplification.** (graphite), **Java note.** (teal) for language details, and a collapsible **Go deeper**. No filled colored boxes, no emoji.

**Home screen.** Home opens straight into learning: a "Continue" card with the current lesson or problem, a one-line recap and a live miniature of its diagram. Beside it sit today's reviews, this week's plan, module progress rings and one recommended problem.

**Interface copy.** Sentence case, active voice, plain verbs. Buttons say exactly what happens ("Run tests", "Submit solution", "Start mock interview"), and results reuse the same words ("Tests passed: 8 of 8"). Errors say what went wrong and how to fix it. Empty states say what to do next. Never append arrows to link or button text.

**Never do this.**

- Cream or beige backgrounds with a high-contrast serif display and a terracotta accent
- Near-black backgrounds with a single acid-green or vermilion accent
- Purple-to-blue gradients, gradient text, glassmorphism, neon glows, decorative gradient washes
- Identical rounded cards with the same grey shadow, or one radius on everything
- All-caps eyebrow labels, labels joined with middle dots, monospace used as decoration
- Numbered markers on content that isn't a sequence
- A marketing landing page with a hero, a stat row and a grid of feature cards
- Emoji as icons or bullets, or mixed icon styles (use Lucide only, at 1.5 px stroke)
- Stock illustrations, 3D blobs, AI-generated images
- Hype copy: "Unlock your potential", "Supercharge", "Seamless", "Level up"
- Lorem ipsum, placeholder text, `// TODO` in shipped code, or "coming soon"
- Confetti, badge spam, sound effects
- Overlapping diagram nodes, labels crossing lines, or UML arrows that break the notation table

## 13. Writing style and Java code style

**Writing.** Write like a friendly senior engineer pairing at a whiteboard: second person, direct, calm, a little warm, never hyped.

- Keep the main path in plain English, around a grade 8–10 reading level, without losing technical accuracy.
- Keep paragraphs to four sentences or fewer, one idea each, built from short sentences.
- Define every term on first use, spell out every acronym, and link the glossary.
- Prefer concrete Java examples to abstract statements.
- Use real-world examples only when they're verifiable (the JDK, well-known open-source libraries). Never invent statistics or company claims.
- Quiz explanations run 1–2 sentences per option and explain the reasoning.
- Avoid these words and phrases: "delve", "robust", "leverage", "seamless", "cutting-edge", "it's important to note", "in conclusion".

**Java code style.** Every reference solution, example and starter file follows these rules, so learners absorb good habits just by reading.

| Rule | Detail |
| --- | --- |
| Language level | Java 17 (`--release 17`), no preview features; Java 21 features only inside labeled notes |
| Dependencies | Solutions use only the JDK. Tests use JUnit Jupiter; design checks use ArchUnit. |
| Files and packages | One public top-level type per file; a package per problem, split into `model`, `service`, `repository`, `strategy` and `exception` as needed |
| Fields | `private final` by default; mutable state only where the domain needs it |
| Construction | Constructor injection; arguments validated with `Objects.requireNonNull` and clear messages; static factory methods where a name helps |
| Variation points | Interfaces named by role (`FeeStrategy`, `SpotAllocator`), with implementations injected |
| Values | Records for value objects (`Money`, `Location`), validated in compact constructors |
| Closed sets | Enums, with `EnumMap` and `EnumSet` where keyed by an enum |
| Money | `long` cents or `BigDecimal`, never `double` |
| Time and randomness | Inject `java.time.Clock` and a seeded `Random`, so tests are deterministic |
| Missing values | `Optional` for lookups that may find nothing; domain-specific unchecked exceptions for rule violations |
| Shared state | No static mutable state; a comment on every guarded field naming its lock; lock ordering documented |
| Size | Short methods (about 20 lines or fewer), guard clauses, no magic numbers |
| Documentation | A one- or two-line Javadoc on each class stating its responsibility |
| Demo | A `Main` or `Demo` class that runs the main flows with readable output |
| Tests | `@DisplayName` in plain English, arrange–act–assert, one behavior per test |
| Formatting | google-java-format |

## 14. Tech stack and architecture

Blueprint LLD is a React front end plus one small Java runner service. Every line of Java the app shows comes from a real project that compiles and passes its tests in CI.

**Front end.**

- Vite, React and TypeScript in strict mode, with React Router.
- Tailwind CSS configured entirely from the design tokens.
- Motion (formerly Framer Motion) for animation, and Radix UI primitives for popovers, dialogs, tabs, sliders and tooltips.
- Monaco (`@monaco-editor/react`) for the Java editor, with the custom code theme.
- @xyflow/react (React Flow), used only for the UML builder canvas.
- Zustand persisted to IndexedDB for progress, code drafts, flashcard schedules, settings and mock history; progress exports and imports as JSON.
- cmdk for the command palette, and MiniSearch for full-text search.
- JSZip for project export.
- Vitest and Testing Library for front-end logic: the spaced-repetition scheduler, the UML checker and visualizer step logic.

**Runner service.** A minimal HTTP service in Docker, exposing `POST /run`, `POST /test` and `POST /submit`. Each run executes `javac` and the JUnit console launcher as child processes under a separate unprivileged user, with the time, memory and process limits from section 8. The runner container has no outbound internet access. `docker compose up` starts the front end and the runner together.

**Repository layout.**

```text
apps/
  web/                 the React app
  runner/              the Java runner service and its Dockerfile
content/
  lessons/             lesson text and metadata (TypeScript), one file per lesson
  problems/            problem metadata and walkthrough text, one file per problem
  glossary.ts
  cheatsheets/
java-content/          one Gradle build holding every line of Java the app shows
  lessons/             runnable examples, e.g. lesson-7-1-strategy/
  exercises/           starter/, solution/, test-visible/, test-hidden/, design-checks/
  problems/            solutions and tests per part, e.g. parking-lot/
  snippets/            predict-the-output snippets
tools/
  extract-content/     packages Java files and captured outputs for the web app
docker-compose.yml
```

**The Java content pipeline.**

1. Every Java file the app displays lives in `java-content` and is pulled into the web app at build time (with Vite `?raw` imports or a JSON bundle from `tools/extract-content`). The code on screen is exactly the code that compiled.
2. CI compiles everything with `--release 17` and runs every test.
3. Reference solutions must pass all of their tests and design checks.
4. Starter code must compile (unimplemented methods throw `UnsupportedOperationException`) and must fail at least one test, so no exercise starts out solved.
5. Predict-the-output snippets run in CI, and their captured output becomes the answer key.
6. The build fails if any lesson, exercise or problem misses its definition of done (section 18).

## 15. Content model

All content follows these TypeScript types. Extend them when needed, but keep the shape.

```ts
type ModuleId = 'm0' | 'm1' | 'm2' | 'm3' | 'm4' | 'm5' | 'm6' | 'm7' | 'm8' | 'm9' | 'm10';

type JavaFileRef = {
  path: string;            // e.g. 'parkinglot/strategy/FeeStrategy.java'
  source: string;          // filled at build time from java-content
  readOnly?: boolean;
};

type Lesson = {
  id: string;                          // 'strategy'
  module: ModuleId;
  order: number;
  title: string;
  idea: string;                        // the idea in one sentence
  minutes: number;                     // 10–15
  prerequisites: string[];             // lesson ids
  outcomes: string[];
  analogy: { title: string; body: string };
  pain: { story: string; code: JavaFileRef[]; changeRequest: string };
  steps: Block[];                      // "The idea, step by step"
  example: { files: JavaFileRef[]; mainClass: string; lineNotes: Record<string, string> }; // key 'path:line'
  beforeAfter: { before: JavaFileRef[]; after: JavaFileRef[]; filesTouched: { before: number; after: number } };
  exerciseId: string;
  visualizerIds: string[];
  whenToUse: { useWhen: string[]; avoidWhen: string[]; costs: string[]; alternatives: string[] };
  inTheJdk: { api: string; explanation: string }[];
  interview: {
    whenToMention: string;
    sayItLikeThis: string[];
    followUps: { q: string; a: string }[];
    redFlags: string[];
  };
  mistakes: string[];
  quiz: Question[];
  takeaways: [string, string, string];
  deeper?: Block[];
  flashcards: { front: string; back: string }[];
  glossaryTerms: string[];
  related: string[];
};

type Block =
  | { kind: 'prose'; md: string }
  | { kind: 'callout'; tone: 'intuition' | 'interview' | 'mistake' | 'simplification' | 'javaNote'; md: string }
  | { kind: 'uml'; diagram: UmlDiagram; caption: string }
  | { kind: 'sequence'; spec: SequenceSpec; caption: string }
  | { kind: 'state'; spec: StateSpec; caption: string }
  | { kind: 'visualizer'; id: string; preset?: Record<string, unknown> }
  | { kind: 'code'; files: JavaFileRef[]; runnable?: boolean }
  | { kind: 'table'; columns: string[]; rows: string[][]; caption?: string }
  | { kind: 'decision'; tree: DecisionNode }
  | { kind: 'quickCheck'; question: Question };

type Exercise = {
  id: string;
  kind: 'kata' | 'refactor' | 'bugHunt' | 'extend' | 'concurrency';
  title: string;
  brief: string;                       // markdown
  starter: JavaFileRef[];
  visibleTests: JavaFileRef[];
  hiddenTests: JavaFileRef[];
  designChecks: JavaFileRef[];         // reflection and ArchUnit tests
  unchangedFiles?: string[];           // paths that must stay identical (Open/Closed checks)
  repeatRuns?: number;                 // for concurrency tests
  hints: [string, string, string];
  solution: JavaFileRef[];
  solutionNotes: string;               // markdown
  lessonId: string;
};

type Question =
  | { kind: 'single' | 'multi'; prompt: string; code?: string; options: { text: string; correct: boolean; why: string }[] }
  | { kind: 'predictOutput'; prompt: string; snippetId: string; distractors: string[]; why: string } // the right answer is the output captured in CI
  | { kind: 'order'; prompt: string; items: string[]; why: string }                                  // items listed in the correct order
  | { kind: 'spotLines'; prompt: string; file: JavaFileRef; answerLines: number[]; why: Record<number, string> };

type UmlClass = {
  id: string;
  name: string;
  kind: 'class' | 'abstract' | 'interface' | 'enum' | 'record';
  fields: { visibility: '+' | '-' | '#' | '~'; name: string; type: string; isStatic?: boolean }[];
  methods: { visibility: '+' | '-' | '#' | '~'; name: string; params: string; returns: string; isStatic?: boolean; isAbstract?: boolean }[];
  x: number;                           // grid units
  y: number;
};

type UmlRelation = {
  id: string;
  from: string;
  to: string;
  kind: 'association' | 'aggregation' | 'composition' | 'dependency' | 'inheritance' | 'realization';
  fromMultiplicity?: string;
  toMultiplicity?: string;
  label?: string;
  navigable?: boolean;
};

type UmlDiagram = {
  classes: UmlClass[];
  relations: UmlRelation[];
  stages?: { caption: string; add: string[]; focus?: string[] }[];   // ids revealed at each stage
};

type Problem = {
  id: string;
  number: number;
  title: string;
  tier: 1 | 2 | 3;
  flagship?: boolean;
  styles: ('OOD' | 'MC' | 'CD' | 'PM' | 'DS')[];
  minutes: 45 | 60 | 90;
  prompt: string;                      // as the interviewer would say it
  askTheInterviewer: { q: string; answer: string; importance: 'mustAsk' | 'useful' | 'irrelevant'; why: string }[];
  parts: {
    id: 'P1' | 'P2' | 'P3';
    requirement: string;
    starter: JavaFileRef[];
    visibleTests: JavaFileRef[];
    hiddenTests: JavaFileRef[];
    designChecks: JavaFileRef[];
    hints: [string, string, string];
    diagram: UmlDiagram;
  }[];
  walkthrough: {
    requirements: { functional: string[]; nonFunctional: string[]; outOfScope: string[] };
    api: { signature: string; description: string }[];
    entities: { name: string; why: string }[];
    patternsUsed: { pattern: string; why: string }[];
    patternsNotUsed: { pattern: string; why: string }[];
    sequence?: SequenceSpec;
    states?: StateSpec;
    solution: JavaFileRef[];
    concurrency?: string;
    edgeCases: string[];
    testsExplained: { test: string; proves: string }[];
    extensions: { whatIf: string; change: string; before: JavaFileRef[]; after: JavaFileRef[] }[];
    complexity?: { operation: string; time: string; space: string }[];
    mistakes: string[];
    levelSignals: { level: 'entry' | 'mid' | 'senior'; signals: string[] }[];
  };
  followUps: { q: string; a: string }[];
  rubric: { item: string; weight: number; lessonId?: string }[];
};
```

Define the helper types (SequenceSpec, StateSpec, DecisionNode) in the same spirit. The content check in the build (section 14) validates every object against these types and against the definition of done.

## 16. Gold-standard example lesson

Every lesson should match the depth and voice of this condensed version of lesson 7.1. The full lesson adds the diagrams, visualizer, quiz and flashcards described in section 5.

### Lesson 7.1: Strategy, or swapping the algorithm without touching the code (12 min)

**Idea.** Strategy puts each version of an algorithm in its own class behind one interface, so you can swap versions without editing the code that uses them.

**Intuition.** A maps app offers fastest, shortest and no-tolls routes. The trip is the same; only the rule for picking the route changes, and you choose it at the last moment.

**The pain.** Daily Grind's pricing started simple. Then came happy hour, student discounts and loyalty pricing, all in one method:

```java
// PriceCalculator.java
public class PriceCalculator {
    public long totalCents(long subtotalCents, String promo) {
        if (promo.equals("HAPPY_HOUR")) {
            return subtotalCents * 80 / 100;
        } else if (promo.equals("STUDENT")) {
            return Math.max(subtotalCents - 100, 0);
        } else if (promo.equals("LOYALTY")) {
            return subtotalCents * 90 / 100;
        }
        return subtotalCents;
    }
}
```

**Change request:** "Marketing will add a new promotion every month." Every new promotion means editing this method, a typo such as `"HAPY_HOUR"` silently charges full price, and every promotion's tests must run again.

**The idea, step by step** (UML structure, then an animation of `Checkout` calling whichever strategy it holds):

1. Name what varies: the pricing rule.
2. Put it behind one interface, `PricingStrategy`.
3. Give each rule its own small class.
4. Inject the chosen rule into `Checkout`, which never needs to know which one it has.

**The code** (five files):

```java
// PricingStrategy.java
public interface PricingStrategy {
    long apply(long subtotalCents);
}

// HappyHourPricing.java
public final class HappyHourPricing implements PricingStrategy {
    @Override
    public long apply(long subtotalCents) {
        return subtotalCents * 80 / 100; // 20% off, rounded down
    }
}

// StudentPricing.java
public final class StudentPricing implements PricingStrategy {
    private static final long DISCOUNT_CENTS = 100;

    @Override
    public long apply(long subtotalCents) {
        return Math.max(subtotalCents - DISCOUNT_CENTS, 0);
    }
}

// Checkout.java
import java.util.Objects;

public final class Checkout {
    private final PricingStrategy pricing;

    public Checkout(PricingStrategy pricing) {
        this.pricing = Objects.requireNonNull(pricing, "pricing");
    }

    public long totalCents(long subtotalCents) {
        if (subtotalCents < 0) {
            throw new IllegalArgumentException("subtotal must not be negative");
        }
        return pricing.apply(subtotalCents);
    }
}

// Main.java
public class Main {
    public static void main(String[] args) {
        Checkout happyHour = new Checkout(new HappyHourPricing());
        System.out.println(happyHour.totalCents(500)); // 400

        PricingStrategy regular = subtotal -> subtotal; // a lambda is a strategy too
        System.out.println(new Checkout(regular).totalCents(500)); // 500
    }
}
```

**Before and after.** The same change request (add a weekend promotion) touches `PriceCalculator.java` and its tests before. After, it adds one new file and touches nothing else.

**Try it.** Add `LoyaltyPricing` (10% off, rounded down) without editing `Checkout.java`. Visible tests check totals for 0, 999 and 1,000 cents. A design check confirms that `LoyaltyPricing` implements `PricingStrategy` and that `Checkout.java` is unchanged.

**When to use it, and when not.** A table compares an if/else chain, an enum with behavior, strategy classes and lambdas on how easy each makes adding a rule, testing it and reading the code.

**In the JDK.** A `Comparator` passed to `List.sort` is a sorting strategy. The `RejectedExecutionHandler` given to a `ThreadPoolExecutor` (abort, caller-runs, discard) is a strategy for what to do when the pool is full.

**In the interview.** "Pricing rules change far more often than checkout does, so I'll put each rule behind a `PricingStrategy` interface and inject it into `Checkout`. A new promotion is then one new class, and `Checkout` never changes."

**Follow-ups, with model answers.**

- *Who picks the strategy at runtime?* A small factory or a `Map<PromoCode, PricingStrategy>` registry, so the choice lives in one place instead of an if/else inside `Checkout`.
- *What if two promotions apply at once?* Clarify the business rule first. Then either apply them in a fixed order with a composite strategy, or compute each and pick the cheapest.
- *How is Strategy different from State?* With Strategy, the caller chooses the behavior. With State, the object switches its own behavior as its state changes.

**Red flags.** A strategy for something that will never vary; strategies that reach into the caller's internals.

**Common mistakes.** Choosing the strategy with the same if/else chain inside `Checkout`, which moves the mess instead of removing it; strategies that share mutable state; one strategy interface with many unrelated methods.

**Simplification.** Real pricing needs an explicit rounding rule. This lesson rounds down because integer division does; real systems often use `BigDecimal` with a named `RoundingMode`.

**Key takeaways.**

- Strategy isolates the part that varies behind one interface.
- Inject the strategy; don't choose it inside the class that uses it.
- When the interface has one method, a lambda is often all the strategy you need.

## 17. Build plan

Build in seven phases and stop after each one: summarize what was built and anything that changed from this spec, then wait for review.

- If a phase can't be finished in one pass, finish fewer things completely rather than many things halfway.
- Never leave TODOs or placeholder text in anything marked as shipped.
- Build each visualizer and exercise in the same phase as the lesson that uses it.
- Keep CI green: every Java file compiles and every reference solution passes.

| Phase | Build | Done when |
| --- | --- | --- |
| 1. Foundation | Project setup, tokens, fonts, both themes, app shell and routing. The diagram engine with UML class, sequence and state diagrams. Lesson renderer, callouts, glossary popovers, quiz component, progress store. The Java workspace (Monaco, multi-file tree, output tabs), the Docker runner with tests and design checks, and the `java-content` project with CI. Lessons 1.4 (equals and hashCode) and 7.1 (Strategy) in full, with their exercises and visualizers. | Both lessons meet the definition of done; both exercises compile, run and test through the runner; CI compiles all Java content; everything works at 375 px and 1440 px in both themes |
| 2. Java and objects | All lessons in Modules 0–2; placement quiz, onboarding and study plans; Home; flashcards; the UML builder; project export | Every lesson meets the definition of done |
| 3. Principles and clean code | All lessons in Modules 3–4, with the change-impact meter | As in phase 2 |
| 4. Patterns | All lessons in Modules 5–7, the Patterns catalog and every pattern animation | As in phase 2 |
| 5. Real code and concurrency | All lessons in Modules 8–9, the concurrency visualizers and repeated-run tests | As in phase 2, and concurrency tests pass 50 of 50 runs |
| 6. Interview | Module 10; the problem page with "Ask the interviewer" and parts; mock interview mode; the ten flagship problems in full, then the other 36 | Every problem meets its definition of done |
| 7. Practice and polish | Quick-practice types, cheat sheets, the glossary page, full search, the optional AI review, accessibility and responsive QA | The app-wide checklist in section 18 passes |

## 18. Definition of done

Nothing ships until it passes the checklist for its type, and CI enforces as much of each checklist as it can.

**Each lesson**

- Follows the template in section 5, in order.
- Has the analogy, the pain with a change request, at least two diagrams (one UML, one runtime animation), and a complete Java example that compiles and runs.
- Has a Java exercise that meets the exercise checklist below.
- Has 4–6 quiz questions, at least one of them predict-the-output, with every option explained; 5–8 flashcards; and exactly three takeaways.
- Cites only real, verifiable JDK or library examples.
- Spells out every acronym, links every glossary term, and flags its simplifications.
- Has no paragraph over four sentences, reads in 10–15 minutes, and is technically accurate.

**Each exercise**

- Starter code compiles and fails at least one test.
- The reference solution passes every visible and hidden test and every design check.
- Has three hints, solution notes, and test names in plain English.
- Concurrency exercises pass 50 of 50 runs with the reference solution.

**Each problem**

- Has every walkthrough section from section 7, in order, and an "Ask the interviewer" list of 10–14 questions.
- Has two or three parts, each with its own requirement, starter code, tests, hints and diagram stage.
- Has a full Java solution with a demo class and tests that pass in CI, following the code style in section 13.
- Lists edge cases, concurrency handling where relevant, level signals, five or more follow-ups with answers, and a weighted rubric linked to lessons.

**The whole app**

- Fully keyboard navigable, with visible focus, including the editor and the UML builder.
- Text and code meet WCAG AA contrast in both themes.
- Respects reduced motion.
- Works from 375 px to 1920 px wide. The workspace is built for tablets and larger; on phones, code stays readable and runnable, with a note that editing works best on a bigger screen.
- UML diagrams follow the notation table in section 10 exactly.
- The runner enforces its sandbox limits, and the app explains what to do when the runner is offline.
- CI is green: every Java file compiles, and every reference solution and snippet produces its expected result.
- Nothing from the "Never do this" list in section 12 appears anywhere.
