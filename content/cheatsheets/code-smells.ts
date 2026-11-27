import type { ReferenceSheet } from '../types';

/** Reference → Code smells and their refactorings: Module 4's smells, how to spot each, and the usual cure. */
const sheet: ReferenceSheet = {
  id: 'code-smells',
  title: 'Code smells and their refactorings',
  summary: 'Each common code smell, how to spot it and the refactoring that usually fixes it, plus how to refactor without breaking anything.',
  kind: 'cheatSheet',
  lessons: ['code-smells', 'naming', 'small-methods', 'replace-conditionals', 'refactoring-safely', 'testing-design', 'lsp', 'tell-dont-ask', 'public-api', 'dry-kiss-yagni'],
  sections: [
    {
      title: 'Bloaters: code that grew too big',
      blocks: [
        {
          kind: 'table',
          columns: ['Smell', 'How to spot it', 'Refactoring that fixes it'],
          rows: [
            ['Long method', 'You scroll to read it, and comments label its blocks: validate, save, notify.', '[[extract-method|Extract Method]]: one named method per step.'],
            ['Arrow code', 'The happy path is nested three or more levels deep, with an `else` a screen away from its `if`.', '[[guard-clause|Guard clauses]] that return or throw early, so the main path stays flat.'],
            ['Large class', 'Many fields and methods; nearly every change touches it. At its worst, a [[god-class|god class]].', 'Extract Class along its reasons to change.'],
            ['Data clump, long parameter list', 'Values that always travel together, such as street, city and postcode.', 'Introduce a [[parameter-object|parameter object]], such as an `Address` record.'],
            ['Primitive obsession', 'A `String` size, or an `int` status where 1 means paid.', 'An enum or a small value object that lists the legal values and owns their rules.'],
          ],
        },
      ],
    },
    {
      title: 'Behavior in the wrong place',
      blocks: [
        {
          kind: 'table',
          columns: ['Smell', 'How to spot it', 'Refactoring that fixes it'],
          rows: [
            [
              'Switch statements',
              'The same switch on the same type code in several classes.',
              'An enum with fields when the cases only pick values; [[replace-conditional-with-polymorphism|Replace Conditional with Polymorphism]] when behavior differs.',
            ],
            ['Refused bequest', 'A subclass overrides a method to throw or do nothing.', 'Fix the parent’s promise, or swap inheritance for composition.'],
            ['Feature envy', 'A method reads several getters of one object, then decides for it.', '[[move-method|Move Method]] to the class that owns the data.'],
            ['Train wreck', '`order.getCustomer().getCard().charge(cents)`: the caller knows the whole chain.', '[[tell-dont-ask|Tell, don’t ask]]: give the first object a method that does the job.'],
            ['Hidden dependency', '`new` or `LocalDateTime.now()` inside the code, so no test can swap it.', 'Pass the collaborator, or a `Clock`, in through the constructor.'],
            ['Flag argument', '`print(order, true)`: a boolean that switches what the method does.', 'Two methods, each named for its job.'],
          ],
        },
      ],
    },
    {
      title: 'Change preventers and dispensables',
      blocks: [
        {
          kind: 'table',
          columns: ['Smell', 'How to spot it', 'Refactoring that fixes it'],
          rows: [
            ['Shotgun surgery', 'One change means small edits in many classes.', 'Move the scattered pieces into the one class that owns the idea.'],
            ['Divergent change', 'One class is edited for many unrelated reasons.', 'Extract Class: one class per reason to change.'],
            ['Duplicated code', 'The same rule in two places: fix one, miss the other.', 'Extract it once and call it from both, if both copies change for the same reason.'],
            ['Speculative generality', 'An interface with one implementation forever, or a parameter nobody passes.', 'Inline it or delete it until a real need arrives.'],
            ['Dead code', 'A method nobody calls, a branch that can never run, or lines commented out.', 'Delete it. Version control keeps the history.'],
            ['Magic number', 'A bare `10` or `450` in a business rule.', 'Extract Constant, with a name that explains the rule.'],
            ['Vague name', '`OrderManager`, `data`, `tmp` or `calcAmt`.', 'Rename it to say what it holds or does, in the café’s own words.'],
          ],
        },
        {
          kind: 'callout',
          tone: 'intuition',
          md: 'Many smells are a broken principle in disguise: divergent change breaks the Single Responsibility Principle, repeated switch statements the Open/Closed Principle, and a refused bequest the Liskov Substitution Principle. See [SOLID on one page](/reference/solid).',
        },
      ],
    },
    {
      title: 'Refactor without breaking anything',
      blocks: [
        {
          kind: 'prose',
          md: [
            '1. Pin what the code does today with [[characterization-test|characterization tests]], odd results included.',
            '2. Change the structure in tiny steps: one rename, one extract.',
            '3. Run the tests after every step. Green means commit; red means undo, not debug.',
            '4. Let the integrated development environment (IDE) make the moves: Rename, Extract Method, Extract Constant, Inline and Move.',
            '5. Change behavior as a separate step: make the change easy, then make the easy change.',
          ].join('\n'),
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'A smell is a reason to look, not a bug. Name the smell and its cure in one breath, as in "that’s feature envy, so I’d move the method to `Customer`", and leave clear, stable code alone.',
        },
      ],
    },
  ],
};

export default sheet;
