import type { ObjectMemoryPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-9-entities-value-objects';

/** Money (a value object), then the two entities that hold it. */
const domainDiagram: UmlDiagram = {
  classes: [
    {
      id: 'money',
      name: 'Money',
      kind: 'record',
      x: 50,
      y: 2,
      fields: [{ visibility: '-', name: 'cents', type: 'long', isFinal: true }],
      methods: [
        { visibility: '+', name: 'ofCents', params: 'cents: long', returns: 'Money', isStatic: true },
        { visibility: '+', name: 'plus', params: 'other: Money', returns: 'Money' },
        { visibility: '+', name: 'minus', params: 'other: Money', returns: 'Money' },
        { visibility: '+', name: 'isLessThan', params: 'other: Money', returns: 'boolean' },
      ],
    },
    {
      id: 'card',
      name: 'GiftCard',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'number', type: 'String', isFinal: true },
        { visibility: '-', name: 'balance', type: 'Money' },
      ],
      methods: [
        { visibility: '+', name: 'balance', params: '', returns: 'Money' },
        { visibility: '+', name: 'spend', params: 'amount: Money', returns: 'void' },
        { visibility: '+', name: 'equals', params: 'other: Object', returns: 'boolean' },
      ],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 26,
      fields: [
        { visibility: '-', name: 'number', type: 'String', isFinal: true },
        { visibility: '-', name: 'total', type: 'Money', isFinal: true },
        { visibility: '-', name: 'paid', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'total', params: '', returns: 'Money' },
        { visibility: '+', name: 'markPaid', params: '', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'r-balance', from: 'card', to: 'money', kind: 'association', navigable: true, label: 'balance', toMultiplicity: '1' },
    { id: 'r-total', from: 'order', to: 'money', kind: 'association', navigable: true, label: 'total', toMultiplicity: '1' },
  ],
  stages: [
    { caption: 'Money: a value with rules of its own, and no identity.', add: ['money'], focus: ['money'] },
    { caption: 'GiftCard and Order are entities: each has a number, and each guards its own data.', add: ['card', 'order', 'r-balance', 'r-total'], focus: ['card', 'order'] },
  ],
};

const MONEY_A = { id: '#1', type: 'Money', fields: [{ name: 'cents', text: '2000' }] };
const MONEY_B = { id: '#2', type: 'Money', fields: [{ name: 'cents', text: '2000' }] };
const CARD_2 = { id: '#3', type: 'GiftCard', fields: [{ name: 'number', text: '"G-2"' }, { name: 'balance', text: '#1 ($20.00)' }] };
const CARD_3 = { id: '#4', type: 'GiftCard', fields: [{ name: 'number', text: '"G-3"' }, { name: 'balance', text: '#2 ($20.00)' }] };
const ref = (to: string) => ({ kind: 'ref' as const, to });
const prim = (text: string) => ({ kind: 'prim' as const, text });

/** Equal values, then two cards with equal balances that are still different cards. */
export const valueVersusIdentityPreset: ObjectMemoryPreset = {
  title: 'Equal money, different cards',
  code: [
    'Money a = Money.ofCents(2000);',
    'Money b = Money.ofCents(2000);',
    'boolean sameValue = a.equals(b);',
    'GiftCard g2 = new GiftCard("G-2", a);',
    'GiftCard g3 = new GiftCard("G-3", b);',
    'boolean sameCard = g2.equals(g3);',
    'g2.spend(Money.ofCents(500));',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'a', type: 'Money', value: ref('#1') }],
      heap: [MONEY_A],
      caption: 'A Money object holds nothing but its value: 2000 cents, or $20.00.',
    },
    {
      line: 1,
      stack: [
        { name: 'a', type: 'Money', value: ref('#1') },
        { name: 'b', type: 'Money', value: ref('#2') },
      ],
      heap: [MONEY_A, MONEY_B],
      caption: 'A second Money with the same cents. Two objects, one value.',
    },
    {
      line: 2,
      stack: [
        { name: 'a', type: 'Money', value: ref('#1') },
        { name: 'b', type: 'Money', value: ref('#2') },
        { name: 'sameValue', type: 'boolean', value: prim('true') },
      ],
      heap: [MONEY_A, MONEY_B],
      compare: { left: 'a', right: 'b', op: 'equals', result: true },
      caption: 'The record compares values, so a.equals(b) is true. Any $20 is as good as another.',
    },
    {
      line: 3,
      stack: [
        { name: 'a', type: 'Money', value: ref('#1') },
        { name: 'b', type: 'Money', value: ref('#2') },
        { name: 'sameValue', type: 'boolean', value: prim('true') },
        { name: 'g2', type: 'GiftCard', value: ref('#3') },
      ],
      heap: [MONEY_A, MONEY_B, CARD_2],
      caption: 'A gift card is an entity. Its number, G-2, is its identity; its balance is just its current data.',
    },
    {
      line: 4,
      stack: [
        { name: 'a', type: 'Money', value: ref('#1') },
        { name: 'b', type: 'Money', value: ref('#2') },
        { name: 'sameValue', type: 'boolean', value: prim('true') },
        { name: 'g2', type: 'GiftCard', value: ref('#3') },
        { name: 'g3', type: 'GiftCard', value: ref('#4') },
      ],
      heap: [MONEY_A, MONEY_B, CARD_2, CARD_3],
      caption: 'A second card with an equal balance but a different number.',
    },
    {
      line: 5,
      stack: [
        { name: 'a', type: 'Money', value: ref('#1') },
        { name: 'b', type: 'Money', value: ref('#2') },
        { name: 'sameValue', type: 'boolean', value: prim('true') },
        { name: 'g2', type: 'GiftCard', value: ref('#3') },
        { name: 'g3', type: 'GiftCard', value: ref('#4') },
        { name: 'sameCard', type: 'boolean', value: prim('false') },
      ],
      heap: [MONEY_A, MONEY_B, CARD_2, CARD_3],
      compare: { left: 'g2', right: 'g3', op: 'equals', result: false },
      caption: 'GiftCard.equals compares numbers only. Equal balances, different cards: false.',
    },
    {
      line: 6,
      stack: [
        { name: 'a', type: 'Money', value: ref('#1') },
        { name: 'b', type: 'Money', value: ref('#2') },
        { name: 'sameValue', type: 'boolean', value: prim('true') },
        { name: 'g2', type: 'GiftCard', value: ref('#3') },
        { name: 'g3', type: 'GiftCard', value: ref('#4') },
        { name: 'sameCard', type: 'boolean', value: prim('false') },
      ],
      heap: [
        MONEY_A,
        MONEY_B,
        { id: '#3', type: 'GiftCard', fields: [{ name: 'number', text: '"G-2"' }, { name: 'balance', text: '#5 ($15.00)' }] },
        CARD_3,
        { id: '#5', type: 'Money', fields: [{ name: 'cents', text: '1500' }] },
      ],
      caption: 'spend never edits a Money. It builds a new one, 1500 cents, and the card points at it; a still holds 2000.',
    },
  ],
};

const paymentSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'payment', label: 'payment: GiftCardPayment' },
    { id: 'order', label: 'order: Order' },
    { id: 'card', label: 'card: GiftCard' },
  ],
  messages: [
    { from: 'main', to: 'payment', label: 'pay(order, card)', kind: 'sync', caption: 'Main asks the payment service to pay order A-17 with card G-1.' },
    { from: 'payment', to: 'order', label: 'isPaid()', kind: 'sync', caption: 'The service checks the order first, before any money moves.' },
    { from: 'order', to: 'payment', label: 'false', kind: 'return', caption: 'Not paid yet.' },
    { from: 'payment', to: 'card', label: 'spend($3.30)', kind: 'sync', caption: 'The card checks its own balance. That rule lives in GiftCard, not in the service.' },
    { from: 'card', to: 'payment', label: 'done', kind: 'return', caption: 'Exactly enough: the card swaps its balance for a new Money of $0.00.' },
    { from: 'payment', to: 'order', label: 'markPaid()', kind: 'sync', caption: 'The order marks itself paid. Paying it again would now throw.' },
    { from: 'order', to: 'payment', label: 'done', kind: 'return', caption: 'The order is paid.' },
    { from: 'payment', to: 'main', label: 'done', kind: 'return', caption: 'The service keeps no state. It only told two entities what to do, in the right order.' },
  ],
};

const PAY_ORDER = ['Money.java', 'GiftCard.java', 'Order.java', 'PaymentService.java', 'GiftCardPayment.java', 'PaymentTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: PAY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: PAY_ORDER });
const after = unitFiles(`${U}/after`, { order: PAY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: PAY_ORDER });

export const entitiesValueObjectsLesson: StandardLesson = {
  id: 'entities-value-objects',
  module: 'm2',
  order: 9,
  number: '2.9',
  title: 'Entities, value objects and services',
  idea: 'An entity is tracked by an identity that lasts while its data changes, a value object is defined only by its values, and a service holds the few rules that belong to neither.',
  minutes: 13,
  prerequisites: ['equals-hashcode', 'immutability-records', 'responsibilities'],
  outcomes: [
    'Tell entities from value objects, and give each the right kind of equality.',
    'Model money as a value object in whole cents, and put each business rule in the class that owns its data.',
    'Recognize an anemic domain model, and know when a rule really needs a domain service.',
  ],
  analogy: {
    title: 'A person and a $20 bill',
    body: "If your friend changes her name, she is still your friend. What makes her her isn't her name; it's who she is, so you'd keep track of her by something that never changes.\n\nA $20 bill is the opposite. Nobody cares which twenty you hand over: any two are worth the same. And when you need a different amount, you get different bills instead of editing the one you have.",
  },
  pain: {
    story:
      "Daily Grind sells gift cards. `GiftCard` and `Order` are plain data, a balance and a total stored as `double` with getters and setters, and `PaymentService` holds every rule. It works for most orders.",
    code: unitFiles(`${U}/pain`, { order: PAY_ORDER }),
    changeRequest: '"Daily Grind opens a café in Montreal, and its gift cards hold Canadian dollars."',
    hurts: [
      "Run the code: a card with exactly $3.30 can't pay for three $1.10 espressos, because `1.10 + 1.10 + 1.10` is 3.3000000000000003 as a `double`.",
      'A currency means another field on `GiftCard` and on `Order`, and another check in the service that every future rule must remember.',
      'Nothing protects the data: any class can call `setBalance(-5)` or `setPaid(false)` and skip every rule in `PaymentService`.',
    ],
  },
  steps: [
    {
      title: 'Value objects: defined by their values',
      md: "A [[value object]] is defined only by its values. Any $20 bill is as good as another, so two `Money` objects with the same cents are equal, and neither has an identity worth tracking. Value objects are [[immutable]]: to change an amount, you make a new one. They also own the rules about their value, such as 'never negative'.",
      diagram: { kind: 'uml', diagram: domainDiagram, stage: 0, caption: 'Money is a record: one long of cents, and operations that return new Money.', title: 'The Money value object' },
    },
    {
      title: 'Entities: defined by who they are',
      md: "An [[entity]] has an identity that lasts while its data changes, like a person who changes their name. A gift card's number stays the same as its balance drops, so two cards are equal only when their numbers match. Step through and compare: equal values first, then different cards with equal balances.",
      diagram: { kind: 'visualizer', id: 'object-memory', preset: valueVersusIdentityPreset, caption: 'Two equal amounts, two different cards, and a spend that replaces the Money instead of editing it.' },
    },
    {
      title: 'Put each rule next to its data',
      md: "In an [[anemic domain model]], `GiftCard` is a bag of getters and setters and a service holds every rule, so nothing stops a caller from skipping them. In a [[rich domain model]], each class guards its own data: `GiftCard.spend` checks the balance, and `Order.markPaid` refuses a second payment. There are no setters, so no caller can go around the rules.",
      diagram: { kind: 'uml', diagram: domainDiagram, stage: 1, caption: 'Each entity holds Money and enforces its own rules; neither has a setter.', title: 'GiftCard and Order holding Money' },
    },
    {
      title: 'Rules that need two entities: a domain service',
      md: "Paying needs an order and a card equally, and neither should know the other's insides. A [[domain service]] coordinates them: `GiftCardPayment` holds no state, checks the order, tells the card to spend, then tells the order it is paid. The rules still live in the entities; the service only decides the order of the calls.",
      diagram: { kind: 'sequence', spec: paymentSequence, caption: 'The service tells each entity what to do. Each entity checks its own rule.', title: 'Sequence of a gift card payment' },
      callout: {
        tone: 'simplification',
        md: 'Real payments add refunds, partial payments and a record of every transaction. This lesson keeps the one rule that shows where logic belongs.',
      },
    },
  ],
  example: {
    intro: 'Five files: the `Money` value object, the two entities, the small service that pays one with the other, and a driver that pays for three espressos with exactly enough on the card. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ['Money.java', 'GiftCard.java', 'Order.java', 'GiftCardPayment.java', 'Main.java'] }),
    mainClass: 'dailygrind.giftcards.Main',
    lineNotes: {
      'dailygrind/giftcards/Money.java:4': 'A record: a final field, plus equals, hashCode and an accessor generated from the cents. Equal cents mean equal Money.',
      'dailygrind/giftcards/Money.java:8': 'The compact constructor guards the rule every amount obeys: never negative. No Money can exist without passing it.',
      'dailygrind/giftcards/Money.java:13': 'A static factory method: Money.ofCents(110) says exactly what the number means.',
      'dailygrind/giftcards/Money.java:18': 'Every operation returns a new Money. addExact throws on overflow instead of silently wrapping around.',
      'dailygrind/giftcards/Money.java:31': 'Formatting lives with the value, so every receipt shows $3.30 the same way.',
      'dailygrind/giftcards/GiftCard.java:7': 'The identity: final, set once, never changes.',
      'dailygrind/giftcards/GiftCard.java:8': 'The balance changes, so it is not final, but it changes only through spend.',
      'dailygrind/giftcards/GiftCard.java:24': 'The balance rule lives next to the balance. No service can skip it.',
      'dailygrind/giftcards/GiftCard.java:28': 'A value object is replaced, never edited: the card now points at a new Money.',
      'dailygrind/giftcards/GiftCard.java:33': 'Two cards are equal only if they have the same number. The balance plays no part.',
      'dailygrind/giftcards/Order.java:29': 'The order protects its own rule: paid at most once.',
      'dailygrind/giftcards/GiftCardPayment.java:6': 'Check before any money moves. markPaid still guards itself, but by then the card would already be charged.',
      'dailygrind/giftcards/GiftCardPayment.java:9': 'The service tells each entity what to do; the rules stay inside them.',
      'dailygrind/giftcards/Main.java:7': 'Three times 110 cents is exactly 330 cents. No rounding, ever.',
      'dailygrind/giftcards/Main.java:14': 'Two values with the same cents are equal: true.',
      'dailygrind/giftcards/Main.java:17': 'Equal balances, different numbers: two different cards, so false.',
    },
    output: unitOutput(`${U}/example`),
    notes: [
      {
        tone: 'javaNote',
        md: '`other instanceof GiftCard card && number.equals(card.number)` uses [[pattern matching for instanceof]] (Java 16 and later) to test the type and name the variable in one step.',
      },
    ],
  },
  beforeAfter: {
    intro: "Take the payment code both ways: the pain's getters, setters and doubles, and the design with `Money`, two entities and a service. Then apply the same change request to each.",
    changeRequest: '"Daily Grind opens a café in Montreal. Its gift cards hold Canadian dollars, and a card may never pay for an order in another currency."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the currency is added to `GiftCard`, `Order` and `PaymentService`, plus the test. After, it is added to `Money` alone, plus the test: the entities and the service never build money from raw numbers, so a mixed-currency payment fails inside `Money`.',
  },
  exerciseId: 'entities-value-objects-money',
  visualizerIds: [],
  tryIt:
    "Daily Grind's menu still prices drinks as `double`, and three espressos come to 3.3000000000000003. Replace `double price` with a `Money` value object in whole cents, then make `MenuItem` and `Order` use it. A design check makes sure no `double` is left.",
  whenToUse: {
    useWhen: [
      'Make a value object for any quantity with rules: money, distances, time slots, email addresses.',
      'Make an entity when something must be tracked over time while its data changes: orders, cards, customers.',
      'Use a domain service when a rule needs two or more entities and belongs to none of them.',
    ],
    avoidWhen: [
      'A plain count with no rules, such as a loop index, does not need its own type.',
      'If a "value" needs an id or a life cycle, it is an entity, not a value object.',
      'Skip the service when one entity already has all the data a rule needs.',
    ],
    costs: [
      'More small types to write and name.',
      'Converting at the edges: parsing input into `Money`, and formatting it for output.',
      'Entities need equals and hashCode based on their id alone.',
    ],
    alternatives: [
      '`BigDecimal`, for money that needs fractions of a cent, such as tax, with an explicit rounding mode.',
      'A plain `long` of cents in a tiny program, where a `Money` type would be overkill.',
      'A record with no methods, when a value has no rules beyond equality.',
    ],
    comparison: {
      caption: 'The three kinds of domain class, side by side.',
      columns: ['Kind', 'Defined by', 'Equal when', 'Changes by', 'Daily Grind example'],
      rows: [
        ['Entity', 'An identity that lasts', 'The ids match', 'Methods that enforce its rules', 'Order, GiftCard'],
        ['Value object', 'Its values alone', 'The values match', 'Never: you make a new one', 'Money, CustomerId'],
        ['Domain service', 'An operation', 'Not compared', 'It holds no state', 'GiftCardPayment'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`BigDecimal`',
      explanation:
        'In the Java Development Kit (JDK), `BigDecimal` is an immutable value object for exact decimals. Build it from text: `new BigDecimal("1.10")` is exact, while `new BigDecimal(1.10)` captures the double’s binary error. Its `equals` also compares scale, so 2.0 and 2.00 differ; compare amounts with `compareTo`.',
    },
    {
      api: '`java.time.LocalDate`',
      explanation: 'A date is a value: `date.plusDays(1)` returns a new `LocalDate` and leaves the original alone, and two equal dates are interchangeable.',
    },
    {
      api: '`java.util.Currency`',
      explanation: '`Currency.getInstance("CAD")` returns the one shared instance for that currency: a value object, and the one the Montreal change request adds to `Money`.',
    },
  ],
  interview: {
    whenToMention:
      'As soon as you list your classes. Say which are entities, which are value objects, and where each rule will live. Interviewers listen for money in cents, ids on entities, and no setters on data that has rules.',
    sayItLikeThis: [
      '`Order` and `GiftCard` are entities: each has a number that stays the same while its data changes, so equality is by number.',
      '`Money` is a value object: an immutable record of cents, compared by value, never a double.',
      'Paying needs an order and a card, so a small stateless `GiftCardPayment` coordinates them, but the balance rule stays inside `GiftCard`.',
    ],
    followUps: [
      {
        q: 'Why not use a double for money?',
        a: 'Binary floating point cannot store most decimal fractions exactly, so 1.10 + 1.10 + 1.10 is 3.3000000000000003. Use a long of cents, or `BigDecimal` with an explicit rounding mode.',
      },
      {
        q: 'How should an entity implement equals?',
        a: 'By its id, a field that never changes, or not at all, keeping identity equality. Never by fields that change, or the entity gets lost inside a hash set when they do.',
      },
      {
        q: 'When does logic belong in a service instead of an entity?',
        a: 'When it needs several entities equally and fits none of them, such as paying an order from a card. Keep the service thin and stateless: it coordinates, and the entities still enforce their own rules.',
      },
    ],
    redFlags: [
      'Money as a double or float.',
      'Entities with a setter for every field, and every rule in a service.',
      'Value objects with setters, or entities whose equals compares changing fields.',
      'A "service" that keeps state between calls.',
    ],
  },
  mistakes: [
    'Using a double for money. Rounding errors creep into totals and comparisons; use long cents or `BigDecimal`.',
    'Giving a value object setters. A change means a new value: `balance = balance.minus(amount)`.',
    "Basing an entity's equals on fields that change, such as its balance or name.",
    'Putting every rule in a service and leaving the entities as bags of getters and setters: an anemic model.',
    'Letting a service keep state, or hold a rule that only needs one entity’s data.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ev-q1',
      prompt: '`Money` is a record; `Card` compares numbers in equals. What does this print?',
      snippetId: 'entities-value-objects-equality',
      distractors: ['true\ntrue\ntrue\n500', 'true\nfalse\nfalse\n500', 'true\nfalse\ntrue\n300'],
      distractorWhy: [
        'A record generates equals, but `==` still compares references, and a and b are two different objects.',
        'Card.equals compares numbers only, and both cards are G-1, so they are equal even with different balances.',
        'spend builds a new Money for the card. The Money that a points to never changes, so it still holds 500.',
      ],
      why: 'Records compare values with equals, == compares references, the entity compares ids, and spending replaces the card’s Money instead of editing it.',
    },
    {
      kind: 'single',
      id: 'ev-q2',
      prompt: 'Which of these is an entity?',
      options: [
        { text: 'An `Order`, whose lines and status change while it stays order A-17', correct: true, why: 'It is tracked by an identity that lasts while its data changes.' },
        { text: 'A `Money` amount of $4.50', correct: false, why: 'Any $4.50 is as good as another: a value object.' },
        { text: 'A `CustomerId` such as C-42', correct: false, why: 'It identifies an entity, but is itself a value: two C-42s are interchangeable.' },
        { text: 'A `Point(2, 0)` on the floor plan', correct: false, why: 'Defined only by its coordinates, so it is a value object.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ev-q3',
      prompt: 'Which rules belong inside `Money` itself?',
      options: [
        { text: 'An amount is never negative.', correct: true, why: 'A rule about the value alone, so the value object enforces it in its constructor.' },
        { text: 'Adding two amounts gives a new amount.', correct: true, why: 'Arithmetic on the value belongs with the value, and returns a new object.' },
        { text: 'Two amounts with the same cents are equal.', correct: true, why: 'Value equality is what makes it a value object.' },
        { text: 'A gift card cannot pay more than its balance.', correct: false, why: 'That rule is about a card’s balance, so it belongs in GiftCard.' },
        { text: 'An order is paid at most once.', correct: false, why: 'That rule is about one order’s life, so it belongs in Order.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'ev-q4',
      prompt: 'Click the three lines in `PaymentService` whose logic belongs inside `GiftCard` or `Order`.',
      file: unitFile(`${U}/pain`, 'PaymentService.java'),
      answerLines: [9, 13, 14],
      why: {
        9: 'Checking the balance is GiftCard’s rule. Here it is done from outside, with doubles.',
        13: 'The service reaches in and rewrites the balance with a setter. GiftCard.spend should do this.',
        14: 'A setter flips the paid flag, so any caller could also set it back. Order.markPaid should own this.',
      },
    },
    {
      kind: 'single',
      id: 'ev-q5',
      prompt: 'In Java, what is `1.10 + 1.10 + 1.10 == 3.30`?',
      options: [
        { text: 'false, because a double stores these decimals in binary, slightly off', correct: true, why: 'The sum is 3.3000000000000003, which is not the double nearest 3.30.' },
        { text: 'true, because the numbers are equal on paper', correct: false, why: 'On paper, yes; in binary floating point, 1.10 has no exact representation.' },
        { text: 'It does not compile', correct: false, why: 'Comparing two doubles with == compiles fine. That is part of the danger.' },
        { text: 'It depends on the computer', correct: false, why: 'Java double arithmetic follows IEEE 754 exactly, so the answer is false everywhere.' },
      ],
    },
  ],
  takeaways: [
    'Entities are tracked by an identity that never changes; value objects are defined by their values and never change.',
    'Put each rule next to the data it reads: money rules in `Money`, balance rules in `GiftCard`, and only coordination in a service.',
    'Money is a value object in long cents or `BigDecimal`, never a double.',
  ],
  deeper: [
    {
      title: 'BigDecimal, rounding and fractions of a cent',
      blocks: [
        {
          kind: 'prose',
          md: 'Long cents work while every amount is a whole number of cents. Tax rates and currency conversion produce fractions, so use [[BigDecimal]] there, and round once, at a point you choose, with a named `RoundingMode` such as `HALF_EVEN`.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: "This lesson's `Money` assumes two decimal places. Some currencies use none or three; real code asks `Currency.getDefaultFractionDigits()`.",
        },
      ],
    },
    {
      title: 'the classic form of a record',
      blocks: [
        {
          kind: 'prose',
          md: 'Records arrived in Java 16. On older Java, write a final class with a private final field, validation in the constructor, and hand-written `equals`, `hashCode` and `toString`.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-classic`, { order: ['Money.java', 'Main.java'] }),
          runnable: true,
          mainClass: 'dailygrind.giftcards.Main',
          output: unitOutput(`${U}/deeper-classic`),
          caption: 'Money as a classic final class, without records.',
        },
      ],
    },
    {
      title: 'entity ids and equality',
      blocks: [
        {
          kind: 'prose',
          md: 'Give each entity an id that never changes: a number from the database, a `UUID.randomUUID()`, or a natural key such as a card number. Base `equals` and `hashCode` on that id alone, so an entity stays findable in a `HashSet` while its other fields change.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Value objects are [[thread-safe]] for free, because nothing in them changes. Entities do change, so two threads spending from one card at once need a lock around `spend`, or each card must belong to one thread. A stateless service like `GiftCardPayment` can be shared by every thread.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'Entity or value object: what is the difference?', back: 'An entity is tracked by an identity that lasts while its data changes. A value object is defined only by its values.' },
    { front: 'Why is a double wrong for money?', back: 'Binary floating point cannot store most decimal fractions exactly: 1.10 + 1.10 + 1.10 is 3.3000000000000003.' },
    { front: 'How should an entity implement equals?', back: 'By its stable id only, never by fields that change.' },
    { front: 'How do you change a value object?', back: 'You do not. You create a new one, as in balance = balance.minus(amount).' },
    { front: 'What is an anemic domain model?', back: 'Domain classes that are only data with getters and setters, while the rules sit in services.' },
    { front: 'When do you need a domain service?', back: 'When a rule needs two or more entities equally and belongs to none of them. Keep it stateless.' },
    { front: 'Why compare BigDecimal amounts with compareTo?', back: 'equals also compares scale, so 2.0 and 2.00 are not equal. compareTo compares only the value.' },
  ],
  glossaryTerms: [
    'entity',
    'value-object',
    'domain-service',
    'anemic-model',
    'rich-model',
    'immutable',
    'record',
    'compact-constructor',
    'static-factory-method',
    'floating-point',
    'big-decimal',
    'primitive-obsession',
    'invariant',
    'domain-model',
    'instanceof-pattern',
    'thread-safe',
  ],
  related: ['equals-hashcode', 'immutability-records', 'tell-dont-ask', 'public-api', 'service-layer', 'repositories'],
};

export default entitiesValueObjectsLesson;
