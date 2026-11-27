import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-3-9-encapsulate-what-varies';

const ORDER = [
  'OrderChannel.java',
  'ForHere.java',
  'ToGo.java',
  'Delivery.java',
  'Catering.java',
  'Order.java',
  'Checkout.java',
  'BaristaTicket.java',
  'ChannelTest.java',
  'CateringTest.java',
  'Main.java',
];

const feeCents = { visibility: '+' as const, name: 'feeCents', params: 'drinks: int', returns: 'long' };
const packaging = { visibility: '+' as const, name: 'packaging', params: '', returns: 'String' };

/** The improved design, built up in two stages: the mount and its lenses, then the stable code. */
const channelDiagram: UmlDiagram = {
  classes: [
    {
      id: 'checkout',
      name: 'Checkout',
      kind: 'class',
      x: 1,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'totalCents', params: 'order: Order', returns: 'long' }],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 39,
      y: 3,
      fields: [
        { visibility: '-', name: 'drinks', type: 'int', isFinal: true },
        { visibility: '-', name: 'drinksCents', type: 'long', isFinal: true },
        { visibility: '-', name: 'channel', type: 'OrderChannel', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'ticket',
      name: 'BaristaTicket',
      kind: 'class',
      x: 70,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'print', params: 'order: Order', returns: 'String' }],
    },
    {
      id: 'channel',
      name: 'OrderChannel',
      kind: 'interface',
      x: 37,
      y: 18,
      fields: [],
      methods: [
        { ...feeCents, isAbstract: true },
        { ...packaging, isAbstract: true },
      ],
    },
    {
      id: 'forHere',
      name: 'ForHere',
      kind: 'class',
      x: 1,
      y: 34,
      fields: [],
      methods: [feeCents, packaging],
    },
    {
      id: 'toGo',
      name: 'ToGo',
      kind: 'class',
      x: 36,
      y: 34,
      fields: [{ visibility: '-', name: 'CUP_FEE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [feeCents, packaging],
    },
    {
      id: 'delivery',
      name: 'Delivery',
      kind: 'class',
      x: 71,
      y: 34,
      fields: [{ visibility: '-', name: 'DELIVERY_FEE_CENTS', type: 'long', isStatic: true, isFinal: true }],
      methods: [feeCents, packaging],
    },
  ],
  relations: [
    { id: 'r-forhere', from: 'forHere', to: 'channel', kind: 'realization' },
    { id: 'r-togo', from: 'toGo', to: 'channel', kind: 'realization' },
    { id: 'r-delivery', from: 'delivery', to: 'channel', kind: 'realization' },
    { id: 'r-order-channel', from: 'order', to: 'channel', kind: 'association', navigable: true, label: 'channel', toMultiplicity: '1' },
    { id: 'r-checkout-order', from: 'checkout', to: 'order', kind: 'dependency' },
    { id: 'r-ticket-order', from: 'ticket', to: 'order', kind: 'dependency' },
    { id: 'r-checkout-channel', from: 'checkout', to: 'channel', kind: 'dependency', label: 'feeCents()' },
    { id: 'r-ticket-channel', from: 'ticket', to: 'channel', kind: 'dependency', label: 'packaging()', fromSide: 'bottom', toSide: 'right' },
  ],
  stages: [
    {
      caption: 'The mount and the lenses: one interface for what varies, one class per channel.',
      add: ['channel', 'forHere', 'toGo', 'delivery', 'r-forhere', 'r-togo', 'r-delivery'],
      focus: ['channel'],
    },
    {
      caption: 'The stable code attaches to the mount and never names a concrete channel.',
      add: ['checkout', 'order', 'ticket', 'r-order-channel', 'r-checkout-order', 'r-ticket-order', 'r-checkout-channel', 'r-ticket-channel'],
      focus: ['checkout', 'ticket'],
    },
  ],
};

const orderSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'Main' },
    { id: 'checkout', label: 'checkout: Checkout' },
    { id: 'order', label: 'order: Order' },
    { id: 'toGo', label: 'toGo: ToGo' },
  ],
  messages: [
    { from: 'main', to: 'checkout', label: 'totalCents(order)', kind: 'sync', caption: 'Main asks for the total of a two-drink to-go order. Checkout has no idea which channel it is.' },
    { from: 'checkout', to: 'order', label: 'drinksCents()', kind: 'sync', caption: 'First the stable part: what the drinks cost.' },
    { from: 'order', to: 'checkout', label: '900', kind: 'return', caption: 'Order is a record, a plain data carrier, so reading its values is fine.' },
    { from: 'checkout', to: 'order', label: 'channel()', kind: 'sync', caption: 'Then Checkout asks for the channel. All it knows is that it gets an OrderChannel.' },
    { from: 'order', to: 'checkout', label: 'toGo', kind: 'return', caption: 'The object behind it happens to be a ToGo. Checkout never asks which class it is.' },
    { from: 'checkout', to: 'toGo', label: 'feeCents(2)', kind: 'sync', caption: 'One call through the interface. Dynamic dispatch runs the code of whichever channel the order holds.' },
    { from: 'toGo', to: 'checkout', label: '50', kind: 'return', caption: 'Two paper cups at 25 cents each. Only ToGo knows that number.' },
    { from: 'checkout', to: 'main', label: '950', kind: 'return', caption: 'Drinks plus fee. A delivery order sends the same messages and gets a different fee back.' },
  ],
};

const homeTree: DecisionNode = {
  id: 'changes',
  question: 'Has it changed, or is a change coming?',
  options: [
    {
      label: 'Not really',
      next: {
        id: 'inline',
        recommendation: 'Leave it inline',
        reason: 'A boundary around something that never varies is a layer every reader pays for. Wait for evidence; plain code is still easy to change.',
      },
    },
    {
      label: 'Yes',
      next: {
        id: 'versions',
        question: 'Are there several versions at the same time?',
        options: [
          {
            label: 'One rule',
            next: {
              id: 'one-home',
              recommendation: 'Give the rule one home',
              reason: 'A rule that changes over time, such as how many stamps earn a free drink, needs one method or class, so each change edits one place.',
            },
          },
          {
            label: 'Several',
            next: {
              id: 'shape',
              question: 'Do versions differ in behavior or only values?',
              options: [
                {
                  label: 'Only values',
                  next: {
                    id: 'data',
                    recommendation: 'Data: a parameter or a table',
                    reason: 'Two couriers that differ only by fee need one class and two objects, such as new Delivery(299) and new Delivery(349).',
                  },
                },
                {
                  label: 'Behavior, closed set',
                  next: {
                    id: 'enum',
                    recommendation: 'An enum with behavior',
                    reason: 'A small, fixed set, such as order statuses, fits an enum. The compiler sees every case, and a new one edits one file.',
                  },
                },
                {
                  label: 'Behavior, open set',
                  next: {
                    id: 'interface',
                    recommendation: 'An interface, one class per version',
                    reason: 'New versions arrive as new classes, and the code that uses the interface never changes. That is the camera mount.',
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

const before = unitFiles(`${U}/before`, { order: ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDER });
const after = unitFiles(`${U}/after`, { order: ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDER });

export const encapsulateWhatVariesLesson: StandardLesson = {
  id: 'encapsulate-what-varies',
  module: 'm3',
  order: 9,
  number: '3.9',
  title: 'Encapsulate what varies',
  idea: 'Find the parts of your design that change, separate them from the parts that stay the same, and give each one a home behind a stable interface, so the next change lands in one place.',
  minutes: 13,
  prerequisites: ['encapsulation', 'abstract-vs-interface', 'program-to-interface'],
  outcomes: [
    'Find the part of a design that varies from evidence such as the change history, and separate it from the part that stays the same.',
    'Choose a home for what varies: a parameter, an enum, one class, or an interface with a class per variant.',
    'Explain in an interview why a new variant should add code instead of editing the code that uses it.',
  ],
  analogy: {
    title: 'One camera body, many lenses',
    body: 'A camera body holds the parts that never change: the sensor, the shutter, the buttons. The part that changes from shot to shot is the lens, so it comes off. Every lens fits the same mount, and the body never needs to know which one is attached.\n\nIn code, the mount is an interface, the lenses are the variants, and the body is everything that stays the same.',
  },
  pain: {
    story:
      'Daily Grind takes orders three ways: for here, to go and delivery. Each channel has its own fee and its own packaging, and that knowledge is spread over three classes, each with a [[switch-on-type smell|switch on a string code]]. It works, and the tests pass.',
    code: unitFiles(`${U}/pain`, { order: ORDER }),
    changeRequest: '"Add catering orders for offices: a flat 500-cent service fee, and the coffee goes out in thermal carafes."',
    hurts: [
      'Catering edits three files: the list of names in `Order`, the fee in `Checkout` and the packaging in `BaristaTicket`.',
      'Miss one switch and the code still compiles. The order fails later, at the till or at the bar, with "Unknown channel".',
      'A channel is just a string. Run the code: `"TO-GO"` with a hyphen compiles fine and fails only when someone places the order.',
    ],
  },
  steps: [
    {
      title: 'Find what keeps changing',
      md: "Before you draw a single interface, look at the evidence. Here are this year's requests to Daily Grind's order code, and the files each one edited. Every request was about a channel, while adding up drink prices has not changed since launch. The part that keeps changing is the part to isolate.",
      diagram: {
        kind: 'table',
        columns: ['Change request', 'Order', 'Checkout', 'BaristaTicket'],
        rows: [
          ['Add to-go orders with a cup fee', 'edited', 'edited', 'edited'],
          ['Add delivery in a sealed bag', 'edited', 'edited', 'edited'],
          ['Raise the cup fee to 25 cents', '', 'edited', ''],
          ['Serve for-here drinks in mugs', '', '', 'edited'],
        ],
        caption: 'Four requests, all about channels. One concern spread over three files makes every new channel a case of shotgun surgery.',
      },
      callout: {
        tone: 'intuition',
        md: 'Ask two questions of any code you are about to change: what changed here last time, and what will the next request touch? Code that changes for the same reason belongs together. Code that changes for different reasons belongs apart.',
      },
    },
    {
      title: 'Name the concept, then give it a mount',
      md: 'The thing that varies is not a fee or a cup; it is the *channel*, the way the customer orders. [[encapsulate what varies|Encapsulating what varies]] means giving that concept one home behind a stable [[interface]]: `OrderChannel`, with one method per fact that changes. Each channel becomes a small class that [[realization|realizes]] it, like a lens built for the mount.',
      diagram: {
        kind: 'uml',
        diagram: channelDiagram,
        stage: 0,
        caption: 'OrderChannel is the mount. ForHere, ToGo and Delivery are the lenses: each knows its own fee and packaging.',
        title: 'The OrderChannel interface and its channels',
      },
    },
    {
      title: 'Point the stable code at the mount',
      md: '`Checkout` and `BaristaTicket` keep the parts that never change: adding up and printing. They call `feeCents` and `packaging` on whatever channel the order holds, and no line of theirs names `ToGo` or `Delivery`. The channel is now a type, so a typo such as `new ToGO()` fails to compile instead of failing at the till. That also ends the [[primitive obsession]] of string codes.',
      diagram: {
        kind: 'uml',
        diagram: channelDiagram,
        stage: 1,
        caption: 'Checkout and BaristaTicket depend on Order and OrderChannel only. The concrete channels sit below the mount, out of their sight.',
        title: 'The stable code attached to the mount',
      },
    },
    {
      title: 'Watch an order flow',
      md: 'Step through a two-drink to-go order. `Checkout` asks for the channel, gets an `OrderChannel`, and calls `feeCents(2)`. Which code runs depends on the object, not on a switch: that is [[polymorphism]], decided by [[dynamic dispatch]].',
      diagram: { kind: 'sequence', spec: orderSequence, caption: 'Checkout adds up the stable part and asks the channel for the part that varies.', title: 'Sequence of a to-go order at checkout' },
    },
    {
      title: 'Choose the right home',
      md: 'Encapsulating what varies does not always mean an interface. Match the home to the variation: a value that differs needs a parameter, a closed set fits an [[enum]], and an open set of behaviors needs an interface. If nothing has varied yet, the best home is no new home at all.',
      diagram: {
        kind: 'decision',
        tree: homeTree,
        title: 'Which home fits what varies?',
        caption: 'The order channel lands on an interface. Try the questions for courier fees, or for order statuses.',
      },
      callout: {
        tone: 'mistake',
        md: 'An interface with one implementation, added "just in case", is the most common misuse of this principle. You pay for the extra layer now, for a change that may never come. [DRY, KISS and YAGNI](/learn/m3/dry-kiss-yagni) is about exactly that.',
      },
    },
  ],
  example: {
    intro: 'The improved design: one interface for what varies, one small class per channel, and stable code that talks only to the interface. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: ORDER }),
    mainClass: 'dailygrind.channels.Main',
    lineNotes: {
      'dailygrind/channels/OrderChannel.java:4': 'The mount: a stable interface around the part that varies. The rest of the code talks only to this.',
      'dailygrind/channels/OrderChannel.java:6': 'One method per fact that varies by channel. Here, the fee...',
      'dailygrind/channels/OrderChannel.java:9': '...and the packaging. A new fact that varies by channel becomes a new method here.',
      'dailygrind/channels/ToGo.java:4': 'Everything about ordering to go, in one small final class.',
      'dailygrind/channels/ToGo.java:5': 'The cup fee lives in exactly one place. Raising it to 30 cents edits this line and nothing else.',
      'dailygrind/channels/Delivery.java:9': 'Delivery ignores the drink count because its fee is flat. Variants can differ in behavior, not only in numbers.',
      'dailygrind/channels/Order.java:6': 'The channel is a type now, not a string, so the compiler checks it.',
      'dailygrind/channels/Order.java:11': 'No list of channel names to keep in sync: any OrderChannel is welcome.',
      'dailygrind/channels/Checkout.java:6': 'The stable part, adding up, meets the varying part, the fee, in one line. Checkout never asks which channel it has.',
      'dailygrind/channels/BaristaTicket.java:6': 'No switch. The packaging comes from the channel, so a new channel cannot be forgotten here.',
      'dailygrind/channels/Main.java:10': 'The only line that names concrete channels. Swap a lens here and the camera body stays the same.',
      'dailygrind/channels/Main.java:13': 'The same code handles every channel.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are both versions with their tests: the string switches, and the `OrderChannel` interface. Then the same change request lands on each.',
    changeRequest: '"Add catering orders for offices: a flat 500-cent service fee, and the coffee goes out in thermal carafes."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, catering edits `Order`, `Checkout` and `BaristaTicket`, three files that each knew every channel. After, it adds `Catering.java` and its test, and edits no existing file: the stable code never knew which channels exist.',
  },
  exerciseId: 'encapsulate-what-varies-tax-rules',
  visualizerIds: [],
  tryIt:
    "Daily Grind's online shop sells mugs to Germany, the UK and the US, and every country's tax rule is mixed into `Checkout`. Find what varies, give it one home behind `TaxRule`, and add Japan by touching the rules only. Design checks confirm that `Checkout` keeps a rule, not a country code.",
  whenToUse: {
    useWhen: [
      'The same switch or if/else on a type code appears in more than one class.',
      'Recent change requests keep landing in the same few lines while the code around them stays put.',
      'The requirements already list several versions of something: countries, channels, payment types.',
    ],
    avoidWhen: [
      'Nothing has changed and nothing is planned. Plain inline code is easier to read.',
      'The difference is a single value. A parameter or a constant does the job.',
      'The variation is so small that a boundary costs more than the occasional edit.',
    ],
    costs: [
      'More types to name and find: an interface plus a class per variant.',
      'Readers follow one more hop to see what actually runs.',
      'A boundary drawn around the wrong concept is expensive to move later.',
    ],
    alternatives: [
      'A constructor parameter or a configuration table, when only values vary.',
      'An enum with behavior, when the set of variants is small and closed.',
      'A lambda, when each variant is a one-line rule.',
    ],
    comparison: {
      caption: 'Four homes for what varies, and the work a new variant costs in each.',
      columns: ['Home', 'Fits when', 'Adding a variant'],
      rows: [
        ['Inline code', 'Nothing varies yet', 'An edit, if it ever happens'],
        ['Parameter or table', 'Only values differ', 'A new value, no new code'],
        ['Enum with behavior', 'A small, closed set', 'A new constant in one file'],
        ['Interface and classes', 'Behavior differs and the set is open', 'A new class, no edits'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`NumberFormat.getCurrencyInstance(Locale)`',
      explanation: 'How money looks varies by country: `$4.50` in the US, `4,50 €` in France. The Java Development Kit (JDK) hides that behind `Locale`, so your code asks the formatter and never switches on a country.',
    },
    {
      api: '`ZoneId.of("Europe/Paris")`',
      explanation: 'Daylight-saving rules vary by place and change by law. `ZoneId` keeps them inside `ZoneRules`, refreshed with JDK updates, so your code never hard-codes an offset.',
    },
    {
      api: '`Charset` and `StandardCharsets.UTF_8`',
      explanation: 'Text encodings vary. `new String(bytes, StandardCharsets.UTF_8)` hands the variation to a `Charset` object instead of a switch on encoding names.',
    },
  ],
  interview: {
    whenToMention:
      'When the interviewer adds a second version of something, such as a new payment type, vehicle size or country, or says "later we will also support...". Say what varies out loud before you draw the interface, so they hear the reasoning and not only the pattern.',
    sayItLikeThis: [
      'Fees and packaging change per channel while the adding up never does, so I will put the channel behind one interface.',
      'Only the rate differs between these couriers, so a constructor parameter is enough. I do not need a class for each.',
      'I will keep this inline for now. If a second version shows up, it already has an obvious home.',
    ],
    followUps: [
      {
        q: 'Is this just the Strategy pattern?',
        a: 'Strategy is one way to apply it, for an algorithm that varies. The principle is wider: data that varies goes in a table or an enum, creation that varies goes in a factory, and behavior that depends on state goes in the State pattern. Most design patterns are this principle aimed at one kind of change.',
      },
      {
        q: 'How do you know what will vary before it happens?',
        a: 'Mostly you do not, so you look for evidence: requirements that already list variants, the change history, and hints from the interviewer. Encapsulate when the second variant arrives or is clearly coming; until then, keep the code simple so it is easy to change later.',
      },
      {
        q: 'What does encapsulating the wrong thing cost?',
        a: 'An interface that never gets a second implementation, an extra hop for every reader, and a boundary in the wrong place that the next real change has to cut through. That is why you wait for evidence instead of guessing.',
      },
    ],
    redFlags: [
      'The same switch on a type code repeated in several classes.',
      'An interface for every class before any second variant exists.',
      'Adding a variant means editing code that has nothing to do with it.',
      'The code that should stay stable names concrete variant classes.',
    ],
  },
  mistakes: [
    'Isolating things that never vary. An interface with one implementation forever is a layer, not a design.',
    'Encapsulating the variants but leaving one switch behind, often in a receipt or a report, so a new variant still edits old code.',
    'A class per variant when only a number differs. Pass the number in instead.',
    'Drawing the boundary around the wrong concept, such as a `FeeCalculator` and a `CupPicker`, when the real concept that varies is the channel.',
    'Letting the stable code ask which variant it holds, with `instanceof` or a `type()` method, which brings the switch right back.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ewv-q1',
      prompt: 'The to-go cup fee went up to 30 cents, and someone updated `checkoutFee`. What does this print?',
      snippetId: 'encapsulate-what-varies-drift',
      distractors: ['charged 60\nreceipt 60\ncharged 60', 'charged 60\nreceipt 50\ncharged 60', 'charged 50\nreceipt 50\ncharged 0'],
      distractorWhy: [
        'Only checkoutFee was updated. receiptFee still says 25 cents a cup, so the receipt shows 50.',
        '"TO-GO" with a hyphen matches no case, so it falls into default and charges nothing.',
        'checkoutFee now charges 30 cents a cup, so two cups cost 60.',
      ],
      why: 'The same fact lived in two switches and only one was updated, so the charge and the receipt disagree. A mistyped channel name falls silently into default.',
    },
    {
      kind: 'single',
      id: 'ewv-q2',
      prompt: 'Which question best finds the part of a design worth encapsulating?',
      options: [
        { text: 'What changed in the last few requests, and what will the next one touch?', correct: true, why: 'Change history is the best evidence of what varies. The parts that keep changing are the ones to isolate.' },
        { text: 'Which class has the most lines?', correct: false, why: 'Size can hint at too many jobs, but a long class that never changes needs no new boundary.' },
        { text: 'Which code could possibly vary one day?', correct: false, why: 'Almost anything could. Isolating every imaginable change buries the design under interfaces nobody needs.' },
        { text: 'Which methods have the most parameters?', correct: false, why: 'Long parameter lists are a different smell. They say nothing about which part changes.' },
      ],
    },
    {
      kind: 'single',
      id: 'ewv-q3',
      prompt: 'Two couriers differ only in their fee: 299 cents and 349 cents. What is the simplest way to encapsulate that?',
      options: [
        { text: 'One `Delivery` class that takes the fee in its constructor, such as `new Delivery(349)`', correct: true, why: 'Only a value varies, so pass the value in: one class, two objects.' },
        { text: 'A subclass per courier, each overriding `feeCents`', correct: false, why: 'Two classes that differ only by a number add files without adding any behavior.' },
        { text: 'A switch on the courier name in `Checkout`', correct: false, why: 'That puts courier knowledge back into the stable code, the problem you just fixed.' },
        { text: 'A new interface, `CourierFee`, with one class per courier', correct: false, why: 'An interface pays off when behavior differs. Here only a number does.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'ewv-q4',
      prompt: 'In the original `Checkout`, click the three lines that hold knowledge that varies by channel.',
      file: unitFile(`${U}/pain`, 'Checkout.java'),
      answerLines: [7, 8, 9],
      why: {
        7: 'For here means no fee. That fact belongs to the for-here channel, not to checkout.',
        8: 'The to-go cup fee. It changed once already, and any copy of it elsewhere has to change too.',
        9: "The delivery fee, another channel's business living inside Checkout.",
      },
    },
    {
      kind: 'order',
      id: 'ewv-q5',
      prompt: 'Put the steps of encapsulating what varies in order.',
      items: [
        'Look at the change history to see what keeps changing.',
        'Name the concept that varies, such as the order channel.',
        'Give it a stable interface with one method per fact that varies.',
        "Move each variant's knowledge into its own class.",
        'Make the stable code talk only to the interface.',
      ],
      why: 'Find it, name it, draw its boundary, fill the boundary with variants, then point the rest of the code at the boundary.',
    },
  ],
  takeaways: [
    'Find what varies from evidence, such as the change history and the requirements, not from guesses.',
    'Give each thing that varies one home behind a stable interface, so a change edits that home and nothing else.',
    'Match the home to the variation: a value, an enum, a class or an interface, and leave alone what does not vary.',
  ],
  deeper: [
    {
      title: 'where the idea comes from',
      blocks: [
        {
          kind: 'prose',
          md: 'In 1972, David Parnas argued in *On the Criteria To Be Used in Decomposing Systems into Modules* that a system should be split by the decisions likely to change, each hidden inside a module. That is [[information hiding]]. The Gang of Four put it as encapsulating the concept that varies in *Design Patterns* (1994), and *Head First Design Patterns* makes it the first principle in the book.',
        },
      ],
    },
    {
      title: 'what each pattern lets you vary',
      blocks: [
        {
          kind: 'table',
          columns: ['What varies', 'Pattern that isolates it'],
          rows: [
            ['An algorithm', 'Strategy'],
            ['The states of an object', 'State'],
            ['Which subclass gets created', 'Factory Method'],
            ['A family of related objects', 'Abstract Factory'],
            ['The steps of an algorithm', 'Template Method'],
            ["How a collection's elements are walked", 'Iterator'],
            ["An object's responsibilities, without subclassing", 'Decorator'],
            ['The interface to an object', 'Adapter'],
          ],
          caption: 'A few rows from the Gang of Four list of what design patterns let you vary.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "`ForHere`, `ToGo` and `Delivery` hold only constants, so they are [[stateless]]: one instance can serve every order on every thread. If a variant needs state, such as a courier's count of deliveries today, that state needs the same care as any shared mutable data. Keep variants stateless when you can, and pass in what they need as arguments.",
        },
      ],
    },
    {
      title: 'modern Java and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'The pain code uses a [[switch expression]], standard since Java 14, and a [[record]], standard since Java 16. The classic forms are a `switch` statement with `case "TO_GO": fee = 25L * drinks; break;` and a final class with private final fields, a constructor and accessors. With Java 17 you could also make `OrderChannel` a [[sealed type|sealed interface]] that permits exactly three channels: the compiler then knows every case, which suits a closed set but means a new channel edits the interface.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does encapsulate what varies mean?', back: 'Find the parts that change, separate them from the parts that stay the same, and hide each behind a stable boundary.' },
    { front: 'What is the best evidence of what varies?', back: 'The change history and the requirements: code that keeps changing, and variants already listed.' },
    { front: 'Only a value differs between variants. What do you use?', back: 'A parameter, a constant or a table, not a class per variant.' },
    { front: 'Behavior differs and new variants keep coming. What do you use?', back: 'An interface with one class per variant, so a new variant is a new class and nothing else changes.' },
    { front: "What is the camera mount in this lesson's code?", back: 'The `OrderChannel` interface. Checkout and the barista ticket attach to it, and any channel fits.' },
    { front: 'Which smell signals a missed chance to encapsulate what varies?', back: 'The same switch on a type code in several classes, so each new variant edits them all.' },
    { front: 'What does encapsulating something that never varies cost?', back: 'An extra interface and an extra hop for every reader, with no change it ever makes cheaper.' },
  ],
  glossaryTerms: [
    'encapsulate-what-varies',
    'variation-point',
    'information-hiding',
    'encapsulation',
    'interface',
    'realization',
    'polymorphism',
    'dynamic-dispatch',
    'switch-on-type',
    'shotgun-surgery',
    'primitive-obsession',
    'enum',
    'record',
    'switch-expression',
    'sealed-type',
    'stateless',
    'strategy-pattern',
  ],
  related: ['ocp', 'strategy', 'cohesion-coupling', 'dry-kiss-yagni', 'replace-conditionals', 'enums-with-behavior'],
};

export default encapsulateWhatVariesLesson;
