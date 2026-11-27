import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('testing-demoing-library');

export const testingDemoingLibraryExercise: Exercise = {
  id: 'testing-demoing-library',
  kind: 'kata',
  title: 'Write a driver and tests for a small library',
  minutes: 15,
  openFirst: 'dailygrind/library/LibraryTest.java',
  lessonId: 'testing-demoing',
  brief: `Daily Grind lends books from a shelf by the window, and the \`Library\` behind it works. What it lacks is what an interviewer looks for: tests that pin its rules, and a driver that shows them. This time your job is those two files, not the library.

The rules:

- \`borrow(member, book)\` returns the due date, 14 days after today. It throws \`IllegalStateException\` if the book is already on loan or the member already has 3 books, and \`IllegalArgumentException\` for a book the shelf does not have;
- \`giveBack(book)\` returns the fine in cents: 0 on or before the due date, then 10 cents for each day late. It throws \`IllegalStateException\` for a book that is not on loan.

In \`LibraryTest\`, write at least six tests, one rule each, each with a \`@DisplayName\` that states its rule. In \`Main\`, write a driver that prints a short story, one line per event: a borrow that is refused, a book returned on time, and a book returned late with its fine. In both, open the library with \`Libraries.open(clock)\` on a \`FakeClock\`, and move time with \`clock.advance(...)\`, never with the system clock or \`Thread.sleep\`.

The visible checks run your tests against the real library, where every one must pass, and run your driver twice, which must print the same lines both times. The hidden checks run your tests against six broken libraries, each with one rule broken, and each must make at least one of your tests fail; they also watch your driver use the library. Leave \`Library\`, \`StandardLibrary\`, \`Libraries\` and \`FakeClock\` as they are.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.library.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  hints: [
    'Copy the shape of the example test for each rule: arrange (borrow what the rule needs), act (one call), assert (one expected value or `assertThrows`). The fields already give every test a fresh `FakeClock` on Monday 2 March and a library opened on it.',
    'Test both sides of each edge. Three books are fine and a fourth is refused; a book back after exactly 14 days costs nothing, and one back after 17 days costs 30 cents. Two of the broken libraries differ from the real one only on those edges.',
    'In `Main`, make a `FakeClock`, open the library on it, borrow two books, and wrap a third borrow of a book on loan in `try`/`catch (IllegalStateException e)` so the refusal prints instead of crashing. Then `clock.advance(Duration.ofDays(14))`, give one book back, advance three more days, and give the other back. Start each line with `LocalDate.now(clock)`.',
  ],
  solutionNotes: `Seven small tests cover the rules, and most of them sit on an edge: a book is due on 16 March, a book on loan is refused, three books are fine but a fourth is not, an unknown title is rejected, a return after exactly 14 days is free, one after 17 days costs 30 cents, and giving back a book that is not out fails. Each test's display name is its rule, so a red test says which rule broke, and a green run reads like the brief.

The driver opens a fresh library on its own \`FakeClock\`, so it prints the same five dated lines on every run, and it catches the refusal so the story keeps going. The hidden checks are mutation testing by hand: each broken library is a mutant with one rule changed. They can swap libraries only because your tests and driver go through \`Libraries.open\`, a seam; code that wrote \`new StandardLibrary(...)\` could test only that one class.`,
  testLessons: {
    'dailygrind.library.SuiteCheckTest': 'testing-demoing',
    'dailygrind.library.DriverCheckTest': 'testing-demoing',
    'dailygrind.library.MutationCheckTest': 'testing-design',
    'dailygrind.library.DriverStoryTest': 'testing-demoing',
    'dailygrind.library.TestDesignCheckTest': 'testing-demoing',
  },
  diagram: {
    classes: [
      {
        id: 'tests',
        name: 'LibraryTest',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'clock', type: 'FakeClock', isFinal: true },
          { visibility: '-', name: 'library', type: 'Library', isFinal: true },
        ],
        methods: [],
      },
      {
        id: 'libraries',
        name: 'Libraries',
        kind: 'class',
        x: 2,
        y: 20,
        fields: [],
        methods: [{ visibility: '+', name: 'open', params: 'clock: Clock', returns: 'Library', isStatic: true }],
      },
      {
        id: 'library',
        name: 'Library',
        kind: 'interface',
        x: 52,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'borrow', params: 'member, book', returns: 'LocalDate', isAbstract: true },
          { visibility: '+', name: 'giveBack', params: 'book', returns: 'long', isAbstract: true },
        ],
      },
      { id: 'standard', name: 'StandardLibrary', kind: 'class', x: 52, y: 22, fields: [], methods: [] },
    ],
    relations: [
      { id: 'r-library', from: 'tests', to: 'library', kind: 'association', navigable: true, label: 'library', toMultiplicity: '1' },
      { id: 'r-open', from: 'tests', to: 'libraries', kind: 'dependency', label: 'open(clock)' },
      { id: 'r-standard', from: 'standard', to: 'library', kind: 'realization' },
      { id: 'r-creates', from: 'libraries', to: 'standard', kind: 'dependency', label: 'creates' },
    ],
  },
};

export default testingDemoingLibraryExercise;
