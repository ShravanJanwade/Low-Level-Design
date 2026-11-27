import type { DecisionNode, WorkedLesson } from '../types';
import { unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-0-3-java-workspace';

/** Where to look after pressing Run tests, from compile errors to hidden tests. */
export const whereToLookTree: DecisionNode = {
  id: 'problems',
  question: 'You pressed Run tests. Does the Problems tab list any errors?',
  options: [
    {
      label: 'Yes, there are errors',
      next: {
        id: 'fix-compile',
        recommendation: 'Fix the first compile error, then run again.',
        reason:
          'Nothing runs until everything compiles, and one mistake can cause several messages. Click the first error to jump to its line, and read the plain-English help under it.',
      },
    },
    {
      label: 'No errors',
      next: {
        id: 'tests',
        question: 'Does the Tests tab show a failing test?',
        options: [
          {
            label: 'Yes, a test failed',
            next: {
              id: 'read-test',
              recommendation: "Read the test's name, then its expected and actual values.",
              reason: 'The name says which behavior broke. Expected is what the test wanted and actual is what your code returned; the gap between them usually points at one line.',
            },
          },
          {
            label: 'No, all passed',
            next: {
              id: 'design',
              question: 'Does the Design checks tab show a failure?',
              options: [
                {
                  label: 'Yes, a check failed',
                  next: {
                    id: 'fix-structure',
                    recommendation: 'Change the structure the check describes.',
                    reason: "Design checks test how the code is built, such as which class may call which, rather than what it returns. The check's message says what it expected to find.",
                  },
                },
                {
                  label: 'No, all passed',
                  next: {
                    id: 'submit',
                    recommendation: 'Press Submit to run the hidden tests.',
                    reason: 'Everything you can see passes. Submit adds the hidden tests, which try edge cases the visible tests leave out.',
                  },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

export const javaWorkspaceLesson: WorkedLesson = {
  id: 'java-workspace',
  module: 'm0',
  order: 3,
  number: '0.3',
  format: 'worked',
  title: 'Your Java workspace',
  idea: 'The workspace compiles your Java, runs your main method and checks your code with JUnit tests, and every message it shows tells you where to look next.',
  minutes: 12,
  prerequisites: ['how-to-use'],
  outcomes: [
    'Explain what Run and Run tests do, from compiling to the results you see.',
    'Read a compiler error and a failing test, and find the line to fix.',
    'Organize classes in packages, and export a project that opens in IntelliJ IDEA.',
  ],
  analogy: {
    title: 'The recipe check, the cook and the taster',
    body: "Before a café's kitchen cooks anything, someone reads the recipe and stops at a missing ingredient or a step that makes no sense. Then the dish is cooked, and a taster compares it with the menu's promise: it should be hot and sweet, but it came out cold. Java works the same way: the compiler checks the recipe, Run cooks it, and tests are the taster that says what was expected and what it got.",
  },
  workedExamples: [
    {
      title: 'Compile, run, test',
      intro: 'Every time you press a button in the workspace, your code goes through up to three steps. Knowing which step failed tells you where to look.',
      blocks: [
        {
          kind: 'prose',
          md: 'First, [[javac]], the Java compiler, reads every `.java` file and turns it into [[bytecode]]. If anything breaks the rules of the language, you get a [[compile-error|compile error]] and nothing runs. **Run** then starts your [[driver]], the class with a [[main-method|main method]], and its output appears in the Console tab.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/receipt`, { tests: 'exclude', order: ['Receipt.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.receipt.Main',
          output: unitOutput(`${U}/receipt`),
          caption: 'A tiny program: Run compiles both files, starts Main, and shows what it printed.',
        },
        {
          kind: 'prose',
          md: '**Run tests** compiles the same code plus the test files, then hands the tests to [[junit|JUnit]], the standard Java testing framework. Each [[test-case|test case]] is a method that calls your code and checks the result. If your `main` method throws an exception instead, the Console shows a [[stack-trace|stack trace]]: its first line names the error, and the first line that mentions your own file says where it happened.',
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'The runner compiles with `javac --release 17`, which checks your code against Java 17, the level most interview environments use. You can switch to Java 21 in Settings.',
        },
      ],
    },
    {
      title: 'Reading a compiler error',
      intro:
        'A compile error is javac telling you exactly where it got confused. It names the file, the line and the problem, and the workspace adds a plain-English explanation underneath.',
      blocks: [
        {
          kind: 'prose',
          md: 'Here are five messages you will meet early, exactly as javac prints them for small mistakes in the receipt program above. The broken code would not compile, so each mistake is described in words; the working files are the ones shown in the first example.',
        },
        {
          kind: 'table',
          columns: ['What javac prints', 'What went wrong', 'The usual fix'],
          rows: [
            ["`Receipt.java:11: error: ';' expected`", 'The `return` statement on line 11 lost its semicolon.', 'Add the `;`. If the line looks fine, check the end of the line above it.'],
            [
              '`Receipt.java:11: error: cannot find symbol`, then `symbol: method dolars(long)`',
              'The code calls `dolars`, which does not exist. The real method is `dollars`.',
              'Check the spelling and capitalization, or add the missing declaration or import.',
            ],
            [
              '`Main.java:7: error: incompatible types: String cannot be converted to int`',
              '`line` returns a `String`, and the code tried to store it in an `int` variable.',
              'Change the variable type, or call a method that returns the type you need.',
            ],
            [
              '`Main.java:7: error: non-static method line(String,long) cannot be referenced from a static context`',
              'The code called `Receipt.line(...)` on the class itself. `line` is an instance method, so it needs an object.',
              'Create an object first and call the method on it, as `Main` does with `receipt.line(...)`.',
            ],
            [
              '`Receipt.java:11: error: missing return statement`',
              'A version of `line` returned only inside `if (cents >= 0)`, so javac saw a path that returns nothing.',
              'Return or throw on every path: add an `else`, or end the method with a `return` or a `throw`.',
            ],
          ],
          caption: 'Five common compile errors, as javac reports them.',
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Fixing errors from the bottom of the list up. One missing brace can produce a dozen messages, so fix the first one, compile again, and watch most of the others disappear.',
        },
      ],
    },
    {
      title: 'Reading a test, and a failing one',
      intro: 'Tests are how the workspace, and later an interviewer, knows your code works. Reading one takes a minute, and reading a failing one well saves many more.',
      blocks: [
        {
          kind: 'code',
          files: unitFiles(`${U}/receipt`, { only: ['ReceiptTest.java'] }),
          runnable: false,
          caption: 'Two tests for Receipt. The first one shows the three parts of a clear test, separated by blank lines.',
        },
        {
          kind: 'prose',
          md: '`@Test` marks a method as a test, and `@DisplayName` gives it the plain-English name the Tests tab shows. The first test follows [[arrange-act-assert|arrange, act, assert]]: build a `Receipt`, call `line`, then check the result. The [[assertion]] `assertEquals(expected, actual)` passes when the two values are equal, and the expected value always comes first.',
        },
        {
          kind: 'prose',
          md: 'When an assertion fails, JUnit reports both values. In this lesson\'s exercise, the test named "says good morning at 11:30" fails with this message: `expected: <Good morning, Ana.> but was: <Good afternoon, Ana.>`. Expected is what the test wanted, and the value after "but was" is what your code returned.',
        },
        { kind: 'decision', tree: whereToLookTree, title: 'Where to look when something fails', caption: 'Answer each question about what you see, and the path ends at what to do next.' },
      ],
    },
    {
      title: 'Packages, the file tree and IntelliJ',
      intro: 'Real projects have many classes, so Java groups them into packages. The workspace and an exported project use the same layout, which is the one interviewers expect to see.',
      blocks: [
        {
          kind: 'prose',
          md: "A [[package]] groups related classes, and build tools expect its files in matching folders: `package dailygrind.receipt;` goes in `dailygrind/receipt/`. A public class must also sit in a file with exactly its name, such as `Receipt.java`. Together they give every class a [[fully-qualified-name|fully qualified name]], `dailygrind.receipt.Receipt`, so two classes called `Receipt` in different packages never clash.",
        },
        {
          kind: 'prose',
          md: '**Export project** downloads your code as a [[gradle|Gradle]] project in a zip file. Machine coding rounds often happen in an [[ide|integrated development environment (IDE)]] such as IntelliJ IDEA, so practice there too: unzip the project, choose File, then Open, and IntelliJ imports the build by itself. From a terminal, `./gradlew test` runs the tests.',
        },
        {
          kind: 'table',
          columns: ['In the exported zip', 'What it is'],
          rows: [
            ['`src/main/java/dailygrind/welcome/Greeting.java`', 'Your classes, in folders that match their packages.'],
            ['`src/test/java/dailygrind/welcome/GreetingTest.java`', 'The visible tests and the design checks. The hidden tests stay in the app.'],
            ['`build.gradle.kts` and `settings.gradle.kts`', 'The Gradle build, with JUnit and ArchUnit already set up.'],
            ['`gradlew` and `gradlew.bat`', 'The Gradle wrapper, which fetches the right Gradle version the first time it runs.'],
            ['`README.md`', 'The exercise brief, and how to run the project.'],
          ],
          caption: "What Export project puts in the zip, using this lesson's exercise as the example.",
        },
      ],
    },
  ],
  exerciseId: 'java-workspace-first-test',
  tryIt:
    "Your first exercise is a one-line fix. Daily Grind's welcome screen told a regular *good afternoon* at 11:30 in the morning. Press Run tests, read the failing test's expected and actual values, fix the line, then press Submit to run the hidden tests.",
  visualizerIds: [],
  interview: {
    whenToMention:
      'Machine coding rounds happen in an integrated development environment (IDE), and most other rounds expect code that runs. Show the habits from this lesson without being asked: compile early, read the first error, and run a test before you say you are done.',
    sayItLikeThis: [
      "Let me compile now. It's quicker to fix one error than ten.",
      "This test expected 450 but got 400, so the large-cup surcharge isn't applied. Let me look at that branch.",
      "I'll put the classes in a package such as `com.example.parking`, with the tests in a separate folder, the way a real project is laid out.",
    ],
    followUps: [
      {
        q: 'How would you test this class?',
        a: 'With JUnit: one test per behavior, a plain-English name, and arrange, act, assert inside. Start with the main flow, then add edge cases such as zero, the largest value and invalid input.',
      },
      {
        q: "Your code doesn't compile. What do you do?",
        a: 'Read the first error and its line, fix that, and compile again. Later errors are often side effects of the first one, such as a missing brace.',
      },
      {
        q: 'Why does your method take the time as a parameter instead of reading the clock?',
        a: 'So the caller, and every test, controls it. A method that reads the system clock answers differently at different hours, which makes tests flaky; passing the time in, or injecting a `java.time.Clock`, keeps them repeatable.',
      },
    ],
    redFlags: [
      'Writing for half an hour without compiling once.',
      'Guessing at a fix without reading the error message or the failing test.',
      'Saying the code works without running it.',
    ],
  },
  mistakes: [
    'Fixing compile errors from the bottom of the list up. Start with the first one; the rest are often echoes of it.',
    'Swapping the arguments of `assertEquals`, which turns failure messages upside down. Expected goes first.',
    'Declaring `package dailygrind.receipt;` in a file kept in a different folder. Keep folders and packages in step.',
    'Reading the system clock inside the code under test, so tests pass in the morning and fail after lunch. Pass the time in instead.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ws-q1',
      prompt: '`Receipt` turns cents into dollars with integer division and the remainder. What does this print?',
      snippetId: 'java-workspace-cents',
      distractors: ['1.05\n5\n$1.05', '1\n5\n$1.5', '1\n05\n$1.05'],
      distractorWhy: [
        '`cents` is a `long`, so `105 / 100` is integer division: the fraction is dropped and the result is 1.',
        '`%02d` pads a number to two digits with a leading zero, so the cents print as 05 inside the dollar amount.',
        '`println` prints the number 5 with no padding. Only the `%02d` inside the format adds the zero.',
      ],
      why: '`105 / 100` drops the fraction and gives 1, `105 % 100` is the remainder 5, and `%02d` pads that remainder to 05.',
    },
    {
      kind: 'single',
      id: 'ws-q2',
      prompt: 'You delete one closing brace, and javac reports twelve errors. Which one do you fix first?',
      options: [
        { text: 'The first error in the list', correct: true, why: 'Once javac loses track of the braces, later lines look wrong too. Fix the first error and compile again.' },
        { text: 'The last error in the list', correct: false, why: 'The last messages are usually echoes of the first problem, far from the real cause.' },
        { text: 'The error with the longest message', correct: false, why: 'Message length says nothing about the cause. Position does: the first error is closest to it.' },
        { text: 'All twelve, one by one, before compiling again', correct: false, why: 'Most will vanish once the first is fixed, so editing every line wastes time and can add new bugs.' },
      ],
    },
    {
      kind: 'single',
      id: 'ws-q3',
      prompt: 'A test fails with `expected: <450> but was: <400>`. What does that tell you?',
      options: [
        { text: 'The test wanted 450, and your code returned 400', correct: true, why: '`assertEquals` takes the expected value first, and the value after "but was" is what your code produced.' },
        { text: 'Your code returned 450, and the test wanted 400', correct: false, why: 'That reverses the two. The value after "but was" is always the actual one.' },
        { text: 'The code did not compile', correct: false, why: 'A failing assertion means the code compiled and ran. Compile errors appear in the Problems tab instead.' },
        { text: 'The test itself must be wrong', correct: false, why: "It's possible, but the message only says the values differ. Check your code first, starting from the test's name." },
      ],
    },
    {
      kind: 'single',
      id: 'ws-q4',
      prompt: 'In an exported Gradle project, where does a class in the package `dailygrind.receipt` go?',
      options: [
        { text: '`src/main/java/dailygrind/receipt/`', correct: true, why: 'Production classes go under src/main/java, in folders that match the package.' },
        { text: '`src/main/java/`', correct: false, why: 'Files placed directly there belong to the default package. A class in dailygrind.receipt sits two folders deeper.' },
        { text: '`src/test/java/dailygrind/receipt/`', correct: false, why: "That folder holds the class's tests, which share its package but live in a separate tree." },
        { text: '`src/main/java/dailygrind.receipt/`', correct: false, why: 'Each dot in a package name marks a folder boundary. It is never part of a folder name.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ws-q5',
      prompt: 'What does Export project put in the zip? Select all that apply.',
      options: [
        { text: 'Your classes, under src/main/java', correct: true, why: 'Every class you wrote, in folders that match their packages.' },
        { text: 'The visible tests and design checks, under src/test/java', correct: true, why: 'So `./gradlew test` checks the same things Run tests does.' },
        { text: 'A Gradle build with JUnit set up', correct: true, why: 'IntelliJ IDEA reads the build file and imports the project by itself.' },
        { text: 'The hidden tests', correct: false, why: 'The hidden tests stay in the app. Submit there to run them.' },
        { text: 'A copy of the code runner', correct: false, why: 'The exported project runs its tests with Gradle and JUnit on your machine, so it needs no runner.' },
      ],
    },
  ],
  takeaways: [
    'Code runs in steps: javac compiles it, Run starts your main method, and Run tests hands your tests to JUnit.',
    "Before you change any code, read the first compiler error, or the failing test's name, expected and actual values.",
    'Packages match folders, and Export project gives you the same layout as a Gradle project for IntelliJ IDEA.',
  ],
  deeper: [
    {
      title: 'what the compiler produces',
      blocks: [
        {
          kind: 'prose',
          md: 'javac writes each class to a `.class` file of [[bytecode]], which the [[jvm|Java Virtual Machine (JVM)]] runs on any operating system. The `--release 17` flag also limits you to the Java 17 standard library, so code that compiles here will not quietly depend on a newer method.',
        },
      ],
    },
    {
      title: 'running the exported project from a terminal',
      blocks: [
        {
          kind: 'prose',
          md: '`./gradlew test` runs the tests and `./gradlew run` runs the driver; on Windows, use `gradlew.bat`. The project needs a Java Development Kit (JDK) 17 or newer, and the wrapper downloads Gradle itself the first time.',
        },
      ],
    },
    {
      title: 'JUnit 4 and JUnit Jupiter',
      blocks: [
        {
          kind: 'prose',
          md: 'This app uses JUnit Jupiter, the programming model behind JUnit 5 and 6, whose `@Test` lives in `org.junit.jupiter.api`. Older projects still use JUnit 4, where tests are marked with `org.junit.Test` and there is no `@DisplayName`. The ideas carry over: one behavior per test, and `assertEquals` with the expected value first.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The exercises in Modules 0 to 8 test code on one thread. Code that many threads share needs tests that run many times, because one passing run proves very little; lesson 9.15 shows how.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does javac do?', back: 'It compiles .java source files into .class bytecode, and reports compile errors with a file and a line.' },
    { front: 'Which compile error should you fix first?', back: 'The first one. Later errors are often side effects of it.' },
    { front: 'In "expected: <450> but was: <400>", which value came from your code?', back: '400, the actual value. Expected is what the test wanted.' },
    { front: 'What are the three parts of a clear test?', back: 'Arrange the objects, act by calling the behavior, then assert the result.' },
    { front: 'How do packages relate to folders?', back: 'Each dot is a folder boundary: package dailygrind.receipt lives in dailygrind/receipt.' },
    { front: 'What does Export project download?', back: 'A Gradle project zip: classes in src/main/java, visible tests and design checks in src/test/java, and JUnit set up for IntelliJ IDEA.' },
  ],
  glossaryTerms: [
    'javac',
    'bytecode',
    'compile-error',
    'driver',
    'main-method',
    'junit',
    'test-case',
    'stack-trace',
    'arrange-act-assert',
    'assertion',
    'package',
    'fully-qualified-name',
    'gradle',
    'ide',
    'jvm',
  ],
  related: ['how-to-use', 'classes-objects', 'packages', 'exceptions'],
};

export default javaWorkspaceLesson;
