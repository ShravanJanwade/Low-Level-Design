import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'order-matching-engine';
const EXT = `problems/${ID}`;

/** The engine's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'engine',
      name: 'MatchingEngine',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'listener', type: 'TradeListener', isFinal: true },
        { visibility: '-', name: 'books', type: 'ConcurrentMap<String, OrderBook>', isFinal: true },
        { visibility: '-', name: 'closed', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'submit', params: 'symbol, order', returns: 'List<Trade>' },
        { visibility: '+', name: 'cancel', params: 'symbol, orderId', returns: 'boolean' },
        { visibility: '+', name: 'bestBid', params: 'symbol: String', returns: 'OptionalLong' },
        { visibility: '+', name: 'bestAsk', params: 'symbol: String', returns: 'OptionalLong' },
        { visibility: '+', name: 'quantityAt', params: 'symbol, side, price', returns: 'long' },
        { visibility: '+', name: 'close', params: '', returns: 'void' },
      ],
    },
    {
      id: 'listener',
      name: 'TradeListener',
      kind: 'interface',
      x: 70,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'onTrade', params: 'symbol: String, trade: Trade', returns: 'void', isAbstract: true }],
    },
    {
      id: 'book',
      name: 'OrderBook',
      kind: 'class',
      x: 2,
      y: 44,
      fields: [
        { visibility: '-', name: 'bids', type: 'NavigableMap<Long, PriceLevel>', isFinal: true },
        { visibility: '-', name: 'asks', type: 'NavigableMap<Long, PriceLevel>', isFinal: true },
        { visibility: '-', name: 'restingById', type: 'Map<String, RestingOrder>', isFinal: true, since: 1 },
        { visibility: '-', name: 'usedIds', type: 'Set<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'submit', params: 'order: Order', returns: 'List<Trade>' },
        { visibility: '+', name: 'cancel', params: 'orderId: String', returns: 'boolean', since: 1 },
        { visibility: '+', name: 'bestBid', params: '', returns: 'OptionalLong' },
        { visibility: '+', name: 'bestAsk', params: '', returns: 'OptionalLong' },
        { visibility: '+', name: 'quantityAt', params: 'side: Side, price: long', returns: 'long' },
      ],
    },
    {
      id: 'trade',
      name: 'Trade',
      kind: 'record',
      x: 70,
      y: 30,
      fields: [
        { visibility: '-', name: 'buyOrderId', type: 'String', isFinal: true },
        { visibility: '-', name: 'sellOrderId', type: 'String', isFinal: true },
        { visibility: '-', name: 'price', type: 'long', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'long', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'level',
      name: 'PriceLevel',
      kind: 'class',
      x: 2,
      y: 88,
      fields: [
        { visibility: '-', name: 'price', type: 'long', isFinal: true },
        { visibility: '-', name: 'orders', type: 'Map<String, RestingOrder>', isFinal: true },
        { visibility: '-', name: 'totalQuantity', type: 'long' },
      ],
      methods: [
        { visibility: '~', name: 'add', params: 'order: RestingOrder', returns: 'void' },
        { visibility: '~', name: 'oldest', params: '', returns: 'RestingOrder' },
        { visibility: '~', name: 'fillOldest', params: 'quantity: long', returns: 'void' },
        { visibility: '~', name: 'remove', params: 'order: RestingOrder', returns: 'void', since: 1 },
      ],
    },
    {
      id: 'resting',
      name: 'RestingOrder',
      kind: 'class',
      x: 70,
      y: 62,
      fields: [
        { visibility: '-', name: 'order', type: 'Order', isFinal: true },
        { visibility: '-', name: 'remaining', type: 'long' },
      ],
      methods: [
        { visibility: '~', name: 'id', params: '', returns: 'String' },
        { visibility: '~', name: 'side', params: '', returns: 'Side', since: 1 },
        { visibility: '~', name: 'price', params: '', returns: 'long', since: 1 },
        { visibility: '~', name: 'remaining', params: '', returns: 'long' },
        { visibility: '~', name: 'fill', params: 'quantity: long', returns: 'void' },
      ],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 116,
      y: 62,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'side', type: 'Side', isFinal: true },
        { visibility: '-', name: 'type', type: 'OrderType', isFinal: true, since: 1 },
        { visibility: '-', name: 'price', type: 'long', isFinal: true },
        { visibility: '-', name: 'quantity', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'limit', params: 'id, side, price, quantity', returns: 'Order', isStatic: true },
        { visibility: '+', name: 'market', params: 'id, side, quantity', returns: 'Order', isStatic: true, since: 1 },
      ],
    },
    {
      id: 'side',
      name: 'Side',
      kind: 'enum',
      x: 116,
      y: 100,
      constants: ['BUY', 'SELL'],
      fields: [],
      methods: [{ visibility: '+', name: 'opposite', params: '', returns: 'Side' }],
    },
    {
      id: 'type',
      name: 'OrderType',
      kind: 'enum',
      x: 146,
      y: 100,
      constants: ['LIMIT', 'MARKET'],
      fields: [],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-levels', from: 'book', to: 'level', kind: 'composition', label: 'bids, asks', toMultiplicity: '0..*', field: 'bids' },
    { id: 'r-orders', from: 'level', to: 'resting', kind: 'composition', label: 'orders', toMultiplicity: '0..*', field: 'orders', fromSide: 'right', toSide: 'bottom' },
    { id: 'r-order', from: 'resting', to: 'order', kind: 'association', navigable: true, toMultiplicity: '1', field: 'order' },
    { id: 'r-side', from: 'order', to: 'side', kind: 'association', navigable: true, toMultiplicity: '1', field: 'side' },
    { id: 'r-creates', from: 'book', to: 'trade', kind: 'dependency', label: 'creates' },
    { id: 'r-type', from: 'order', to: 'type', kind: 'association', navigable: true, toMultiplicity: '1', field: 'type' },
    { id: 'r-index', from: 'book', to: 'resting', kind: 'association', navigable: true, label: 'restingById', toMultiplicity: '0..*', field: 'restingById' },
    { id: 'r-books', from: 'engine', to: 'book', kind: 'composition', label: 'books', toMultiplicity: '0..*', field: 'books' },
    { id: 'r-listener', from: 'engine', to: 'listener', kind: 'association', navigable: true, label: 'listener', toMultiplicity: '1', field: 'listener' },
    { id: 'r-hears', from: 'listener', to: 'trade', kind: 'dependency', label: 'hears' },
  ],
  stages: [
    {
      caption: 'Part 1: one book. Each side is a TreeMap of price levels, and each level is a queue of resting orders, oldest first.',
      add: ['book', 'level', 'resting', 'order', 'side', 'trade', 'r-levels', 'r-orders', 'r-order', 'r-side', 'r-creates'],
      focus: ['book', 'level'],
    },
    {
      caption: 'Part 2: market orders get an OrderType, and an index from order id to resting order makes cancel cheap.',
      add: ['type', 'r-type', 'r-index'],
      focus: ['book', 'resting'],
    },
    {
      caption: 'Part 3: MatchingEngine keeps one book per symbol, lets one writer at a time change each book, and reports every trade.',
      add: ['engine', 'listener', 'r-books', 'r-listener', 'r-hears'],
      focus: ['engine', 'listener'],
    },
  ],
};

/** One buy crossing the spread, as the final solution runs it. */
const submitSequence: SequenceSpec = {
  participants: [
    { id: 'trader', label: 'trader thread', kind: 'actor' },
    { id: 'engine', label: 'engine: MatchingEngine' },
    { id: 'book', label: 'acme: OrderBook' },
    { id: 'level', label: 'asks at 101.00: PriceLevel' },
    { id: 'listener', label: 'recorder: TradeListener' },
  ],
  messages: [
    {
      from: 'trader',
      to: 'engine',
      label: 'submit("ACME", B2: buy 7 at 101.00)',
      kind: 'sync',
      caption: "A trader thread sends a buy. The engine finds ACME's book, creating it with computeIfAbsent on first use, and takes that book's lock. A second ACME trader now waits here; a ZETA trader does not.",
    },
    {
      from: 'engine',
      to: 'book',
      label: 'submit(B2)',
      kind: 'sync',
      caption: 'Inside the lock, the book compares B2 with its best ask: the first key of the asks TreeMap, 101.00, which B2 accepts.',
    },
    {
      from: 'book',
      to: 'level',
      label: 'oldest()',
      kind: 'sync',
      caption: 'The level hands back its oldest order, S1, which has 10 open. Time priority is simply the order of the queue.',
    },
    {
      from: 'book',
      to: 'level',
      label: 'fillOldest(7)',
      kind: 'sync',
      caption: "The book trades 7 at S1's price, the resting price. S1 keeps 3 open and stays at the front of its queue.",
    },
    { from: 'book', to: 'engine', label: '[B2 buys 7 from S1 at 101.00]', kind: 'return', caption: 'B2 is filled, so nothing rests, and the book returns the one trade.' },
    {
      from: 'engine',
      to: 'listener',
      label: 'onTrade("ACME", trade)',
      kind: 'sync',
      caption: 'Still holding the lock, the engine reports the trade, so no other ACME trade can reach the listener first or at the same time.',
    },
    { from: 'engine', to: 'trader', label: '[trade]', kind: 'return', caption: 'The engine releases the lock and returns the trade. The waiting ACME trader goes next and sees S1 with 3 left.' },
  ],
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: limit orders. Match each new order against the book by best price, then by time, and rest whatever is left.',
    brief: `Build \`OrderBook\` in \`matchingengine.book\`, the [[order-book|order book]] for one instrument. \`Side\`, \`Order\`, \`Trade\` and \`DuplicateOrderException\` are given. Prices are whole [[price-tick|ticks]] in a \`long\`: with a tick of one cent, 101.50 is 10150. The tests call:

- \`List<Trade> submit(Order order)\` with an order from \`Order.limit(id, side, price, quantity)\`. A buy trades with the lowest asks first, as long as their price is at or below its limit, and a sell trades with the highest bids first, at or above its limit. Among orders at the same price, the oldest trades first.
- Each trade happens at the resting order's price, for the smaller of the two open quantities, and a \`Trade\` names the buy order, then the sell order. \`submit\` returns the trades in the order they happened.
- A resting order that is partly filled keeps its place at the front of its price. Whatever is left of the incoming order rests at its limit price, behind the orders already there.
- \`OptionalLong bestBid()\` and \`bestAsk()\` give the highest resting buy price and the lowest resting sell price. \`long quantityAt(Side side, long price)\` adds up the open quantity resting at one price, or 0.
- An order id may be used once per book, even after its order has filled: a repeated id throws \`DuplicateOrderException\` and changes nothing.

For example, with sells of 5 at 101 and 5 at 102 resting, a buy of 8 at 102 trades 5 at 101 and then 3 at 102, leaving 2 at 102.`,
    hints: [
      'Keep each side as a sorted map from price to a price level, and each level as a queue of resting orders in arrival order. The best price is then the first key, and the oldest order at it is the head of its queue.',
      'A `TreeMap` built with `Comparator.reverseOrder()` sorts bids highest first, so `bids.firstKey()` and `asks.firstKey()` are both the best price. A running total in each level makes `quantityAt` one lookup.',
      'Loop while the incoming order has quantity left, the other side is not empty, and its best price is acceptable: fill `min(remaining, oldest.remaining)` at the level\'s price, drop the oldest order once it is done, and drop the level once it is empty. Then rest the remainder with `computeIfAbsent`.',
    ],
    solutionNotes:
      'Each side is a `TreeMap` from price to a `PriceLevel`, with bids sorted highest first, so `firstKey` is the best price on both sides. A level is an `ArrayDeque` of resting orders with their open quantity, plus a running total. Matching is one loop that fills the oldest order at the best acceptable price until the incoming order is done or nothing acceptable is left, which is [[price-time-priority|price-time priority]] in a dozen lines.',
    openFirst: 'matchingengine/book/OrderBook.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: traders also send market orders, which take any price now, and can cancel orders that are still resting.',
    brief: `Two additions, and the part 1 rules still hold. \`Order\` now has an \`OrderType\`, and both are given.

- \`Order.market(id, side, quantity)\` makes a [[market-order|market order]]. It trades like a limit order with no price limit, against the best prices on the other side, until it is filled or that side is empty. Whatever it cannot fill is dropped: a market order never rests.
- \`boolean cancel(String orderId)\` removes a resting order and returns true. It returns false for an id that is not resting: unknown, filled, cancelled, or a market order. Cancelling a partly filled order removes only what is left of it.
- After a cancel, the other orders at that price keep their order, and a price with no orders left disappears from the book.
- A cancelled order's id stays used.

Cancels are frequent, so make \`cancel\` find its order without scanning the book.`,
    hints: [
      'For a market order, accepting every price is the only change to the matching loop. After matching, rest the remainder only when the order is a `LIMIT` order.',
      'To cancel without scanning, keep a map from order id to its resting order, and remove the entry the moment the order fills or is cancelled.',
      'An `ArrayDeque` cannot remove from the middle cheaply. A `LinkedHashMap` from id to order keeps arrival order like a queue, gives the oldest through `values().iterator().next()`, and removes any id in O(1).',
    ],
    solutionNotes:
      'A market order differs in one place: it accepts every price, and its remainder is never rested. Cancelling uses an index from order id to its resting order, and each price level became a [[linked-hash-map|LinkedHashMap]], which keeps arrival order like a queue but removes any order in O(1). Both maps drop an order the moment it fills, so a filled order can never be cancelled.',
    openFirst: 'matchingengine/book/OrderBook.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: orders for many symbols now arrive from many threads at once, and every trade must reach a listener exactly once.',
    brief: `Build \`MatchingEngine\` in \`matchingengine.engine\`; \`TradeListener\` is given.

- \`new MatchingEngine(TradeListener listener)\`. Each symbol gets its own \`OrderBook\`, created the first time an order arrives for it, and order ids are unique per symbol.
- \`List<Trade> submit(String symbol, Order order)\` and \`boolean cancel(String symbol, String orderId)\` work as in part 2, on that symbol's book. \`bestBid\`, \`bestAsk\` and \`quantityAt\` take the symbol first. A symbol nobody has traded answers as an empty book, and \`cancel\` on it returns false.
- Every method is safe to call from any number of threads. Orders for one symbol are matched one at a time, so a resting order never fills twice and the book never becomes a [[crossed-book|crossed book]]. Different symbols must not wait for each other.
- The listener hears every trade exactly once, with its symbol, before \`submit\` returns. One symbol's trades arrive in the order they happened and never two at once; trades of different symbols may overlap.
- \`close()\` stops any threads the engine started, and afterwards \`submit\` and \`cancel\` throw \`IllegalStateException\`. Calling it twice is fine.

Use a lock per symbol or a single-threaded executor per symbol, whichever you prefer. The racing tests hold one trade inside the listener until every other trader is inside a trade or waiting, then check that no two trades of a symbol overlapped. They run 50 times.`,
    hints: [
      'Each book can stay exactly as it is: single-threaded code. The engine decides who may touch a book and when, which is the [[single-writer|single writer]] rule.',
      'Keep the books in a `ConcurrentHashMap` and create them with `computeIfAbsent`, so two threads trading a new symbol still get one book. Then lock that book, not the whole engine.',
      'Hold the book\'s lock from the start of matching to the last listener call: `synchronized (book) { trades = book.submit(order); report each trade; return trades; }`. Queries take the same lock, and `close()` can set a volatile flag.',
    ],
    solutionNotes:
      'The books live in a `ConcurrentHashMap`, and `computeIfAbsent` creates one book per symbol even under a race. Each book is its own lock: `submit` holds it across matching and reporting, so a symbol has one writer and its trades reach the listener in order, while other symbols trade in parallel. The book itself stays single-threaded code with no locks inside it.',
    openFirst: 'matchingengine/engine/MatchingEngine.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 38,
  title: 'Order matching engine',
  tier: 3,
  flagship: false,
  styles: ['MC', 'DS'],
  minutes: 90,
  prompt: 'Design the matching engine of a stock exchange. Traders send buy and sell orders, and the engine matches them into trades.',
  askTheInterviewer: [
    {
      q: 'How are prices represented, and what is the smallest price step?',
      answer: 'In whole ticks. Here a tick is one cent, so 101.50 is 10150.',
      importance: 'mustAsk',
      why: 'It rules out `double` from the start. Prices become `long` ticks, and comparing two prices is exact.',
    },
    {
      q: 'When several resting orders could match, which one goes first?',
      answer: 'The best price first. Among orders at the same price, the one that arrived first.',
      importance: 'mustAsk',
      why: 'This is [[price-time-priority|price-time priority]], and it fixes the data structure: price levels in sorted order, each a first in, first out (FIFO) queue.',
    },
    {
      q: 'At what price does a trade happen when a buy is priced above the best sell?',
      answer: "At the resting sell's price. The order that was already in the book set the price.",
      importance: 'mustAsk',
      why: 'It decides the price of every trade, and getting it backwards is the most common bug in this problem.',
    },
    {
      q: 'Will orders arrive from many threads at once?',
      answer: 'Later, yes, for many symbols at once.',
      importance: 'mustAsk',
      why: 'It makes every book [[shared-mutable-state|shared mutable state]] and calls for one writer per symbol, which part 3 asks for.',
    },
    {
      q: 'Which order types do we need?',
      answer: 'Limit orders first. Market orders and cancels come next.',
      importance: 'useful',
      why: 'It orders the work: price-time matching is the core, and market orders and cancels each change one small part of it.',
    },
    {
      q: 'What happens to the part of a market order that cannot fill?',
      answer: 'It is dropped. A market order never rests.',
      importance: 'useful',
      why: 'A market order has no price, so it could not take a place in a price level anyway. Dropping the rest keeps the book clean.',
    },
    {
      q: 'Can a resting order be changed after it is placed?',
      answer: 'No. Traders cancel it and send a new one.',
      importance: 'useful',
      why: 'Amending raises the question of whether an order keeps its time priority. Cancel-and-replace avoids it and keeps the book simple.',
    },
    {
      q: 'Must order ids be unique?',
      answer: 'Yes, per symbol, even after the order is filled or cancelled.',
      importance: 'useful',
      why: 'Trades refer to orders by id, so a reused id would make a trade ambiguous. A set of used ids enforces it.',
    },
    {
      q: 'Who needs to hear about trades?',
      answer: 'A recorder that must hear every trade exactly once, in order for each symbol.',
      importance: 'useful',
      why: "It adds a `TradeListener` and says where to call it: on the symbol's writer, before `submit` returns.",
    },
    {
      q: 'Must the book survive a restart?',
      answer: 'No. Everything stays in memory.',
      importance: 'useful',
      why: 'Recovery would need a journal of every order, replayed at startup. Ruling it out keeps the round on matching and threading.',
    },
    {
      q: "Which real exchange's rules should we copy?",
      answer: 'None in particular. Use the rules we agree on here.',
      importance: 'irrelevant',
      why: 'Real exchanges add auctions, fees and trading halts, but this round is about the data structure and its threading.',
    },
    {
      q: 'What color should buys and sells be on the trading screen?',
      answer: 'That is up to the front end.',
      importance: 'irrelevant',
      why: 'Display has nothing to do with matching.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        "Match limit orders by price, then time, at the resting order's price, and rest the remainder.",
        'Report the best bid, the best ask and the open quantity at any price.',
        'Accept market orders that take any price and never rest, and cancel resting orders by id.',
        'Keep one book per symbol, safe under concurrent submissions, and report every trade to a listener exactly once.',
      ],
      nonFunctional: [
        'Exact prices: whole ticks in a long, never floating point.',
        'Fast: resting, matching and cancelling cost O(log L) or less per order, with L price levels on a side.',
        'Thread-safe with one writer per symbol, so different symbols never wait for each other.',
      ],
      outOfScope: [
        'Auctions, stop orders, amendments and fees.',
        'Market data feeds beyond the trade listener.',
        'Keeping the books across a restart.',
      ],
    },
    useCases: [
      'A trader posts a limit sell that rests on the book until a buyer comes.',
      'A trader sends a buy that crosses the spread and trades against the cheapest sells, oldest first.',
      'A trader cancels an order that is still resting, or sends a market order that takes whatever is there.',
      'Many traders send orders for many symbols at once, and a trade recorder hears every trade once.',
    ],
    api: [
      {
        signature: 'List<Trade> submit(Order order)',
        description: "OrderBook: matches the order by price, then time, at the resting prices, rests what is left of a limit order, and returns the trades. Throws DuplicateOrderException for a used id.",
      },
      {
        signature: 'boolean cancel(String orderId)',
        description: 'OrderBook: removes a resting order and returns true, or returns false when the id is not resting.',
      },
      {
        signature: 'OptionalLong bestBid()',
        description: 'OrderBook: the highest resting buy price; bestAsk() gives the lowest resting sell price.',
      },
      {
        signature: 'long quantityAt(Side side, long price)',
        description: 'OrderBook: the open quantity resting at one price on one side, or 0.',
      },
      {
        signature: 'List<Trade> submit(String symbol, Order order)',
        description: "MatchingEngine: matches on the symbol's book with one writer per symbol, reports each trade to the listener, and returns them. Throws IllegalStateException after close().",
      },
      {
        signature: 'void onTrade(String symbol, Trade trade)',
        description: "TradeListener: hears each trade once, in order for its symbol, on that symbol's writer.",
      },
      {
        signature: 'static Order limit(String id, Side side, long price, long quantity)',
        description: 'Order: a limit order, with market(id, side, quantity) for a market order. Throws IllegalArgumentException for a missing id, a price below one tick or a quantity below one.',
      },
    ],
    entities: [
      { name: 'OrderBook', why: 'One instrument\'s book: two sorted maps of price levels, an id index and the matching loop.' },
      { name: 'PriceLevel', why: 'All orders resting at one price, oldest first, with their total, so time priority is the order of a queue.' },
      { name: 'RestingOrder', why: 'An order waiting in the book, with the quantity it still has open.' },
      { name: 'Order', why: 'An immutable request: id, side, type, limit price in ticks and quantity.' },
      { name: 'Trade', why: 'An immutable record of one match: both order ids, the price and the quantity.' },
      { name: 'Side', why: 'Buy or sell, and which side each trades against.' },
      { name: 'OrderType', why: 'Limit or market, the one fact that changes how an order matches and whether it rests.' },
      { name: 'MatchingEngine', why: 'Routes orders to one book per symbol and makes each book\'s lock the one writer for that symbol.' },
      { name: 'TradeListener', why: 'Hears every trade exactly once, in order per symbol.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Observer',
        why: '`TradeListener` hears every trade without the engine knowing what it does with them, which is the [[observer-pattern|Observer pattern]] with one observer. A recorder, a risk check or a market data feed can listen without any change to matching.',
      },
      {
        pattern: 'Value Object',
        why: '`Order` and `Trade` are immutable records, so they can be handed between trader threads, the engine and the listener without copies or locks.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'An exchange may run one engine, but each test needs a fresh engine with its own listener, so the engine is created in `main` and passed around instead.',
      },
      {
        pattern: 'Strategy',
        why: 'There is one matching rule, price-time priority. A second rule, such as splitting fills in proportion to size, would earn an interface; until then it would be speculation.',
      },
      {
        pattern: 'State',
        why: "An order's status (resting, partly filled, filled, cancelled) follows from its open quantity and whether the id index holds it, so no state objects are needed.",
      },
      {
        pattern: 'Producer–Consumer',
        why: 'The reference locks each book, and the caller does the matching. The writer-thread extension turns each symbol into a producer-consumer queue: traders produce work, and one thread per symbol consumes it.',
      },
    ],
    sequence: submitSequence,
    solution,
    solutionNotes: {
      'matchingengine/book/OrderBook.java:22': 'Bids are sorted highest first, so firstKey is the best price on both sides and the matching loop never needs to know which side it is on.',
      'matchingengine/book/OrderBook.java:24': 'The id index makes cancel cheap: one hash lookup finds the order, and its price leads to its level.',
      'matchingengine/book/OrderBook.java:30': 'The id is claimed before anything else, and Set.add both checks and claims it, so a repeated id changes nothing.',
      'matchingengine/book/OrderBook.java:35': 'Only a limit order rests. A market order has no price at which to wait, so whatever it could not fill is dropped.',
      'matchingengine/book/OrderBook.java:78': 'The whole of price-time priority: keep taking the oldest order at the best price while the incoming order has quantity left and accepts that price.',
      'matchingengine/book/OrderBook.java:82': "Every trade happens at the level's price, the resting order's price, never at the incoming order's limit.",
      'matchingengine/book/OrderBook.java:89': 'An empty level leaves the TreeMap at once, so firstKey is always a price where something can trade.',
      'matchingengine/book/PriceLevel.java:12': 'A LinkedHashMap keeps arrival order like a queue and removes any order by id in O(1), which a cancel in the middle needs.',
      'matchingengine/engine/MatchingEngine.java:31': "The book is its own lock. Holding it across matching and reporting makes this symbol's writer the only thread that changes its book or reports its trades.",
      'matchingengine/engine/MatchingEngine.java:34': "The listener runs inside the lock, so one symbol's trades reach it in order and never overlap. Keep listeners quick, since they hold up that symbol.",
      'matchingengine/engine/MatchingEngine.java:76': 'computeIfAbsent is atomic, so two threads trading a new symbol at once still share one book and one lock.',
      'matchingengine/engine/MatchingEngine.java:85': 'Reads take the same lock, so they never see a book halfway through a match.',
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What is shared.** Each symbol's book: its two TreeMaps of price levels, the id index and the set of used ids. Every submit for a symbol is a long [[read-modify-write]]: read the best opposite level, fill its oldest order, maybe remove the level, then rest what is left. Two submits that interleave can fill the same resting order twice, or leave a buy and a sell resting at crossing prices, a [[crossed-book|crossed book]].

**What guards it.** One lock per symbol: the \`OrderBook\` object itself, taken with \`synchronized\` around the whole submit, including the calls to the listener. The book's code stays single-threaded, and the engine supplies the [[single-writer|single writer]]. The books live in a [[concurrent-hash-map|ConcurrentHashMap]], and \`computeIfAbsent\` creates exactly one book per symbol even when two threads trade a new symbol at once.

**Why that granularity.** A fair book applies one symbol's orders one at a time, in one order, so nothing finer than a lock per symbol would do. Different symbols share nothing, so separate locks let them trade in parallel, while one global lock would make every symbol wait for the busiest. The listener runs inside the lock so that one symbol's trades arrive in order and never overlap; the racing tests catch a listener called after the lock is released.

**The other way.** A single-threaded executor per symbol can own each book while callers queue work for it, which keeps locks out of the callers and allows a \`submitAsync\` that never blocks. It costs one thread per symbol and a \`close()\` that must stop them. The writer-thread extension shows it, and the same racing tests pass against it 50 times out of 50.`,
    edgeCases: [
      "A buy priced above the best ask trades at the ask's price, because the resting order set the price.",
      'A partly filled resting order keeps its place at the front of its price.',
      'A market order against an empty side trades nothing, and its remainder never rests.',
      'Cancelling a filled, cancelled or unknown order returns false; cancelling a partly filled one removes only what is left.',
      'A repeated order id, even one whose order filled or was cancelled, is refused before anything changes.',
      'Prices are whole ticks in a long, so 100.50 is 10050 and no rounding error can ever cross the book.',
      'Two traders on one symbol at once: the second waits for the first, so a resting order can never fill twice.',
      'Two threads trading a brand-new symbol at once still get one book, because computeIfAbsent is atomic.',
    ],
    testsExplained: [
      {
        test: 'two buyers race for two resting sells: each sell fills once, and their trades never overlap',
        proves: 'The test holds the first trade inside the listener until the other trader is inside a trade or waiting. Only one writer per symbol, with the listener inside it, keeps two ACME trades from reaching the listener at once; a missing lock fails this every run.',
      },
      {
        test: 'a slow trade on one symbol does not hold up another symbol',
        proves: 'While an ACME trade is held, a ZETA order must still finish. One global lock, or one writer thread shared by every symbol, fails this every run.',
      },
      {
        test: 'eight traders send crossing orders at once: every trade is applied once and the book never crosses',
        proves: 'Under real contention, no order fills beyond its quantity, no quantity goes missing, every trade reaches the listener once, and the book ends uncrossed.',
      },
      {
        test: 'a partly filled resting order keeps its place at the front of its price',
        proves: 'Time priority survives a partial fill: the order is still first in its queue.',
      },
      {
        test: 'a large buy sweeps several price levels, best price first',
        proves: "Price priority comes first, and each fill happens at that resting order's own price.",
      },
      {
        test: 'after a cancel, the next order at that price is first in line',
        proves: 'A cancel takes an order out of its queue without disturbing the orders behind it.',
      },
      {
        test: 'close stops every thread the engine started',
        proves: 'A writer-thread design must shut its executors down, so 50 repeated runs never pile up threads.',
      },
      {
        test: 'no field or method uses double or float, so prices stay exact whole ticks',
        proves: 'An ArchUnit check that no class stores or returns a floating-point number, so prices and quantities stay exact.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if callers must never wait while a busy symbol is matching?',
        change:
          'Give each symbol a `SymbolWriter`: its book plus a single-threaded executor, the only thread that ever touches that book. `submitAsync` queues the work and returns a `CompletableFuture` at once, and `submit` simply waits for it. There are no locks left: the book is confined to one thread, which is [[thread-confinement|thread confinement]], and `close()` now has real work, stopping every writer thread.',
        before: pickFiles(solution, ['MatchingEngine.java']),
        after: unitFiles(`${EXT}/ext-writer-thread`, { only: ['SymbolWriter.java', 'MatchingEngine.java'] }),
      },
      {
        whatIf: 'What if a trader wants the whole quantity right now, or nothing at all?',
        change:
          'Add a `FILL_OR_KILL` order type. Before matching, the book adds up the open quantity at the opposite prices the order accepts, best first, and stops as soon as it has enough; if the total falls short, it returns no trades and changes nothing. Otherwise the order matches like a limit order and, like a market order, never rests.',
        before: pickFiles(solution, ['OrderType.java', 'Order.java', 'OrderBook.java']),
        after: unitFiles(`${EXT}/ext-fill-or-kill`, { only: ['OrderType.java', 'Order.java', 'OrderBook.java'] }),
      },
    ],
    complexity: [
      { operation: 'submit a limit order that rests without trading, with L price levels on its side', time: 'O(log L) to find or add its level, then O(1) to join the queue', space: 'O(1)' },
      { operation: 'submit an order that fills k resting orders across m price levels', time: 'O(k + m log L)', space: 'O(k) for the trades' },
      { operation: 'cancel by order id', time: 'O(log L): O(1) to find the order and leave its queue, O(log L) to find its level', space: 'O(1)' },
      { operation: 'bestBid or bestAsk', time: 'O(log L) with TreeMap.firstKey', space: 'O(1)' },
      { operation: 'quantityAt one price', time: 'O(log L)', space: 'O(1)' },
    ],
    mistakes: [
      'Prices as `double`. In floating point 0.1 + 0.2 is not 0.3, so two prices that should match can miss each other; whole ticks in a `long` never round.',
      "Trading at the incoming order's price instead of the resting order's. The resting order was there first and set the price.",
      'Sending a partly filled order to the back of its queue, which throws away the time priority it earned.',
      'A `ConcurrentHashMap` of books with no lock around each book. The map is safe, but matching inside one book is a long read-modify-write.',
      'Calling the listener after releasing the lock. Matching stays safe, but one symbol\'s trades can now reach the listener out of order or at the same time.',
      'One lock for the whole engine. It is correct, but every symbol waits for the busiest one.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Limit orders match by price, then time, at the resting price, and the remainder rests.',
          'Prices and quantities are longs, and bad input fails fast.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Price levels in TreeMaps with first-in, first-out queues, and an id index that makes cancel cheap.',
          'One lock per symbol around matching and reporting, with the listener inside it.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why the lock is per symbol, why the listener runs on the writer, and when a writer thread per symbol is the better choice.',
          'Discusses crossed books, fairness between traders, and why real engines keep matching single-threaded.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two traders send orders for the same symbol at the same moment. What happens?',
      a: "Both call `submit`, but only one can hold that symbol's lock. The first matches and reports its trades, and the second then sees the book the first left behind, so a resting order can never fill twice and the book never crosses. A trader on another symbol does not wait at all.",
    },
    {
      q: 'Why not a single-threaded executor per symbol instead of locks?',
      a: "That works too, and the writer-thread extension shows it: each symbol's thread owns its book, callers queue work, and `submitAsync` never blocks. It costs a thread per symbol and a `close()` that must stop them, and the same racing tests pass either way.",
    },
    {
      q: 'How do you make cancel fast?',
      a: 'An index from order id to its resting order, plus a queue that can remove from the middle. A `LinkedHashMap` per price level keeps arrival order and removes by key in O(1), so a cancel costs one hash lookup plus O(log L) to find the level.',
    },
    {
      q: 'Why store prices as long ticks?',
      a: 'A `double` cannot hold most decimal prices exactly, so two equal prices can compare as different. A tick is the smallest price step, such as one cent, and a `long` counts ticks exactly.',
    },
    {
      q: 'How would you add stop orders?',
      a: 'A stop order waits off the book until the last trade price reaches its trigger, then enters as a market or limit order. Keep stops in two TreeMaps by trigger price and check them after each trade, inside the same symbol lock.',
    },
    {
      q: 'How would you publish market data, such as the best bid and ask after each change?',
      a: 'Add a second listener for book changes, called on the writer after each submit or cancel with a [[snapshot]] of the top of the book. A slow consumer should get the latest snapshot rather than every change.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Price-time priority, fills at the resting price, partial fills that keep their place, market orders that never rest, and cancels.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One writer per symbol around matching and reporting, books created atomically, and no global lock.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'responsibilities', item: '`OrderBook` matches, `PriceLevel` keeps one price\'s queue, and `MatchingEngine` owns routing and threading.', weight: 15, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Whole-tick prices, positive quantities, and repeated ids refused before anything changes.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Orders and trades are immutable records, and the books never leave the engine.', weight: 10, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests force the race with a gated listener and check invariants: no overfill, no lost quantity, no crossed book.', weight: 10, lessonId: 'testing-concurrency' },
    { area: 'time', item: 'Limit matching works before market orders and cancels, and threading comes last.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;
