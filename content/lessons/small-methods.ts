import type { DecisionNode, ObjectMemoryPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-4-2-small-methods';

const ORDER_FILES = ['OrderDesk.java', 'Order.java', 'Shop.java', 'CheckoutScreen.java', 'OrderTest.java', 'Main.java'];

const painDesk = unitFile(`${U}/pain`, 'OrderDesk.java');

/** The pyramid's place method (lines 15 to 36 of the pain OrderDesk.java), one indent level removed. */
const pyramidLines = painDesk.source
  .split('\n')
  .slice(14, 36)
  .map((line) => line.slice(4));

const benRef = { kind: 'ref', to: 'ben' } as const;
const benOrder = {
  id: 'ben',
  type: 'Order',
  fields: [
    { name: 'customer', text: '"Ben"' },
    { name: 'drinks', text: '[mocha]' },
    { name: 'totalCents', text: '500' },
    { name: 'paidCents', text: '200' },
  ],
};
const unassigned = { kind: 'prim', text: 'unassigned' } as const;

/** Ben's unpaid order, traced through the pyramid line by line. */
const pyramidTrace: ObjectMemoryPreset = {
  title: 'Where does the answer for Ben come from?',
  code: pyramidLines,
  steps: [
    {
      line: 0,
      stack: [{ name: 'order', type: 'Order', value: benRef }],
      heap: [benOrder],
      caption: 'Ben orders a mocha for 500 cents but has paid only 200 in the app. The desk starts on his order.',
    },
    {
      line: 1,
      stack: [
        { name: 'order', type: 'Order', value: benRef },
        { name: 'result', type: 'String', value: unassigned },
      ],
      heap: [benOrder],
      caption: 'The pyramid needs a variable to carry its answer down to the one return at the bottom.',
    },
    {
      line: 2,
      stack: [
        { name: 'order', type: 'Order', value: benRef },
        { name: 'result', type: 'String', value: unassigned },
      ],
      heap: [benOrder],
      caption: 'Check 1 passes: the shop is open. One level in.',
    },
    {
      line: 3,
      stack: [
        { name: 'order', type: 'Order', value: benRef },
        { name: 'result', type: 'String', value: unassigned },
      ],
      heap: [benOrder],
      caption: 'Check 2 passes: the order has a drink. Two levels in.',
    },
    {
      line: 4,
      stack: [
        { name: 'order', type: 'Order', value: benRef },
        { name: 'result', type: 'String', value: unassigned },
      ],
      heap: [benOrder],
      caption: 'Check 3 passes: one drink is not more than 12. Three levels in.',
    },
    {
      line: 5,
      stack: [
        { name: 'order', type: 'Order', value: benRef },
        { name: 'result', type: 'String', value: unassigned },
      ],
      heap: [benOrder],
      caption: 'Check 4 fails: 200 of 500 cents paid. The answer is not on the next line. It is in an else, past the happy path.',
    },
    {
      line: 9,
      stack: [
        { name: 'order', type: 'Order', value: benRef },
        { name: 'result', type: 'String', value: { kind: 'prim', text: '"Rejected: the order is not paid in full"' } },
      ],
      heap: [benOrder],
      caption: 'Here is the answer to check 4, four lines below the question.',
    },
    {
      line: 20,
      stack: [
        { name: 'order', type: 'Order', value: benRef },
        { name: 'result', type: 'String', value: { kind: 'prim', text: '"Rejected: the order is not paid in full"' } },
      ],
      heap: [benOrder],
      caption: 'Then down past three more closing braces to the only return. To follow one rejection, your eyes crossed the whole method.',
    },
  ],
};

const guardChain: DecisionNode = {
  id: 'open',
  question: 'Is the shop open?',
  options: [
    {
      label: 'No',
      next: { id: 'closed', recommendation: 'Return "the shop is closed".', reason: 'Guard 1 answers on the very next line, and nothing below it runs.' },
    },
    {
      label: 'Yes',
      next: {
        id: 'drinks',
        question: 'Does the order have 1 to 12 drinks?',
        options: [
          {
            label: 'No',
            next: { id: 'count', recommendation: 'Return "no drinks" or "at most 12".', reason: 'Two small guards in the code, one question here. Each still answers right below its check.' },
          },
          {
            label: 'Yes',
            next: {
              id: 'paid',
              question: 'Is it paid in full?',
              options: [
                {
                  label: 'No',
                  next: { id: 'unpaid', recommendation: 'Return "not paid in full".', reason: 'Ben’s order stops here, on the line after the check, instead of skipping to an else at the bottom.' },
                },
                {
                  label: 'Yes',
                  next: { id: 'accept', recommendation: 'Queue it and hand back a ticket.', reason: 'The happy path comes last, at the left margin, once every guard has passed.' },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

/** The desk after the refactor: a three-step place, a query full of guard clauses, and an order that answers for itself. */
const deskDiagram: UmlDiagram = {
  classes: [
    {
      id: 'desk',
      name: 'OrderDesk',
      kind: 'class',
      x: 2,
      y: 1,
      fields: [
        { visibility: '-', name: 'MAX_DRINKS_PER_ORDER', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'shop', type: 'Shop', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'place', params: 'order: Order', returns: 'String' },
        { visibility: '+', name: 'problemWith', params: 'order: Order', returns: 'Optional<String>' },
      ],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 2,
      y: 21,
      fields: [
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'drinks', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'totalCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'paidCents', type: 'long', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'isPaidInFull', params: '', returns: 'boolean' }],
    },
    {
      id: 'shop',
      name: 'Shop',
      kind: 'class',
      x: 40,
      y: 23,
      fields: [{ visibility: '-', name: 'open', type: 'boolean' }],
      methods: [
        { visibility: '+', name: 'isOpen', params: '', returns: 'boolean' },
        { visibility: '+', name: 'queue', params: 'order: Order', returns: 'int' },
        { visibility: '+', name: 'isSoldOut', params: 'drink: String', returns: 'boolean' },
      ],
    },
  ],
  relations: [
    { id: 'desk-shop', from: 'desk', to: 'shop', kind: 'association', navigable: true, label: 'shop', toMultiplicity: '1', field: 'shop' },
    { id: 'desk-order', from: 'desk', to: 'order', kind: 'dependency', label: 'checks', field: 'order' },
  ],
};

const recipeSequence: SequenceSpec = {
  participants: [
    { id: 'app', label: 'App', kind: 'actor' },
    { id: 'desk', label: 'desk: OrderDesk' },
    { id: 'order', label: 'anasOrder: Order' },
    { id: 'shop', label: 'shop: Shop' },
  ],
  messages: [
    { from: 'app', to: 'desk', label: 'place(anasOrder)', kind: 'sync', caption: 'The app sends Ana’s order: a latte and a scone, 900 cents, paid in full.' },
    { from: 'desk', to: 'desk', label: 'problemWith(anasOrder)', kind: 'sync', caption: 'Step 1 of the recipe: ask what is wrong with the order.' },
    { from: 'desk', to: 'shop', label: 'isOpen()', kind: 'sync', caption: 'Guard 1: is the shop open?' },
    { from: 'shop', to: 'desk', label: 'true', kind: 'return', caption: 'Yes, so the guard does not return. On to the next line.' },
    { from: 'desk', to: 'order', label: 'drinks()', kind: 'sync', caption: 'Guards 2 and 3 count the drinks: none is too few, and more than 12 is too many.' },
    { from: 'order', to: 'desk', label: '[latte, scone]', kind: 'return', caption: 'Two drinks, so both guards pass.' },
    { from: 'desk', to: 'order', label: 'isPaidInFull()', kind: 'sync', caption: 'Guard 4 asks the order itself instead of comparing its numbers from outside.' },
    { from: 'order', to: 'desk', label: 'true', kind: 'return', caption: 'Paid in full, so problemWith returns an empty Optional: nothing is wrong.' },
    { from: 'desk', to: 'shop', label: 'queue(anasOrder)', kind: 'sync', caption: 'Step 2: only now does the desk queue the order.' },
    { from: 'shop', to: 'desk', label: '1', kind: 'return', caption: 'Ticket 1.' },
    { from: 'desk', to: 'app', label: '"Accepted: ticket 1 for Ana"', kind: 'return', caption: 'Had any guard failed, place would have answered at that guard, and the queue would never be touched.' },
  ],
};

const before = unitFiles(`${U}/before`, { order: ORDER_FILES });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER_FILES });
const after = unitFiles(`${U}/after`, { order: ORDER_FILES });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER_FILES });

export const smallMethodsLesson: StandardLesson = {
  id: 'small-methods',
  module: 'm4',
  order: 2,
  number: '4.2',
  title: 'Small methods and guard clauses',
  idea: 'Handle the cases that stop a method first, with guard clauses that return at once, and give every other step its own small, well-named method.',
  minutes: 13,
  prerequisites: ['naming', 'exceptions', 'public-api'],
  outcomes: [
    'Flatten nested ifs into guard clauses without changing what the code does, inverting each condition correctly.',
    'Use Extract Method to give each step a name, so a method reads like a short recipe.',
    'Explain in an interview when a method is small enough, and why early returns are safe in Java.',
  ],
  analogy: {
    title: 'A recipe in numbered steps',
    body: 'One recipe is a single paragraph: preheat the oven unless you already did, and if the butter is soft, but not melted, unless it is summer, cream it with the sugar. Another is a numbered list: soften the butter, cream it with the sugar, bake for 20 minutes. Both make the same cake, but only one lets you find your place after the phone rings.\n\nA method is a recipe too. Guard clauses deal with the unless cases first, and extracted methods turn each step into one line with a name.',
  },
  pain: {
    story:
      'Every order from Daily Grind’s app goes through `OrderDesk.place`. It started as one check, and each new rule added one more `if` inside the last. It works: four orders get four right answers. But the one line that matters, queuing the order, now sits four levels deep.',
    code: unitFiles(`${U}/pain`, { order: ORDER_FILES }),
    changeRequest: '"Reject any order that includes a sold-out drink."',
    hurts: [
      'The new check needs a fifth level inside the payment check, so the whole happy path shifts right again.',
      'Each `else` sits far from the `if` it answers: "the shop is closed" is 16 lines below the check that causes it.',
      'The checkout screen wants to show what is wrong before the customer taps the button, but the checks are welded to the code that queues the order. It will have to copy them.',
    ],
  },
  steps: [
    {
      title: 'Find the happy path',
      md: 'The method does one useful thing, queuing the order, and it sits four levels deep. Every check wraps the rest of the method, so its answer lands in an `else` near the bottom. This shape is called [[arrow code]]: the indentation points right, like an arrowhead. Step through Ben’s unpaid order and watch where your eyes have to go.',
      diagram: {
        kind: 'visualizer',
        id: 'object-memory',
        preset: pyramidTrace,
        caption: 'The pyramid’s place method, run for Ben’s unpaid order one line at a time.',
      },
    },
    {
      title: 'Guard clauses: get the bad cases out first',
      md: 'A [[guard clause]] checks one thing that stops the method and returns, or throws, right away. Invert each condition: instead of `if (shop.isOpen()) { ... } else { reject }`, write `if (!shop.isOpen()) return reject;`. Every rejection now sits on the line after its check, and the happy path ends the method at the left margin. Walk the chain below: each question either answers at once or lets the order through.',
      diagram: { kind: 'decision', tree: guardChain, title: 'The checks as a chain of guards', caption: 'Try Ben’s order, which is open, has one drink and is not paid in full.' },
      callout: {
        tone: 'mistake',
        md: 'Invert conditions with care. The opposite of `size <= 12` is `size > 12`, not `size >= 12`; the second form rejects exactly 12 drinks. Test the boundary before and after you flatten.',
      },
    },
    {
      title: 'Extract method: one step, one name',
      md: '[[extract-method|Extract Method]] moves a block into a method named for what the block does. The four guards become `problemWith(order)`, and the payment comparison becomes `isPaidInFull()` on `Order`, which owns the numbers. Now `place` reads like a numbered recipe: look for a problem, reject if there is one, otherwise queue. Click a class to open its code.',
      diagram: {
        kind: 'umlCode',
        diagram: deskDiagram,
        files: unitFiles(`${U}/example`, { only: ['OrderDesk.java', 'Order.java', 'Shop.java'] }),
        caption: 'After extracting: place is six lines, and each check has a name and a line of its own.',
        title: 'The desk after Extract Method',
      },
      callout: {
        tone: 'javaNote',
        md: '`problemWith` returns an `Optional<String>`, which is empty when nothing is wrong. Keeping the question apart from the action follows [[command-query separation]], so other code can ask before it acts.',
      },
    },
    {
      title: 'Watch the recipe run',
      md: 'Step through Ana’s order, which passes every check. `place` asks `problemWith` first, the guards run from top to bottom, and only when none of them returns does the desk queue the order. Had any guard failed, `place` would have answered right there, and nothing below it would run.',
      diagram: { kind: 'sequence', spec: recipeSequence, caption: 'A good order passes four guards, then gets queued.', title: 'Sequence of placing an order' },
    },
    {
      title: 'How small is small?',
      md: 'There is no magic length, but most good methods fit in 5 to 15 lines and stay at one level of detail: `place` talks about problems and tickets, not about comparing cents. Watch for the signs below; each one names the move that fixes it. The best hint is a comment that explains a block: extract the block and let the comment become the method’s name.',
      diagram: {
        kind: 'table',
        caption: 'Signs that a method wants to be split, and the move for each.',
        columns: ['You see', 'Do this'],
        rows: [
          ['A comment explaining what the next block does', 'Extract the block, and let the comment become the method’s name.'],
          ['The happy path two or more levels deep', 'Turn the outer checks into guard clauses.'],
          ['A condition you have to read twice', 'Extract it into a boolean method, such as isPaidInFull().'],
          ['A loop whose body does real work', 'Extract the body into a method that handles one item.'],
          ['A method you have to scroll to read', 'Split it into steps at one level of detail.'],
          ['Part of a method that another class needs', 'Extract that part and make it callable, as problemWith did.'],
        ],
      },
    },
  ],
  example: {
    intro:
      'The finished desk: `place` reads like a recipe, `problemWith` holds one guard clause per rule, and `Order` answers `isPaidInFull()` itself. The driver sends the same four orders as before and gets the same four answers. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ORDER_FILES }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/OrderDesk.java:16': 'The whole method is a recipe in three steps. You can follow it without reading anything else.',
      'dailygrind/orders/OrderDesk.java:17': 'Step 1: ask what is wrong. One well-named call stands in for four checks.',
      'dailygrind/orders/OrderDesk.java:18': 'Step 2: reject when there is a problem, and stop.',
      'dailygrind/orders/OrderDesk.java:21': 'Step 3: the happy path, at the left margin, reached only when every guard has passed.',
      'dailygrind/orders/OrderDesk.java:26': 'Public, so other code can ask before it acts. In the before-and-after section, the checkout screen does.',
      'dailygrind/orders/OrderDesk.java:27': 'A guard clause: the condition is inverted, and its answer is on the very next line.',
      'dailygrind/orders/OrderDesk.java:36': 'The guard asks the order, which owns the numbers, instead of comparing them here.',
      'dailygrind/orders/OrderDesk.java:39': 'Every guard passed, so nothing is wrong.',
      'dailygrind/orders/Order.java:13': 'Extracted from the pyramid’s `paidCents() >= totalCents()`. The name says what the comparison means.',
      'dailygrind/orders/Main.java:12': 'Ben’s order is stopped by the fourth guard, on the line after its check.',
      'dailygrind/orders/Main.java:14': 'After closing time, the very first guard answers.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      'The app’s checkout screen wants to show what is wrong with an order before the customer taps the button. In the pyramid version, the checks are welded to the code that queues the order, so the screen keeps its own copy. In the clean version, it asks `desk.problemWith(order)`. Then add the sold-out rule to each.',
    changeRequest: '"Reject any order that includes a sold-out drink."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the sold-out rule adds a fifth level to two pyramids, the desk’s and the screen’s copy, re-indenting both, plus a new test. After, it changes one line of `problemWith` and adds a three-line helper, and the screen picks up the rule without being touched.',
  },
  exerciseId: 'small-methods-flatten-pyramid',
  visualizerIds: [],
  tryIt:
    'Daily Grind’s `RefundDesk.refund` is a five-level pyramid: the refund sits at the bottom, and every refusal hangs off a distant `else`. Flatten it with guard clauses and extract the checks into small, well-named methods. The behavior tests already pass and must stay green; the design checks read the compiled class with [[javap]] and fail while any method nests deeper than 2 or runs past 15 lines.',
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'sm-try-1',
        prompt: 'Which guard clause replaces `if (order.paidCents() >= order.totalCents()) { ...queue... } else { return "not paid"; }` without changing what it does?',
        options: [
          { text: '`if (order.paidCents() < order.totalCents()) return "not paid";`', correct: true, why: 'The exact opposite of >= is <, so an order paid to the cent still goes through.' },
          { text: '`if (order.paidCents() <= order.totalCents()) return "not paid";`', correct: false, why: 'This also rejects an order paid exactly in full: <= is not the opposite of >=.' },
          { text: '`if (order.totalCents() > order.paidCents() + 1) return "not paid";`', correct: false, why: 'Off by one: an order exactly one cent short would slip through.' },
          { text: '`if (!(order.paidCents() > order.totalCents())) return "not paid";`', correct: false, why: 'The negation of > is <=, which again rejects an exact payment.' },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'A method needs a comment to explain what one of its blocks does.',
      'The happy path is indented two or more levels deep.',
      'You want to reuse part of a method, or ask a question that is buried inside one.',
    ],
    avoidWhen: [
      'The method is already short and reads straight down; another layer of methods only adds jumping around.',
      'In a two-branch method where both outcomes are equally normal, a plain if/else can read just as well.',
      'The block would need five or more parameters: that data probably wants to be an object of its own first.',
    ],
    costs: [
      'More methods to name, and readers jump between them.',
      'Several return statements: a debugger needs a breakpoint on each, and some teams prefer one exit.',
      'A badly named extracted method hides what it does, which is worse than the inline code.',
    ],
    alternatives: [
      'Replace a chain of type checks with polymorphism, the subject of lesson 4.4, when the ifs choose behavior by type.',
      'Throw an exception from the guard when the bad case is a broken rule rather than a normal answer.',
      'Combine checks that give the same answer into one well-named boolean method, such as `isOrderable()`.',
    ],
  },
  inTheJdk: [
    {
      api: '`Optional.map`',
      explanation:
        'In the Java Development Kit (JDK), many methods open with guards: `Optional.map` first calls `Objects.requireNonNull` on the function you pass, then returns `empty()` at once when there is no value, before doing any work.',
    },
    {
      api: '`Objects.checkIndex(index, length)`',
      explanation: 'Since Java 9, a ready-made guard for index arguments: it throws `IndexOutOfBoundsException` before a method touches its array.',
    },
    {
      api: '`String.isBlank()`',
      explanation: 'A small named query instead of an inline condition: `if (name.isBlank())` says what `name.strip().isEmpty()` only implies. It arrived in Java 11.',
    },
  ],
  interview: {
    whenToMention:
      'As soon as a method you are writing starts to nest, or you catch yourself typing a comment above a block. Say it before you type it: "I’ll check the bad cases first and return early, so the main path stays flat." Interviewers hear someone who writes code for other people to read.',
    sayItLikeThis: [
      "I'll handle the invalid cases first with guard clauses, so the happy path isn't buried four levels deep.",
      "This block needs a comment, so I'll extract it into `problemWith(order)` and let the name be the comment.",
      "I'm keeping `place` at one level of detail: check, then queue. The details live in the methods it calls.",
    ],
    followUps: [
      {
        q: 'Isn’t a single return point better practice?',
        a: 'That rule comes from languages like C, where an early return could skip cleanup code. In Java, try-with-resources and finally blocks run on every exit, so early returns are safe, and guard clauses usually make a method easier to read. Keep the guards at the top, though: returns scattered through the middle are hard to follow.',
      },
      {
        q: 'How small should a method be?',
        a: 'Small enough to do one thing at one level of detail, which usually means under about 15 lines. Length is a symptom, not the rule: a 20-line method that reads straight down is fine, and a 6-line one mixing three ideas is not.',
      },
      {
        q: 'Doesn’t extracting many small methods slow the program down?',
        a: 'Rarely. The Java Virtual Machine (JVM) inlines small, frequently called methods when it compiles hot code, so the extra calls usually cost nothing you can measure. Write for the reader first, and measure before trading clarity for speed.',
      },
    ],
    redFlags: [
      'A happy path nested three or more levels deep.',
      'An `else` a screen away from its `if`.',
      'Comments that label blocks inside one long method: validate, save, notify.',
      'Copy-pasted checks, because the original was welded into a long method.',
    ],
  },
  mistakes: [
    'Inverting a condition wrongly while flattening: the opposite of `size <= 12` is `size > 12`, not `size >= 12`. Test the boundary.',
    'Extracting methods with vague names such as `doStuff()` or `step2()`: the reader still has to open them to find out what they do.',
    'Scattering returns through the middle of a method. Guards belong at the top, and the happy path ends the method.',
    'Extracting a block that needs six parameters. That is a sign the data wants to be an object of its own.',
    'Splitting a method that was already clear, so a reader jumps through five one-line methods to follow one idea.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'sm-q1',
      prompt: 'Someone flattened `nested` into `guarded`. What does this print?',
      snippetId: 'small-methods-inverted-guard',
      distractors: [
        '11: accepted / accepted\n12: accepted / accepted\n13: too many / too many',
        '11: accepted / accepted\n12: too many / too many\n13: too many / too many',
        '11: accepted / too many\n12: accepted / too many\n13: too many / too many',
      ],
      distractorWhy: [
        'That is what a correct refactor would print. The guard tests `drinks >= 12`, which is true for 12, so `guarded(12)` says too many.',
        '`nested` accepts 12, because `12 <= 12` is true. Only the flattened version gets 12 wrong.',
        '`11 >= 12` is false, so the guard lets 11 through: both versions accept it.',
      ],
      why: 'The opposite of `drinks <= 12` is `drinks > 12`, not `drinks >= 12`. The flattened version rejects exactly 12 drinks, which the original accepted. A test at the boundary catches this at once.',
    },
    {
      kind: 'single',
      id: 'sm-q2',
      prompt: 'Inside a 40-line method you find the comment `// check the drinks are in stock` above six lines. What does Extract Method suggest?',
      options: [
        { text: 'Move the six lines into a method named `allDrinksInStock(order)` and delete the comment.', correct: true, why: 'The comment was a name waiting to happen. Now the long method says in one line what took six.' },
        { text: 'Keep the lines, and expand the comment to explain each one.', correct: false, why: 'More comments make the method longer, and comments drift out of date while a name travels with every call.' },
        { text: 'Move the six lines into a method named `step2()`.', correct: false, why: 'A name must say what the block does, not where it used to sit.' },
        { text: 'Leave it: comments are the right way to label the steps of a long method.', correct: false, why: 'Labels in comments are a sign the method does several jobs. Each labeled block wants to be a method.' },
      ],
    },
    {
      kind: 'multi',
      id: 'sm-q3',
      prompt: 'Which of these are good reasons to extract a method?',
      options: [
        { text: 'A block needs a comment to explain what it does.', correct: true, why: 'The comment becomes the name, and the original method gets shorter.' },
        { text: 'The same few lines appear in two places.', correct: true, why: 'One method, called twice, keeps the two copies from drifting apart.' },
        { text: 'A condition takes a moment to read, such as `paid >= total && !voided`.', correct: true, why: 'A boolean method such as `isPayable()` says what the condition means.' },
        { text: 'Another class needs part of what the method does.', correct: true, why: 'A long method can only be copied. A small one can be called, as the checkout screen calls `problemWith`.' },
        { text: 'The method is three clear lines that do one thing.', correct: false, why: 'Splitting it further only makes readers jump around. Small enough is small enough.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'sm-q4',
      prompt: 'In the pyramid, click the lines that tell a customer why their order was rejected.',
      file: painDesk,
      answerLines: [24, 27, 30, 33],
      why: {
        24: 'Answers the payment check on line 20, four lines below it.',
        27: 'Answers the drink limit on line 19, eight lines below it.',
        30: 'Answers the empty-order check on line 18, twelve lines below it.',
        33: 'Answers the very first check, on line 17, sixteen lines below it. With guard clauses, every answer sits right under its check.',
      },
    },
    {
      kind: 'order',
      id: 'sm-q5',
      prompt: 'Put the steps of a safe Extract Method in order.',
      items: [
        'Make sure tests cover the code you are about to move.',
        'Create a new method named for what the block does.',
        'Copy the block into it, passing the local variables it reads as parameters.',
        'Replace the original block with a call to the new method.',
        'Compile and run the tests.',
      ],
      why: 'Tests come first, so you can prove behavior did not change. Then name, copy, replace and rerun: each step is small enough to undo if a test fails. An integrated development environment (IDE) can do the middle three steps for you.',
    },
  ],
  takeaways: [
    'Check the cases that stop a method first, with guard clauses that return or throw at once, so the happy path stays flat at the left margin.',
    'Extract a block into a method named for what it does: a comment that explains a block is a method name waiting to happen.',
    'Small, well-named methods can be read, tested and reused on their own, which a long nested method never can.',
  ],
  deeper: [
    {
      title: 'variations: return, throw or continue',
      blocks: [
        {
          kind: 'prose',
          md: 'A guard can return a value, return from a void method, throw an exception, or `continue` to the next item in a loop. Pick by meaning: an unpaid order is a normal answer, so `place` returns a message, while a null order is a programming error, so `Objects.requireNonNull` throws and the method [[fail-fast|fails fast]].',
        },
      ],
    },
    {
      title: 'the refactorings by name',
      blocks: [
        {
          kind: 'prose',
          md: 'Martin Fowler’s catalog of refactorings names each move in this lesson. Replace Nested Conditional with Guard Clauses is the flattening; Extract Method gives a block a name; Decompose Conditional extracts a hard condition into a method, as `isPaidInFull()` did. Consolidate Conditional Expression joins checks that give the same answer, such as `if (isTooEarly() || isTooLate()) return "closed";`.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A guard that checks shared state can go stale before the next line runs: another thread may sell the last oat latte between `isSoldOut` and `queue`. That is a check-then-act race. When several threads share one desk, make the check and the action one atomic step, for example inside one `synchronized` method, as Module 9 explains.',
        },
      ],
    },
    {
      title: 'modern Java: Optional and switch expressions',
      blocks: [
        {
          kind: 'prose',
          md: '`problemWith` returns an `Optional<String>` (Java 8) instead of `null`, so callers cannot forget the case where nothing is wrong. A [[switch expression]] (Java 14) can replace an if-chain that maps one value to another: `String cup = switch (size) { case SMALL -> "8 oz"; case MEDIUM -> "12 oz"; case LARGE -> "16 oz"; };`.',
        },
        {
          kind: 'prose',
          md: 'The classic forms: before `Optional`, such a method returned `null` for nothing wrong, and every caller had to remember to check. Before switch expressions, the same mapping took a `switch` statement with a `break` in every case, or an if/else chain.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a guard clause?', back: 'A check at the top of a method that returns or throws at once when the method cannot go on.' },
    { front: 'How do you flatten a nested if pyramid?', back: 'Invert each condition into a guard clause that exits early. The happy path moves to the bottom, unindented.' },
    { front: 'What does Extract Method do?', back: 'Moves a block of code into its own method, named for what the block does, and calls it.' },
    { front: 'Which hint says a block should be extracted?', back: 'A comment explaining what the block does. Extract the block and let the comment become the name.' },
    { front: 'What is the opposite of `size <= 12`?', back: '`size > 12`. Getting this wrong is the classic bug when flattening.' },
    { front: 'How long should a method be?', back: 'Usually under about 15 lines, doing one thing at one level of detail. Length is a symptom, not the rule.' },
    { front: 'Why are early returns safe in Java?', back: 'try-with-resources and finally blocks run on every exit, including an early return.' },
  ],
  glossaryTerms: [
    'guard-clause',
    'extract-method',
    'arrow-code',
    'javap',
    'refactoring',
    'optional',
    'command-query-separation',
    'switch-expression',
    'fail-fast',
    'design-check',
    'bytecode',
    'jvm',
    'try-with-resources',
    'finally-block',
    'ide',
  ],
  related: ['naming', 'code-smells', 'replace-conditionals', 'refactoring-safely', 'public-api'],
};

export default smallMethodsLesson;
