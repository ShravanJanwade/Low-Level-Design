import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-4-1-naming';

const LOYALTY_ORDER = ['LoyaltyCard.java', 'CustData.java', 'Till.java', 'Receipt.java', 'Kiosk.java', 'LoyaltyTest.java', 'Main.java'];

/** The cryptic design: every box labeled, and the labels say almost nothing. */
const crypticDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'ring', params: 'd: CustData, q: int, s: boolean', returns: 'long' }],
    },
    {
      id: 'cust-data',
      name: 'CustData',
      kind: 'class',
      x: 2,
      y: 18,
      fields: [
        { visibility: '-', name: 'nm', type: 'String', isFinal: true },
        { visibility: '-', name: 'n', type: 'int' },
        { visibility: '-', name: 'f', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'proc', params: 'q: int', returns: 'void' },
        { visibility: '+', name: 'chk', params: '', returns: 'boolean' },
        { visibility: '+', name: 'use', params: '', returns: 'void' },
        { visibility: '+', name: 'getNm', params: '', returns: 'String' },
        { visibility: '+', name: 'getN', params: '', returns: 'int' },
      ],
    },
    {
      id: 'receipt',
      name: 'Receipt',
      kind: 'class',
      x: 40,
      y: 18,
      fields: [],
      methods: [{ visibility: '+', name: 'prt', params: 'd: CustData, t: long', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'till-cust', from: 'till', to: 'cust-data', kind: 'dependency', label: 'proc()' },
    { id: 'receipt-cust', from: 'receipt', to: 'cust-data', kind: 'dependency', label: 'getN()' },
  ],
};

/** The renamed design: the same three classes, now named in the café's own words. */
const renamedDiagram: UmlDiagram = {
  classes: [
    {
      id: 'till',
      name: 'Till',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'LATTE_PRICE_CENTS', type: 'long', isStatic: true, isFinal: true },
        { visibility: '-', name: 'STUDENT_DISCOUNT_PERCENT', type: 'int', isStatic: true, isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'ringUpLattes', params: 'card: LoyaltyCard, latteCount: int', returns: 'long' },
        { visibility: '+', name: 'ringUpStudentLattes', params: 'card: LoyaltyCard, latteCount: int', returns: 'long' },
      ],
    },
    {
      id: 'card',
      name: 'LoyaltyCard',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [
        { visibility: '+', name: 'STAMPS_PER_FREE_DRINK', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'customerName', type: 'String', isFinal: true },
        { visibility: '-', name: 'stamps', type: 'int' },
        { visibility: '-', name: 'freeDrinks', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'stampDrinks', params: 'drinkCount: int', returns: 'void' },
        { visibility: '+', name: 'stampsUntilFreeDrink', params: '', returns: 'int' },
        { visibility: '+', name: 'hasFreeDrink', params: '', returns: 'boolean' },
        { visibility: '+', name: 'redeemFreeDrink', params: '', returns: 'void' },
        { visibility: '+', name: 'customerName', params: '', returns: 'String' },
        { visibility: '+', name: 'stamps', params: '', returns: 'int' },
      ],
    },
    {
      id: 'receipt',
      name: 'Receipt',
      kind: 'class',
      x: 50,
      y: 22,
      fields: [],
      methods: [{ visibility: '+', name: 'footer', params: 'card: LoyaltyCard, paidCents: long', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'till-card', from: 'till', to: 'card', kind: 'dependency', label: 'stamps', field: 'card' },
    { id: 'receipt-card', from: 'receipt', to: 'card', kind: 'dependency', label: 'asks', field: 'card' },
  ],
};

const saleSequence: SequenceSpec = {
  participants: [
    { id: 'barista', label: 'Barista', kind: 'actor' },
    { id: 'till', label: 'till: Till' },
    { id: 'card', label: 'anasCard: LoyaltyCard' },
    { id: 'receipt', label: 'receipt: Receipt' },
  ],
  messages: [
    { from: 'barista', to: 'till', label: 'ringUpStudentLattes(anasCard, 3)', kind: 'sync', caption: 'The barista rings up three student lattes. The old call was `t.ring(d, 3, true)`, and nobody could say what `true` meant.' },
    { from: 'till', to: 'card', label: 'stampDrinks(3)', kind: 'sync', caption: 'The till stamps three drinks on Ana’s card. In the old code this line was `d.proc(q)`.' },
    { from: 'card', to: 'till', label: '', kind: 'return', caption: 'The card counts its own stamps: three so far.' },
    { from: 'till', to: 'barista', label: '1215', kind: 'return', caption: '1350 cents for three lattes, minus the 10% student discount.' },
    { from: 'barista', to: 'receipt', label: 'footer(anasCard, 1215)', kind: 'sync', caption: 'The barista asks the receipt for its footer line.' },
    { from: 'receipt', to: 'card', label: 'stampsUntilFreeDrink()', kind: 'sync', caption: 'The receipt asks the card a question in the café’s own words. The old receipt worked it out itself: `10 - d.getN()`.' },
    { from: 'card', to: 'receipt', label: '7', kind: 'return', caption: 'Seven more stamps to a free drink.' },
    { from: 'receipt', to: 'barista', label: '"Ana paid 1215 cents. 7 more…"', kind: 'return', caption: 'Read the labels from top to bottom: the names tell the story without any code.' },
  ],
};

const goodName: DecisionNode = {
  id: 'clear',
  question: 'Can a teammate tell what it holds or does?',
  options: [
    {
      label: 'No',
      next: { id: 'rename', recommendation: 'Rename it to say what, not how.', reason: '`n` and `proc` send every reader into the code. `stamps` and `stampDrinks` answer before anyone looks.' },
    },
    {
      label: 'Yes',
      next: {
        id: 'domain',
        question: 'Is it a word the café already uses?',
        options: [
          {
            label: 'No',
            next: { id: 'use-domain', recommendation: 'Use the domain’s word.', reason: 'Baristas say stamp and free drink, so the code should not say point or reward.' },
          },
          {
            label: 'Yes',
            next: {
              id: 'noise',
              question: 'Does it carry noise or a private abbreviation?',
              options: [
                {
                  label: 'Yes',
                  next: { id: 'drop-noise', recommendation: 'Drop the noise.', reason: '`CustData` says less than `LoyaltyCard`. Manager, Data, Info and abbreviations like `cnt` add letters, not meaning.' },
                },
                {
                  label: 'No',
                  next: { id: 'keep', recommendation: 'Keep it, and use it everywhere.', reason: 'It reveals intent in the shared vocabulary. Use the same word for the same idea in every class.' },
                },
              ],
            },
          },
        ],
      },
    },
  ],
};

const before = unitFiles(`${U}/before`, { order: LOYALTY_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: LOYALTY_ORDER });
const after = unitFiles(`${U}/after`, { order: LOYALTY_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: LOYALTY_ORDER });

export const namingLesson: StandardLesson = {
  id: 'naming',
  module: 'm4',
  order: 1,
  number: '4.1',
  title: 'Names that explain',
  idea: 'Name every class, method, field and number so it says what it holds, does or means, in the café’s own words, and the code explains itself.',
  minutes: 12,
  prerequisites: ['classes-objects', 'requirements-to-objects', 'public-api'],
  outcomes: [
    'Choose names that reveal intent: say what a thing holds, does or answers, in the words of the domain.',
    'Spot cryptic abbreviations, noise words, magic numbers and mixed vocabulary, and rename them safely.',
    'Explain in an interview why careful names matter even under time pressure.',
  ],
  analogy: {
    title: 'Labeled spice jars',
    body: 'Picture two spice racks. On one, every jar is labeled: cumin, smoked paprika, chili flakes. On the other, the jars are bare, so you open each one and sniff before you cook. Both racks hold the same spices, but only one lets you cook without stopping.\n\nNames in code are the labels. `int n` is a bare jar: you have to open the code around it to find out what it holds. `int stamps` tells you before you look.',
  },
  pain: {
    story:
      'Daily Grind’s loyalty code was written in a hurry by a developer who has since left. It works: `CustData` counts stamps, the till rings up lattes, and the receipt prints how many stamps are left until a free drink. Run it and every number is right. Now try to read it.',
    code: unitFiles(`${U}/pain`, { order: LOYALTY_ORDER }),
    changeRequest: '"Make it a free drink every 8 stamps instead of every 10."',
    hurts: [
      'Search for `10` and you find four: three are the stamp rule, in `CustData` and `Receipt`, and one is the student discount in `Till`. Nothing but the code around each one tells you which is which.',
      '`proc`, `chk`, `use` and `getN` say nothing about loyalty, so every change starts with reading every method body.',
      '`t.ring(d, 3, true)` hides what `true` means. You have to open `Till` to learn that it is the student discount.',
    ],
  },
  steps: [
    {
      title: 'Read the class diagram',
      md: 'A class diagram shows nothing but names: classes, fields and methods, with no code. That makes it a good test of your names. Here is the old loyalty code drawn as one. If you can’t tell what `proc` does or what `f` holds, the names are failing, and every reader meets them before the code.',
      diagram: { kind: 'uml', diagram: crypticDiagram, caption: 'The loyalty code as a class diagram. Every box is labeled, and the labels explain almost nothing.', title: 'The cryptic design' },
    },
    {
      title: 'Say what it holds, does or answers',
      md: 'An [[intention-revealing name]] answers the reader’s question before they ask it. A field says what it holds (`stamps`), a method says what it does (`stampDrinks`), and a boolean query reads as a yes-or-no question (`hasFreeDrink`). Classes are nouns the café already uses: a barista says loyalty card, never customer data.',
      diagram: {
        kind: 'table',
        caption: 'Each rename, and the question the new name answers.',
        columns: ['Before', 'After', 'Why the new name is better'],
        rows: [
          ['CustData', 'LoyaltyCard', 'A noun the café uses. Data says nothing about what kind of data.'],
          ['n, f', 'stamps, freeDrinks', 'A field says what it holds.'],
          ['proc(q)', 'stampDrinks(drinkCount)', 'A command is a verb phrase, and the parameter says what to pass.'],
          ['chk()', 'hasFreeDrink()', 'A boolean query reads as a yes-or-no question.'],
          ['use()', 'redeemFreeDrink()', 'It says what is used, in the words baristas say at the counter.'],
          ['ring(d, q, s)', 'ringUpLattes and ringUpStudentLattes', 'Two named methods replace a boolean nobody can read at the call site.'],
        ],
      },
    },
    {
      title: 'Name the magic numbers',
      md: 'A [[magic number]] is a bare literal whose meaning lives in the author’s head. The old code had four 10s: three meant ten stamps per free drink, and one meant 10% off for students. Give each meaning a named constant, and the two kinds of 10 can never be confused again. Click a class to open its code.',
      diagram: {
        kind: 'umlCode',
        diagram: renamedDiagram,
        files: unitFiles(`${U}/example`, { only: ['LoyaltyCard.java', 'Till.java', 'Receipt.java'] }),
        caption: 'The renamed design. Each rule has one name, in one class.',
        title: 'The renamed design',
      },
      callout: {
        tone: 'javaNote',
        md: 'Java spells constants in UPPER_SNAKE_CASE, classes in UpperCamelCase, and methods, fields and parameters in lowerCamelCase. Following the convention is part of naming: a reader knows `STAMPS_PER_FREE_DRINK` is a constant before finding its declaration.',
      },
    },
    {
      title: 'Let the call site read like a sentence',
      md: 'Good names pay off where code is used, not where it is declared. Step through one sale and read each label out loud: the till stamps the drinks on Ana’s card, and the receipt asks how many stamps are left until her free drink. Each caption shows the old line it replaced. Two named methods, `ringUpLattes` and `ringUpStudentLattes`, also replace the [[flag argument]] `true` that nobody could read.',
      diagram: { kind: 'sequence', spec: saleSequence, caption: 'One sale, told by the names alone.', title: 'Sequence of a sale with names that explain' },
    },
    {
      title: 'One word per idea, and no noise',
      md: 'Pick one word for each idea and use it everywhere: the card stamps drinks and redeems free drinks, never points in one class and rewards in another. That shared vocabulary, the [[ubiquitous language]], lets baristas and developers talk about the same code. Drop [[noise word|noise words]] such as Manager, Data, Info and Helper, and abbreviations only the author can decode. Walk any name through the questions below.',
      diagram: { kind: 'decision', tree: goodName, title: 'Is this a good name?', caption: 'Try it on `CustData`, then on `LoyaltyCard`.' },
      callout: {
        tone: 'simplification',
        md: 'Three questions are a starting point, not the whole craft. Short names are fine in tiny scopes, such as `i` in a three-line loop or `e` for a caught exception: the wider a name’s scope, the more it has to say.',
      },
    },
  ],
  example: {
    intro:
      'The same program with names that explain: a `LoyaltyCard` that stamps drinks, a `Till` with two named ways to ring up, a `Receipt` that asks the card, and a driver. It prints exactly what the old code printed. Turn on line notes for the reason behind each name.',
    files: unitFiles(`${U}/example`, { order: LOYALTY_ORDER }),
    mainClass: 'dailygrind.loyalty.Main',
    lineNotes: {
      'dailygrind/loyalty/LoyaltyCard.java:6': 'A noun from the café. A barista would call it a loyalty card, so the code does too.',
      'dailygrind/loyalty/LoyaltyCard.java:7': 'The magic number has a name. Changing the rule to 8 stamps edits this line and nothing else.',
      'dailygrind/loyalty/LoyaltyCard.java:10': '`stamps`, not `n`: the field says what it holds.',
      'dailygrind/loyalty/LoyaltyCard.java:17': 'A command is a verb phrase: stamp these drinks. The parameter says what to pass.',
      'dailygrind/loyalty/LoyaltyCard.java:25': 'A name for a calculation. Callers ask the question instead of redoing the math.',
      'dailygrind/loyalty/LoyaltyCard.java:29': 'A boolean query reads as a yes-or-no question.',
      'dailygrind/loyalty/LoyaltyCard.java:35': 'The message names the customer and the problem, so a failure explains itself.',
      'dailygrind/loyalty/Till.java:5': 'The unit is in the name: cents, not dollars.',
      'dailygrind/loyalty/Till.java:6': 'The other 10. With its own name, nobody mistakes it for the stamp rule.',
      'dailygrind/loyalty/Till.java:12': 'Two named methods replace the boolean flag, so every call site says which price applies.',
      'dailygrind/loyalty/Till.java:18': 'Reads like what the barista would say: stamp the drinks on the card.',
      'dailygrind/loyalty/Receipt.java:5': 'The method, both parameters and the unit say what they are.',
      'dailygrind/loyalty/Receipt.java:7': 'The receipt asks the card instead of working out 10 minus the stamps itself.',
      'dailygrind/loyalty/Main.java:9': 'Compare the old `t.ring(d, 3, true)`: this line says three student lattes on Ana’s card.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      'Add the self-service kiosk, which also shows how many stamps are left. Here it is both ways: the cryptic version, where each screen works out `10 - d.getN()` for itself, and the named version, where the screens ask `stampsUntilFreeDrink()`. Then change the rule to 8 stamps in each.',
    changeRequest: '"Make it a free drink every 8 stamps instead of every 10."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the rule is a bare 10 in `CustData`, `Receipt` and `Kiosk`, so the change edits all three plus the test, and you still have to read `Till` to be sure its 10 is the discount. After, the rule has one name, `STAMPS_PER_FREE_DRINK`, so the change edits `LoyaltyCard` and the test.',
  },
  exerciseId: 'naming-rename-gift-card',
  visualizerIds: [],
  tryIt:
    'Daily Grind’s gift cards run on a class called `GcData`, with fields `c`, `b` and `n` and methods `add`, `sub` and `chk`. The tests are already written in plain sentences. Rename the class, its fields, its methods and its magic number until the code speaks the same language as its tests; the design checks confirm that no cryptic name is left.',
  tryItBlocks: [
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'nam-try-1',
        prompt: 'A field holds how long a drink has waited on the counter. Which name is best?',
        options: [
          { text: '`waitSeconds`', correct: true, why: 'It says what it measures and in which unit, so nobody adds minutes to seconds.' },
          { text: '`waitTime`', correct: false, why: 'Close, but which unit? Seconds and minutes both fit, and mixing them up is a classic bug.' },
          { text: '`t`', correct: false, why: 'A reader cannot tell what `t` holds without finding every place it is used.' },
          { text: '`timeData`', correct: false, why: 'Data is a noise word, and the unit is still missing.' },
        ],
      },
    },
    {
      kind: 'quickCheck',
      question: {
        kind: 'single',
        id: 'nam-try-2',
        prompt: 'A method returns true when an order has been paid. Which name fits best?',
        options: [
          { text: '`isPaid()`', correct: true, why: 'A boolean query reads as a yes-or-no question, like `List.isEmpty()`.' },
          { text: '`paid()`', correct: false, why: 'It could be a command that marks the order as paid. The question form removes the doubt.' },
          { text: '`checkPaid()`', correct: false, why: 'Check suggests it might throw or change something. A query should just answer.' },
          { text: '`getPaidFlag()`', correct: false, why: 'Flag is noise, and the getter style hides that the answer is a yes or a no.' },
        ],
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'Always: every class, method, field, parameter and constant that someone will read.',
      'The moment you notice a name that misleads, before the next person trusts it.',
      'As soon as a literal means something in the domain, such as a price, a limit or a rule.',
    ],
    avoidWhen: [
      'Tiny scopes, where a short name is clearest: `i` in a three-line loop, `e` for a caught exception.',
      'Renaming a public method that other teams call, without a deprecation period: their code breaks.',
      'Literals that mean only themselves, such as 0 for an empty count or 100 when working out a percentage.',
    ],
    costs: [
      'Good names take thought, and sometimes a conversation with the business about the right word.',
      'A rename touches every caller, which makes diffs noisy and can clash with other people’s branches.',
      'Longer names take more room on a line.',
    ],
    alternatives: [
      'A comment, for the why that no name can carry: a business reason, a warning, a link to a rule.',
      'A small type, such as `Money` instead of `long`, which carries meaning and rules a name alone cannot.',
      'An enum for a closed set of options, instead of a boolean or an int code.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.time`: `LocalDate.plusDays(1)`, `Duration.ofMinutes(5)`',
      explanation:
        'In the Java Development Kit (JDK), the date and time names read like sentences and put the unit in the name, so `pickup.plusMinutes(10)` cannot be mistaken for seconds.',
    },
    {
      api: '`java.util.Date.getYear()` and `getMonth()`',
      explanation:
        'A famous warning: `getYear()` returns the year minus 1900, and `getMonth()` counts January as 0. The names promised something else, and both methods have long been deprecated.',
    },
    {
      api: '`List.isEmpty()`, `Optional.isPresent()`, `String.startsWith(prefix)`',
      explanation: 'Boolean queries read as questions, so `if (orders.isEmpty())` needs no comment.',
    },
  ],
  interview: {
    whenToMention:
      'From the first line you write. Interviewers read your code while you type, and names are how they follow your design without asking. Say a name out loud as you choose it, especially for a constant or a boolean.',
    sayItLikeThis: [
      "I'll call this `stampsUntilFreeDrink()`, so the receipt reads like the sentence it prints.",
      "There are two 10s here, so I'm naming them: `STAMPS_PER_FREE_DRINK` and `STUDENT_DISCOUNT_PERCENT`.",
      "I'll say stamp everywhere, rather than point in one class and punch in another, so the code matches how the café talks.",
    ],
    followUps: [
      {
        q: "Don't long names slow you down in a timed interview?",
        a: 'A few extra letters cost seconds, and autocomplete types most of them. Cryptic names cost minutes when the interviewer asks what `x` and `tmp` mean, and they hide bugs you would otherwise see. Short names are fine for tiny scopes, like a loop index.',
      },
      {
        q: 'When is a comment better than a better name?',
        a: 'A comment is for the why: a business reason, a warning, a link to a rule. If a comment explains what a variable holds or what a method does, rename it and delete the comment, because a name travels with every use while a comment stays where it was written and drifts out of date.',
      },
      {
        q: 'How do you rename safely in a large codebase?',
        a: "Use the IDE's rename refactoring, which updates every reference, tests included, then compile and run the tests. For a public method other teams call, add the new name, mark the old one `@Deprecated` and make it call the new one, and delete it in a later release.",
      },
    ],
    redFlags: [
      'Single-letter names outside a tiny loop.',
      'Classes named Manager, Data, Info or Helper.',
      'Bare numbers such as 10 or 450 in business rules.',
      'Booleans named `flag` or `status` that do not read as questions.',
    ],
  },
  mistakes: [
    'Encoding the type in the name: `orderList` becomes a lie the day it turns into a `Set`. Call it `orders`.',
    'Two words for one idea, such as `fetchMenu`, `getPrices` and `loadDrinks` in one class: readers wonder how they differ.',
    'Keeping a comment to explain a cryptic name, as in `int d; // days since last visit`, instead of renaming it to `daysSinceLastVisit`.',
    'Repeating a constant’s value in a comment, such as "every tenth drink is free": the next change updates the constant and leaves the comment lying.',
    'Names that lie, such as a method called `discount` that returns the discounted price. A wrong name is worse than a vague one.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'nam-q1',
      prompt: 'The method is named `discount`. What does this print?',
      snippetId: 'naming-misleading-discount',
      distractors: ['discount: 45\nto pay: 405', 'discount: 405\nto pay: 405', 'discount: 45\nto pay: 45'],
      distractorWhy: [
        'That is what the name promises. The body returns 450 * 90 / 100, the price after the discount, which is 405.',
        '`off` holds 405, so `latte - off` is 450 - 405 = 45, not 405.',
        'The body never computes 45: it computes the discounted price, 405, and the caller subtracts that.',
      ],
      why: 'The name says discount, but the body returns the price after the discount. The caller trusted the name and subtracted again, so a 450-cent latte costs 45. A name that lies is worse than no name at all.',
    },
    {
      kind: 'single',
      id: 'nam-q2',
      prompt: 'A field holds the number of drinks in an order. Which declaration names it best?',
      options: [
        { text: '`private int drinkCount;`', correct: true, why: 'It says what is counted, in the café’s own words.' },
        { text: '`private int n;`', correct: false, why: 'A single letter sends every reader looking for a comment or for the places it is used.' },
        { text: '`private int drinkCountInt;`', correct: false, why: 'Encoding the type adds letters, and the name lies if the type ever changes.' },
        { text: '`private int data;`', correct: false, why: 'Data is a noise word: every field holds data.' },
      ],
    },
    {
      kind: 'multi',
      id: 'nam-q3',
      prompt: 'Which of these names contain a noise word that adds length but no meaning?',
      options: [
        { text: '`OrderManager`', correct: true, why: 'Manager does not say what the class does with orders. Name the job instead, such as `KitchenQueue`.' },
        { text: '`CustomerInfo`', correct: true, why: 'Info adds nothing: every class holds information.' },
        { text: '`theMenu`', correct: true, why: 'The article is noise. `menu` says the same thing with fewer letters.' },
        { text: '`Barista`', correct: false, why: 'A real role in the café, with no filler.' },
        { text: '`paidOrders`', correct: false, why: 'Both words carry meaning: which orders, and in what state.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'nam-q4',
      prompt: 'Click the lines in the old `Till` where a reader has to guess what a name or a number means.',
      file: unitFile(`${U}/pain`, 'Till.java'),
      answerLines: [5, 6, 7, 8, 10],
      why: {
        5: '`ring`, `d`, `q` and `s`: a vague verb and three single letters. The signature should tell a caller what to pass.',
        6: '450 is the latte price in cents, but only the author knows that. Call it `LATTE_PRICE_CENTS`.',
        7: '`s` is the student flag. You have to read the callers to find that out.',
        8: 'This 10 is the student discount, not the stamp rule. Only a name such as `STUDENT_DISCOUNT_PERCENT` tells them apart.',
        10: '`proc` could mean anything. `stampDrinks` says what happens to the card.',
      },
    },
    {
      kind: 'single',
      id: 'nam-q5',
      prompt: 'Which call reads most like a sentence a barista would say?',
      options: [
        { text: '`anasCard.redeemFreeDrink();`', correct: true, why: 'A verb phrase in the café’s words: redeem the free drink on Ana’s card.' },
        { text: '`anasCard.use();`', correct: false, why: 'Use what? The reader has to open the method to find out.' },
        { text: '`LoyaltyUtil.process(anasCard, -1);`', correct: false, why: 'A noise-word class, a vague verb and a magic number hide the intent completely.' },
        { text: '`anasCard.setF(anasCard.getF() - 1);`', correct: false, why: 'The caller does the card’s job, and F explains nothing.' },
      ],
    },
  ],
  takeaways: [
    'A good name says what a thing holds, does or answers, in the café’s own words, so nobody has to read the code to find out.',
    'Use one word per idea everywhere, and drop cryptic abbreviations and noise words such as Manager, Data and Info.',
    'Name every magic number: the constant explains the rule and gives it a single place to change.',
  ],
  deeper: [
    {
      title: 'Java naming conventions',
      blocks: [
        {
          kind: 'prose',
          md: 'Java code follows one set of conventions almost everywhere, so breaking them makes a name harder to read even when the words are good.',
        },
        {
          kind: 'table',
          caption: 'The conventions, with an example of each from this lesson.',
          columns: ['Kind of name', 'Convention', 'Example'],
          rows: [
            ['Class, interface, enum, record', 'UpperCamelCase noun', 'LoyaltyCard'],
            ['Method', 'lowerCamelCase verb phrase', 'stampDrinks'],
            ['Boolean query', 'is, has or can, then the condition', 'hasFreeDrink'],
            ['Field, parameter, local variable', 'lowerCamelCase noun', 'freeDrinks'],
            ['Constant', 'UPPER_SNAKE_CASE', 'STAMPS_PER_FREE_DRINK'],
            ['Package', 'all lowercase, dots between words', 'dailygrind.loyalty'],
          ],
        },
      ],
    },
    {
      title: 'renaming safely',
      blocks: [
        {
          kind: 'prose',
          md: 'In an [[ide|integrated development environment (IDE)]], use the rename [[refactoring]] instead of search and replace: it updates every reference, tests included, and refuses a name that clashes. Then compile and run the tests.',
        },
        {
          kind: 'prose',
          md: 'A public method that other teams call is part of a published application programming interface (API), so a rename breaks their code. Add the new name, mark the old one `@Deprecated` and make it call the new one, and delete it in a later release.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A name cannot make a class [[thread-safe]], so say it in the Javadoc: "This class is not thread-safe" is a one-line promise that callers rely on. The JDK sets the example: `ConcurrentHashMap` says in its name what `HashMap` does not promise, and `Collections.synchronizedList` says what kind of list it returns.',
        },
      ],
    },
    {
      title: 'modern Java: records and var',
      blocks: [
        {
          kind: 'prose',
          md: 'In a [[record]], the component names become the accessor names: `record Sale(String customerName, long paidCents)` gives you `customerName()` and `paidCents()`, so naming a component names part of the class’s public face. With `var` (Java 10), the type disappears from the line and the variable name carries more of the meaning: `var card = new LoyaltyCard("Ana")` is clear, while `var x = lookup()` is not.',
        },
        {
          kind: 'prose',
          md: 'The classic forms: before records (Java 16), write a final class with private final fields and accessor methods named the same way. Before `var`, every local variable states its type: `LoyaltyCard card = new LoyaltyCard("Ana");`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What makes a name intention-revealing?', back: 'It says what the thing holds, does or answers, so the reader never has to open its code to find out.' },
    { front: 'What is a magic number?', back: 'A bare literal whose meaning lives in the author’s head. Replace it with a named constant.' },
    { front: 'Name three noise words.', back: 'Manager, Data, Info, Helper, Processor: they make names longer without adding meaning.' },
    { front: 'How should a boolean query be named?', back: 'As a yes-or-no question: `isPaid()`, `hasFreeDrink()`, `canCover(amount)`.' },
    { front: 'When is a one-letter name fine?', back: 'In a tiny scope where its meaning is obvious, such as `i` in a short loop or `e` for a caught exception.' },
    { front: 'Comment or rename?', back: 'If a comment explains what a variable holds, rename the variable and delete the comment. Keep comments for the why.' },
    { front: 'What does "one word per idea" mean?', back: 'Use the same domain word for the same idea in every class: stamp everywhere, never point in one class and punch in another.' },
  ],
  glossaryTerms: [
    'intention-revealing-name',
    'magic-number',
    'noise-word',
    'ubiquitous-language',
    'flag-argument',
    'refactoring',
    'code-smell',
    'ide',
    'record',
    'thread-safe',
    'reflection',
    'design-check',
  ],
  related: ['small-methods', 'code-smells', 'public-api', 'requirements-to-objects', 'refactoring-safely'],
};

export default namingLesson;
