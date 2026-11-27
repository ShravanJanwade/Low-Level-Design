# Phase 2 review: Java and objects

The spec's build plan (section 17) says to stop after each phase, summarize what was built and list
what changed from the spec. This is that summary for phase 2. Phase 3 has not been started.

Phase 2 asks for: all lessons in Modules 0–2; placement quiz, onboarding and study plans; Home;
flashcards; the UML builder; project export. It is done when every lesson meets the definition of done
(section 18). All 28 lessons of Modules 0–2 now pass it, alongside the two lessons from phase 1
(1.4 and 7.1).

## What was built

| Area | Where | Status |
| --- | --- | --- |
| Lessons | `content/lessons/` (29 files) | Done. Modules 0–2 are complete: 0.1–0.3 (worked format), 1.1–1.14 and 2.1–2.11, plus 7.1 from phase 1. Each passes the 16 definition-of-done checks in `content/content.test.ts`. |
| Exercises | `content/exercises/`, `java-content/exercises/` (27) | Done. 25 new exercises (0.1 and 0.2 have none, as the spec says). Every starter fails at least one test, and every solution passes its visible tests, hidden tests and design checks. |
| Java | `java-content/` | Done. 195 lesson units, 27 exercises and 43 predict-the-output snippets compile with `javac --release 17`, run, and match the bundle the app shows. Java 21 code sits only in `-java21` units, shown in labeled notes. |
| Glossary | `content/glossary/terms/` | About 290 terms (75 more from the lesson writers), each 25 words or fewer, with unique ids and names. |
| Visualizers | `apps/web/src/components/visualizers/`, `components/diagram/` | Done. Method dispatch (1.6) plays each call in two phases: compile time picks the signature, run time picks the class. Dependency graph (2.8) redraws per version on a layered layout. The decision flowchart is drawn left to right and lights up the chosen path (1.10 and six other lessons). The UML-to-code linker (2.3–2.7) lights an arrow when you point at the line that creates it. Object memory takes typed presets (1.1–1.5, 1.9, 2.5, 2.9). The Playground has 11 entries and lists the lessons that use each one automatically. |
| UML builder | `apps/web/src/components/umlBuilder/` | Done. A React Flow canvas: drag cards, drag a connector to draw an arrow of the chosen kind, type members in UML style. The class and relationship lists under the canvas do everything from the keyboard. A rule-based checker gives partial credit and specific feedback, with optional per-drill hints. Work is saved per drill, and the model answer appears after the first check. Used in 2.4 and 2.5, plus three standalone drills in Practice. |
| Onboarding | `components/onboarding/Onboarding.tsx`, `content/placement.ts` | Done. On first visit Home runs: a 12-question placement quiz (three predict-the-output questions answered from CI-captured output), then timeline, level and round styles, then a plan preview. Every step can be skipped. Correct answers mark Module 1 lessons known; they stay open for review. |
| Study plans | `lib/studyPlan.ts`, `lib/usePlan.ts`, `components/plan/PlanView.tsx`, `store/plan.ts` | Done. A pure, tested generator turns the answers into weekly plans. Home shows this week; Learn shows every week, where the learner can change any answer, remove or restore items, and restart. |
| Problems page | `content/problems/outline.ts`, `pages/ProblemsPage.tsx` | The 46-problem outline (generated from the spec's tables by `tools/extract-problem-outline.mjs`) is listed by tier, so plan items have somewhere to link. The problems themselves are phase 6. |
| Home | `pages/HomePage.tsx` | Done. Continue card with a miniature diagram, this week's plan, today's reviews, a recommended problem (the next one in the plan), a recommended exercise, module progress rings and the runner status. |
| Flashcards | `pages/PracticePage.tsx` | Phase 1's Leitner queue, plus keyboard review (Space shows the answer, then 1 or 2) and one click to add the cards of lessons you have read. |
| Project export | `components/workspace/exportProject.ts` | Built in phase 1 and unchanged: Export project downloads a Gradle zip for any exercise, including the 25 new ones. |
| Content pipeline | `tools/verify-content.mjs`, `tools/extract-content/extract.mjs` | Partial verification for parallel authors: `node tools/verify-content.mjs <text>` writes a partial report, and `npm run content` merges partial reports with the full one, keeping only results whose sources still match. |
| Authoring guide | `docs/CONTENT-GUIDE.md` | The manual six parallel writers used for the lessons, updated with everything phase 2 learned. |

## Fixes to shared code found during the phase

- **Saved progress could be lost.** A lesson page records the visit as soon as it opens, sometimes
  before saved progress has loaded from IndexedDB. The persist middleware then saved the nearly empty
  state over everything stored, and the next reload lost it (seen in QA as a vanished lesson history and
  placement result). Every persisted store now holds writes until loading finishes
  (`store/hydration.ts`). This bug dated from phase 1.
- Quiz options are shuffled per question, so an author's habit of listing the right answer first can't
  give it away.
- Long inline code in prose now wraps instead of pushing the page sideways on phones. The files-edited
  meter in Before and after now fits at 375 px, and its rows say Before and After rather than "with
  the pattern", which was wrong outside the pattern lessons.
- A shared inheritance tree in a class diagram lights up only the branch being discussed.
- Sequence diagrams no longer print a bare number on an unlabeled return arrow.
- Object memory sizes each heap card for the most fields that object ever has.
- The runner's formatter uses AOSP style (4 spaces), matching the lessons; its test was updated.

## Changes from the spec, and judgment calls

1. **Onboarding also asks for hours per week.** The spec's four questions don't say how much time
   the learner has. The plan needs it to decide what fits. What doesn't fit goes to a visible "if you
   have time" list instead of overloading the weeks. Lesson 0.2 describes this.
2. **Mid level was undefined, so I defined it.** Entry is as specified: Modules 0–8 and 10, lessons
   9.1–9.8 and Tier 1–2 problems. Senior is everything. Mid is entry plus all of Module 9 and the
   Tier 3 flagship problem.
3. **How a short plan chooses.** About 22 essential lessons come first: orientation, the playbook,
   the heart of Module 2, three principles and four patterns. Then come core lessons, boosted by the
   chosen round styles. Problems keep 35% of the time: flagships matching the round styles first, then
   other flagships and matching problems. Each problem tier is placed after the lessons it needs.
4. **The placement quiz covers 12 of the 14 Module 1 lessons.** 1.2 (encapsulation) and 1.14
   (packages) have no question, so every plan keeps them: encapsulation is where design starts, and
   1.14 sets up the layout used in interview code.
5. **Onboarding runs on Home only.** Someone who arrives through a link to a lesson is not
   interrupted. Learn and Settings offer the setup again.
6. **Problems are ticked off by hand** in the plan until phase 6 adds the problem bank. Plan items for
   problems link to the outline on the Problems page.
7. **UML builder input.** Members are typed one per line in UML style (`- items: List<LineItem>`,
   `+ total(): long`) rather than entered field by field; lines that don't parse are flagged. Canvas
   arrows are straight lines between card borders. They can pass behind other cards, which the
   learner fixes by moving cards.
8. **Checker scoring.** Each class is worth 1 point for being there and 1 for the right kind. Each
   relationship is worth 1 for connecting the right pair, 1 for the kind and 1 for the direction. An
   association may point either way unless the drill checks multiplicity. With `checkMembers`, each
   member is worth ½ for the name, ¼ for visibility and ¼ for the type. With `checkMultiplicity` (an
   extension added for lesson 2.4), each end's multiplicity is worth 1, and an association must be
   one-way or two-way as the target is. Classes and arrows that aren't in the design cost a point
   each. Feedback for a missing arrow explains the relationship without naming the arrow kind.
9. **Content model extensions:** `format: 'worked'` for Module 0, typed visualizer presets, and the
   `umlCode`, `umlBuilder` and `decision` blocks. Also `field` on relations, `openFirst` on exercises
   and `checkMultiplicity` on builder drills. All are marked "Extension" in `content/types.ts`.

## Checks run at the end of the phase

- `node tools/verify-content.mjs` from scratch: units 195/195, exercises 27/27, snippets 43/43.
  Then `npm run content` and `npm run content:check` pass.
- `npm test`: 695 tests in 7 files pass. They cover the definition of done for 29 lessons and 27
  exercises, the glossary, the builder drills (each model answer must score 100%), the placement quiz
  and the problem outline. They also cover the UML builder checker (21 tests), the study plan (9), the
  dependency graph, the UML-to-code links, HashMap steps and the Leitner schedule.
- `npm run typecheck` is clean and `npm run build` succeeds. The runner's tests pass, 36 of 36.
- In the browser: all 29 lessons at 375 px, with no horizontal overflow and no console errors. All 11
  Playground pages. Onboarding end to end. Plan editing. A builder drill completed to 100% by mouse
  and again from the keyboard. Saved progress surviving reloads.
- Not checked in this phase: the Docker images and the CI workflow (this folder isn't a git
  repository), opening an exported project in IntelliJ, and a screen-reader pass.

## Known limitations and suggested next steps

- **Bundle size: deal with it at the start of phase 3.** The main script is 2.84 MB (667 KB gzipped),
  up from 935 KB in phase 1. Every lesson and the 1.08 MB Java bundle load up front, and that grows
  with each phase. The fix:
  - generate lesson metadata at build time (titles, minutes, flashcards, quiz questions, drill
    references);
  - load each lesson's body and its Java when the lesson opens;
  - split `java-content.json` by lesson.
- The state-machine runner takes the first transition that matches a state and an event, so guards are
  labels only, and final states can't carry an action label. Lesson 2.7 works around both.
- The UML-to-code linker links one field per relationship, so only one side of a two-way association
  lights up from code.
- On phones the builder canvas is an overview. The lists under it are the practical way to edit.
- In this environment Vite's dev server didn't notice lesson files created after it started. Restart
  `npm run dev` after adding lessons; production builds are unaffected.

## Next: phase 3

Per section 17: all lessons in Modules 3–4 (design principles, clean code and refactoring) with the
change-impact meter, done when every lesson meets the definition of done. Recommended first task:
per-lesson loading, before the content grows.
