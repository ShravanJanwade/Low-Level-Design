import type { DecisionNode, DependencyGraphPreset, MethodDispatchPreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-8-program-to-interface';

/** The messy design: every declaration names Acme's class or an ArrayList. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'terminal', type: 'AcmeTerminal', isFinal: true },
        { visibility: '-', name: 'approvals', type: 'ArrayList<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'checkout', params: 'totalCents: long', returns: 'String' },
        { visibility: '+', name: 'approvals', params: '', returns: 'ArrayList<String>' },
      ],
    },
    {
      id: 'acme',
      name: 'AcmeTerminal',
      kind: 'class',
      x: 60,
      y: 2,
      fields: [{ visibility: '-', name: 'log', type: 'List<String>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'charge', params: 'cents: long', returns: 'String' },
        { visibility: '+', name: 'refund', params: 'approval: String, cents: long', returns: 'void' },
        { visibility: '+', name: 'log', params: '', returns: 'List<String>' },
      ],
    },
    {
      id: 'desk',
      name: 'RefundDesk',
      kind: 'class',
      x: 2,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'refund', params: 'terminal: AcmeTerminal, approval: String, cents: long', returns: 'void' }],
    },
  ],
  relations: [
    { id: 'till-acme', from: 'till', to: 'acme', kind: 'association', navigable: true, label: 'terminal', toMultiplicity: '1', field: 'terminal' },
    { id: 'desk-acme', from: 'desk', to: 'acme', kind: 'dependency', label: 'terminal', field: 'terminal' },
  ],
};

/** The improved design: both callers name the CardTerminal role, and the vendors fill it. */
const roleDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 0,
      fields: [
        { visibility: '-', name: 'terminal', type: 'CardTerminal', isFinal: true },
        { visibility: '-', name: 'approvals', type: 'List<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'checkout', params: 'totalCents: long', returns: 'String' },
        { visibility: '+', name: 'approvals', params: '', returns: 'List<String>' },
      ],
    },
    {
      id: 'desk',
      name: 'RefundDesk',
      kind: 'class',
      x: 50,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'refund', params: 'terminal: CardTerminal, ...', returns: 'void' }],
    },
    {
      id: 'role',
      name: 'CardTerminal',
      kind: 'interface',
      x: 28,
      y: 22,
      fields: [],
      methods: [
        { visibility: '+', name: 'charge', params: 'cents: long', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'refund', params: 'approval: String, cents: long', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'acme',
      name: 'AcmeTerminal',
      kind: 'class',
      x: 2,
      y: 40,
      fields: [],
      methods: [
        { visibility: '+', name: 'charge', params: 'cents: long', returns: 'String' },
        { visibility: '+', name: 'refund', params: 'approval: String, cents: long', returns: 'void' },
        { visibility: '+', name: 'log', params: '', returns: 'List<String>' },
      ],
    },
    {
      id: 'zappy',
      name: 'ZappyTerminal',
      kind: 'class',
      x: 56,
      y: 40,
      fields: [],
      methods: [
        { visibility: '+', name: 'charge', params: 'cents: long', returns: 'String' },
        { visibility: '+', name: 'refund', params: 'approval: String, cents: long', returns: 'void' },
        { visibility: '+', name: 'refunds', params: '', returns: 'List<String>' },
      ],
    },
  ],
  relations: [
    { id: 'till-role', from: 'till', to: 'role', kind: 'association', navigable: true, label: 'terminal', toMultiplicity: '1' },
    { id: 'desk-role', from: 'desk', to: 'role', kind: 'dependency', label: 'terminal' },
    { id: 'acme-role', from: 'acme', to: 'role', kind: 'realization' },
    { id: 'zappy-role', from: 'zappy', to: 'role', kind: 'realization' },
  ],
  stages: [
    { caption: 'Both callers declare the CardTerminal role: something that can charge and refund.', add: ['till', 'desk', 'role', 'till-role', 'desk-role'], focus: ['role'] },
    { caption: 'Acme fills the role. Its extra log() method stays off the interface.', add: ['acme', 'acme-role'], focus: ['acme', 'acme-role'] },
    { caption: 'The station’s Zappy reader fills the same role, and neither caller changes.', add: ['zappy', 'zappy-role'], focus: ['zappy', 'zappy-role'] },
  ],
};

/** Declared type versus runtime type, with two terminals behind one role. */
const terminalDispatch: MethodDispatchPreset = {
  title: 'Which charge() runs behind the CardTerminal role',
  classes: [
    { name: 'CardTerminal', kind: 'interface', methods: ['charge(long)', 'refund(String, long)'] },
    { name: 'AcmeTerminal', parent: 'CardTerminal', methods: ['charge(long)', 'refund(String, long)', 'log()'] },
    { name: 'ZappyTerminal', parent: 'CardTerminal', methods: ['charge(long)', 'refund(String, long)', 'refunds()'] },
  ],
  steps: [
    {
      code: 'terminal.charge(450)',
      variable: 'CardTerminal terminal = new AcmeTerminal()',
      staticType: 'CardTerminal',
      runtimeType: 'AcmeTerminal',
      compileTime: 'charge(long)',
      runTime: 'AcmeTerminal',
      output: '"ACME-1"',
      caption: 'The compiler checks the call against CardTerminal. At run time the object is an AcmeTerminal, so Acme’s charge runs.',
    },
    {
      code: 'terminal.charge(450)',
      variable: 'CardTerminal terminal = new ZappyTerminal()',
      staticType: 'CardTerminal',
      runtimeType: 'ZappyTerminal',
      compileTime: 'charge(long)',
      runTime: 'ZappyTerminal',
      output: '"Z0001"',
      caption: 'The same line of code with a different object behind it. Zappy’s charge runs, and the caller never changed.',
    },
    {
      code: 'acme.log()',
      variable: 'AcmeTerminal acme = new AcmeTerminal()',
      staticType: 'AcmeTerminal',
      runtimeType: 'AcmeTerminal',
      compileTime: 'log()',
      runTime: 'AcmeTerminal',
      caption: 'log() exists only on Acme, so this line must declare the concrete class. That ties it to Acme; keep such lines to the few places that need them, such as a test.',
    },
  ],
};

/** How general a declaration should be. */
const declareTree: DecisionNode = {
  id: 'only-here',
  question: 'Does the code need methods only this class has?',
  options: [
    {
      label: 'Yes',
      next: {
        id: 'concrete',
        recommendation: 'Declare the class itself',
        reason: 'A test that reads AcmeTerminal.log(), or a value type such as String or LocalDate, has no role to hide behind. Keep such declarations to the lines that need them.',
      },
    },
    {
      label: 'No',
      next: {
        id: 'existing',
        question: 'Does an existing interface already name the role?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'use-it',
              recommendation: 'Declare that interface',
              reason: 'List, Map, Collection, CharSequence or your own CardTerminal. Pick the most general one that still has every method you call.',
            },
          },
          {
            label: 'No',
            next: {
              id: 'second',
              question: 'Will a second version or a test fake appear?',
              options: [
                {
                  label: 'Yes',
                  next: {
                    id: 'extract',
                    recommendation: 'Extract a role interface',
                    reason: 'Name it after what callers need, such as CardTerminal, not after the first class that implements it.',
                  },
                },
                {
                  label: 'Not yet',
                  next: {
                    id: 'class-for-now',
                    recommendation: 'Declare the class for now',
                    reason: 'An interface with one implementation and no test that needs it is clutter. Extracting it later is a quick, safe refactoring.',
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

const PAY_ORDER = ['Till.java', 'RefundDesk.java', 'CardTerminal.java', 'AcmeTerminal.java', 'ZappyTerminal.java', 'Main.java', 'PaymentTest.java', 'ZappyTerminalTest.java'];

const before = unitFiles(`${U}/before`, { order: PAY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: PAY_ORDER });
const after = unitFiles(`${U}/after`, { order: PAY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: PAY_ORDER });

/** The payment code's dependency graph: declared by class, declared by role, and with Zappy added (tests left out). */
export const roleDependencies: DependencyGraphPreset = {
  title: 'Dependencies in the payment code, before and after declaring by role',
  versions: [
    {
      label: 'Before: declared by class',
      caption: 'Till and RefundDesk both point at AcmeTerminal, so only Acme can ever be plugged in.',
      files: unitFiles(`${U}/before`, { order: PAY_ORDER, tests: 'exclude' }),
    },
    {
      label: 'After: declared by role',
      caption: 'Both callers point at CardTerminal, and so does AcmeTerminal. The role sits in the middle.',
      files: unitFiles(`${U}/after`, { order: PAY_ORDER, tests: 'exclude' }),
    },
    {
      label: 'After, plus the station branch',
      caption: 'ZappyTerminal adds one arrow, into the role. No arrow out of Till or RefundDesk moved.',
      files: unitFiles(`${U}/after-changed`, { order: PAY_ORDER, tests: 'exclude' }),
    },
  ],
};

export const programToInterfaceLesson: StandardLesson = {
  id: 'program-to-interface',
  module: 'm3',
  order: 8,
  number: '3.8',
  title: 'Program to an interface',
  idea: 'Declare fields, parameters and return types by the role the code needs, not by the class that provides it, so any implementation can be swapped in where the object is created.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'inheritance-polymorphism', 'collections'],
  outcomes: [
    'Spot declarations that name an implementation, such as a vendor class or an `ArrayList`, where a role would do.',
    'Extract a role interface and declare fields, parameters and return types by it, so a second implementation plugs in.',
    'Choose the most general type a declaration needs, and explain in an interview when a concrete type is still right.',
  ],
  analogy: {
    title: 'A licensed driver, not my cousin Bob',
    body: 'A delivery company that advertises for "a licensed driver" can hire anyone with a license, and swap drivers when one is ill. A company that needs "my cousin Bob" is stuck the day Bob goes on holiday, even though any licensed driver could do the job.\n\nA declaration is a job ad. `CardTerminal terminal` asks for a licensed driver: anything that can charge and refund. `AcmeTerminal terminal` asks for cousin Bob, and only Acme can ever apply.',
  },
  pain: {
    story:
      "Daily Grind's `Till` charges cards through `AcmeTerminal`, the class that talks to the café's Acme card reader, and keeps the day's approval codes in an `ArrayList`. `RefundDesk` takes an `AcmeTerminal` too. Every declaration names a concrete class, though neither caller uses anything that only Acme offers. It all works at the High Street café.",
    code: unitFiles(`${U}/pain`, { order: PAY_ORDER }),
    changeRequest: '"Daily Grind is opening a second branch at the station, with Zappy card readers. Same till, same refund desk."',
    hurts: [
      '`Till` and `RefundDesk` declare `AcmeTerminal` in a field and a parameter, so neither can work with a Zappy reader until both are edited.',
      '`AcmeTerminal` has no supertype, so a `ZappyTerminal` cannot stand in for it anywhere, not even in a test.',
      '`approvals()` promises an `ArrayList`, so the till can never hand back a read-only list without breaking its callers.',
    ],
  },
  steps: [
    {
      title: 'Name the role, not the person',
      md: 'Look at the declarations. `Till` keeps an `AcmeTerminal`, and `RefundDesk.refund` asks for one, yet both only charge and refund, which any card reader can do. Declaring the concrete class is a job ad for "my cousin Bob" when what you need is "a licensed driver": only Bob can ever fill it. To [[program to an interface]] is to declare the role instead, so any implementation can fill it.',
      diagram: {
        kind: 'umlCode',
        title: 'Every declaration names Acme',
        diagram: painDiagram,
        files: unitFiles(`${U}/pain`, { only: ['Till.java', 'RefundDesk.java', 'AcmeTerminal.java'] }),
        caption: 'Both arrows end at a vendor’s class. Hover an arrow to find the declaration behind it.',
      },
    },
    {
      title: 'Declare by role',
      md: 'Extract an [[interface]] named after the role, `CardTerminal`, with just the methods the callers use. Then change every declaration that only needs the role: fields, parameters, local variables and return types. The `new` keeps naming the class, because creating an object is the one moment you must pick an [[implementation]]. Now `ZappyTerminal` slots in beside `AcmeTerminal`, and neither caller changes.',
      diagram: { kind: 'uml', diagram: roleDiagram, caption: 'The callers point at the role; the vendors fill it. Zappy joins without touching Till or RefundDesk.', title: 'The CardTerminal role and the terminals that fill it' },
    },
    {
      title: 'One line of code, any implementation',
      md: 'The declared type, or [[static type]], decides which methods you may call; the object’s [[runtime type]] decides which code runs. That split is what makes swapping safe: the compiler checks every call against the role, and at run time the call reaches whichever terminal was plugged in. Step through the same `charge` call on two terminals, then a call that needs the concrete class.',
      diagram: { kind: 'visualizer', id: 'method-dispatch', preset: terminalDispatch, caption: 'The same call on two terminals, then a call only Acme offers.' },
    },
    {
      title: 'Watch the dependencies turn',
      md: 'In the [[dependency graph]], the first version has both callers pointing at `AcmeTerminal`. After the change they point at `CardTerminal`, and so does `AcmeTerminal`: the role sits in the middle, and the vendors hang off it. The third version adds the station’s `ZappyTerminal` with one new arrow, into the role, and no arrow out of `Till` or `RefundDesk` moves.',
      diagram: { kind: 'visualizer', id: 'dependency-graph', preset: roleDependencies, caption: 'Switch versions to watch the arrows turn toward the role. Hover a class to light up its arrows.' },
    },
    {
      title: 'Choose how general to be',
      md: 'Aim for the most general type that still has every method the code calls. A method that only loops needs an `Iterable`, one that needs `size()` wants a `Collection`, and one that reads by index wants a `List`. Declare a concrete class only when the code uses something that only it offers. Answer the questions for one declaration.',
      diagram: { kind: 'decision', title: 'What should this declaration name?', tree: declareTree, caption: 'Follow the questions for one field, parameter or return type; the path ends in a recommendation and the reason for it.' },
    },
  ],
  example: {
    intro:
      'Six files: the `CardTerminal` role, two terminals that fill it, a `Till` and a `RefundDesk` declared by role, and a `Main` that runs both branches. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: PAY_ORDER }),
    mainClass: 'dailygrind.payments.Main',
    lineNotes: {
      'dailygrind/payments/CardTerminal.java:4': 'The role, named for what callers need. Nothing about Acme or Zappy appears in it.',
      'dailygrind/payments/CardTerminal.java:5': 'Only the methods the till and the refund desk call. A small role is easy to fill, and easy to fake in a test.',
      'dailygrind/payments/AcmeTerminal.java:7': 'Acme fills the role. Its extra method, log(), stays off the interface.',
      'dailygrind/payments/AcmeTerminal.java:8': 'Declared as List, built as ArrayList: the same habit, applied to a collection.',
      'dailygrind/payments/ZappyTerminal.java:8': 'A second implementation of the same role. Adding it changed no other class.',
      'dailygrind/payments/Till.java:9': 'The field names the role, so any terminal can fill it, including a test fake.',
      'dailygrind/payments/Till.java:12': 'The constructor parameter names the role too; otherwise the field’s flexibility would be lost right here.',
      'dailygrind/payments/Till.java:20': 'The compiler checks this call against CardTerminal; at run time it reaches Acme or Zappy.',
      'dailygrind/payments/Till.java:25': 'Returning List, not ArrayList, lets the till hand back a read-only copy.',
      'dailygrind/payments/RefundDesk.java:5': 'A parameter by role: the desk works with whichever terminal the shift is using.',
      'dailygrind/payments/Main.java:6': 'The only lines that name a vendor are the two that create the terminals.',
      'dailygrind/payments/Main.java:14': 'The station’s terminal goes to the same RefundDesk class the High Street uses.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the payment code both ways. Before, every declaration names `AcmeTerminal`; after, they name the `CardTerminal` role. Then open the station branch, with its Zappy readers, in each.',
    changeRequest: '"Daily Grind is opening a second branch at the station, with Zappy card readers. Same till, same refund desk."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the station branch edits `Till` and `RefundDesk`, whose declarations named Acme, and `AcmeTerminal` itself, which must now implement the new interface. After, it edits nothing: `ZappyTerminal` and its test are new files, and the role was already in place.',
  },
  exerciseId: 'program-to-interface-announcer',
  visualizerIds: [],
  tryIt:
    "Daily Grind's pickup counter calls customers over a `Loudspeaker`, and its declarations say so: the field, the constructor, and the `ArrayList` its history returns. Introduce an `Announcer` role, declare everything by role, and plug in a `DisplayBoard` for the new quiet room. The tests plug in an announcer of their own, built at run time from your interface.",
  whenToUse: {
    useWhen: [
      'A field, parameter or return value only needs the methods that a role offers.',
      'More than one implementation exists or is likely: two card vendors, a test fake, a read-only list.',
      'You return a collection: declare `List`, `Set` or `Map`, and keep the freedom to change what is behind it.',
    ],
    avoidWhen: [
      'The code needs something only the class offers, such as `AcmeTerminal.log()` in a test that inspects it.',
      'Value types such as `String`, `LocalDate`, `BigDecimal` or your own records, which have no role to hide behind.',
      'Inventing a one-implementation interface for every class "just in case".',
    ],
    costs: [
      'An interface to design, and to keep in step with its implementations.',
      'One more hop when reading: which terminal is this? The answer is where the object was created.',
      'The role’s contract must be honest, because every implementation has to keep it, optional operations included.',
    ],
    alternatives: [
      'A functional interface or a lambda when the role is a single method, such as `Supplier<Instant>` or `Predicate<Order>`.',
      'An abstract class as the declared type, when implementations share code; it is still a role, not an implementation.',
      'A generic type parameter, such as `<T extends Comparable<T>>`, when a method needs a role and must return the caller’s exact type.',
    ],
    comparison: {
      caption: 'The same list declared four ways, from most specific to most general.',
      columns: ['Declaration', 'Accepts', 'Use it when'],
      rows: [
        ['ArrayList<String>', 'Only ArrayList and its subclasses', 'You call an ArrayList-only method, such as trimToSize()'],
        ['List<String>', 'Any list, including List.of(...)', 'You need order or indexes'],
        ['Collection<String>', 'Lists, sets and queues', 'You need size() or contains()'],
        ['Iterable<String>', 'Anything a for-each loop can walk', 'You only loop'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`List<String> drinks = new ArrayList<>();`',
      explanation: 'The collections in the Java Development Kit (JDK) are built for this. `List`, `Set`, `Map` and `Queue` are interfaces, and code that declares them works with `ArrayList`, `LinkedList`, `List.of(...)` or any list written later.',
    },
    {
      api: '`List.of` and `Map.of`',
      explanation: 'They return the `List` and `Map` interfaces and never name the classes behind them, which leaves the JDK free to change those classes between releases.',
    },
    {
      api: '`CharSequence`',
      explanation: '`String`, `StringBuilder` and `CharBuffer` all implement it, and methods such as `String.join` and `Pattern.matcher` accept any of them.',
    },
  ],
  interview: {
    whenToMention:
      'When you write the fields, parameters and return types of your design, and especially when a requirement mentions a vendor, a device or a collection. Say which role each declaration needs, and that only the code that creates objects names the concrete classes.',
    sayItLikeThis: [
      'The till only charges and refunds, so I’ll declare a `CardTerminal` role and keep Acme’s class out of its signature.',
      'I’ll return a `List<String>`, not an `ArrayList`, so I can hand back a read-only copy and change the implementation later.',
      'Only `Main` writes `new AcmeTerminal()`; everything else sees the role.',
    ],
    followUps: [
      {
        q: "Does 'interface' here mean the Java keyword?",
        a: 'Not necessarily. It means a supertype that names the role: usually a Java interface, sometimes an abstract class. The point is that declarations say what the code needs, not which class provides it.',
      },
      {
        q: "Isn't `var` the opposite of programming to an interface?",
        a: '`var terminal = new AcmeTerminal();` gives the local variable the concrete type, but only inside one method, so it rarely matters. Fields, parameters and return types are where the role counts, and `var` is not allowed there.',
      },
      {
        q: 'How does this relate to the Liskov Substitution Principle?',
        a: 'Programming to an interface only works if every implementation keeps the role’s promises. If `ZappyTerminal.refund` silently did nothing, code written against `CardTerminal` would break. The [[Liskov Substitution Principle]] is the rule that keeps that substitution safe.',
      },
    ],
    redFlags: [
      'Fields, parameters or return types declared as `ArrayList`, `HashMap` or a vendor class.',
      '`instanceof` checks against concrete implementations in code that holds the role.',
      'A role interface that mirrors one vendor’s methods, so a second vendor cannot implement it.',
      'An interface for every class, each with exactly one implementation and no test that needs it.',
    ],
  },
  mistakes: [
    'Changing the field to the interface but leaving the constructor parameter or a getter on the concrete class, so the coupling survives.',
    'Casting the role back down, as in `((AcmeTerminal) terminal).log()`, which quietly ties the code to Acme again.',
    'Declaring a type more general than the code can use, such as `Collection` for code that reads by index.',
    'Naming the interface after its first implementation, as in `IAcmeTerminal`, instead of after the role, `CardTerminal`.',
    'Forgetting that roles have contracts: a `List` from `List.of(...)` refuses `add`, and code written against `List` must expect that.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'pti-q1',
      prompt: '`addCortado` takes any `List`. It is handed an `ArrayList`, then a `List.of(...)`. What does this print?',
      snippetId: 'program-to-interface-add-cortado',
      distractors: [
        '[latte, mocha, cortado] [tea, chai, cortado]',
        '[latte, mocha, cortado] [tea, chai]',
        'read-only: [latte, mocha]\n[latte, mocha] [tea, chai, cortado]',
      ],
      distractorWhy: [
        '`List.of` returns a list that cannot change. Its `add` throws `UnsupportedOperationException`, so `menu` stays as it was.',
        'The failed `add` on `menu` is caught, and the catch block prints a line first.',
        'The `ArrayList` accepts the new drink; it is the `List.of` list that refuses.',
      ],
      why: 'Both calls compile against the `List` role, but each object decides at run time what `add` does. The `ArrayList` grows; the list from `List.of` refuses, as the `List` contract allows, so the catch prints a line first.',
    },
    {
      kind: 'spotLines',
      id: 'pti-q2',
      prompt: 'Click the four declarations in `Till` that name an implementation where a role would do.',
      file: unitFile(`${U}/pain`, 'Till.java'),
      answerLines: [7, 8, 10, 23],
      why: {
        7: 'The field names Acme’s class, so only an Acme terminal can ever be stored here.',
        8: 'The field is declared as `ArrayList`. Declare it as `List` and keep `new ArrayList<>()` on the right.',
        10: 'The constructor parameter names Acme too. Changing only the field would still force callers to pass an Acme terminal.',
        23: 'The return type promises an `ArrayList`, so the till can never return a read-only list without breaking its callers.',
      },
    },
    {
      kind: 'single',
      id: 'pti-q3',
      prompt: '`printMenu(drinks)` only walks the drinks with a for-each loop. Which parameter type asks for the least?',
      options: [
        { text: '`Iterable<String>`', correct: true, why: 'A for-each loop needs only iteration, so any list, set or queue can be passed in.' },
        { text: '`ArrayList<String>`', correct: false, why: 'It rejects `List.of(...)`, a `LinkedList` and every set, though the loop works on all of them.' },
        { text: '`List<String>`', correct: false, why: 'It works, but it demands order and indexes the method never uses, so a caller holding a `Set` must copy it first.' },
        { text: '`Object`', correct: false, why: 'Too general: the compiler no longer knows that it can loop over the argument.' },
      ],
    },
    {
      kind: 'multi',
      id: 'pti-q4',
      prompt: 'Which declarations program to an interface?',
      options: [
        { text: '`private final CardTerminal terminal;`', correct: true, why: 'The field names the role, so any terminal can fill it.' },
        { text: '`Map<String, Long> prices = new HashMap<>();`', correct: true, why: 'The variable is declared by the `Map` role; only the `new` names the implementation.' },
        { text: '`public List<String> approvals()`', correct: true, why: 'The return type promises a `List`, so the method can return any list, such as a read-only copy.' },
        { text: '`public void refund(AcmeTerminal terminal, String approval, long cents)`', correct: false, why: 'The parameter names Acme’s class, so no other terminal can be passed in.' },
        { text: '`ArrayList<Order> orders = new ArrayList<>();`', correct: false, why: 'The declared type is the implementation itself, so `List` would be the role here.' },
      ],
    },
    {
      kind: 'single',
      id: 'pti-q5',
      prompt: 'When is it right to declare a variable by its concrete class?',
      options: [
        { text: 'When the code needs something only that class offers, such as a test that reads `AcmeTerminal.log()`.', correct: true, why: 'The role does not have that method, so the concrete type is honest here. Keep such lines few.' },
        { text: 'Always, because the concrete type makes calls faster.', correct: false, why: 'There is no meaningful speed difference; the Java Virtual Machine (JVM) optimizes calls through interfaces well.' },
        { text: 'Whenever the class is final.', correct: false, why: 'Final or not, declaring the role still lets callers swap in another implementation.' },
        { text: 'Never: a concrete type in a declaration is always a mistake.', correct: false, why: 'Value types such as `String` and `LocalDate` have no role to hide behind, and some code really needs class-specific methods.' },
      ],
    },
  ],
  takeaways: [
    'Declare fields, parameters and return types by the role the code needs, not by the class that happens to provide it.',
    'Name the concrete class only where the object is created, so swapping an implementation edits that one place, or none.',
    'Pick the most general type that has every method you call: `Iterable`, `Collection`, `List`, or your own role interface.',
  ],
  deeper: [
    {
      title: 'small roles and the Interface Segregation Principle',
      blocks: [
        {
          kind: 'prose',
          md: 'A role interface lists what one kind of caller needs, and nothing more. If the refund desk only ever refunds, it could take a narrower `Refunder` role that `CardTerminal` extends. That is the idea behind the [Interface Segregation Principle](/learn/m3/isp): small roles are easier to implement and to fake.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A role interface says nothing about threads, so its Javadoc should. If several tills share one terminal, every implementation must be safe to call from many threads, or each till needs its own. `List` makes the same point: `ArrayList` is not [[thread-safe]] and `CopyOnWriteArrayList` is, and code declared as `List` cannot tell which one it holds.',
        },
      ],
    },
    {
      title: 'modern Java: var and sealed roles',
      blocks: [
        {
          kind: 'prose',
          md: '`var`, from Java 10, infers a local variable’s type from its initializer, so `var terminal = new AcmeTerminal()` is typed as `AcmeTerminal`; that is fine inside a method, while fields, parameters and return types still state their role. When the set of implementations is closed, Java 17 lets you write `sealed interface CardTerminal permits AcmeTerminal, ZappyTerminal`, a role that only the listed classes may fill.',
        },
      ],
    },
    {
      title: 'the classic form of List.copyOf',
      blocks: [
        {
          kind: 'prose',
          md: '`List.copyOf` arrived in Java 10. Before that, return `Collections.unmodifiableList(new ArrayList<>(approvals))`, which is also declared as a `List` and makes callers the same promise.',
        },
      ],
    },
  ],
  flashcards: [
    { front: "What does 'program to an interface' mean?", back: 'Declare fields, parameters, variables and return types by the role you need, not by the class that provides it.' },
    { front: 'Where should the concrete class name appear?', back: 'Where the object is created, ideally in one composition root.' },
    { front: 'What decides which methods you may call, and which code runs?', back: 'The declared (static) type decides what you may call; the runtime type decides which code runs.' },
    { front: 'Which parameter type does a method that only loops need?', back: 'Iterable: anything a for-each loop can walk.' },
    { front: 'When is a concrete declaration fine?', back: 'When the code needs something only that class offers, and for value types such as String and LocalDate.' },
    { front: 'Why return List instead of ArrayList?', back: 'Callers cannot depend on ArrayList, so you can return List.copyOf(...) or switch implementations later.' },
  ],
  glossaryTerms: [
    'program-to-an-interface',
    'interface',
    'implementation',
    'static-type',
    'runtime-type',
    'dynamic-dispatch',
    'polymorphism',
    'list',
    'map',
    'dependency-graph',
    'unmodifiable-collection',
    'unsupported-operation-exception',
    'composition-root',
    'liskov-substitution-principle',
    'thread-safe',
  ],
  related: ['dip', 'dependency-injection', 'isp', 'lsp', 'abstract-vs-interface', 'collections', 'strategy'],
};

export default programToInterfaceLesson;
