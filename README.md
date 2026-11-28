# Blueprint LLD

A low-level design learning app in Java: lessons, diagrams, visualizers, and a real Java workspace
that compiles your code and checks it with JUnit tests and design checks.

The full product spec is in [`Blueprint LLD — Build Prompt for a Low-Level Design Learning App in Java.md`](./Blueprint%20LLD%20—%20Build%20Prompt%20for%20a%20Low-Level%20Design%20Learning%20App%20in%20Java.md).
It was built in seven phases, and **all seven are done:** all 106 lessons of Modules 0–10, and all
46 problems of the bank. Each problem has an "Ask the interviewer" drill, two or three parts that open
in the workspace with their own tests, a 16-section walkthrough and a self-review rubric. Mock
interviews time a whole round, with parts and follow-ups arriving as they would in a real one.

Phase 7 added the quick-practice modes (predict the output, spot the smell, which pattern fits, order
the steps), fourteen printable cheat sheets, the Java quick reference, the glossary page, full-text
search in the command palette, self-review for exercises, and an optional AI design review. Earlier
phases added the concurrency visualizers and racing tests, the Patterns catalog and every pattern
animation, the change-impact meter, lessons that load on demand, onboarding with a placement quiz and
weekly study plans, the UML builder and the other visualizers. Each phase's review in `docs/` (from
[`PHASE-1-REVIEW.md`](./docs/PHASE-1-REVIEW.md) to [`PHASE-7-REVIEW.md`](./docs/PHASE-7-REVIEW.md))
lists what was built and what differs from the spec.
Content authors start with [`docs/CONTENT-GUIDE.md`](./docs/CONTENT-GUIDE.md).

## Run it

You need Node 22.22+ (24 recommended) and a JDK 17+ (Docker is optional).

```sh
npm install
npm run runner        # the Java runner on http://localhost:8787 (first start downloads Gradle and JUnit)
npm run dev           # the web app on http://localhost:5173
```

With Docker instead: `docker compose up` starts the web app (port 5173) and the runner (port 8787);
`docker compose up runner` starts only the runner. Lessons work without the runner; Run, tests and
Format need it, and the app says how to start it when it is offline.

### Code intelligence in the editor

With the runner on, the editor works like a small Java IDE:

- **Completion as you type.** Members after a dot (with generics filled in, so `List<String>` offers
  `add(String e)`), names in scope, and every JDK and JUnit type. Picking a type adds its import.
- **Smarter suggestions in context.** `new` lists implementations of the declared type first, a class
  body offers override and implement stubs, and a `case` label lists the enum's constants.
- **Snippets and documentation.** Templates such as `sout`, `psvm` and `fori` (type the prefix, then
  press Tab), and the JDK's own Javadoc in the suggestion list and on hover.
- **Parameter hints.** The current argument is highlighted.
- **Live errors.** javac's errors are underlined as you type, and the Problems tab explains each
  one in plain English.
- **Quick fixes.** Import a class, implement the missing methods, add a throws clause or a
  try/catch, cast, and organize imports.
- **Generators.** A constructor, getters and setters, `toString`, `equals` and `hashCode`.
- **Navigation.** Go to definition (across files), find references, and rename everywhere (a public
  class's file is renamed with it).

All of it is javac itself, running in a long-lived worker JVM beside the runner, so suggestions and
errors match what Run compiles. A completion takes well under 100 ms once warm. The status bar under
the editor says whether it's on and lists the shortcuts for your keymap. Turn it off in Settings, or
on the runner with `RUNNER_ANALYSIS=off`. Without the runner, the editor still offers keywords,
snippets and the file's own words. [`docs/CODE-INTELLIGENCE.md`](./docs/CODE-INTELLIGENCE.md)
describes how it works.

### The optional AI design review

It is off by default. When it is on, the runner sends your code and your self-review marks to the
Anthropic API with its own key; the key never reaches the browser. Each review is one paid request.

```sh
BLUEPRINT_AI_REVIEW=on ANTHROPIC_API_KEY=<your key> npm run runner
```

Then turn on **AI design review** in Settings. The review appears in a self-review once every rubric
item is marked. `BLUEPRINT_AI_REVIEW_MODEL` picks another model (the default is `claude-opus-5-5`,
with server-side fallback to `claude-opus-4-8` when it is overloaded). With Docker, set the same
variables before `docker compose up`: only the `runner-review` container can reach the internet, and
the code sandbox can't reach it. [`apps/runner/API.md`](./apps/runner/API.md) describes `/review`.

## Deploy

The web app goes on **Vercel**: import the GitHub repository, with the repository root or `apps/web`
as the root directory; `vercel.json` sets the rest. The runner can't run on Vercel (it needs a JDK
and long-running processes), so it goes on **Render**, which builds `apps/runner/Dockerfile` from
GitHub using the Blueprint in `render.yaml`. Its settings fit Render's free instance, where runs are
slow, the service sleeps when idle and code intelligence is off. Point the web app at it with
`VITE_RUNNER_URL`. Learners can also run the runner on their own computers, or you can host it on a
Docker server.
[`docs/DEPLOY.md`](./docs/DEPLOY.md) has the steps, the settings and what to check before you open
a runner to the internet.

## Layout

```text
apps/
  web/                 React app (Vite, TypeScript strict, Tailwind from design tokens, Monaco)
  runner/              Java runner service, sandbox harness, content verifier, code intelligence
                       (src/sandbox/.../analysis: the worker behind /analysis), Dockerfile, API.md
content/               lessons, exercises, glossary and curriculum as TypeScript data
  patterns/            one catalog entry per pattern; pattern-catalog.ts lists all 26
  drills/              standalone UML builder drills for Practice
  practice/            which-pattern.ts: the "Which pattern fits?" scenarios
  cheatsheets/         twelve cheat sheets and the Java quick reference (the UML notation and the
                       javac errors sheets are app pages)
  problems/bank/       one module per problem: parts, walkthrough, follow-ups, rubric
  problems/outline.ts  the 46-problem outline, generated from the spec; rubric.ts, framework.ts
                       and roundStyles.ts hold the shared rubric, interview phases and round styles
  placement.ts         the 12-question placement quiz
  generated/           java/: every Java file the app shows, plus captured outputs, one file per
                       lesson folder and exercise; content-meta.json: the index the app loads up front;
                       flashcards.json: every card, loaded only for reviews; practice.json: each
                       problem's main flow, from its sequence diagram, for "Order the steps";
                       search.json: the full-text index, loaded when the command palette first opens
java-content/          one Gradle build holding every line of Java the app shows
  lessons/             runnable units per lesson: pain, example, before/after, go-deeper
  exercises/           starter/, solution/, test-visible/, test-hidden/, design-checks/
  snippets/            predict-the-output programs, whose real output is the answer key, and the
                       quickref-* programs the Java quick reference quotes
  problems/            per problem: p1–p3 exercise folders, and ext-* units for the extensions
tools/extract-content/ packages java-content and the verifier's outputs for the web app
tools/verify-content.mjs        verifies all Java content, or only ids containing a given text
tools/extract-problem-outline.mjs  regenerates content/problems/outline.ts from the spec
docker-compose.yml
```

## The content pipeline

1. `npm run verify:java` compiles every unit with `javac --release 17`, runs every test, checks that
   each starter fails at least one test and each solution passes them all, and captures the output of
   every `Main` and snippet into `java-content/build/verification/report.json`.
   To verify part of it without Gradle (several authors at once), run
   `node tools/verify-content.mjs lesson-2-3-relationships`; each partial report merges into the bundle.
2. `npm run content` writes `content/generated/java/` (one piece per lesson folder and exercise, so a
   lesson loads only its own Java) and `content/generated/content-meta.json` (titles, minutes,
   flashcards and the Java pieces each lesson needs; `tools/content-meta.mjs`), plus the flashcards,
   the order-the-steps drills and the search index. A unit's captured output is used
   only when the sha256 of every source matches what the verifier saw, so the code on screen is the
   code that compiled.
3. `npm test` runs the front-end unit tests and `content/content.test.ts`, which enforces the
   definition of done (section 18 of the spec) for every lesson, exercise, problem and glossary entry,
   and lays out every class and state diagram to check that nothing overlaps.

## Checks

```sh
npm run verify:java     # Java content (Gradle)
npm run content:check   # the bundle matches the verified sources
npm run typecheck
npm test                # Vitest: scheduler, visualizer steps, definition of done
npm run build
node tools/gradlew.mjs runnerTest   # runner unit and end-to-end tests
```

CI (`.github/workflows/ci.yml`) runs all of these on JDK 21 and Node 24, and builds the Docker images
and smoke-tests the sandboxed runner.
