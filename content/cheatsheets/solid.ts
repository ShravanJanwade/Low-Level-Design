import type { ReferenceSheet } from '../types';

/** Reference → SOLID on one page: the five principles of Module 3, each with its smell, fix and example. */
const sheet: ReferenceSheet = {
  id: 'solid',
  title: 'SOLID on one page',
  summary: 'The five SOLID principles: each rule, the smell that breaks it, the usual fix, a Daily Grind example and the misreadings to avoid.',
  kind: 'cheatSheet',
  lessons: ['srp', 'ocp', 'lsp', 'isp', 'dip'],
  sections: [
    {
      title: 'The five rules',
      blocks: [
        {
          kind: 'table',
          caption: '[[solid|SOLID]] takes its name from the first letters of the five principles.',
          columns: ['Principle', 'The rule', 'Ask yourself'],
          rows: [
            [
              'S: Single Responsibility Principle (SRP)',
              'A class has one reason to change: it answers to one group of people.',
              'Who would ask for each change? Two groups of people means two classes.',
            ],
            [
              'O: Open/Closed Principle (OCP)',
              'Open for extension, closed for modification: a new variant is a new class, not an edit to working code.',
              'Does the next variant mean editing a class that already works?',
            ],
            [
              'L: Liskov Substitution Principle (LSP)',
              'A subtype keeps every promise its parent makes: it accepts what the parent accepts, delivers what it delivers and throws nothing new.',
              'Does code written for the parent work with this subtype, with no `instanceof` checks?',
            ],
            [
              'I: Interface Segregation Principle (ISP)',
              'No client depends on methods it does not use: each client gets a small interface named after its role.',
              'Does every client call every method it can see?',
            ],
            [
              'D: Dependency Inversion Principle (DIP)',
              '[[high-level-policy|High-level policy]] depends on an abstraction it owns, and [[low-level-detail|low-level details]] implement it.',
              'Could you swap the database for an in-memory store without touching a business rule?',
            ],
          ],
        },
      ],
    },
    {
      title: 'Smell, fix and example',
      blocks: [
        {
          kind: 'table',
          columns: ['Principle', 'Smell that breaks it', 'Usual fix', 'Example in words'],
          rows: [
            [
              'SRP',
              '[[divergent-change|Divergent change]]: one class edited for tax rules, then layout, then storage. Describing it takes "and".',
              'Split along the reasons to change, pass a value such as a record between the parts, and let a small coordinator run the steps.',
              '`ReceiptPrinter` totals, taxes, lays out and files receipts. Split it into `BillCalculator`, `ReceiptFormatter` and `ReceiptArchive`, with `Till` running the steps.',
            ],
            [
              'OCP',
              'The same [[switch-on-type|switch on a type code]] copied into several classes.',
              'Put an interface at the [[variation-point|variation point]]. Each variant is a class, chosen at the [[composition-root|composition root]].',
              '`Till` and `ReceiptPrinter` both switch on `PaymentType`. Behind a `PaymentMethod` interface, mobile wallet is one new class.',
            ],
            [
              'LSP',
              'A [[refused-bequest|refused bequest]]: an override that throws or does nothing, and callers that check `instanceof`.',
              'Fix the parent’s promise, not the callers. If no honest promise fits both classes, stop inheriting.',
              '`CompactMachine.brew` throws for a large cup. `CoffeeMachine` now promises any size in `sizes()`, and callers ask `sizes()`.',
            ],
            [
              'ISP',
              'A [[fat-interface|fat interface]]: test fakes that throw "not used", and implementers that fake whole methods.',
              'Split the interface into [[role-interface|role interfaces]], one per kind of client. One class may implement them all.',
              '`OrderStore` serves the till, the pickup screen and the back office. Split it into `OrderIntake`, `PickupQueue` and `TakingsReport`.',
            ],
            [
              'DIP',
              'Rules typed against a detail: a `SqlOrderDatabase` field, or Structured Query Language (SQL) strings in business code.',
              'An interface shaped by what the policy needs, kept in the policy’s package. The detail implements it and is passed in.',
              '`OrderService` and `DailyReport` hold a `SqlOrderDatabase`. Behind `OrderRepository`, an in-memory store runs the market stall.',
            ],
          ],
        },
      ],
    },
    {
      title: 'Misreadings to avoid',
      blocks: [
        {
          kind: 'table',
          columns: ['The misreading', 'What the principle says'],
          rows: [
            ['"A class should do one thing, or have one method."', 'SRP counts reasons to change, not methods. Stop splitting when the parts always change together.'],
            ['"Closed means you never edit it."', 'Bugs and new rules still change code. Close against the changes you expect; a stable, closed set is fine as an enum.'],
            ['"A square is a rectangle, so `Square` extends `Rectangle`."', '"Is a" in English proves nothing. If a rectangle can change its width alone, a square breaks that promise.'],
            ['"One method per interface."', 'Split by client, not by method. A smaller interface does not mean a smaller class.'],
            ['"Constructor injection inverts the dependency."', 'Only if the parameter’s type is an abstraction the policy owns. Passing in a `SqlOrderDatabase` still ties the rules to SQL.'],
            ['"Apply all five everywhere, up front."', 'Every interface costs a file and a jump while reading. Add one when a second variant, client or store shows up.'],
          ],
        },
      ],
    },
    {
      title: 'Say it in an interview',
      blocks: [
        {
          kind: 'callout',
          tone: 'intuition',
          md: 'SRP and ISP both split by who needs a change: SRP splits classes, and ISP splits interfaces. OCP needs a socket to plug into, DIP says the policy owns that socket, and LSP makes every plug safe.',
        },
        {
          kind: 'prose',
          md: [
            '- "Tax rules and receipt layout change for different people, so I’ll keep `BillCalculator` and `ReceiptFormatter` apart."',
            '- "Payment types will keep coming, so `Till` depends on a `PaymentMethod` interface, and a new type is a new class."',
            '- "Cup sizes are a closed set, so an enum is fine there. I only add an interface where I expect new variants."',
            '- "Callers shouldn’t need `instanceof` to use a subtype safely. If they do, the parent promises something it can’t keep."',
            '- "The pickup screen only reads the queue, so it gets a `PickupQueue`, not the whole store."',
            '- "`OrderService` is policy, so it depends on an `OrderRepository` it owns, and the SQL sits behind that."',
          ].join('\n'),
        },
      ],
    },
  ],
};

export default sheet;
