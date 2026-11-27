import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('java-workspace-first-test');

export const javaWorkspaceFirstTestExercise: Exercise = {
  id: 'java-workspace-first-test',
  kind: 'bugHunt',
  title: 'Make a failing test pass',
  minutes: 5,
  openFirst: 'dailygrind/welcome/Greeting.java',
  lessonId: 'java-workspace',
  brief: `Daily Grind's welcome screen greets regulars as they walk in: "Good morning" before noon, and "Good afternoon" from noon on. A regular who came in at 11:30 was told good afternoon.

1. Press **Run tests** (Ctrl+Enter) and open the Tests tab. One test fails.
2. Read its name, then its expected and actual values.
3. Fix the one wrong line in \`Greeting.java\`, and run the tests again.
4. When every visible test passes, press **Submit** to run the hidden tests.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.welcome.Main',
  hints: [
    'Read the failing test first: at 11:30 it expected `Good morning, Ana.` but got `Good afternoon, Ana.`. Which line in `Greeting` chooses between morning and afternoon?',
    'The comparison `time.isBefore(NOON)` is fine. Look at the value that `NOON` holds.',
    "`NOON` is `LocalTime.of(11, 0)`, which is 11 o'clock. Change it to `LocalTime.of(12, 0)`, or delete it and use the standard library's own constant, `LocalTime.NOON`.",
  ],
  solutionNotes: `The constant was named \`NOON\` but held 11:00, so every time from 11:00 to 11:59 counted as afternoon. A name is a promise, and tests at the boundary catch a value that breaks it.

The solution uses \`LocalTime.NOON\`, which the Java standard library defines as 12:00. \`isBefore\` is strict, so 12:00 itself is afternoon and 11:59 is still morning; the hidden tests check both sides of that line. The design check confirms that \`Greeting\` never calls \`LocalTime.now()\`: the time arrives as a parameter, so every test gives the same answer at any hour of the day.`,
  testLessons: {
    'dailygrind.welcome.GreetingTest': 'java-workspace',
    'dailygrind.welcome.GreetingHiddenTest': 'java-workspace',
    'dailygrind.welcome.GreetingDesignTest': 'java-workspace',
  },
  diagram: {
    classes: [
      {
        id: 'main',
        name: 'Main',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'main', params: 'args: String[]', returns: 'void', isStatic: true }],
      },
      {
        id: 'greeting',
        name: 'Greeting',
        kind: 'class',
        x: 42,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'forCustomer', params: 'name: String, time: LocalTime', returns: 'String' }],
      },
    ],
    relations: [{ id: 'uses', from: 'main', to: 'greeting', kind: 'dependency', label: 'uses' }],
  },
};

export default javaWorkspaceFirstTestExercise;
