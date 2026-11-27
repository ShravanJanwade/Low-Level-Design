import type { SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-10-tell-dont-ask';

/** The asking design: Till depends on Customer and on the Wallet it reaches through. */
const askDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'charge', params: 'customer: Customer, amountCents: long', returns: 'void' }],
    },
    {
      id: 'customer',
      name: 'Customer',
      kind: 'class',
      x: 2,
      y: 20,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'wallet', type: 'Wallet', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'getName', params: '', returns: 'String' },
        { visibility: '+', name: 'getWallet', params: '', returns: 'Wallet' },
      ],
    },
    {
      id: 'wallet',
      name: 'Wallet',
      kind: 'class',
      x: 44,
      y: 20,
      fields: [{ visibility: '-', name: 'balanceCents', type: 'long' }],
      methods: [
        { visibility: '+', name: 'getBalanceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'setBalanceCents', params: 'balanceCents: long', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'till-customer', from: 'till', to: 'customer', kind: 'dependency', label: 'getWallet()' },
    { id: 'till-wallet', from: 'till', to: 'wallet', kind: 'dependency', label: 'reaches in' },
    { id: 'customer-wallet', from: 'customer', to: 'wallet', kind: 'association', navigable: true, label: 'wallet', toMultiplicity: '1' },
  ],
};

/** The telling design: Till knows Customer only; Customer delegates to its wallet. */
const tellDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'charge', params: 'customer: Customer, amountCents: long', returns: 'void' }],
    },
    {
      id: 'customer',
      name: 'Customer',
      kind: 'class',
      x: 2,
      y: 20,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'wallet', type: 'Wallet', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'pay', params: 'amountCents: long', returns: 'void' },
      ],
    },
    {
      id: 'wallet',
      name: 'Wallet',
      kind: 'class',
      x: 44,
      y: 20,
      fields: [{ visibility: '-', name: 'balanceCents', type: 'long' }],
      methods: [
        { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
        { visibility: '+', name: 'take', params: 'amountCents: long', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'till-customer', from: 'till', to: 'customer', kind: 'dependency', label: 'pay()' },
    { id: 'customer-wallet', from: 'customer', to: 'wallet', kind: 'association', navigable: true, label: 'wallet', toMultiplicity: '1' },
  ],
};

const askSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'ana', label: 'ana: Customer' },
    { id: 'wallet', label: 'wallet: Wallet' },
  ],
  messages: [
    { from: 'till', to: 'ana', label: 'getWallet()', kind: 'sync', caption: 'The till asks Ana for her wallet, an object it was never given.' },
    { from: 'ana', to: 'till', label: 'wallet', kind: 'return', caption: 'Ana hands it over. The till now depends on Wallet too.' },
    { from: 'till', to: 'wallet', label: 'getBalanceCents()', kind: 'sync', caption: 'The till reads the balance to decide, by itself, whether Ana can pay.' },
    { from: 'wallet', to: 'till', label: '500', kind: 'return', caption: '500 cents.' },
    { from: 'till', to: 'wallet', label: 'setBalanceCents(50)', kind: 'sync', caption: 'The till does the subtraction and writes the result. The wallet just stores whatever it is given.' },
    { from: 'wallet', to: 'till', label: 'done', kind: 'return', caption: 'Three messages from the till, and every decision made outside the object that owns the data.' },
  ],
};

const tellSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'ana', label: 'ana: Customer' },
    { id: 'wallet', label: 'wallet: Wallet' },
  ],
  messages: [
    { from: 'till', to: 'ana', label: 'pay(450)', kind: 'sync', caption: 'The till tells Ana to pay 450 cents. That is the whole conversation.' },
    { from: 'ana', to: 'wallet', label: 'take(450)', kind: 'sync', caption: 'Ana decides how to pay. Today that means her wallet; tomorrow it could be a gift card first.' },
    { from: 'wallet', to: 'ana', label: 'done', kind: 'return', caption: 'The wallet checks its own balance before it gives anything up.' },
    { from: 'ana', to: 'till', label: 'done', kind: 'return', caption: 'The till never saw the wallet, so it cannot depend on it.' },
  ],
};

const PAY_ORDER = ['Wallet.java', 'GiftCard.java', 'Customer.java', 'Till.java', 'Kiosk.java', 'PaymentTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: PAY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: PAY_ORDER });
const after = unitFiles(`${U}/after`, { order: PAY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: PAY_ORDER });

export const tellDontAskLesson: StandardLesson = {
  id: 'tell-dont-ask',
  module: 'm2',
  order: 10,
  number: '2.10',
  title: "Tell, don't ask; the Law of Demeter",
  idea: "Tell an object what you want instead of pulling its data out and deciding for it, and talk only to your friends, never to your friends' friends.",
  minutes: 12,
  prerequisites: ['encapsulation', 'responsibilities', 'cohesion-coupling'],
  outcomes: [
    'Spot getter chains and ask-then-decide code, and move the behavior to the object that owns the data.',
    'Apply the Law of Demeter, and know when a chain such as a stream pipeline is fine.',
    'Explain in an interview how telling instead of asking lowers coupling and protects rules.',
  ],
  analogy: {
    title: 'Ask a friend to pay',
    body: "When a friend owes you $10, you ask them to pay you. You don't reach into their pocket, open their wallet and take two fives yourself. They might pay with a card, or with change you didn't expect, and that is their business.\n\nCode that digs through another object's parts to get something done is reaching into the wallet. Telling the object what you want lets it decide how.",
  },
  pain: {
    story:
      "Daily Grind's `Till` takes payment by reaching into the customer's wallet: it asks for the wallet, checks the balance and writes a new one. `Wallet` is a balance with a getter and a setter. It works for every customer today.",
    code: unitFiles(`${U}/pain`, { order: PAY_ORDER }),
    changeRequest: '"Customers can link a gift card. Take payment from the card first, then from the wallet."',
    hurts: [
      'The till has to learn about gift cards, and in which order to use them, though paying is the customer’s business.',
      'The self-service kiosk uses the same chain, so the same change lands there too.',
      'Nothing protects the wallet. Run the code: after paying, any class can set Ana’s balance to -1000.',
    ],
  },
  steps: [
    {
      title: 'Spot the chain',
      md: "The till's `charge` method calls `customer.getWallet()`, then reads and writes the balance itself. To do that, it must know two other classes, `Customer` and `Wallet`, though it was only handed a customer. A chain of getters like this is called a [[train wreck]]: the caller depends on every object along the line.",
      diagram: { kind: 'uml', diagram: askDiagram, caption: 'Till depends on Customer and on Wallet, a class it was never handed.', title: 'The asking design' },
    },
    {
      title: 'Ask: pull the data out and decide',
      md: 'In the asking style, the caller pulls data out of other objects and makes the decision itself. The wallet is a passive bag of numbers, so its rules, such as never going below zero, have nowhere to live. Step through and count the messages that leave the till.',
      diagram: { kind: 'sequence', spec: askSequence, caption: 'The till asks for the wallet, reads it, and rewrites it.', title: 'Sequence of a till that asks' },
    },
    {
      title: 'Tell: say what you want',
      md: "[[tell, don't ask|Tell, don't ask]] flips it: tell the object what you want, and let the owner of the data do the work. The till says `customer.pay(450)`; how Ana pays is her business. The wallet guards its own balance inside `take`, so nobody can skip the check.",
      diagram: { kind: 'sequence', spec: tellSequence, caption: 'One message to the customer, who passes the job on to her own wallet.', title: 'Sequence of a till that tells' },
    },
    {
      title: 'The Law of Demeter: talk to friends only',
      md: 'The [[Law of Demeter]] says a method should call methods only on its own object, its parameters, objects it creates, and its own fields. A friend’s friend, like the wallet reached through `getWallet()`, is a stranger. After the change, the till’s only arrow points at `Customer`, and the wallet hides behind [[delegation]].',
      diagram: { kind: 'uml', diagram: tellDiagram, caption: 'Till knows Customer only. The wallet is reachable from Customer and from nowhere else.', title: 'The telling design' },
      callout: {
        tone: 'javaNote',
        md: 'Demeter is about hiding structure, not counting dots. A [[fluent interface]] such as `orders.stream().filter(Order::isPaid).count()` is fine: each call returns an object meant for the next call, not somebody’s internals.',
      },
    },
  ],
  example: {
    intro: 'Four files: a `Wallet` that guards its own balance, a `Customer` who pays, a `Till` that only tells, and a driver. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: PAY_ORDER }),
    mainClass: 'dailygrind.till.Main',
    lineNotes: {
      'dailygrind/till/Wallet.java:5': 'Private and without a setter. The only way to lower it is take.',
      'dailygrind/till/Wallet.java:18': 'The command a caller gives: take this much. The wallet decides whether it can.',
      'dailygrind/till/Wallet.java:19': 'The rule lives next to the data it protects, so no caller can skip it.',
      'dailygrind/till/Customer.java:8': 'The wallet is private, and Customer never hands it out.',
      'dailygrind/till/Customer.java:19': 'Paying is the customer’s job. A gift card would change only this method.',
      'dailygrind/till/Customer.java:20': 'Delegation: the customer passes the job to its own field, a friend it may talk to.',
      'dailygrind/till/Till.java:9': 'One message to one friend. The till knows Customer, and nothing about wallets.',
      'dailygrind/till/Main.java:7': 'Main created the wallet, so Main may keep talking to it.',
      'dailygrind/till/Main.java:14': 'The second charge is declined by the wallet itself, not by the till.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Add the self-service kiosk, which takes payment too. Here it is both ways: the till and the kiosk reaching into the wallet, and both of them telling the customer to pay. Then link a gift card in each.',
    changeRequest: '"Customers can link a gift card. Take payment from the card first, then from the wallet."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the gift card edits `Customer`, `Till` and `Kiosk`, because both payment points know how a customer pays, plus the test. After, it edits `Customer` and the test: the till and the kiosk still just say `customer.pay(...)`.',
  },
  exerciseId: 'tell-dont-ask-getter-chain',
  visualizerIds: [],
  tryIt:
    "The barista pulls espresso shots by reaching through the machine to its grinder, hopper and counter. Give `EspressoMachine` one well-named method, `pullShot()`, that tells its parts what to do, and make the barista call it. Design checks confirm the barista no longer knows the machine's insides.",
  whenToUse: {
    useWhen: [
      'A caller reads an object’s data to decide something the object could decide itself.',
      'You see a chain of getters reaching an object the caller was never handed.',
      'Several callers repeat the same check-then-change on another object’s data.',
    ],
    avoidWhen: [
      'The object is a plain data carrier, such as a [[record]] made to be read.',
      'You are displaying or reporting data. Asking for it is the whole point.',
      'The chain is a fluent interface, such as a stream pipeline or a builder.',
    ],
    costs: [
      'More methods on the owner, some of them small forwarders.',
      'The owner’s public methods grow as callers need new behavior.',
      'Behavior spreads along a path of delegations, which can be harder to trace.',
    ],
    alternatives: [
      'Hand the inner object straight to the caller that needs it, if that is the real dependency.',
      'Move the behavior to where the data lives, even if that means a new class.',
      'For read-only reporting, return an immutable snapshot such as a record.',
    ],
  },
  inTheJdk: [
    {
      api: '`List.sort(Comparator)`',
      explanation: 'In the Java Development Kit (JDK), you tell a list to sort itself; `ArrayList.sort` sorts its own internal array in place. You never pull the array out to sort it yourself.',
    },
    {
      api: '`Map.merge` and `Map.computeIfAbsent`',
      explanation: 'Instead of asking `containsKey`, then `get`, then `put`, you tell the map what to do in one call: `counts.merge(drink, 1, Integer::sum)`.',
    },
    {
      api: '`Optional.ifPresent` and `orElseThrow`',
      explanation: 'Instead of asking `isPresent()` and then calling `get()`, you tell the `Optional` what to do with the value, or what to do when there is none.',
    },
  ],
  interview: {
    whenToMention:
      'When you write the methods that connect your classes, and whenever you catch yourself chaining getters to reach a third object. Saying "I\'ll tell the customer to pay instead" shows the interviewer you know who owns the data.',
    sayItLikeThis: [
      "The till shouldn't know how a customer pays, so I'll give `Customer` a `pay` method and keep the wallet private.",
      'This chain couples the barista to the grinder, the hopper and the counter. I’ll give the machine one `pullShot()` method and push the rule into it.',
      "Demeter is about not knowing strangers' internals, not about counting dots, so a stream pipeline or a builder is fine.",
    ],
    followUps: [
      {
        q: "Doesn't the Law of Demeter create lots of tiny forwarding methods?",
        a: 'It can. A few forwarders are fine, because they hide structure. If a class grows many of them, the design is telling you something: maybe the caller should receive the inner object directly, or the behavior belongs elsewhere.',
      },
      {
        q: "Is every getter a violation of tell, don't ask?",
        a: 'No. Asking for data to display or report is fine, and so are records whose whole job is to carry data. The smell is pulling data out to make a decision, or a change, that the owner should make.',
      },
      {
        q: "How does tell, don't ask make testing easier?",
        a: 'The caller depends on one method of one collaborator, so a test can pass a simple fake customer. With a getter chain, the test has to build the whole object graph: customer, wallet and card.',
      },
    ],
    redFlags: [
      'Getter chains that end in a setter.',
      'A service that makes decisions with another object’s data while that object only holds fields.',
      'Handing out collections or parts so that callers can change them.',
      'Treating Demeter as "never use two dots" and breaking up fluent interfaces.',
    ],
  },
  mistakes: [
    'Splitting a chain over local variables and calling it fixed: `Wallet w = customer.getWallet(); w.take(450);` still knows the wallet.',
    'Adding a forwarding method for every inner method, so the outer class becomes a wall of pass-throughs.',
    'Counting dots. Streams, builders and other fluent interfaces are fine.',
    'Telling an object what to do but keeping the rule outside, as in `card.setStamps(card.getStamps() + 1)` instead of `card.stamp()`.',
    'Turning every query into a command. Reading `balanceCents()` to show it on a screen is fine; deciding for the owner is not.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'td-q1',
      prompt: 'Main only ever tells `ana` to pay. What does this print?',
      snippetId: 'tell-dont-ask-pay-order',
      distractors: ['300 50\nshort by 50\n300 50', '0 350\nshort by 50\n0 0', '0 350\n0 -50\n0 -50'],
      distractorWhy: [
        'pay takes from the card first: all 300 cents, then 150 from the cash, leaving 0 and 350.',
        'take checks before it subtracts, so the failed payment changes nothing: the cash still holds 350.',
        'take throws when the amount is too big, so the balance never goes negative and the message is printed.',
      ],
      why: 'Ana decides how to pay: card first, then cash. The second payment fails inside take before anything changes.',
    },
    {
      kind: 'single',
      id: 'td-q2',
      prompt: 'Inside `Till.charge(Customer customer, long amount)`, which line follows the Law of Demeter?',
      options: [
        { text: '`customer.pay(amount);`', correct: true, why: 'One message to a parameter, which is a friend. How the customer pays stays hidden.' },
        { text: '`customer.getWallet().take(amount);`', correct: false, why: 'It talks to the wallet, a stranger returned by a friend.' },
        { text: '`Wallet wallet = customer.getWallet(); wallet.take(amount);`', correct: false, why: 'The same chain split over two lines. A local variable does not make the wallet a friend.' },
        { text: '`if (customer.getWallet().getBalanceCents() >= amount) { ... }`', correct: false, why: 'It reads a stranger’s data to make the wallet’s decision for it.' },
      ],
    },
    {
      kind: 'multi',
      id: 'td-q3',
      prompt: 'Inside a method of `Till`, which calls does the Law of Demeter allow?',
      options: [
        { text: 'Methods on `this`, the till itself', correct: true, why: 'An object may always talk to itself.' },
        { text: 'Methods on a parameter, such as `customer.pay(...)`', correct: true, why: 'Parameters are friends: the caller handed them over.' },
        { text: 'Methods on an object the method creates, such as `new Receipt(...)`', correct: true, why: 'Objects you create are yours to talk to.' },
        { text: 'Methods on one of the till’s own fields', correct: true, why: 'Fields are friends: the till holds them on purpose.' },
        { text: 'Methods on an object returned by a parameter, such as `customer.getWallet()`', correct: false, why: 'That object is a friend’s friend, a stranger. Ask the friend to do the job instead.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'td-q4',
      prompt: "Click the three lines where the till reaches into the customer's wallet.",
      file: unitFile(`${U}/pain`, 'Till.java'),
      answerLines: [6, 7, 10],
      why: {
        6: 'The till asks for an object it was never handed. From here on, it depends on Wallet.',
        7: 'The till reads the wallet’s data to make a decision the wallet should make.',
        10: 'The till does the subtraction and writes the result with a setter, so the wallet cannot protect its own balance.',
      },
    },
    {
      kind: 'single',
      id: 'td-q5',
      prompt: 'Is a chain such as `orders.stream().filter(Order::isPaid).map(Order::total).toList()` a Law of Demeter problem?',
      options: [
        { text: 'No. Each call returns a new object meant for the next call, and nobody’s internals are exposed.', correct: true, why: 'This is a fluent interface. Demeter is about strangers’ insides, not the number of dots.' },
        { text: 'Yes, because it has more than one dot.', correct: false, why: 'Counting dots misses the point. No object here hands out its internal parts.' },
        { text: 'Only if it does not fit on one line.', correct: false, why: 'Line length has nothing to do with coupling.' },
        { text: 'Yes, unless you split it into local variables.', correct: false, why: 'Local variables change the layout, not the dependencies.' },
      ],
    },
  ],
  takeaways: [
    'Tell objects what you want; do not pull their data out to decide for them.',
    "Talk to your friends, not to your friends' friends: a getter chain couples you to every class along it.",
    'Demeter is about hiding structure, not counting dots: fluent interfaces and plain data carriers are fine.',
  ],
  deeper: [
    {
      title: 'the Law of Demeter, precisely',
      blocks: [
        {
          kind: 'prose',
          md: 'A method `m` of class `C` may call methods on `C` itself, on `m`’s parameters, on objects `m` creates, and on `C`’s fields. It should not call methods on objects returned by those calls. The guideline is named after the Demeter project at Northeastern University, where it was written down in 1987.',
        },
      ],
    },
    {
      title: 'fluent interfaces and data carriers',
      blocks: [
        {
          kind: 'prose',
          md: 'Chains such as `orders.stream().filter(Order::isPaid).count()`, or a builder’s `.size(...).milk(...).build()`, do not break the rule in spirit. Each call returns an object meant for the next call, not somebody’s internals. Records that exist only to carry data can be read freely too.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'Telling also helps with threads. `if (wallet.getBalanceCents() >= amount) wallet.setBalanceCents(...)` from outside is a check-then-act race when two threads pay at once. Inside `Wallet.take`, one lock, such as a `synchronized` method, can guard the check and the change together.',
        },
      ],
    },
    {
      title: 'modern Java: records for read-only views',
      blocks: [
        {
          kind: 'prose',
          md: 'When callers only need to read, return a snapshot such as `record Balances(long walletCents, long cardCents)` instead of the live objects. Before Java 16, write a small final class with final fields and getters instead.',
        },
      ],
    },
  ],
  flashcards: [
    { front: "What does tell, don't ask mean?", back: 'Tell an object what you want done, instead of pulling out its data and deciding for it.' },
    { front: 'State the Law of Demeter.', back: 'A method talks only to its own object, its parameters, objects it creates and its fields, never to objects returned by them.' },
    { front: 'Is a stream pipeline a Demeter violation?', back: 'No. Each call returns a new object meant for the next call, and no internals are exposed.' },
    { front: 'Does splitting a getter chain into local variables fix it?', back: 'No. The caller still knows and uses the stranger.' },
    { front: 'What is the cost of following Demeter?', back: 'Forwarding methods. Many of them hint that the behavior, or the dependency, belongs somewhere else.' },
    { front: "Why does tell, don't ask make testing easier?", back: 'The caller depends on one method of one collaborator, so a test can pass in a simple fake.' },
  ],
  glossaryTerms: [
    'tell-dont-ask',
    'law-of-demeter',
    'train-wreck',
    'delegation',
    'fluent-interface',
    'coupling',
    'encapsulation',
    'information-expert',
    'getter-setter',
    'information-hiding',
    'stream',
    'record',
    'thread-safe',
  ],
  related: ['cohesion-coupling', 'responsibilities', 'entities-value-objects', 'public-api', 'code-smells'],
};

export default tellDontAskLesson;
