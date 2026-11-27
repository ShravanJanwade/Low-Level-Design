import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-12-null-object-optional';

/** The pain: a card that may be missing, and a class that must check before every call. */
const nullableDiagram: UmlDiagram = {
  classes: [
    {
      id: 'customer',
      name: 'Customer',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'card', type: 'LoyaltyCard', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'card',
      name: 'LoyaltyCard',
      kind: 'interface',
      x: 40,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'rewardCents', params: 'long', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'receiptLine', params: '', returns: 'String', isAbstract: true },
      ],
    },
    { id: 'stamp', name: 'StampCard', kind: 'class', x: 48, y: 22, fields: [{ visibility: '-', name: 'stamps', type: 'int', isFinal: true }], methods: [] },
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [],
      methods: [{ visibility: '+', name: 'totalCents', params: 'Customer, long', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'holds', from: 'customer', to: 'card', kind: 'association', navigable: true, label: 'card', toMultiplicity: '0..1' },
    { id: 'r-stamp', from: 'stamp', to: 'card', kind: 'realization' },
    { id: 'checks', from: 'checkout', to: 'card', kind: 'dependency', label: 'if (card != null)' },
  ],
};

/** The Null Object structure: NoCard stands in for a missing card, so every customer holds one. */
export const nullObjectDiagram: UmlDiagram = {
  classes: [
    {
      id: 'card',
      name: 'LoyaltyCard',
      kind: 'interface',
      x: 30,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'rewardCents', params: 'long', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'receiptLine', params: '', returns: 'String', isAbstract: true },
      ],
    },
    { id: 'stamp', name: 'StampCard', kind: 'class', x: 14, y: 22, fields: [{ visibility: '-', name: 'stamps', type: 'int', isFinal: true }], methods: [] },
    { id: 'nocard', name: 'NoCard', kind: 'class', x: 44, y: 22, fields: [], methods: [] },
    {
      id: 'customer',
      name: 'Customer',
      kind: 'record',
      x: 68,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'card', type: 'LoyaltyCard', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'walkIn', params: '', returns: 'Customer', isStatic: true }],
    },
  ],
  relations: [
    { id: 'r-stamp', from: 'stamp', to: 'card', kind: 'realization' },
    { id: 'r-nocard', from: 'nocard', to: 'card', kind: 'realization' },
    { id: 'holds', from: 'customer', to: 'card', kind: 'association', navigable: true, label: 'card', toMultiplicity: '1' },
  ],
  stages: [
    { caption: 'LoyaltyCard is the interface every caller uses, and StampCard is a real card.', add: ['card', 'stamp', 'r-stamp'], focus: ['card'] },
    { caption: 'NoCard plays the null object: the same interface, with neutral behavior.', add: ['nocard', 'r-nocard'], focus: ['nocard'] },
    { caption: 'Customer always holds a card, so the multiplicity is exactly 1.', add: ['customer', 'holds'], focus: ['customer', 'holds'] },
  ],
};

/** An unknown phone number becomes a walk-in with a NoCard, and checkout needs no null check. */
const walkInSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'customers', label: 'customers: Customers' },
    { id: 'guest', label: 'guest: Customer' },
    { id: 'card', label: 'card: NoCard' },
    { id: 'checkout', label: 'checkout: Checkout' },
  ],
  messages: [
    { from: 'main', to: 'customers', label: 'findByPhone("555-0199")', kind: 'sync', caption: 'The till looks up a phone number that nobody has registered.' },
    { from: 'customers', to: 'main', label: 'Optional.empty()', kind: 'return', caption: 'The answer is an empty Optional. "Nobody" is part of the return type, so the till cannot forget the case.' },
    { from: 'main', to: 'guest', label: 'walkIn()', kind: 'create', caption: 'orElseGet calls Customer.walkIn, which builds a guest customer.' },
    { from: 'guest', to: 'card', label: 'new NoCard()', kind: 'create', caption: 'The guest gets a NoCard, the stand-in for a missing card, instead of null.' },
    { from: 'main', to: 'checkout', label: 'totalCents(guest, 450)', kind: 'sync', caption: 'Checkout totals the order exactly as it would for a member.' },
    { from: 'checkout', to: 'card', label: 'rewardCents(450)', kind: 'sync', caption: 'It asks the guest’s card for a reward without checking that a card exists. Fetching the card from the guest is not drawn.' },
    { from: 'card', to: 'checkout', label: '0', kind: 'return', caption: 'NoCard gives the neutral answer: no reward.' },
    { from: 'checkout', to: 'main', label: '450', kind: 'return', caption: 'The walk-in pays full price, and no class had to ask whether there was a card.' },
  ],
};

/** Step 5: Null Object, Optional or an exception? */
const absenceTree: DecisionNode = {
  id: 'normal',
  question: 'Is a missing value a normal case?',
  options: [
    {
      label: 'No, a bug',
      next: {
        id: 'fail',
        recommendation: 'Fail fast',
        reason: 'A missing required value, such as an order without a payment, means something went wrong. Reject it with Objects.requireNonNull or an exception, as close to the cause as you can.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'neutral',
        question: 'Does one do-nothing behavior suit every caller?',
        options: [
          {
            label: 'Yes',
            next: {
              id: 'null-object',
              recommendation: 'Null Object',
              reason: 'No card means no reward and the same invitation everywhere. Put that behavior in NoCard, and callers simply call the card.',
            },
          },
          {
            label: 'No, it depends',
            next: {
              id: 'optional',
              recommendation: 'Optional',
              reason: 'Callers react differently to "nothing found": the till serves a walk-in, while the app shows a sign-up form. Return Optional so each caller decides, and the type reminds them to.',
            },
          },
        ],
      },
    },
  ],
};

const EXAMPLE_ORDER = ['LoyaltyCard.java', 'StampCard.java', 'NoCard.java', 'Customer.java', 'Customers.java', 'Checkout.java', 'Receipt.java', 'Main.java'];
const SNAPSHOT_ORDER = ['LoyaltyCard.java', 'StampCard.java', 'NoCard.java', 'Customer.java', 'Receipt.java', 'OrderScreen.java', 'LoyaltyTest.java'];

const before = unitFiles(`${U}/before`, { order: SNAPSHOT_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: SNAPSHOT_ORDER });
const after = unitFiles(`${U}/after`, { order: SNAPSHOT_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: SNAPSHOT_ORDER });

export const nullObjectOptionalLesson: StandardLesson = {
  id: 'null-object-optional',
  module: 'm7',
  order: 12,
  number: '7.12',
  title: 'Null Object and Optional, or designing for the missing case',
  idea: 'Replace scattered null checks with a do-nothing object that stands in for a missing collaborator, or with an Optional that makes "nothing found" part of a lookup’s return type.',
  minutes: 12,
  prerequisites: ['abstract-vs-interface', 'lambdas-streams', 'design-by-contract'],
  outcomes: [
    'Replace repeated null checks with a null object that has neutral behavior.',
    'Return Optional from lookups that may find nothing, and convert it once at the edge.',
    'Choose between a null object, an Optional and an exception for a missing value.',
  ],
  analogy: {
    title: 'A card that holds a seat',
    body: 'At a wedding dinner, a guest who could not come still has a place card on the table. Waiters serve the table without stopping to ask whether each seat is real; at the empty seat, the card simply means nothing gets served. Nobody has to remember the gap, because something is always there.',
  },
  pain: {
    story:
      'Daily Grind’s loyalty program gives members a stamp card, and walk-in customers have none, so their card is [[null]]. `Checkout` and `Receipt` each check for null before touching a card. It works for every customer served so far.',
    code: unitFiles(`${U}/pain`, { order: ['LoyaltyCard.java', 'StampCard.java', 'Customer.java', 'Checkout.java', 'Receipt.java', 'Main.java'] }),
    changeRequest: '"Show the loyalty line on the new order screen too, and keep adding loyalty features."',
    hurts: [
      'Every class that touches a card starts with `if (card == null)`: two today, and every loyalty feature adds another.',
      'Forget one check and the till fails on the first walk-in: run the code, and the last line shows the new order screen crashing.',
      'What a walk-in sees lives in scattered else branches, so changing it means finding every one.',
    ],
  },
  steps: [
    {
      title: 'Find the missing case',
      md: 'A walk-in customer has no loyalty card, so `Customer.card()` returns null and every class that uses a card must check first. In the class diagram, the card’s [[multiplicity]] is 0..1: maybe one, maybe none. Each `if (card == null)` is a decision about walk-ins, copied into a different class.',
      diagram: { kind: 'uml', diagram: nullableDiagram, caption: 'A card that may be missing turns every caller into a null checker.', title: 'Customer with an optional card' },
    },
    {
      title: 'Give "no card" a class',
      md: '`NoCard` [[implementation|implements]] `LoyaltyCard` with neutral behavior: no reward, and an invitation to join. That is the [[null-object-pattern|Null Object pattern]], an object that stands in for a missing one and does nothing harmful. `LoyaltyCard` plays the abstract role, `StampCard` the real object, and `NoCard` the null object.',
      diagram: { kind: 'uml', diagram: nullObjectDiagram, stage: 1, caption: 'NoCard implements the same interface as a real card.', title: 'NoCard as the null object' },
    },
    {
      title: 'Never store null',
      md: 'Now the card’s multiplicity is exactly 1. `Customer` rejects null with `Objects.requireNonNull`, and `Customer.walkIn()` hands out a `NoCard`. `Checkout` and `Receipt` call the card without asking whether it exists, because it always does.',
      diagram: { kind: 'uml', diagram: nullObjectDiagram, stage: 2, caption: 'Every customer holds a card; walk-ins hold a NoCard.', title: 'Customer always holds a card' },
    },
    {
      title: 'Use Optional when nothing found is an answer',
      md: 'A phone lookup may find nobody, and that is a normal answer, not a missing collaborator. `findByPhone` returns an [[optional|Optional]], which puts "maybe nothing" into the return type, so a caller cannot use the result without deciding what nobody means. The till decides once, with `orElseGet(Customer::walkIn)`, and from then on it holds a real object.',
      diagram: { kind: 'sequence', spec: walkInSequence, caption: 'An empty lookup becomes a walk-in once, at the edge; checkout never sees null.', title: 'Sequence of serving a walk-in' },
    },
    {
      title: 'Choose between them',
      md: 'A null object answers "what does nothing look like?" once, for everyone. Optional asks each caller to decide, and an exception says that absence is a bug. Ask whether a missing value is normal and, if it is, whether one neutral behavior suits every caller.',
      diagram: { kind: 'decision', title: 'Null Object, Optional or fail fast?', tree: absenceTree, caption: 'Answer from what a missing value means in your domain.' },
    },
  ],
  example: {
    intro: 'The card interface with a real card and a null object, the customer and the directory, the two classes that use cards, and a driver that serves two members and a walk-in. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.loyalty.Main',
    lineNotes: {
      'dailygrind/loyalty/StampCard.java:19': 'A real card has real rules: with nine stamps the drink is free, capped at the price of a latte.',
      'dailygrind/loyalty/NoCard.java:4': 'NoCard implements the same interface as a real card, so every caller can use it without knowing it is special.',
      'dailygrind/loyalty/NoCard.java:7': 'The neutral answer: no reward. Doing nothing is the right behavior for a walk-in.',
      'dailygrind/loyalty/NoCard.java:12': 'The walk-in message lives here, in one place, instead of in every null check.',
      'dailygrind/loyalty/Customer.java:9': 'Fail fast: a customer can never hold null. Absence is modeled by NoCard instead.',
      'dailygrind/loyalty/Customer.java:13': 'A named factory for the common case, so callers never build the null object themselves.',
      'dailygrind/loyalty/Customers.java:14': 'The return type says the lookup may find nobody. Callers cannot use the result without deciding what that means.',
      'dailygrind/loyalty/Customers.java:15': 'Optional.ofNullable turns the map’s null into an empty Optional at the edge, so null goes no further.',
      'dailygrind/loyalty/Checkout.java:6': 'No null check: the card is always there, and a NoCard simply answers 0.',
      'dailygrind/loyalty/Main.java:20': 'The one place that decides what "nobody found" means. orElseGet builds the walk-in only when the Optional is empty.',
      'dailygrind/loyalty/Main.java:21': 'From here on, members and walk-ins go through exactly the same code.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the receipt and the order screen written both ways, each with its tests: a card that may be null, and a `NoCard` that stands in for it. Then the same change request lands on each.',
    changeRequest: '"Change the walk-in message to: Ask about our loyalty card."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the new message edits `Receipt`, `OrderScreen` and the test, because each null check carries its own copy of the walk-in text. After, it edits `NoCard`, the one class that knows how a walk-in looks, and the test.',
  },
  exerciseId: 'null-object-no-discount',
  visualizerIds: [],
  tryIt:
    'Daily Grind’s orders carry a `Discount` that is null when no promo code applies, so `Checkout` and `Receipt` both check for null. Create `NoDiscount`, make `OrderDesk` use it instead of `orElse(null)`, make `Order` reject null, and delete the checks. A design check confirms that `Checkout` and `Receipt` never mention `NoDiscount`.',
  whenToUse: {
    useWhen: [
      'A collaborator is often missing and doing nothing is the right behavior, such as no loyalty card or no logger.',
      'The same null check appears in several classes.',
      'A lookup may find nothing and the caller must decide what that means: return Optional.',
    ],
    avoidWhen: [
      'Absence is an error. A missing payment must fail loudly, not quietly do nothing.',
      'Callers need to tell missing from present, for example to show a sign-up form. Return Optional so they can.',
      'Fields and parameters: Optional is meant for return types.',
    ],
    costs: [
      'One more class per null object, which must keep up with its interface.',
      'A silent do-nothing can hide a bug if absence was not truly harmless.',
      'Optional adds an object and a small habit to learn at every lookup.',
    ],
    alternatives: [
      'A guard clause that fails fast, when absence is a bug.',
      'An empty collection, such as `List.of()`, instead of a null list.',
      'A plain default through `Optional.orElse`, when the neutral value is a constant.',
    ],
    comparison: {
      caption: 'Four ways to handle a missing value, compared on what can go wrong.',
      columns: ['Approach', 'Callers must remember', 'What a slip costs', 'Fits'],
      rows: [
        ['null and checks', 'A check in every place', 'A NullPointerException at run time', 'Tiny private scopes'],
        ['Null Object', 'Nothing', 'Nothing, if doing nothing is right', 'One neutral behavior for everyone'],
        ['Optional', 'To unwrap the result', 'A compile error if they skip it', 'Lookups where callers decide'],
        ['Exception', 'To handle it, or let it rise', 'A loud failure near the cause', 'Absence that is a bug'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`OutputStream.nullOutputStream()` and `Writer.nullWriter()`',
      explanation: 'Since Java 11, the Java Development Kit (JDK) offers streams that accept every write and discard it. Code that insists on somewhere to write gets a null object instead of null, and needs no special case.',
    },
    {
      api: '`Collections.emptyList()` and `List.of()`',
      explanation: 'An empty list is the null object of collections: a method that returns one instead of null lets every caller loop over the result without checking first.',
    },
    {
      api: '`Optional`, returned by `Stream.findFirst()`',
      explanation: '`findFirst` may find nothing, so it returns `Optional<T>` and the caller chooses with `orElse`, `orElseGet`, `orElseThrow` or `ifPresent`.',
    },
  ],
  interview: {
    whenToMention:
      'Bring these up whenever your design has an optional collaborator or a lookup that may find nothing: a parking lot with no free spot, a cache miss, a customer without a membership, a logger nobody configured. Say which one you pick and why, because "what if it’s null?" is one of the first questions interviewers ask.',
    sayItLikeThis: [
      'Lookups that can miss return `Optional<Spot>`, so the caller has to decide what "no spot" means.',
      'A customer without a membership gets a `NoMembership` object with zero discount, so pricing code never checks for null.',
      'I convert at the boundary: the repository returns Optional, the service turns it into a null object or an exception, and nothing deeper ever sees null.',
    ],
    followUps: [
      {
        q: 'When would you use Optional instead of a null object?',
        a: 'When callers should react differently to absence. A null object hard-codes one neutral behavior for everyone; Optional hands the decision to each caller and makes them face it.',
      },
      {
        q: 'Why not use Optional for fields?',
        a: 'It was designed as a return type. It is not serializable, adds an object per field, and the field itself could still be null. Hold a null object or a private nullable field, and offer a getter that returns Optional if callers need one.',
      },
      {
        q: 'Doesn’t a null object just hide bugs?',
        a: 'It can. Use it only when doing nothing is truly correct, such as no reward for a walk-in. When absence means something is wrong, such as an order with no payment, fail fast instead.',
      },
    ],
    redFlags: [
      '`if (x != null)` repeated in every class that uses a collaborator.',
      '`optional.get()` without a check, or `orElse(null)` straight after a lookup.',
      'A null object that quietly swallows a failure someone needed to see.',
    ],
  },
  mistakes: [
    'Turning an Optional straight back into null with `orElse(null)`. That throws the reminder away; convert to a null object, a default or an exception instead.',
    'Using a null object where absence must be handled, such as a missing payment method. Pretending it worked hides a real problem, so fail fast.',
    'Using `Optional` for fields and parameters. It was designed for return values; a field can hold a null object, and a method can be overloaded.',
    'Calling `optional.get()` without checking. It throws `NoSuchElementException`, a null pointer with a new name; use `orElse`, `orElseGet`, `map` or `ifPresent`.',
    'Writing `if (card instanceof NoCard)`. That is the null check again; if callers need to know, Optional fits better.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'nul-q1',
      prompt: '`walkIn` counts how many guests it builds. What does the program print?',
      snippetId: 'null-object-optional-or-else',
      distractors: ['Ana\nAna\nGuest\n1', 'Ana\nAna\nGuest\n3', 'Guest\nAna\nGuest\n2'],
      distractorWhy: [
        '`orElse(walkIn.get())` evaluates its argument before the call, even though a value is present, so the first line already builds a guest.',
        '`orElseGet` on a present Optional never calls the supplier, so the second line builds nothing.',
        'The Optional holds "Ana", so `orElse` returns Ana; the guest it built is thrown away, but it was still built.',
      ],
      why: '`orElse` always evaluates its argument, so a guest is built on line one even though Ana is found. `orElseGet` calls the supplier only when the Optional is empty, which happens once, on line three. Two guests in total.',
    },
    {
      kind: 'single',
      id: 'nul-q2',
      prompt: 'Walk-ins have no loyalty card. Which design removes the null checks from `Checkout` and `Receipt`?',
      options: [
        { text: 'A `NoCard` that implements `LoyaltyCard` with no reward, given to every walk-in', correct: true, why: 'Callers call the card as usual, and the null object supplies the neutral behavior in one place.' },
        { text: 'Return `Optional<LoyaltyCard>` from `Customer.card()`', correct: false, why: 'Every caller would still unwrap it and decide what a missing card means, which is the same check in a new form.' },
        { text: 'Catch `NullPointerException` in `Checkout` and `Receipt`', correct: false, why: 'Catching the crash hides it and can hide other bugs too; the walk-in rule is still scattered.' },
        { text: 'Give walk-ins a `StampCard` with zero stamps', correct: false, why: 'That pretends walk-ins are members. Their receipts would show stamps they cannot collect.' },
      ],
    },
    {
      kind: 'single',
      id: 'nul-q3',
      prompt: '`findByPhone` may find nobody. What should it return?',
      options: [
        { text: '`Optional<Customer>`, so each caller decides what "nobody" means', correct: true, why: 'The till serves a walk-in and the app shows a sign-up form. Optional lets each one choose, and the type reminds them to.' },
        { text: '`null`, with a warning in the Javadoc', correct: false, why: 'The type says nothing, so a caller who skips the documentation gets a NullPointerException.' },
        { text: 'Throw an exception', correct: false, why: 'An unknown phone number is a normal answer at a till, not a broken rule.' },
        { text: 'A customer with an empty name', correct: false, why: 'That is a sentinel value. It looks like a real customer, so code may greet it or save it by mistake.' },
      ],
    },
    {
      kind: 'multi',
      id: 'nul-q4',
      prompt: 'Where is `Optional` a good fit?',
      options: [
        { text: 'The return type of a lookup such as `findByPhone`', correct: true, why: 'This is what Optional was designed for: a result that may be absent.' },
        { text: 'The result of `Stream.findFirst()`', correct: true, why: 'The JDK returns Optional here because the stream may be empty.' },
        { text: 'A field inside a record', correct: false, why: 'Optional is not meant for fields. Use a null object, or a nullable private field with an Optional getter.' },
        { text: 'A method parameter', correct: false, why: 'Callers would have to wrap their arguments. Overload the method or pass a null object instead.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'nul-q5',
      prompt: 'Click the lines in this `Receipt` that exist only because the card may be null.',
      file: unitFile(`${U}/pain`, 'Receipt.java'),
      answerLines: [7, 8],
      why: {
        7: 'The null check itself, which every class that touches a card has to repeat.',
        8: 'The walk-in text, a decision about walk-ins that is copied into this else branch instead of living in one class.',
      },
    },
  ],
  takeaways: [
    'A null object stands in for a missing collaborator and does nothing harmful, so callers need no null checks.',
    'Optional belongs in return types, for lookups where "nothing found" is a normal answer the caller must handle.',
    'Convert at the edge: turn an empty Optional into a null object, a default or an error once, and keep null out of the rest of the code.',
  ],
  deeper: [
    {
      title: 'one shared null object',
      blocks: [
        {
          kind: 'prose',
          md: 'A null object with no fields is [[stateless]], so one instance can serve everyone: `NoCard` could be an enum with a single constant or a `static final` field. That is the rare place where something like a [[singleton-pattern|Singleton]] is harmless, because there is no state to share. Here `walkIn()` simply creates a new one, which is cheap and just as correct.',
        },
      ],
    },
    {
      title: 'Null Object or Strategy?',
      blocks: [
        {
          kind: 'prose',
          md: 'A null object is often just one more strategy: the one that does nothing. `NoDiscount` is a discount with a zero rule, and `NoCard` a card with no reward. The name matters less than the habit of modeling "nothing" as a real case instead of a missing value.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Null objects without state are [[thread-safe]] by construction. `Optional` is [[immutable]], so a returned Optional can be passed between threads freely. Neither pattern adds locking; shared state they touch, such as the customer map, still needs its own care.',
        },
      ],
    },
    {
      title: 'Optional’s toolkit and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Prefer `map`, `filter`, `orElse`, `orElseGet`, `orElseThrow` and `ifPresent` to `isPresent()` followed by `get()`. `orElse(x)` always evaluates `x`, even when a value is present, so use `orElseGet` when the default is costly to build. Before Java 8 there was no Optional: lookups returned null with a warning in the Javadoc, which is why null objects were the main tool in older code.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'Real loyalty programs keep stamps on a server and handle expiry and merged accounts. This lesson keeps a stamp count in memory to stay on the idea.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a null object?', back: 'An object that implements the expected interface with neutral, do-nothing behavior, standing in for a missing collaborator so callers need no null checks.' },
    { front: 'When is Optional the right choice?', back: 'As the return type of a lookup that may find nothing, when each caller must decide what absence means.' },
    { front: 'Why is orElse(null) a smell?', back: 'It turns a safe Optional straight back into null, so the next caller is back to null checks.' },
    { front: 'orElse versus orElseGet?', back: 'orElse always evaluates its argument; orElseGet calls its supplier only when the Optional is empty.' },
    { front: 'When should you not use a null object?', back: 'When absence is an error, such as a missing payment. Fail fast instead of silently doing nothing.' },
    { front: 'Name a null object in the JDK.', back: 'OutputStream.nullOutputStream() and Writer.nullWriter(), which discard everything, and Collections.emptyList().' },
  ],
  glossaryTerms: [
    'null-object-pattern',
    'optional',
    'null',
    'multiplicity',
    'implementation',
    'interface',
    'fail-fast',
    'sentinel-value',
    'stateless',
    'singleton-pattern',
    'strategy-pattern',
    'immutable',
    'thread-safe',
  ],
  related: ['strategy', 'singleton', 'design-by-contract', 'exceptions', 'replace-conditionals', 'choosing-patterns'],
};

export default nullObjectOptionalLesson;
