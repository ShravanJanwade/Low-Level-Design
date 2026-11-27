import type { DecisionNode, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-2-4-multiplicity';
const EX = `${U}/example`;

/** Step 1: every multiplicity on three classes from the example. */
const multiplicityDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'drinks', type: 'List<Drink>', isFinal: true },
        { visibility: '-', name: 'customer', type: 'Customer', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'drink: Drink', returns: 'void' },
        { visibility: '+', name: 'remove', params: 'drink: Drink', returns: 'void' },
        { visibility: '+', name: 'customer', params: '', returns: 'Optional<Customer>' },
      ],
    },
    {
      id: 'customer',
      name: 'Customer',
      kind: 'class',
      x: 60,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'favorites', type: 'List<Drink>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'addFavorite', params: 'drink: Drink', returns: 'void' }],
    },
    {
      id: 'drink',
      name: 'Drink',
      kind: 'record',
      x: 34,
      y: 32,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: '', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'r-drinks', from: 'order', to: 'drink', kind: 'association', navigable: true, fromMultiplicity: '*', toMultiplicity: '1..*', label: 'drinks', field: 'drinks' },
    { id: 'r-customer', from: 'order', to: 'customer', kind: 'association', navigable: true, fromMultiplicity: '*', toMultiplicity: '0..1', label: 'customer', field: 'customer' },
    { id: 'r-favorites', from: 'customer', to: 'drink', kind: 'association', navigable: true, toMultiplicity: '*', label: 'favorites', field: 'favorites' },
  ],
};

/** Step 2: the one-way design from the before/after, with an OrderBook for the reverse lookup. */
const oneWayDiagram: UmlDiagram = {
  classes: [
    {
      id: 'book',
      name: 'OrderBook',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'orders', type: 'List<Order>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'place', params: 'drink: String, customer: Customer', returns: 'Order' },
        { visibility: '+', name: 'ordersOf', params: 'customer: Customer', returns: 'List<Order>' },
      ],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 66,
      y: 2,
      fields: [
        { visibility: '-', name: 'drink', type: 'String', isFinal: true },
        { visibility: '-', name: 'customer', type: 'Customer', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'drink', params: '', returns: 'String' },
        { visibility: '+', name: 'customer', params: '', returns: 'Customer' },
      ],
    },
    {
      id: 'customer',
      name: 'Customer',
      kind: 'class',
      x: 66,
      y: 30,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'name', params: '', returns: 'String' }],
    },
  ],
  relations: [
    { id: 'r-orders', from: 'book', to: 'order', kind: 'association', navigable: true, toMultiplicity: '*', label: 'orders', field: 'orders' },
    { id: 'r-customer', from: 'order', to: 'customer', kind: 'association', navigable: true, fromMultiplicity: '*', toMultiplicity: '1', label: 'customer', field: 'customer' },
  ],
};

/** Step 4: a two-way link with one owning side. */
const twoWayDiagram: UmlDiagram = {
  classes: [
    {
      id: 'customer',
      name: 'Customer',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'card', type: 'LoyaltyCard' },
      ],
      methods: [
        { visibility: '+', name: 'issueCard', params: '', returns: 'LoyaltyCard' },
        { visibility: '+', name: 'card', params: '', returns: 'Optional<LoyaltyCard>' },
      ],
    },
    {
      id: 'card',
      name: 'LoyaltyCard',
      kind: 'class',
      x: 54,
      y: 2,
      fields: [
        { visibility: '-', name: 'owner', type: 'Customer', isFinal: true },
        { visibility: '-', name: 'stamps', type: 'int' },
      ],
      methods: [
        { visibility: '~', name: 'LoyaltyCard', params: 'owner: Customer', returns: '' },
        { visibility: '+', name: 'owner', params: '', returns: 'Customer' },
        { visibility: '+', name: 'stamp', params: '', returns: 'void' },
      ],
    },
  ],
  relations: [{ id: 'r-card', from: 'customer', to: 'card', kind: 'association', fromMultiplicity: '1', toMultiplicity: '0..1', label: 'card', field: 'card', reverseField: 'owner' }],
};

/** Step 3: moving an order in the two-way design takes three calls. */
export const twoWayMoveSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'latte', label: 'latte: Order' },
    { id: 'ana', label: 'ana: Customer' },
    { id: 'ben', label: 'ben: Customer' },
  ],
  messages: [
    { from: 'till', to: 'ana', label: 'removeOrder(latte)', kind: 'sync', caption: "Moving Ben's latte in the two-way design takes three calls. First, take it off Ana's list." },
    { from: 'ana', to: 'till', label: '', kind: 'return', caption: "Ana's list no longer has the latte, but the order still says Ana." },
    { from: 'till', to: 'latte', label: 'setCustomer(ben)', kind: 'sync', caption: 'Second, point the order at Ben.' },
    { from: 'latte', to: 'till', label: '', kind: 'return', caption: "The order says Ben, but Ben's list does not include it yet. For this moment the two sides disagree." },
    { from: 'till', to: 'ben', label: 'addOrder(latte)', kind: 'sync', caption: "Third, add the latte to Ben's list." },
    {
      from: 'ben',
      to: 'till',
      label: '',
      kind: 'return',
      caption: 'Only now do both sides agree. Skip any one of the three calls and they never will, with no error. In the one-way design the whole move is latte.moveTo(ben).',
    },
  ],
};

/** Step 5: which side should hold the reference? */
const directionTree: DecisionNode = {
  id: 'a-to-b',
  question: 'Does code need to get from A to B, for example to show B or to call it?',
  options: [
    {
      label: 'No',
      next: { id: 'no-field', recommendation: 'No field at all', reason: 'If nothing travels from A to B, a field only adds coupling. Pass B as a parameter to the one method that needs it.' },
    },
    {
      label: 'Yes',
      next: {
        id: 'b-to-a',
        question: 'Does code also need to get from B back to A?',
        options: [
          { label: 'No', next: { id: 'one-way', recommendation: 'One-way: a field in A only', reason: 'One field, one place to update, and B stays free of A. This is the default.' } },
          {
            label: 'Now and then',
            next: {
              id: 'query',
              recommendation: 'Keep it one-way and find the A objects with a query',
              reason: 'A repository that sees every A can answer "which orders are Ana\'s?" with no second field to keep in step.',
            },
          },
          {
            label: 'All the time',
            next: {
              id: 'two-way',
              recommendation: 'Two-way, with one owning side',
              reason: "Give both classes a field, but let one class's methods update both ends, so the two references can never disagree.",
            },
          },
        ],
      },
    },
  ],
};

/** The UML builder drill: the same model the exercise asks for in Java. */
const builderTarget: UmlDiagram = {
  classes: [
    { id: 'order', name: 'Order', kind: 'class', x: 2, y: 2, fields: [], methods: [] },
    { id: 'drink', name: 'Drink', kind: 'record', x: 40, y: 2, fields: [], methods: [] },
    { id: 'table', name: 'Table', kind: 'class', x: 2, y: 20, fields: [], methods: [] },
    { id: 'barista', name: 'Barista', kind: 'class', x: 40, y: 38, fields: [], methods: [] },
    { id: 'station', name: 'Station', kind: 'class', x: 2, y: 38, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-order-drink', from: 'order', to: 'drink', kind: 'association', navigable: true, fromMultiplicity: '*', toMultiplicity: '1' },
    { id: 'r-order-table', from: 'order', to: 'table', kind: 'association', navigable: true, fromMultiplicity: '*', toMultiplicity: '0..1' },
    { id: 'r-station-barista', from: 'station', to: 'barista', kind: 'association', fromMultiplicity: '0..1', toMultiplicity: '0..1' },
  ],
};

const ORDERS_ORDER = ['Customer.java', 'Order.java', 'Till.java', 'OrderBook.java', 'LoyaltyCard.java', 'Drink.java', 'Main.java', 'TillTest.java', 'OrderBookTest.java', 'MoveOrderTest.java'];

const before = unitFiles(`${U}/before`, { order: ORDERS_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: ORDERS_ORDER });
const after = unitFiles(`${U}/after`, { order: ORDERS_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: ORDERS_ORDER });

export const multiplicityLesson: StandardLesson = {
  id: 'multiplicity',
  module: 'm2',
  order: 4,
  number: '2.4',
  title: 'Multiplicity and navigability',
  idea: 'The numbers at each end of a link say how many objects take part, the arrowhead says which side can reach the other, and every extra direction is one more reference to keep in step.',
  minutes: 13,
  prerequisites: ['relationships', 'collections'],
  outcomes: [
    'Read and write the multiplicities 1, 0..1, * and 1..*, and turn each into the right Java shape.',
    'Decide which class holds each reference, making links one-way unless both directions are needed.',
    'Keep a two-way link consistent by giving it one owning side.',
  ],
  analogy: {
    title: 'One-way and two-way streets',
    body: 'A one-way street is easy to manage: one direction, one set of signs, and nobody meets head-on. A two-way street lets you drive back, but now there are two lanes to paint, two sets of lights to time, and junctions where the two flows must agree. Cities make a street two-way only when traffic really needs both directions.',
  },
  pain: {
    story:
      "Daily Grind's till links each order to its customer in both directions: the order knows Ana, and Ana keeps a list of her orders. `Till.placeOrder` has to make both links, every time. It works, and the history screen reads `ana.orders()` directly. Nothing has gone wrong yet, because nothing has ever had to change a link.",
    code: unitFiles(`${U}/pain`, { order: ORDERS_ORDER }),
    changeRequest: '"Baristas sometimes pick the wrong name at the till. Let staff move an order to the right customer."',
    hurts: [
      "Moving an order takes three edits in three places: take it off the old customer's list, point the order at the new customer, and add it to the new customer's list.",
      '`Order.customer` is final and `Customer` cannot remove an order, so `Order`, `Customer` and `Till` all have to change.',
      "Forget any one of the three steps and the two sides disagree: Ben's latte still shows in Ana's history, and nothing fails loudly.",
    ],
  },
  steps: [
    {
      title: 'Count the objects at each end',
      md: '[[multiplicity|Multiplicity]] is the number at the end of a line in a Unified Modeling Language (UML) class diagram: how many objects sit at that end for one object at the other. `1` means exactly one, `0..1` zero or one, `*` zero or more, and `1..*` one or more. Read it from the far end: one order has `1..*` drinks, so `1..*` sits next to `Drink`. In Java, each number becomes a shape: a required field, an optional one, a list, or a list that may never be empty.',
      diagram: {
        kind: 'umlCode',
        title: 'Order, Customer and Drink with their multiplicities',
        diagram: multiplicityDiagram,
        files: unitFiles(EX, { only: ['Order.java', 'Customer.java', 'Drink.java'] }),
        caption: 'Hover a line to find its field. The 1..* end is a list that can never be emptied, and the 0..1 end comes back as an Optional.',
      },
    },
    {
      title: 'Navigability: one-way streets',
      md: "An arrowhead shows [[navigability]]: which side can reach the other. A one-way street lets traffic flow in one direction only, and a [[unidirectional association|one-way association]] does the same: `Order` holds a `Customer`, and `Customer` holds nothing back. To list Ana's orders, ask the `OrderBook`, which sees every order. One-way links are the default because there is only one reference to keep right.",
      diagram: {
        kind: 'umlCode',
        title: 'A one-way link from Order to Customer',
        diagram: oneWayDiagram,
        files: unitFiles(`${U}/after`, { only: ['OrderBook.java', 'Order.java', 'Customer.java'] }),
        caption: "Customer has no orders field. OrderBook.ordersOf answers the reverse question by asking every order.",
      },
    },
    {
      title: 'What a two-way street costs',
      md: 'A [[bidirectional association|two-way association]] lets each side reach the other, so every change to the link has to happen on both sides. Step through moving an order in the two-way design. It takes three calls in a fixed order, and between them the two sides disagree.',
      diagram: { kind: 'sequence', spec: twoWayMoveSequence, caption: 'Three calls to move one order, and a moment where the data is wrong.', title: 'Sequence of moving an order in a two-way design' },
    },
    {
      title: 'If you need both directions, give the link one owner',
      md: "Sometimes both directions earn their keep: the till looks up Ana's card to stamp it, and a scanned card must show its owner. Then pick an [[owning side]]: one class whose methods update both ends. Here `Customer.issueCard()` creates the card with itself as the owner, and the card's constructor is package-private, so no other code can build a mismatched pair.",
      diagram: {
        kind: 'umlCode',
        title: 'Customer and LoyaltyCard, linked both ways',
        diagram: twoWayDiagram,
        files: unitFiles(EX, { only: ['Customer.java', 'LoyaltyCard.java'] }),
        caption: 'No arrowheads: each side can reach the other. Only issueCard creates the link, so the two ends always agree.',
      },
    },
    {
      title: 'Decide which side holds the reference',
      md: 'Before writing a field, ask which way the code actually travels. Answer the questions for each link in your design. Most links end up one-way.',
      diagram: { kind: 'decision', title: 'Which side holds the reference?', tree: directionTree, caption: 'Start from one link, A to B, and follow the questions.' },
    },
  ],
  example: {
    intro: 'Four classes and a driver, with every multiplicity from the diagram and one two-way link that keeps itself consistent. Turn on line notes to see how each number becomes Java.',
    files: unitFiles(EX, { order: ['Order.java', 'Customer.java', 'LoyaltyCard.java', 'Drink.java', 'Main.java'] }),
    mainClass: 'dailygrind.orders.Main',
    lineNotes: {
      'dailygrind/orders/Order.java:10': '1..*: a list that starts with one drink and can never become empty.',
      'dailygrind/orders/Order.java:11': '0..1: a field that may be null. It stays private; callers get an Optional instead.',
      'dailygrind/orders/Order.java:13': 'The only constructor is private and needs a first drink, so no order can start empty.',
      'dailygrind/orders/Order.java:23': 'A walk-in order passes null for the 0..1 end. Only this class ever sees that null.',
      'dailygrind/orders/Order.java:31': 'The lower bound: removing the last drink would break 1..*, so it is refused.',
      'dailygrind/orders/Order.java:42': 'Optional puts "zero or one" into the return type, so callers must handle the empty case.',
      'dailygrind/orders/Customer.java:11': '*: a plain list. Zero favorites is fine, and so are twenty.',
      'dailygrind/orders/Customer.java:12': 'One end of the two-way link with LoyaltyCard. Customer is the owning side: only issueCard sets it.',
      'dailygrind/orders/Customer.java:34': 'One line makes both ends: the card gets this customer as its owner, and the customer stores the card.',
      'dailygrind/orders/LoyaltyCard.java:5': 'The other end of the link: exactly one owner, final, set once.',
      'dailygrind/orders/LoyaltyCard.java:8': 'Package-private: code outside the package cannot create a card for the wrong customer.',
      'dailygrind/orders/Drink.java:6': 'Drink has no list of orders. Nothing travels from a drink to its orders, so that link stays one-way.',
      'dailygrind/orders/Main.java:11': 'The customer issues the card, so both ends are linked by one call.',
      'dailygrind/orders/Main.java:21': 'The walk-in order has one drink left, so removing it is refused.',
      'dailygrind/orders/Main.java:28': 'map and orElse handle the 0..1 end without a null check.',
    },
    output: unitOutput(EX),
    notes: [
      {
        tone: 'javaNote',
        md: '`Drink` is a [[record]], standard since Java 16, and `Optional` arrived in Java 8. Go deeper shows `Drink` in its classic form.',
      },
    ],
  },
  beforeAfter: {
    intro: 'Here is the order and customer link written both ways: two-way, kept in step by `Till`, and one-way, with an `OrderBook` that answers "which orders are Ana\'s?". Then apply the same change request to each.',
    changeRequest: '"Let staff move an order to another customer."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, moving an order edits `Customer.java` (a new `removeOrder`), `Order.java` (a setter) and `Till.java` (three calls in the right order). After, it edits only `Order.java`, adding `moveTo`, because no list elsewhere has to follow the order. Both versions add the same kind of `MoveOrderTest.java`.',
  },
  exerciseId: 'multiplicity-which-side',
  visualizerIds: [],
  tryIt:
    "Daily Grind's kitchen screen, ticket printer, rota and barista app each need to travel from one object to another. First draw the links in the builder below, choosing direction and multiplicity. Then decide in Java which class holds each reference, and keep the one two-way link consistent; design checks look for each field with [[reflection]].",
  tryItBlocks: [
    {
      kind: 'umlBuilder',
      task: {
        id: 'multiplicity-builder-stations',
        title: 'Orders, tables and stations',
        prompt:
          "Drag the classes onto the canvas and connect them; Drink is a record and the rest are classes. For each link, choose the kind, the direction (one-way or two-way) and the numbers at both ends.\n\n- Every order is for exactly one drink. The kitchen screen shows the drink; nobody asks a drink for its orders.\n- An order may be for a table, and takeaway orders have none. The ticket shows the table number; nobody asks a table for its orders.\n- A barista works at zero or one station, and a station has zero or one barista. The rota shows each station's barista, and the barista app shows each barista's station.",
        palette: ['Order', 'Drink', 'Table', 'Barista', 'Station'],
        target: builderTarget,
        hints: {
          'r-order-drink': 'The latte exists on the menu whether or not anyone orders it, so use a plain association from Order to Drink, not composition. Put 1 at the Drink end.',
          'r-order-table': 'An order is not a kind of table. Draw a plain association from Order to Table with 0..1 at the Table end, because takeaway orders have none.',
          'r-station-barista': 'Neither owns the other, and neither is a kind of the other. Draw one association with 0..1 at both ends and no arrowheads, because both directions are used.',
        },
        checkMembers: false,
        checkMultiplicity: true,
      },
    },
  ],
  whenToUse: {
    useWhen: [
      'Make a link two-way when code travels both ways all the time, such as a rota that shows each station and an app that shows each barista.',
      'Use 1..* when an empty collection would be a broken object, such as an order with no drinks.',
      'Use 0..1 with an `Optional` getter when absence is a normal case, such as a walk-in order with no name.',
    ],
    avoidWhen: [
      'Avoid a two-way link when the reverse direction is needed only now and then; a query is enough.',
      'Avoid 1..* when the business allows empty, such as a new customer with no favorites yet.',
      'Avoid a back reference just so a part can reach its whole once; pass the whole as a parameter instead.',
    ],
    costs: [
      'A two-way link needs an owning side, methods that update both ends, and tests for every way the link can change.',
      'Two-way links make the two classes depend on each other, which complicates testing, printing and saving them.',
      'Lower bounds such as 1..* need guard code in the constructor and in every removal.',
    ],
    alternatives: [
      'A one-way link plus a [[repository]] query, such as `ordersOf(customer)`.',
      'An index inside the repository, such as a `Map<Customer, List<Order>>`, when that query runs often.',
      'A parameter instead of a field, when only one method needs the other object.',
    ],
    comparison: {
      caption: 'Each multiplicity and the Java shape that enforces it.',
      columns: ['Multiplicity', 'Means', 'Java shape'],
      rows: [
        ['1', 'Exactly one', 'A final field set in the constructor, checked with requireNonNull'],
        ['0..1', 'Zero or one', 'A private field that may be null, and a getter that returns Optional'],
        ['*', 'Zero or more', 'A collection field that may be empty'],
        ['1..*', 'One or more', 'A collection that starts with one element and refuses to become empty'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`java.util.LinkedList` nodes',
      explanation:
        'In the Java Development Kit (JDK), each private node of a `LinkedList` links two ways, with `next` and `prev`. Only the list itself changes those links, in methods such as `linkLast` and `unlink`, and each method updates both directions in one place.',
    },
    {
      api: '`org.w3c.dom.Node.appendChild`',
      explanation: 'A node in the Document Object Model (DOM) knows its children and its parent. `appendChild` first removes the child from its old parent, if it has one, so the two-way parent link never disagrees.',
    },
    {
      api: '`Stream.findFirst()`',
      explanation: 'It returns an `Optional`: a stream has zero or one first element, and the return type says so instead of returning null.',
    },
  ],
  interview: {
    whenToMention:
      'Whenever you draw an association, say the numbers at both ends out loud and say which way the arrow points. Interviewers listen for one-way links by default, and for a reason whenever you choose two-way.',
    sayItLikeThis: [
      "Each order belongs to one customer, and a customer has many orders. The link is one-way, from `Order` to `Customer`; to list a customer's orders I'll ask the `OrderBook`.",
      'An order must have at least one drink, so that end is 1..*: the constructor takes the first drink, and `remove` refuses to empty the list.',
      'Station and barista need each other all the time, so that link is two-way. `Station.assign` is the only method that changes it, and it updates both ends.',
    ],
    followUps: [
      {
        q: 'Why not make every link two-way? It is more convenient.',
        a: 'Each extra direction is another field to keep in step, another chance for the two sides to disagree, and a dependency cycle between the classes. I add the second direction only when code needs it often, and then I give the link one owning side.',
      },
      {
        q: 'With one-way links, how do you find all the orders for a customer?',
        a: 'I ask a class that sees every order, such as an `OrderBook` or a repository, to filter by customer. If that gets slow, the repository can keep a `Map<Customer, List<Order>>` index, which still leaves `Customer` free of orders.',
      },
      {
        q: 'How do you enforce 1..* in Java?',
        a: 'Require the first element in the constructor or factory method, and refuse any removal that would empty the collection. The rule lives in the class that owns the collection, so no caller can break it.',
      },
    ],
    redFlags: [
      'Two-way links everywhere, kept in step by whichever caller happens to change them.',
      'Exposing a live collection, so outside code can break a 1..* rule.',
      'Returning null for a 0..1 end without saying so in the type.',
      'Not being able to say what * or 0..1 means on a diagram you drew.',
    ],
  },
  mistakes: [
    'Making a link two-way "just in case". Every direction you add is code to keep consistent forever.',
    'Updating one side of a two-way link and forgetting the other, so the customer and the order disagree.',
    'Modeling 1..* with a plain list that can become empty. Guard the lower bound in the constructor and in every removal.',
    'Writing the multiplicity at the wrong end. "An order has 1..* drinks" puts 1..* next to `Drink`, at the far end.',
    'Storing an `Optional` in a field. Keep the field private and nullable, and return `Optional` from the getter.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'mul-q1',
      prompt: "The order adds itself to its customer in the constructor. Then the code changes the order's customer field directly. What does this print?",
      snippetId: 'multiplicity-two-way-drift',
      distractors: ['Ben\n0 1', 'Ana\n1 0', 'Ben\n1 1'],
      distractorWhy: [
        'Nothing moved the order between the two lists. The field write changed one side of the link only.',
        'The assignment really does change `latte.customer`, so the first line prints Ben.',
        "Ben's list never received the order; only the constructor adds to a list, and it ran with Ana.",
      ],
      why: "The order now says Ben, but Ana's list still holds it and Ben's list is empty. A two-way link changed on one side only drifts apart, silently.",
    },
    {
      kind: 'single',
      id: 'mul-q2',
      prompt: 'The diagram puts `0..1` at the `Customer` end of the line from `Order`. Which getter fits best?',
      options: [
        { text: '`Optional<Customer> customer()`', correct: true, why: 'Zero or one, said in the type, so callers have to handle the empty case.' },
        { text: '`Customer customer()`, which never returns null', correct: false, why: 'That promises exactly one, which is the multiplicity 1, not 0..1.' },
        { text: '`List<Customer> customers()`', correct: false, why: 'A list allows any number of customers, which is *.' },
        { text: '`Customer customer()`, which quietly returns null when there is none', correct: false, why: 'It works, but nothing in the type warns callers, so someone will forget the null check.' },
      ],
    },
    {
      kind: 'single',
      id: 'mul-q3',
      prompt: 'Where does "an order has one or more drinks" put the `1..*`?',
      options: [
        { text: 'Next to `Drink`, the far end from `Order`', correct: true, why: 'A multiplicity counts the objects at the end where it is written: drinks per order.' },
        { text: 'Next to `Order`', correct: false, why: 'That end counts orders per drink, which is * here.' },
        { text: 'In the middle of the line', correct: false, why: 'The middle holds the name of the link, not a count.' },
        { text: 'At both ends', correct: false, why: 'Each end has its own count. A drink can appear in any number of orders, so the Order end gets *.' },
      ],
    },
    {
      kind: 'multi',
      id: 'mul-q4',
      prompt: 'Which of these are real costs of making the `Order`–`Customer` link two-way?',
      options: [
        { text: 'Every change to the link needs two updates that must stay in step.', correct: true, why: 'Both references describe one fact, so both must change together.' },
        { text: '`Order` and `Customer` now depend on each other, a dependency cycle.', correct: true, why: 'Neither class can be compiled, tested or reused without the other.' },
        { text: '`toString` or `equals` that follow both fields can recurse until the stack overflows.', correct: true, why: 'Printing an order prints its customer, which prints its orders, which print their customer, and so on.' },
        { text: 'Java does not allow two classes to reference each other.', correct: false, why: 'Java allows it. The cost is consistency and coupling, not compilation.' },
      ],
    },
    {
      kind: 'single',
      id: 'mul-q5',
      prompt: 'An open arrowhead points from `Order` to `Customer`, with nothing at the `Order` end. What does that promise about the Java?',
      options: [
        { text: '`Order` has a `Customer` field, and `Customer` has no field for orders.', correct: true, why: 'The arrowhead shows navigability: the class at the tail holds the reference.' },
        { text: '`Customer` keeps a list of orders, and `Order` knows nothing.', correct: false, why: 'That would point the arrow the other way, from Customer to Order.' },
        { text: 'Both classes reference each other.', correct: false, why: 'A lone arrowhead singles out one direction. A two-way link would not.' },
        { text: '`Order` extends `Customer`.', correct: false, why: 'Inheritance uses a hollow triangle, not an open arrowhead.' },
      ],
    },
  ],
  takeaways: [
    'Multiplicity counts the objects at the far end: 1 is a required field, 0..1 an Optional getter, * a collection, and 1..* a collection that is never empty.',
    'Make links one-way by default, and answer the reverse question with a query.',
    'When a link must be two-way, give it one owning side that updates both ends.',
  ],
  deeper: [
    {
      title: 'the classic form of Drink',
      blocks: [
        {
          kind: 'prose',
          md: '`Drink` is a [[record]], which arrived in Java 16. On Java 8 to 15, write it as a final class with private final fields, a constructor, accessors, and `equals`, `hashCode` and `toString` built from the same two fields.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`), runnable: false, caption: 'Drink as a classic final class.' },
      ],
    },
    {
      title: 'modern Java for each multiplicity',
      blocks: [
        {
          kind: 'prose',
          md: 'Java 17 gives each multiplicity a natural shape: a record component checked in a compact constructor for `1`, an `Optional` return type for `0..1`, `List.copyOf` when you hand out a `*` end, and a constructor that takes the first element for `1..*`. Keep `Optional` out of fields and parameters, because it was designed as a return type.',
        },
      ],
    },
    {
      title: 'thread safety of two-way links',
      blocks: [
        {
          kind: 'prose',
          md: 'Changing a two-way link writes two objects. Another thread can look between the two writes and see a station that names a barista who names a different station. Guard both ends with one lock held by the owning side, or keep the link one-way so that a move is a single write.',
        },
      ],
    },
    {
      title: 'variations: ordered, unique and keyed ends',
      blocks: [
        {
          kind: 'prose',
          md: 'By default, UML reads a `*` end as a set: no duplicates and no order. Mark it `{ordered}` when order matters and `{nonunique}` when duplicates are allowed; a list of drinks with two lattes is both. When a link is looked up by a key, such as a table number, UML adds a qualifier, which in Java usually becomes a `Map<Integer, Table>`.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What do 1, 0..1, * and 1..* mean?', back: 'Exactly one, zero or one, zero or more, and one or more objects at that end of the link.' },
    { front: 'How does 0..1 look in Java?', back: 'A private field that may be null, exposed through a getter that returns Optional.' },
    { front: 'How do you enforce 1..* in Java?', back: 'Take the first element in the constructor and refuse any removal that would empty the collection.' },
    { front: 'What does an open arrowhead on an association mean?', back: 'Navigability: the class at the tail holds a reference to the class at the head. Without it, the link is two-way or undecided.' },
    { front: 'What does a two-way link cost?', back: 'Two references to keep in step, a dependency cycle between the classes, and code such as toString that can recurse forever.' },
    { front: 'How do you keep a two-way link consistent?', back: "Give it one owning side whose methods update both ends, and keep the other side's setter package-private." },
    { front: 'With a one-way link, how do you travel the other way?', back: 'Ask a class that sees every object, such as a repository, for example ordersOf(customer).' },
  ],
  glossaryTerms: [
    'multiplicity',
    'navigability',
    'unidirectional-association',
    'bidirectional-association',
    'owning-side',
    'association',
    'optional',
    'repository',
    'record',
    'reflection',
    'uml',
  ],
  related: ['relationships', 'uml-class-diagrams', 'repositories', 'tell-dont-ask', 'entities-value-objects'],
};

export default multiplicityLesson;
