import type { ObjectMemoryPreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-2-encapsulation';

const card = (code: string, cents: string) => [
  { name: 'code', text: code },
  { name: 'balanceCents', text: cents },
];

const cardRef = { name: 'card', type: 'GiftCard', value: { kind: 'ref' as const, to: '#1' } };

/** Object memory: the till follows the rule, then outside code writes the public field directly. */
export const publicFieldPreset: ObjectMemoryPreset = {
  title: 'Outside code writing a public field',
  code: ['GiftCard card = new GiftCard("GC-7", 2000);', 'new Till().pay(card, 450);', 'card.balanceCents -= 1800;', 'boolean valid = card.balanceCents >= 0;'],
  steps: [
    {
      line: 0,
      stack: [cardRef],
      heap: [{ id: '#1', type: 'GiftCard', fields: card('"GC-7"', '2000') }],
      caption: 'A new card holds 2,000 cents. Its fields are public, so any code with a reference to the card can read or write them.',
    },
    {
      line: 1,
      stack: [cardRef],
      heap: [{ id: '#1', type: 'GiftCard', fields: card('"GC-7"', '1550') }],
      caption: 'The till checks that the card can cover 450 cents, then subtracts. The rule held, but only because the till chose to follow it.',
    },
    {
      line: 2,
      stack: [cardRef],
      heap: [{ id: '#1', type: 'GiftCard', fields: card('"GC-7"', '-250') }],
      caption: 'A manual correction in another class subtracts 1,800 cents straight from the field. No check runs, because nothing stands between the field and the outside world.',
    },
    {
      line: 3,
      stack: [cardRef, { name: 'valid', type: 'boolean', value: { kind: 'prim', text: 'false' } }],
      heap: [{ id: '#1', type: 'GiftCard', fields: card('"GC-7"', '-250') }],
      caption: 'The rule "a balance is never negative" is broken, and nothing noticed. The bug will surface later, far from the line that caused it.',
    },
  ],
};

const meal = (cents: string) => [
  { name: 'owner', text: '"Maya"' },
  { name: 'balanceCents', text: cents },
];

const mayaRef = { name: 'maya', type: 'MealCard', value: { kind: 'ref' as const, to: '#1' } };

/** Object memory for "Try it": the exercise starter letting a meal card go negative. */
export const mealCardPreset: ObjectMemoryPreset = {
  title: "The starter's meal card",
  code: [
    'MealCard maya = new MealCard("Maya", 600);',
    'new WeeklyAllowance().payOut(List.of(maya));',
    'new StaffTill().charge(maya, 850);',
    'new StaffTill().charge(maya, 5000);',
  ],
  steps: [
    { line: 0, stack: [mayaRef], heap: [{ id: '#1', type: 'MealCard', fields: meal('600') }], caption: "Maya's card opens with 600 cents. Both fields are public." },
    { line: 1, stack: [mayaRef], heap: [{ id: '#1', type: 'MealCard', fields: meal('3100') }], caption: 'The allowance goes through the setter, which accepts any number it is given.' },
    { line: 2, stack: [mayaRef], heap: [{ id: '#1', type: 'MealCard', fields: meal('2250') }], caption: 'The till subtracts the 850-cent sandwich straight from the public field.' },
    {
      line: 3,
      stack: [mayaRef],
      heap: [{ id: '#1', type: 'MealCard', fields: meal('-2750') }],
      caption: 'Nothing checks the 5,000-cent purchase, so the balance goes negative. After your fix, this line throws and the balance stays at 2,250.',
    },
  ],
};

/** GiftCard with private fields and public behavior, then the Till that can only ask. */
export const giftCardDiagram: UmlDiagram = {
  classes: [
    {
      id: 'card',
      name: 'GiftCard',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'code', type: 'String', isFinal: true },
        { visibility: '-', name: 'balanceCents', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'GiftCard', params: 'code: String, openingCents: long', returns: '' },
        { visibility: '+', name: 'load', params: 'cents: long', returns: 'void' },
        { visibility: '+', name: 'spend', params: 'cents: long', returns: 'void' },
        { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'code', params: '', returns: 'String' },
        { visibility: '-', name: 'requirePositive', params: 'cents: long', returns: 'void', isStatic: true },
      ],
    },
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'pay', params: 'card: GiftCard, priceCents: long', returns: 'void' }],
    },
  ],
  relations: [{ id: 'asks', from: 'till', to: 'card', kind: 'dependency', label: 'asks to spend' }],
  stages: [
    { caption: 'GiftCard: private fields, public behavior methods, and one private helper.', add: ['card'], focus: ['card'] },
    { caption: 'Till depends only on the public behavior of GiftCard.', add: ['till', 'asks'], focus: ['till', 'asks'] },
  ],
};

/** The invariant check happening inside the card, for an allowed and a refused payment. */
export const spendSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'till', label: 'till: Till' },
    { id: 'card', label: 'card: GiftCard' },
  ],
  messages: [
    { from: 'main', to: 'till', label: 'pay(card, 450)', kind: 'sync', caption: 'Main asks the till to charge a 450-cent latte.' },
    {
      from: 'till',
      to: 'card',
      label: 'spend(450)',
      kind: 'sync',
      caption: 'The till cannot reach balanceCents, so it asks the card to spend. The card checks the amount against its own balance.',
    },
    { from: 'card', to: 'till', label: 'done', kind: 'return', caption: '450 is covered, so the card subtracts it. The balance is now 1,550 cents.' },
    { from: 'till', to: 'main', label: 'done', kind: 'return', caption: 'The payment went through.' },
    { from: 'main', to: 'till', label: 'pay(card, 5000)', kind: 'sync', caption: 'Next, a 5,000-cent catering order on the same card.' },
    { from: 'till', to: 'card', label: 'spend(5000)', kind: 'sync', caption: 'The same rule runs again, inside the card, where no caller can skip it.' },
    { from: 'card', to: 'till', label: 'throws', kind: 'return', caption: '5,000 is more than 1,550, so spend throws an IllegalArgumentException before changing anything.' },
    { from: 'till', to: 'main', label: 'throws', kind: 'return', caption: 'The exception reaches Main, which reports the refusal. The balance is still 1,550 cents.' },
  ],
};

const CARD_ORDER = ['GiftCard.java', 'Till.java', 'TopUpKiosk.java', 'RefundDesk.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: CARD_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: CARD_ORDER });
const after = unitFiles(`${U}/after`, { order: CARD_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: CARD_ORDER });

export const encapsulationLesson: StandardLesson = {
  id: 'encapsulation',
  module: 'm1',
  order: 2,
  number: '1.2',
  title: 'Encapsulation and access modifiers',
  idea: 'An object keeps its fields private and changes them only through methods that check its rules, so no outside code can put it into an invalid state.',
  minutes: 13,
  prerequisites: ['classes-objects'],
  outcomes: [
    'Protect an invariant by making fields private and offering behavior methods instead of setters.',
    'Choose between private, package-private, protected and public for each member.',
    'Explain why encapsulation keeps a new rule to a one-class change.',
  ],
  analogy: {
    title: 'A TV remote hides the circuitry',
    body: 'A TV remote gives you a few buttons: power, volume, channel. You cannot reach inside and push a raw signal to the screen, and you would not want to; one wrong voltage could break it. The buttons are the only way in, and each one does something that is always safe. A class with private fields and public methods works the same way.',
  },
  pain: {
    story:
      'Daily Grind sells gift cards. The first `GiftCard` is just data: two public fields that any class can read and write. The till checks the balance before it charges a drink, so for a while everything works.',
    code: unitFiles(`${U}/pain`, { order: CARD_ORDER }),
    changeRequest: '"Finance says a gift card can never hold more than $500. Top-ups and refunds must respect the cap."',
    hurts: [
      'The till checks the balance, but any other code can write `balanceCents` directly. Run the code: a manual correction leaves the card at -250 cents.',
      'The cap has to be checked everywhere money is added, such as the top-up kiosk and the refund desk, and in every class written later.',
      'When a balance looks wrong, every line in the codebase is a suspect, because every class can change the field.',
    ],
  },
  steps: [
    {
      title: 'Public fields let any code break the rules',
      md: "Daily Grind has a rule: a gift card's balance is never negative. A rule that must always hold for an object is called an [[invariant]]. With public fields, the rule holds only while every class that touches the card remembers it, and one forgetful line breaks it.",
      diagram: { kind: 'visualizer', id: 'object-memory', preset: publicFieldPreset, caption: 'Step through: the till follows the rule, and a manual correction does not.' },
    },
    {
      title: 'Make the fields private, offer behavior',
      md: '[[encapsulation|Encapsulation]] means the object owns its data: the fields become [[private]], and the only way to change them is through methods the object provides. `GiftCard` offers `load` and `spend`, [[behavior-method|behavior methods]] named after what happens at the counter, and each one checks the rules before it changes anything. Outside code that writes `card.balanceCents` now fails to compile, so the compiler finds every place that needs fixing.',
      diagram: { kind: 'uml', diagram: giftCardDiagram, stage: 0, caption: 'Private fields (-), public behavior (+), and a private helper.', title: 'The encapsulated GiftCard' },
      callout: {
        tone: 'javaNote',
        md: 'For code in another class, javac reports `balanceCents has private access in GiftCard`. Making a field private is the quickest way to find everything that depends on it.',
      },
    },
    {
      title: 'The object guards its own invariant',
      md: "Now there is exactly one place where the balance can drop: `spend`. It checks the amount first and changes the field last, so a refused payment leaves the card untouched. The till doesn't need its own check any more; it just asks.",
      diagram: { kind: 'sequence', spec: spendSequence, caption: 'One payment allowed and one refused, with the rule checked inside the card both times.', title: 'Sequence of two payments' },
    },
    {
      title: 'Pick the narrowest access that works',
      md: 'Java has four [[access-modifier|access levels]], from narrowest to widest:\n\n- [[private]]: only code inside the class.\n- [[package-private]], written as no modifier at all: any class in the same package.\n- [[protected]]: the same package, plus [[subclass|subclasses]] anywhere.\n- [[public]]: all code.\n\nStart with private and widen only when another class truly needs the member. In the diagram, `Till` sees only the `+` members of `GiftCard`.',
      diagram: { kind: 'uml', diagram: giftCardDiagram, stage: 1, caption: 'Till uses the public behavior and never touches a field.', title: 'Till and GiftCard' },
      callout: {
        tone: 'mistake',
        md: 'A getter and a setter for every field. A [[getter-setter|setter]] such as `setBalanceCents` reopens the hole the private field closed: any code can still put in any number.',
      },
    },
  ],
  example: {
    intro: "Three files: `GiftCard` with private fields and two behavior methods, a `Till` that can only ask, and a driver that tries a payment the card can't cover. Turn on line notes for the reasoning behind each line.",
    files: unitFiles(`${U}/example`, { order: CARD_ORDER }),
    mainClass: 'dailygrind.giftcards.Main',
    lineNotes: {
      'dailygrind/giftcards/GiftCard.java:6': 'final class: no subclass can add a method that changes the balance behind the rules.',
      'dailygrind/giftcards/GiftCard.java:7': 'private final: the code is set once and never changes.',
      'dailygrind/giftcards/GiftCard.java:8': 'private but not final: the balance does change, only through the methods below.',
      'dailygrind/giftcards/GiftCard.java:11': 'The constructor guards the invariant too: a card cannot start at zero or below.',
      'dailygrind/giftcards/GiftCard.java:16': 'A behavior method named after what happens at the counter, not a setter.',
      'dailygrind/giftcards/GiftCard.java:21': 'The only method that can lower the balance, so the one place the rule has to live.',
      'dailygrind/giftcards/GiftCard.java:23': 'Check first, change last: a refused payment leaves the card exactly as it was.',
      'dailygrind/giftcards/GiftCard.java:29': 'Read access without write access. Callers can see the balance but never set it.',
      'dailygrind/giftcards/GiftCard.java:37': 'A private helper: how GiftCard checks amounts is its own business, hidden from every caller.',
      'dailygrind/giftcards/Till.java:6': 'The till cannot touch balanceCents. It asks, and the card decides.',
      'dailygrind/giftcards/Main.java:9': 'The latte goes through, and the card subtracts it itself.',
      'dailygrind/giftcards/Main.java:13': 'More than the card holds: spend throws, and the balance stays the same.',
      'dailygrind/giftcards/Main.java:17': 'Still 1550 cents. The refused payment changed nothing.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the public-field design with the three classes that change balances, next to the encapsulated design with the same three classes. Apply the cap to both.',
    changeRequest: '"No gift card may hold more than $500."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the cap needs a shared constant in `GiftCard`, a check in `TopUpKiosk`, another in `RefundDesk`, and new tests. After, top-ups and refunds already go through `load`, so the cap is one check in `GiftCard`, plus the tests.',
  },
  exerciseId: 'encapsulation-balance-invariant',
  visualizerIds: [],
  tryIt:
    "Baristas at Daily Grind get a meal card with a weekly allowance, and today's code lets a balance go negative. Make the fields private, replace the setter with `spend` and `topUp`, and follow the compiler errors to every class that wrote a field directly. Step through the starter's behavior below first, and predict where it goes wrong.",
  tryItBlocks: [{ kind: 'visualizer', id: 'object-memory', preset: mealCardPreset, caption: "The exercise starter: a setter and a public field let Maya's balance go negative." }],
  whenToUse: {
    useWhen: [
      'An object has rules that must always hold, such as a balance that is never negative. That covers nearly every domain object.',
      'Several classes would otherwise change the same data, each remembering the rules on its own.',
      'The representation may change later, such as cents in a `long` becoming a `Money` value. Private fields keep that change inside one class, which is called [[information-hiding|information hiding]].',
    ],
    avoidWhen: [
      'A plain data carrier with no rules at all, such as a message passed between two methods. A [[record]] is simpler, and its fields are still private and final.',
      'Writing a getter and setter for every field by habit. That is encapsulation in name only; ask what the object should *do* instead.',
      'Widening access only to make a test easier. Test through the public behavior, or keep the helper package-private.',
    ],
    costs: [
      'More methods to write than public fields, and each one needs a good name.',
      'Callers must ask the object to act, which takes a moment to get used to.',
      'A rule that spans several objects needs a home of its own, such as a service class.',
    ],
    alternatives: [
      'An immutable record: an invariant checked once in the constructor can never be broken later.',
      'Package-private access, when only classes in the same package should touch a member.',
      'Getters that return copies or unmodifiable views, so internal collections cannot be changed from outside (lesson 1.3).',
    ],
    comparison: {
      caption: 'The four access levels, from narrowest to widest.',
      columns: ['Modifier', 'Who can use the member', 'Use it for'],
      rows: [
        ['`private`', 'Only code inside the same class', 'Fields, and helpers that are details of how the class works'],
        ['none (package-private)', 'Any class in the same package', 'Collaborators inside one package, such as a factory and the class it builds'],
        ['`protected`', 'The same package, plus subclasses in any package', 'Hooks a subclass is meant to override or call'],
        ['`public`', 'All code', 'The behavior that forms the outside view of the class'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`String`',
      explanation: 'In the Java Development Kit (JDK), a `String` keeps its characters in a private, final array, and no method changes them. That is why strings are safe to share anywhere.',
    },
    {
      api: '`ArrayList.size()` and `ArrayList.add`',
      explanation: '`ArrayList` keeps its element count in a private field. You read it through `size()`, and only methods such as `add` and `remove` change it, so the count always matches the contents.',
    },
    {
      api: '`Collections.unmodifiableList`',
      explanation: 'It wraps a list so that every method that would change it throws `UnsupportedOperationException`. Classes return such views to share their data without handing out a way to change it.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever you write a class with state, and especially when the prompt mentions money, stock or seats. Say which fields are private, which invariant the class protects, and which methods are allowed to change it.',
    sayItLikeThis: [
      "`GiftCard` keeps its balance private and offers `load` and `spend`. The rule 'never negative' lives in `spend`, so no caller can skip it.",
      "I won't add setters. Callers tell the card what happened, and the card decides whether that is allowed.",
      "If finance adds a cap later, it's one check in `load`, because every top-up and refund goes through it.",
    ],
    followUps: [
      {
        q: 'Why not just add getters and setters for every field?',
        a: 'A public setter accepts any value, so it reopens the hole the private field closed. Behavior methods such as `spend` name the action and check the rules before changing anything.',
      },
      {
        q: 'Where would you put a rule that involves two cards, such as a transfer?',
        a: "In a class that owns the transfer, using each card's public methods: `spend` on one and `load` on the other. Each card still guards its own balance, and the transfer only has to handle the case where the second step is refused.",
      },
      {
        q: 'When would you use package-private or protected?',
        a: "Package-private for collaborators in the same package, such as a factory that may call a constructor nobody else should. Protected for hooks a subclass is meant to override. Everything else is private, or public if it belongs to the class's outside view.",
      },
    ],
    redFlags: [
      'Public mutable fields in any class that has rules.',
      'A setter for every field, generated by habit.',
      'Validation copied into every caller instead of living in the class.',
      'Returning an internal list that callers can change.',
    ],
  },
  mistakes: [
    'Making fields private, then adding a public setter for each one. The rule is just as easy to break.',
    'Checking the rules after changing the state. Check first and change last, so a refusal leaves the object untouched.',
    'Returning an internal collection from a getter, which lets callers change it without asking (lesson 1.3).',
    'Making everything public in case someone needs it. Start private, and widen only when a real caller appears.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'enc-q1',
      prompt: '`balance` is private, but the class also has a setter. What does this print?',
      snippetId: 'encapsulation-setter-hole',
      distractors: ['spend refused\n500', 'spend refused\n0', '-300'],
      distractorWhy: [
        'The field is private, but `setBalance` is public and checks nothing, so it stores 500 minus 800.',
        'Nothing clamps the value: `setBalance` stores whatever it is given, even a negative number.',
        '`spend(800)` throws first, and the catch block prints "spend refused" before the setter runs.',
      ],
      why: '`spend` refuses the 800 and the catch block prints "spend refused". Then the setter, which checks nothing, stores 500 minus 800, which is -300.',
    },
    {
      kind: 'single',
      id: 'enc-q2',
      prompt: 'Which access modifier should a field get by default?',
      options: [
        { text: '`private`', correct: true, why: 'Only the class itself can change the field, so the class can keep its rules.' },
        { text: '`public`', correct: false, why: 'Any code could write any value, which is exactly how the gift card went negative.' },
        { text: '`protected`', correct: false, why: 'Every subclass, and every class in the same package, could change it.' },
        { text: 'No modifier (package-private)', correct: false, why: 'Every class in the package could write it, and packages tend to grow.' },
      ],
    },
    {
      kind: 'multi',
      id: 'enc-q3',
      prompt: '`Till` is in a different package from `GiftCard` and is not a subclass. Which members can `Till` use? Select all that apply.',
      options: [
        { text: '`public void spend(long cents)`', correct: true, why: 'Public members are visible to all code.' },
        { text: '`public long balanceCents()`', correct: true, why: 'A public query method is part of the outside view.' },
        { text: 'The field `private long balanceCents`', correct: false, why: 'Private members are visible only inside `GiftCard`.' },
        { text: 'A package-private `void audit()`', correct: false, why: 'Package-private members are visible only to classes in the same package.' },
        { text: 'A `protected void applyBonus(long cents)`', correct: false, why: 'Protected adds subclasses to the same package, and `Till` is neither.' },
      ],
    },
    {
      kind: 'single',
      id: 'enc-q4',
      prompt: 'Finance adds the $500 cap. In the encapsulated design, where does the check go?',
      options: [
        { text: 'Inside `GiftCard.load`, the only method that adds money', correct: true, why: 'Every top-up and refund already goes through `load`, so one check covers them all.' },
        { text: 'In `TopUpKiosk` and `RefundDesk`, before they call `load`', correct: false, why: 'That copies the rule into every caller, and the next caller may forget it.' },
        { text: 'In a new public `setBalanceCents` that checks the cap', correct: false, why: 'A setter invites callers to work out balances themselves, and `load` already covers every way money arrives.' },
        { text: 'In `Till.pay`', correct: false, why: 'Paying lowers the balance, so it can never break a maximum.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'enc-q5',
      prompt: 'This class means to protect its data. Click the three lines that let outside code change it without going through `spend`.',
      file: unitFile(`${U}/quiz-spot`, 'GiftCard.java'),
      answerLines: [8, 19, 24],
      why: {
        8: '`balanceCents` is public, so any class can assign it directly.',
        19: 'A public setter accepts any balance, even a negative one, which undoes the check in `spend`.',
        24: 'Returning the internal list hands out a reference to it, so callers can add or clear payments. Return a copy or an unmodifiable view instead.',
      },
    },
  ],
  takeaways: [
    'Encapsulation means the object owns its data: private fields, changed only through methods that check the rules.',
    'Prefer behavior methods such as spend and load to setters, and check first, change last.',
    'Choose the narrowest access that works: private by default, public only for the outside view.',
  ],
  deeper: [
    {
      title: 'immutability, the strongest encapsulation',
      blocks: [
        {
          kind: 'prose',
          md: "An object whose fields never change after construction can't break an invariant later: check it once in the constructor and it holds forever. That is why `String` is [[immutable]], and why lesson 1.5 turns `Money` into a [[record]]. Mutable objects need encapsulation most, because their state keeps changing.",
        },
      ],
    },
    {
      title: 'getters can leak too',
      blocks: [
        {
          kind: 'prose',
          md: "A getter that returns an internal `List` returns a [[reference]] to it, so callers can change the list behind the object's back. Return `List.copyOf(payments)` or an unmodifiable view instead. Lesson 1.3 shows this [[aliasing]] bug in detail.",
        },
      ],
    },
    {
      title: 'package-private as a design tool',
      blocks: [
        {
          kind: 'prose',
          md: 'Package-private members let the classes in one package cooperate without widening their outside view. A common use is a constructor that only a factory in the same package may call, so other packages must go through the factory. Java modules, added in Java 9, go one level further and can hide whole packages.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Private fields are what make thread safety possible. If every change goes through `spend` and `load`, those two methods are the only places that need a lock; with public fields, every line in the program would. Module 9 adds the lock and makes `GiftCard` [[thread-safe]].',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is encapsulation?', back: "Keeping an object's data private and changing it only through methods that protect its rules." },
    { front: 'What is an invariant?', back: "A rule that is always true for an object, such as 'a gift card's balance is never negative'." },
    { front: 'Why is a public setter almost as bad as a public field?', back: 'It accepts any value without asking why, so callers can still break the rules.' },
    { front: 'Name the four access levels, narrowest first.', back: 'private (the class), package-private (the package), protected (the package plus subclasses), public (everyone).' },
    { front: 'How do you make a member package-private?', back: 'Write no access modifier at all. It is then visible to every class in the same package.' },
    { front: 'Check first or change first?', back: 'Check first, change last, so a refused operation leaves the object exactly as it was.' },
    { front: 'How does encapsulation help when a rule changes?', back: 'The rule lives in one class, so a new rule such as a $500 cap is one edit instead of one per caller.' },
  ],
  glossaryTerms: [
    'invariant',
    'encapsulation',
    'private',
    'behavior-method',
    'access-modifier',
    'package-private',
    'protected',
    'public',
    'subclass',
    'getter-setter',
    'information-hiding',
    'record',
    'immutable',
    'reference',
    'aliasing',
    'thread-safe',
  ],
  related: ['classes-objects', 'references-aliasing', 'immutability-records', 'tell-dont-ask'],
};

export default encapsulationLesson;
