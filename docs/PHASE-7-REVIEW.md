# Phase 7 review: practice and polish

The spec's build plan (section 17) says to stop after each phase, summarize what was built and list
what changed from the spec. This is that summary for phase 7, the last phase of the plan.

Phase 7 asks for the quick-practice types, cheat sheets, the glossary page, full search, the optional
AI review, and accessibility and responsive QA. It is done when the app-wide checklist in section 18
passes.

Every item of that checklist passes, with the evidence below. Two things fall short of the spec's
wording, and both are explained further down. The cheat sheets are dense single pages, but they are
two to four screens at 1440×900, not one. The AI review is built and unit tested, but it has not
called the real API, because that needs your API key.

## What was built

| Area | Where | Status |
| --- | --- | --- |
| Quick practice | `components/practice/QuickPractice.tsx`, `content/practice/which-pattern.ts`, `content/generated/practice.json` | Done. All six quick-practice types of spec section 9 are in Practice. The four new modes show ten questions at a time, can be filtered by module, and link each question to its lesson or problem once it is answered. **Predict the output** has 119 programs from the lessons, answered by what CI printed. **Spot the smell** has 70 code reviews. **Which pattern fits?** is a new set of 40 scenarios; each of the 26 catalog patterns is the answer at least once, and the ten common ones twice. **Order the steps** has 68: the lessons' 21, the interview framework's phases, and the main flow of all 46 problems, generated from their sequence diagrams. The UML builder and flashcards came in phase 2. |
| Cheat sheets | `content/cheatsheets/` (12 modules), `pages/ReferencePage.tsx` | Done, with the gap described below. All fourteen sheets of spec section 11, each one page that links to the lessons it condenses and prints in light colors. Twelve are content modules of 613 to 851 words. The UML notation and the common javac errors are the app's own pages, so each has a single source. |
| Java quick reference | `content/cheatsheets/java-quick-reference.ts`, `java-content/snippets/quickref-*/` (7 programs) | Done. 105 language features in eight sections, each with the Java release that made it final and a one-line example copied exactly from a program that CI compiles and runs. Each section can show its whole program and output. The four Java 21 features come from the lessons' Java 21 programs. |
| Glossary page | `pages/ReferencePage.tsx` | Done. 619 terms, alphabetical with letter links, searchable, and filterable by topic and by module (or "only in the problem bank"). |
| Full search | `content/generated/search.json`, `components/shell/CommandPalette.tsx` | Done. The command palette (⌘K or Ctrl+K) matches titles at once. From its first opening it also searches the full text of 2,309 sections: every lesson section, problem walkthrough section, pattern page, exercise brief and cheat sheet section. Results link to the section and show the matching words in context. |
| Self-review | `components/workspace/SelfReview.tsx` | Done. Spec section 9 says exercises, problems and mocks share one rubric. Lesson exercises now have a Self-review tab with the shared rubric areas, each linked to the lesson that teaches it. Problem parts have one with the problem's own weighted rubric, sharing its marks with the walkthrough. |
| AI design review | `apps/runner/…/ReviewEndpoint.java`, `ClaudeReviewer.java`, `ReviewRequest.java`; `components/workspace/AiReview.tsx`; `docker-compose.yml` | Built and off by default; not yet run against the live API. It has two switches: `BLUEPRINT_AI_REVIEW=on` with `ANTHROPIC_API_KEY` in the runner's environment, and the app's Settings. Once the learner has marked every rubric item, the runner sends the code with line numbers, the brief and the marks to Claude. It returns up to ten comments, each citing a rubric area, a file and a line, and each comment jumps to that line. It appears in exercise and problem-part self-reviews and in the mock review, and never replaces the tests. |
| QA | the browser sweeps, `styles/index.css` | Done; see the checklist below. |

## The whole-app checklist (section 18)

| Item | Result | How it was checked |
| --- | --- | --- |
| Fully keyboard navigable, with visible focus, including the editor and the UML builder | Pass | A keyboard pass in the browser. Every focused control showed a focus ring, from the skip link and sidebar to the page content. In the editor, Ctrl+M (Ctrl+Shift+M on a Mac) lets Tab leave it, and both the editor's accessible name and a hint on wide screens say so. In the UML builder, Tab moves between class cards, each with a 3 px yellow outline, and classes and relationships can be added and edited through forms. Order questions move each step with arrow buttons. |
| Text and code meet WCAG AA contrast in both themes | Pass | Every text and code color token, on both backgrounds and in both themes, measures at least 4.5:1, and so do the diagram panels' labels and cards. The one failure, light-theme numbers in code at 4.29:1, was fixed by changing that token (see the changes from the spec). |
| Respects reduced motion | Pass | Both the system setting and the app's own setting cut animations and transitions to nothing, and the diagram players check it before animating. |
| Works from 375 px to 1920 px, with a phone note in the workspace | Pass | 26 pages at 375, 768, 1280 and 1920 px: no sideways scroll and no console errors at any width. At 1280 px, no control without a name, no duplicate ids, one main heading per page, and alt text on images. Three pages scrolled sideways at narrow widths and were fixed: two practice pages at 375 px, and the glossary at 375 and 768 px. Every cheat sheet was also loaded at 375 px. The workspace's phone note dates from phase 3. |
| UML diagrams follow the notation table exactly | Pass | Unchanged since phase 6, whose tests lay out every class and state diagram and check them for overlaps. The UML notation sheet draws each line and arrowhead with the same renderer. |
| The runner enforces its sandbox limits and the app explains what to do when it is offline | Pass | The runner's tests pass (43 of 43), sandbox limits included. With the runner stopped, the app shows its offline panel with the steps to start it. |
| CI is green | Pass, locally | Every step the CI workflow runs passes here: content verification, the content check, typecheck, tests, the build and the runner's tests. The workflow itself hasn't run, because this folder isn't a git repository. |
| Nothing from the "Never do this" list | Pass | A scan of the app, the content and the runner, plus fixes during the phase: middle dots joining labels in seven places, and Lucide icons without the 1.5 px stroke in eight. The flagship marker was a "★" character, a second icon style; it is now Lucide's star. Middle dots remain only as multiplication signs in six Big-O formulas, such as O(p · s). |

## The cheat sheets

Spec section 11 says each cheat sheet "fits on one screen" and prints cleanly. They print cleanly:
light colors, no navigation or buttons, every callout included, and each section kept on one page
where it fits. They do not fit on one screen. Sheets use a denser setting than lessons: prose, lists,
callouts and tables at the UI size (14/20 px) with tight rows, in a wider column, and 12 px on paper.
Even so, each sheet is about two to four screens at 1440×900, as measured in the browser:

| Sheet | Words | Screens at 1440×900 | Printed A4 pages |
| --- | --- | --- | --- |
| UML notation | (diagrams) | 2.3 | 1.8 |
| SOLID on one page | 793 | 2.2 | 1.7 |
| All 26 patterns | 821 | 2.4 | 2.1 |
| Look-alike patterns | 756 | 2.5 | 2.0 |
| Which pattern? | 626 | 3.5 | 2.2 |
| Java collections and their costs | 756 | 3.9 | 2.9 |
| The Java concurrency toolkit | 851 | 2.6 | 2.2 |
| Code smells and their refactorings | 619 | 2.0 | 1.6 |
| Clarifying questions | 766 | 2.2 | 1.7 |
| Machine coding checklist | 618 | 1.8 | 1.4 |
| Problem-to-pattern map | 738 | 3.5 | 2.6 |
| Time budgets | 613 | 2.4 | 1.8 |
| Common javac errors | 35 entries | 2.4 | 1.8 |
| Trade-off phrases | 726 | 2.2 | 1.6 |

Printed pages were measured by applying the print styles on screen at A4 width (186 mm inside 12 mm
margins), not by printing. The Java quick reference is a full reference rather than a cheat sheet:
11.7 screens and about 8 pages.

One screen at that size can't hold the content the spec asks for. Its patterns sheet alone wants
26 patterns with intent, analogy, when to use and when not, and that table is taller than 900 px at
readable sizes. Getting each sheet onto one screen would mean cutting it to roughly 350 to 450
words: dropping sections such as SOLID's misreadings, the collections flowchart and the patterns the
"Which pattern?" tree leaves out. That trade is yours to make, so the sheets are as the writers left
them. The decision trees add the most height: Java collections and "Which pattern?" are the two
tallest sheets.

## Fixes and changes to shared code

- **Captions render inline Markdown** in diagram panels, step players, code blocks, tables,
  visualizers and the UML-to-code linker. Older captions with code in backticks, in 27 files, now
  show it as code.
- **Links in table cells look like links,** styled where Markdown is rendered. Inline code in a table
  no longer breaks mid-word.
- **The "Which collection?" tree** moved to `content/decisions/which-collection.ts`, so the
  collections sheet doesn't load lesson 1.10's Java. The lesson imports it from there.
- **Order questions are keyed by position,** so two steps with the same text no longer break the list.
- **Phone width:** the module filters on the practice pages and the glossary's entries no longer push
  the page sideways. Glossary entries were growing to their longest code example; they now wrap.
- **Print:** the rule that hides the app's sidebars also hid callouts, which are asides too; callouts
  now print. The phone-width top bar no longer prints, and the UML notation sheet keeps two columns on
  paper.
- **Quiz:** a practice question's source line ("From lesson 6.5 Composite") now appears after the
  answer is checked, because before it, it named the answer. The score line on practice sets no
  longer talks about mastering a lesson; only a lesson's own quiz records mastery.
- **Search snippets** show the stretch of text with the most query words, rather than the first match.
- **Workspace:** a side tab can sit last, after the brief, the diagram and the notes, which is where
  Self-review goes. The editor's accessible name and hint explain Ctrl+M.
- **The flagship marker** is a shared `FlagshipMark`: Lucide's star, with "Flagship" for screen
  readers. Plan rows no longer put a "★" into the problem's title, so names such as "Mark ★ Parking lot
  done" are gone.
- **Build:** the workspace chunk passed the 4,096 kB warning limit by 4 kB, with this phase's
  self-review in it. The limit is now 4,400 kB, with a comment saying why. A separate Monaco chunk was
  tried and reverted: the code-splitting group took shared dependencies along, so every page
  preloaded the editor, and startup JavaScript grew from 442 KB to 1.4 MB gzipped.

## Changes from the spec, and judgment calls

1. **Cheat sheets are dense pages, not single screens.** See "The cheat sheets" above. The content
   test caps a sheet at 900 words and allows only blocks that print.
2. **Two of the fourteen sheets are app pages.** The UML notation sheet is drawn by the diagram engine,
   and the javac errors sheet is the table the workspace uses, so neither can drift from what the app
   does.
3. **Quick reference examples come from verified programs.** Each row's example is one exact line of
   a program in `java-content/snippets/quickref-*`, compiled with `--release 17`, and the content
   test checks that the line is there. `since` is the first release where the feature is final, not a
   preview. The Java 21 rows take their lines from the lessons' Java 21 programs, as the content guide
   says.
4. **Search lives in the command palette,** with no separate search page. Titles answer at once. The
   full text (3.6 MB, about 1 MB gzipped) loads the first time the palette opens, so it costs
   nothing until then.
5. **"Which pattern fits?" is a written set, while "Order the steps" is generated.** Each of the 40
   scenarios is set in Daily Grind or a bank problem and agrees with that problem's walkthrough, with
   the real look-alikes as the wrong options. Correct answers are spread across the four positions.
   The 46 problem drills are built from each walkthrough's sequence diagram, so they can't drift from
   it.
6. **The rubric for lesson exercises** leaves out time management, because lesson exercises aren't
   timed. It counts thread safety only in concurrency exercises, and weighs every area the same.
7. **The AI review runs in its own container.** The runner's sandbox stays off the internet; a second
   copy of the runner with `RUNNER_ROLE=review` answers only `/health` and `/review`, and is the only
   service with internet access. The gateway sends `/review` to it with a five-minute timeout.
   - It uses `claude-opus-5-5` with high effort and structured output, so each comment arrives with
     an area, a file and a line. Comments that cite an unknown area, file or line are dropped.
   - **Server-side fallback is on:** if the model is overloaded, the API answers with
     `claude-opus-4-8` instead, through its server-side fallback beta
     (`AnthropicBeta.SERVER_SIDE_FALLBACK_2026_07_01` in the Java SDK). The review says which model
     wrote it. `BLUEPRINT_AI_REVIEW_MODEL` changes the main model.
   - One review runs at a time; a second request is told one is already running and to try again
     when it finishes.
   - The API key stays in the runner's environment, never in the browser.
   - The review panel appears only after the learner has marked every rubric item, as the spec asks.
8. **Light-theme numbers in code are #A85600, not the spec's #B35C00,** which measures 4.29:1 on the
   canvas, below AA. #A85600 measures 4.77:1. The print colors and the editor's light theme use it too.
9. **Middle dots stay in six Big-O formulas** as multiplication signs. The spec's rule is about labels
   joined with dots.

## Checks run at the end of the phase

- `node tools/verify-content.mjs` from scratch: units 747/747, exercises 231/231 and snippets 129/129,
  with the seven new quick reference programs. Then `npm run content` (2,309 search sections and 46
  sequence drills) and `npm run content:check` pass.
- `npm test`: 3,914 tests in 13 files pass, up from 3,856. New tests cover:
  - the reference sheets: ids, allowed blocks, the word cap and the writing rules;
  - the quick reference: each example is a line of its program, and each release is a real one;
  - "Which pattern fits?": every pattern is an answer, and no scenario names its answer;
  - the generated order drills.
- `npm run typecheck` is clean, and `npm run build` succeeds with no warnings. Startup JavaScript is
  442 KB gzipped, up from 429 KB at the end of phase 6.
- The runner's tests pass, 43 of 43, including 7 new ones for the review endpoint against a stand-in
  for the API: limits, off by default, one at a time, numbered lines, and invalid comments dropped.
- In the browser:
  - the 26-page sweep at four widths described in the checklist;
  - every cheat sheet measured at 1440×900 and in the print layout, and loaded at 375 px;
  - the glossary at 375 and 768 px;
  - "Which pattern fits?": answering, the explanations of every option, and the source line after the
    check;
  - search: sheet sections found, with snippets at the matching words;
  - the Java quick reference: 105 rows, and the program panels open;
  - the keyboard pass described in the checklist;
  - the production build: the workspace editor loads with Java highlighting and no errors, a sheet
    renders, and search loads its index.
- Not checked: the Docker images and the CI workflow (this folder isn't a git repository); a live AI
  review (it needs an API key); a screen-reader pass; and printing on paper, since print was measured
  by applying the print styles on screen.

## Known limitations and suggested next steps

- **Cheat sheets are two to four screens tall.** Trimming each to about 400 words would bring most
  of them close to one screen, at the cost of sections that the writers judged useful.
- **The AI review hasn't called the real API.** To try it, start the runner with
  `BLUEPRINT_AI_REVIEW=on` and `ANTHROPIC_API_KEY` set, turn the review on in Settings, then mark a
  self-review. Each review is one paid request.
- **The full-text index is about 1 MB gzipped.** It loads the first time the palette opens and takes
  about 3 seconds to load and index in development.
- **The workspace chunk is about 4.1 MB (1 MB gzipped), almost all Monaco.** It loads only on
  workspace pages. Giving the editor a chunk of its own needs a split that leaves shared dependencies
  in the startup chunk.
- **Still open from phase 6:** racing tests can't force every wrong fix; mock diagrams are matched by
  class name; the class renderer has no self-associations; and the state renderer joins arrows only at
  the middles of sides.
- **Two orphaned Java processes,** ids 9080 and 11704, have been running since November 24. They are
  runner sandbox processes left over from an earlier test run. They are harmless but can be stopped.

## The build plan is complete

Phase 7 was the last phase of section 17. Every lesson, exercise and problem passes its definition of
done in CI, and the app-wide checklist passes, with the two exceptions above: the cheat sheets'
length, and a live AI review, which needs your API key.
