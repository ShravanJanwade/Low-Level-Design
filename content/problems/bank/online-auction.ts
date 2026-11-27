import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/online-auction';

/** The auction house's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'policy',
      name: 'IncrementPolicy',
      kind: 'interface',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'minimumIncrement', params: 'highestCents', returns: 'long', isAbstract: true }],
    },
    {
      id: 'fixed',
      name: 'FixedIncrement',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [{ visibility: '-', name: 'incrementCents', type: 'long', isFinal: true }],
      methods: [{ visibility: '+', name: 'minimumIncrement', params: 'highestCents', returns: 'long' }],
    },
    {
      id: 'house',
      name: 'AuctionHouse',
      kind: 'class',
      x: 64,
      y: 2,
      fields: [
        { visibility: '-', name: 'increments', type: 'IncrementPolicy', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true, since: 1 },
        { visibility: '-', name: 'auctions', type: 'Map<String, Auction>', isFinal: true },
        { visibility: '-', name: 'listeners', type: 'List<AuctionListener>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'createAuction', params: 'sellerId, item, prices', returns: 'String' },
        { visibility: '+', name: 'bid', params: 'auctionId, bidderId, cents', returns: 'Bid' },
        { visibility: '+', name: 'closeEnded', params: '', returns: 'List<String>', since: 1 },
        { visibility: '+', name: 'cancel', params: 'sellerId, auctionId', returns: 'void', since: 1 },
        { visibility: '+', name: 'addListener', params: 'listener', returns: 'void' },
      ],
    },
    {
      id: 'listener',
      name: 'AuctionListener',
      kind: 'interface',
      x: 134,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'outbid', params: 'bidderId, newLeader', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'sold', params: 'auctionId, sellerId, winningBid', returns: 'void', since: 1 },
        { visibility: '+', name: 'unsold', params: 'auctionId, sellerId', returns: 'void', since: 1 },
      ],
    },
    {
      id: 'inbox',
      name: 'Inbox',
      kind: 'class',
      x: 134,
      y: 28,
      fields: [],
      methods: [{ visibility: '+', name: 'messagesFor', params: 'userId', returns: 'List<String>' }],
    },
    {
      id: 'auction',
      name: 'Auction',
      kind: 'class',
      x: 64,
      y: 46,
      fields: [
        { visibility: '-', name: 'sellerId', type: 'String', isFinal: true },
        { visibility: '-', name: 'endsAt', type: 'Instant', isFinal: true, since: 1 },
        { visibility: '-', name: 'bids', type: 'List<Bid>', isFinal: true },
        { visibility: '-', name: 'status', type: 'AuctionStatus', since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'accept', params: 'bidderId, cents, increments, at', returns: 'Bid' },
        { visibility: '+', name: 'minimumBid', params: 'increments', returns: 'long' },
        { visibility: '+', name: 'closeIfEndedAt', params: 'now', returns: 'boolean', since: 1 },
        { visibility: '+', name: 'bid', params: 'sequence', returns: 'Bid', since: 2 },
      ],
    },
    {
      id: 'status',
      name: 'AuctionStatus',
      kind: 'enum',
      x: 140,
      y: 50,
      constants: ['OPEN', 'SOLD', 'UNSOLD', 'CANCELLED'],
      fields: [],
      methods: [],
    },
    {
      id: 'bid',
      name: 'Bid',
      kind: 'record',
      x: 64,
      y: 86,
      fields: [
        { visibility: '-', name: 'auctionId', type: 'String', isFinal: true },
        { visibility: '-', name: 'sequence', type: 'int', isFinal: true },
        { visibility: '-', name: 'bidderId', type: 'String', isFinal: true },
        { visibility: '-', name: 'amountCents', type: 'long', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-increments', from: 'house', to: 'policy', kind: 'association', navigable: true, label: 'increments', toMultiplicity: '1', field: 'increments' },
    { id: 'r-fixed', from: 'fixed', to: 'policy', kind: 'realization' },
    { id: 'r-listeners', from: 'house', to: 'listener', kind: 'association', navigable: true, label: 'listeners', toMultiplicity: '0..*', field: 'listeners' },
    { id: 'r-inbox', from: 'inbox', to: 'listener', kind: 'realization' },
    { id: 'r-auctions', from: 'house', to: 'auction', kind: 'composition', label: 'auctions', toMultiplicity: '0..*', field: 'auctions' },
    { id: 'r-bids', from: 'auction', to: 'bid', kind: 'composition', label: 'bids', toMultiplicity: '0..*', field: 'bids' },
    { id: 'r-status', from: 'auction', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1', field: 'status' },
  ],
  stages: [
    {
      caption: 'Part 1: the house keeps auctions and listeners, asks an IncrementPolicy how much a bid must beat, and an auction records its bids.',
      add: ['policy', 'fixed', 'house', 'listener', 'inbox', 'auction', 'bid', 'r-increments', 'r-fixed', 'r-listeners', 'r-inbox', 'r-auctions', 'r-bids'],
      focus: ['house', 'auction'],
    },
    {
      caption: 'Part 2: auctions get an end time and a status, and closing tells the listeners who won.',
      add: ['status', 'r-status'],
      focus: ['auction', 'status'],
    },
    {
      caption: 'Part 3: no new classes. Each Auction is its own lock, and the house tells its listeners after the lock is free.',
      add: [],
      focus: ['auction'],
    },
  ],
};

/** The auction's life, as the final solution enforces it. */
const auctionStates: StateSpec = {
  states: [
    { id: 'open', label: 'OPEN', x: 38, y: 20, description: 'Taking bids until its end time. Each new bid must beat the highest by the increment.' },
    { id: 'sold', label: 'SOLD', x: 96, y: 20, description: 'Closed with a highest bid at or above the reserve. The listeners have heard who won.' },
    { id: 'cancelled', label: 'CANCELLED', x: 49, y: 31, description: 'Withdrawn by the seller before anyone bid.' },
    { id: 'unsold', label: 'UNSOLD', x: 27, y: 50, description: 'Closed with no bid at or above the reserve, or with no bid at all.' },
  ],
  initial: 'open',
  initialAt: { x: 30, y: 22.5 },
  transitions: [
    { id: 'bid', from: 'open', to: 'open', event: 'bid', guard: 'on time and high enough', action: 'tell the old leader' },
    { id: 'sell', from: 'open', to: 'sold', event: 'closeEnded', guard: 'ended, best bid meets the reserve' },
    { id: 'no-sale', from: 'open', to: 'unsold', event: 'closeEnded', guard: 'ended, no bid meets the reserve' },
    { id: 'cancel', from: 'open', to: 'cancelled', event: 'cancel', guard: 'no bids yet' },
  ],
  events: ['bid', 'closeEnded', 'cancel'],
  rejections: {
    'open:bid': 'Too low, too late, or from the seller or the bidder already leading: the bid is refused with an exception, and nothing changes.',
    '*:bid': 'Only an open auction takes bids, so this one throws AuctionClosedException.',
    'open:closeEnded': 'Before the end time, closeEnded skips this auction, and it stays open.',
    '*:closeEnded': 'closeEnded closes only open auctions, so this one is skipped.',
    'open:cancel': 'Someone has bid, so cancel throws IllegalStateException and the auction stays open.',
    '*:cancel': 'Only an open auction can be cancelled, so this one throws AuctionClosedException.',
  },
  description: 'Three of the four states are final. Every move out of OPEN happens inside the auction\'s lock, so a bid and a close can never both win.',
};

/** Ben outbids Ana, as the final solution runs it. */
const bidSequence: SequenceSpec = {
  participants: [
    { id: 'ben', label: 'Ben', kind: 'actor' },
    { id: 'house', label: 'house: AuctionHouse' },
    { id: 'auction', label: 'A1: Auction' },
    { id: 'policy', label: 'increments: FixedIncrement' },
    { id: 'inbox', label: 'inbox: Inbox' },
  ],
  messages: [
    {
      from: 'ben',
      to: 'house',
      label: 'bid("A1", "ben", 6000)',
      kind: 'sync',
      caption: 'Ben bids 60.00 at 09:59. The house reads the clock first, so the bid counts from the moment it arrived.',
    },
    {
      from: 'house',
      to: 'auction',
      label: 'accept(ben, 6000, increments, 09:59)',
      kind: 'sync',
      caption: 'accept is synchronized: the auction is its own lock. A second bid on A1 waits here, while bids on other auctions carry on.',
    },
    {
      from: 'auction',
      to: 'policy',
      label: 'minimumIncrement(5000)',
      kind: 'sync',
      caption: 'Inside the lock, the auction asks the increment rule how much more a bid must be, so the check and the record are one step.',
    },
    { from: 'policy', to: 'auction', label: '100', kind: 'return', caption: "The least is 51.00. Ben's 60.00 is enough, the auction is open, and Ben is not already leading." },
    { from: 'auction', to: 'house', label: 'bid #2', kind: 'return', caption: 'The bid is recorded as number 2, and the lock is released.' },
    {
      from: 'house',
      to: 'auction',
      label: 'bid(1)',
      kind: 'sync',
      caption: 'The house asks for bid 1 to learn who just lost the lead. Bids are only ever added, so bid 1 never changes.',
    },
    { from: 'auction', to: 'house', label: "ana's bid", kind: 'return', caption: 'Ana held the lead before Ben.' },
    {
      from: 'house',
      to: 'inbox',
      label: 'outbid("ana", bid #2)',
      kind: 'sync',
      caption: 'Only now, with no lock held, the listeners hear that Ana was outbid. A slow listener can delay this call, but never the next bidder.',
    },
    { from: 'house', to: 'ben', label: 'bid #2', kind: 'return', caption: 'Ben gets his accepted bid back.' },
  ],
};

const parts = [
  problemPart('online-auction', 1, diagram, {
    requirement: 'Part 1: sellers list items, bidders place bids that must beat the highest, and a bidder who loses the lead is told.',
    brief: `Build \`AuctionHouse\` in \`onlineauction.service\`. The record \`Bid\`, the interfaces \`IncrementPolicy\` and \`AuctionListener\`, \`FixedIncrement\`, \`Inbox\` (a listener the demo uses) and the three exceptions are given. The tests call:

- \`new AuctionHouse(IncrementPolicy increments)\`.
- \`String createAuction(String sellerId, String item, long startingPriceCents)\` returns \`"A1"\`, then \`"A2"\` and so on. Throw \`IllegalArgumentException\` for a blank seller or item, or a starting price under one cent.
- \`Bid bid(String auctionId, String bidderId, long amountCents)\` records an accepted bid as the new highest and returns it, numbered 1, 2, 3 within its auction.
- \`Optional<Bid> highestBid(String auctionId)\`, \`List<Bid> bids(String auctionId)\` (oldest first) and \`long minimumBid(String auctionId)\`, the least the next bid may be.
- \`void addListener(AuctionListener listener)\`.

The bid rules: the first bid must be at least the starting price, and each later bid at least the highest plus \`increments.minimumIncrement(highest)\`. A lower bid throws \`BidTooLowException\`. The seller may not bid on their own auction, and the bidder who already leads may not bid again: both throw \`NotAllowedException\`.

When a bid takes the lead from someone, every listener's \`outbid(previousLeaderId, newBid)\` is called; the first bid tells nobody. Throw \`AuctionNotFoundException\` for an unknown auction and \`IllegalArgumentException\` for a blank bidder. A refused bid changes nothing and tells nobody.`,
    hints: [
      'An `Auction` class can own its bids and check its own rules: who is selling, who leads, and the least the next bid may be. The house then finds the auction and passes the bid on.',
      'Keep the bids in a list: the last one is the highest, and its position gives the next sequence number. The least next bid is the starting price for an empty list, and otherwise the last amount plus `increments.minimumIncrement(lastAmount)`.',
      'Note who leads before you accept the new bid, and tell the listeners only after it is recorded, so a refused bid tells nobody.',
    ],
    solutionNotes:
      '`Auction` owns its bids and every rule about them, so `AuctionHouse` only finds the auction, passes the bid on and tells the listeners. The bid list is the whole history: its last entry is the leader, and its size gives the next number. The increment rule is injected, so a marketplace with other steps never edits the house.',
    openFirst: 'onlineauction/service/AuctionHouse.java',
  }),
  problemPart('online-auction', 2, diagram, {
    requirement: 'Part 2: every auction now ends at a set time with a reserve price, closing picks the winner, and a seller can withdraw an auction nobody has bid on.',
    brief: `Time now comes from an injected clock. \`AuctionStatus\` (\`OPEN\`, \`SOLD\`, \`UNSOLD\`, \`CANCELLED\`), \`AuctionClosedException\` and \`ManualClock\` are given, and \`AuctionListener\` gains \`sold(auctionId, sellerId, winningBid)\` and \`unsold(auctionId, sellerId)\`, which do nothing by default.

- Replace the constructor with \`AuctionHouse(IncrementPolicy increments, Clock clock)\`, and \`createAuction\` with \`createAuction(sellerId, item, startingPriceCents, reservePriceCents, Duration length)\`. The auction ends at the creation time plus the length. Throw \`IllegalArgumentException\` for a length that is not positive or a negative reserve.
- A bid arriving at or after the end time, or on an auction that is not \`OPEN\`, throws \`AuctionClosedException\`, even before closing has run.
- \`List<String> closeEnded()\` closes every \`OPEN\` auction whose end time has come, in id order, and returns their ids. An auction is \`SOLD\` when its highest bid is at least the [[reserve-price|reserve]], and \`UNSOLD\` otherwise. Each closing calls \`sold\` or \`unsold\` on every listener.
- \`void cancel(String sellerId, String auctionId)\` moves an open auction with no bids to \`CANCELLED\`. Anyone but the seller gets \`NotAllowedException\`, an auction with bids gives \`IllegalStateException\`, and one that is not open gives \`AuctionClosedException\`.
- \`AuctionStatus status(String auctionId)\` and \`Optional<Bid> winner(String auctionId)\`, the winning bid of a \`SOLD\` auction.

An auction past its end time takes no bids but stays \`OPEN\` until \`closeEnded\` picks its winner. A design check makes sure \`AuctionHouse\` names only \`IncrementPolicy\`, never \`FixedIncrement\`. The part 1 rules still hold.`,
    hints: [
      'Give `Auction` its end time, its reserve and a status. A bid is allowed only while the status is `OPEN` and the time it arrived is before the end.',
      'Read the clock once when a bid arrives and pass that time into the auction, so the auction decides with one consistent moment.',
      'Let the auction close itself: `closeIfEndedAt(now)` checks that it is open and ended, picks `SOLD` or `UNSOLD`, and says whether it closed. `closeEnded` then walks the auctions in id order and tells the listeners about each one that closed.',
    ],
    solutionNotes:
      '`AuctionStatus` is a small [[state-machine|state machine]]: only `OPEN` accepts bids, closing, or cancelling, and the other three states are final. `Auction.closeIfEndedAt(now)` makes "has it ended? then close it" one method on the object that owns the status, which part 3 can lock as a whole. A bid carries the time it arrived, so "too late" is decided from the clock, never from whether closing has run yet.',
    openFirst: 'onlineauction/service/AuctionHouse.java',
  }),
  problemPart('online-auction', 3, diagram, {
    requirement: 'Part 3: thousands of bidders now bid at once, and bids on one auction must be applied one at a time, in the right order.',
    brief: `Many threads now share one \`AuctionHouse\`. Make every public method safe to call from several threads at once:

- Bids on one auction are checked and recorded one at a time: every accepted bid beats the one before it, so of two equal bids racing, one takes the lead and the other gets \`BidTooLowException\`. Bids on different auctions must not wait for each other, so lock each auction on its own.
- The outbid notice goes to the bidder whose bid came just before the new one, decided in the same locked step that recorded the bid.
- Call listeners after the auction's lock is released, so a slow listener never holds up a bidder: an [[open-call|open call]].
- A bid that arrived before the end time counts, even if closing starts while it is being checked. Closing waits for it, then picks the winner. Read the time when the bid arrives, before you check its amount.
- Auction ids come from a counter that is safe for many threads.

The racing tests hold each bid inside \`IncrementPolicy.minimumIncrement\` until the other threads have arrived there or are waiting for a lock, and hold one listener inside \`outbid\`. The part 1 and 2 tests still apply.`,
    hints: [
      'A bid is a [[check-then-act]]: read the highest bid, compare, record. Two threads that both read before either records will both win.',
      'Make the auction its own lock: `synchronized` on `accept`, `closeIfEndedAt` and `cancel`, with the increment rule called inside `accept`. Then closing and bidding on one auction take turns, and other auctions are free.',
      'Find who lost the lead from the new bid itself: it is the bid numbered one before it, and bids are only ever added. Tell the listeners after `accept` returns. Use a `ConcurrentHashMap` and a `CopyOnWriteArrayList` for the registries, and an `AtomicInteger` for the ids.',
    ],
    solutionNotes:
      'Each `Auction` is its own lock: `accept` checks and records under it, and `closeIfEndedAt` closes under it, so a bid and a close on one auction take turns while other auctions run in parallel. The house learns who lost the lead from the bid numbered one before the new one, which never changes once made, and calls the listeners only after the lock is released. The listener list is copy-on-write, so a listener can be added while bids are being announced.',
    openFirst: 'onlineauction/model/Auction.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'online-auction',
  number: 32,
  title: 'Online auction',
  tier: 2,
  flagship: false,
  styles: ['OOD', 'MC'],
  minutes: 90,
  prompt: 'Design an online auction. Sellers list items, bidders compete, and the highest bid wins when time runs out.',
  askTheInterviewer: [
    {
      q: 'How much must a new bid beat the highest bid by?',
      answer: 'By a minimum step, 1.00 for now. Some marketplaces want bigger steps at higher prices.',
      importance: 'mustAsk',
      why: 'The rule changes from market to market, so it belongs behind an `IncrementPolicy` interface, a [[strategy-pattern|strategy]] the house is given.',
    },
    {
      q: 'Can many people bid on the same item at the same moment?',
      answer: 'Yes, and in the last seconds of a popular auction they will.',
      importance: 'mustAsk',
      why: 'A bid is a [[check-then-act]]: read the highest, compare, record. Two bids that read together both win unless the check and the record are one locked step.',
    },
    {
      q: 'How does an auction end, and who wins?',
      answer: 'At a set end time. The highest bid wins if it meets the seller\'s reserve price; otherwise the item does not sell.',
      importance: 'mustAsk',
      why: 'It gives the auction a lifecycle, OPEN then SOLD or UNSOLD, an injected clock for the end time, and a [[reserve-price|reserve]] check at closing.',
    },
    {
      q: 'Who needs to hear about what happens?',
      answer: 'A bidder who loses the lead, the winner, and the seller.',
      importance: 'mustAsk',
      why: 'Several parties react to the same events, which is the [[observer-pattern|Observer pattern]]: an `AuctionListener` the house calls, with an inbox, email or push as listeners.',
    },
    {
      q: 'Can the seller bid on their own item, or the leader raise their own bid?',
      answer: 'No to both.',
      importance: 'useful',
      why: 'Two more rules for the auction to check, and a `NotAllowedException` for them. Shill bidding by the seller is the classic abuse.',
    },
    {
      q: 'Can a seller withdraw an auction?',
      answer: 'Only before anyone has bid.',
      importance: 'useful',
      why: 'It adds a CANCELLED state and a guard: once a bid exists, the seller has a commitment.',
    },
    {
      q: 'Does a bid that arrives a moment before the end count?',
      answer: 'Yes. A bid counts from the moment it arrives, even if the end passes while it is being checked.',
      importance: 'useful',
      why: 'It decides when to read the clock (on arrival) and means closing must wait for a bid already in progress.',
    },
    {
      q: 'Should a bid in the last seconds extend the auction?',
      answer: 'Not now, but it is on the list.',
      importance: 'useful',
      why: 'Last-second bids are a known problem, and a [[soft-close|soft close]] is the fix. The extension shows it, and why the end time must then live under the lock.',
    },
    {
      q: 'Do bidders pay when they win?',
      answer: 'Payment is another system. Your design ends at telling everyone who won.',
      importance: 'useful',
      why: 'It keeps payment and shipping out of the round; the sold event is where a payment service would plug in.',
    },
    {
      q: 'Can bidders set a maximum and let the site bid for them?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'Automatic bidding makes bidders react to each other, which is where a mediator earns its place. Ruling it out keeps bids simple.',
    },
    {
      q: 'What currency symbol should the prices show?',
      answer: 'Whatever the region uses. Store whole cents.',
      importance: 'irrelevant',
      why: 'Display formatting changes nothing in the classes, as long as money stays in `long` cents.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Sellers list items with a starting price, a reserve and an end time, and may withdraw an auction nobody has bid on.',
        'Bidders bid; each bid must beat the highest by the increment, and the seller and the current leader may not bid.',
        'A bidder who loses the lead is told, and closing tells the winner and the seller how each auction ended.',
        'Closing picks the highest bid if it meets the reserve, and otherwise leaves the item unsold.',
        'Many bidders bid at once, and bids on one auction are applied one at a time, each beating the one before.',
      ],
      nonFunctional: [
        'Thread-safe: bids on one auction take turns, and bids on different auctions never wait for each other.',
        'Extensible: increment rules and listeners plug in through interfaces, without editing `AuctionHouse`.',
        'In-memory storage, with time from an injected `Clock`, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'Payment, shipping and fees.',
        'Automatic bidding up to a maximum, and extending auctions on late bids.',
        'Keeping auctions across restarts, and user accounts.',
      ],
    },
    useCases: [
      'A seller lists a camera with a reserve price and an end time.',
      'A bidder bids, and the bidder who was leading is told they were outbid.',
      'Two bidders bid the same amount at the same moment, and exactly one takes the lead.',
      'The end time passes, closing picks the winner, and the winner and the seller hear the result.',
      'A seller withdraws an auction that nobody has bid on.',
    ],
    api: [
      { signature: 'AuctionHouse(IncrementPolicy increments, Clock clock)', description: 'Builds an empty house with the increment rule to use. Throws NullPointerException for a missing rule or clock.' },
      {
        signature: 'String createAuction(String sellerId, String item, long startingPriceCents, long reservePriceCents, Duration length)',
        description: 'Lists an item until now plus the length. Throws IllegalArgumentException for bad prices, text or length.',
      },
      {
        signature: 'Bid bid(String auctionId, String bidderId, long amountCents)',
        description: 'Records a bid that beats the highest by the increment. Throws BidTooLowException, NotAllowedException or AuctionClosedException.',
      },
      { signature: 'List<String> closeEnded()', description: 'Closes every open auction whose end time has come, in id order, and announces each result.' },
      { signature: 'void cancel(String sellerId, String auctionId)', description: 'The seller withdraws an open auction with no bids.' },
      { signature: 'Optional<Bid> winner(String auctionId)', description: 'The winning bid of a SOLD auction, or empty.' },
      { signature: 'void addListener(AuctionListener listener)', description: 'Adds a listener that hears outbid, sold and unsold events.' },
    ],
    entities: [
      { name: 'AuctionHouse', why: 'The service every caller uses: it finds auctions, reads the clock and calls the listeners.' },
      { name: 'Auction', why: 'One item for sale; it owns its bids, its status and every rule, and it is its own lock.' },
      { name: 'Bid', why: 'An accepted bid, immutable, numbered within its auction.' },
      { name: 'AuctionStatus', why: 'The lifecycle: OPEN, then SOLD, UNSOLD or CANCELLED.' },
      { name: 'IncrementPolicy', why: 'The variation point for how much a bid must beat the highest by.' },
      { name: 'FixedIncrement', why: 'Today\'s rule: the same step at every price.' },
      { name: 'AuctionListener', why: 'Who hears what happens: outbid, sold and unsold.' },
      { name: 'Inbox', why: 'One listener: a message per user, used by the demo.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Observer',
        why: 'Bidders, winners and sellers all react to the same events, so the house keeps a list of `AuctionListener` objects and calls them. `Inbox` is one listener, and email or push would be others, with no change to the house.',
      },
      {
        pattern: 'Strategy',
        why: 'How much a bid must beat the highest by varies by marketplace, so the house is given an `IncrementPolicy`. The tiered increment extension is one new class that `Main` passes in.',
      },
      {
        pattern: 'Value Object',
        why: '`Bid` is an immutable [[record]], so the house can hand bids to listeners on any thread after the lock is released.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The increment rule and the clock arrive through the constructor, so the racing tests inject a gated rule and a manual clock.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'State',
        why: 'Three of the four states are final and refuse everything, so an `AuctionStatus` enum with one guard per method is shorter than a class per state. If states gained real behavior, such as a paused state that queues bids, State would earn its classes.',
      },
      {
        pattern: 'Mediator',
        why: 'The house sits between bidders, but bidders never react to each other: each bid is checked on its own. With automatic bidding, where one bidder\'s agent answers another\'s bid, the house would become a true mediator.',
      },
      {
        pattern: 'Singleton',
        why: 'There is one house in the demo, but each racing test needs a fresh one with its own gated rule. Create one in `Main` and pass it around.',
      },
    ],
    sequence: bidSequence,
    states: auctionStates,
    solution,
    solutionNotes: {
      'onlineauction/model/Auction.java:24': 'The bids and the status are guarded by the auction itself: every method that touches them is synchronized.',
      'onlineauction/model/Auction.java:68': 'Bids are only ever added, so the bid with a given number never changes once it exists; the house can read it after the lock is free.',
      'onlineauction/model/Auction.java:85': 'The check and the record are one synchronized method, so two bids on this auction are checked one at a time.',
      'onlineauction/model/Auction.java:86': 'Too late is decided by when the bid arrived, not by whether closing has run yet.',
      'onlineauction/model/Auction.java:95': 'The least next bid is worked out inside the lock, so it is still true when the bid is recorded.',
      'onlineauction/model/Auction.java:105': 'Has it ended? then close it: one locked step, so closing waits for a bid already being checked.',
      'onlineauction/service/AuctionHouse.java:29': 'Auctions in the order created, copy-on-write, so closing walks them in id order without a lock.',
      'onlineauction/service/AuctionHouse.java:54': 'The clock is read first, so a bid counts from the moment it arrived.',
      'onlineauction/service/AuctionHouse.java:59': 'The bidder who lost the lead is the one with the bid numbered just before the new one, so the notice can never go to the wrong person.',
      'onlineauction/service/AuctionHouse.java:60': 'Listeners are called after the auction\'s lock is released, so a slow listener holds up nobody.',
      'onlineauction/service/AuctionHouse.java:74': 'Results are announced after every auction has closed and released its lock.',
      'onlineauction/Main.java:31': 'All four bidders start at the same moment; whatever the order, the 90.00 bid ends up leading.',
    },
    demoOutput: demoOutput('online-auction-p3'),
    concurrency: `**What is shared.** Each auction's bids and status, the registry of auctions, the id counter and the list of listeners. A bid is a [[check-then-act]]: read the highest, compare with the increment, record. Two equal bids that both read before either records would both win, and a close that runs in the middle of a bid could announce one winner while another bid lands.

**What guards it.** Each \`Auction\` is its own lock: \`accept\`, \`closeIfEndedAt\` and \`cancel\` are synchronized, and the increment rule is called inside \`accept\`. So bids, closing and cancelling on one auction take turns, while other auctions run in parallel. The registry is a [[concurrent-hash-map|ConcurrentHashMap]], the creation order and the listeners are copy-on-write lists, and the id counter is an [[atomic-variable|atomic variable]].

**Why a lock per auction.** One lock for the whole house would be correct, but a hot auction in its last seconds would stall every other auction. A lock per auction is the natural size, since every rule involves one auction only, so no transfer-style lock order is needed: no operation ever holds two auction locks.

**Calls out of the lock.** Listeners run after the lock is released, an [[open-call|open call]], so a slow email never delays the next bidder. The notice still names the right bidder, because the house finds the previous leader from the new bid's number, and that bid never changes.`,
    edgeCases: [
      'Two equal bids at the same moment: one takes the lead, and the other gets BidTooLowException.',
      'A bid exactly at the minimum is accepted; one cent less is refused.',
      'The seller bidding, or the leader bidding again: NotAllowedException, and nobody is told anything.',
      'A bid at the end time is refused, but a bid that arrived a moment before counts, even if closing starts while it is being checked.',
      'A highest bid exactly at the reserve sells; no bid, or one below the reserve, leaves the item unsold.',
      'Cancelling after a bid, or by anyone but the seller, is refused; a cancelled auction is never closed.',
      'closeEnded twice in a row closes nothing the second time.',
    ],
    testsExplained: [
      {
        test: 'two bidders bid the same amount at the same moment: one takes the lead and the other is told it is too low',
        proves: 'Checking and recording a bid is one atomic step. The test holds both bids inside the check, so a check outside the lock lets both win.',
      },
      {
        test: 'an auction that closes while a bid is being checked waits for that bid, and the bid wins',
        proves: 'Closing takes the same lock as bidding, and a bid counts from when it arrived.',
      },
      {
        test: 'a slow listener does not hold up the next bid on the same auction',
        proves: 'Listeners are called after the lock is released; calling them inside it makes every bidder wait for the slowest listener.',
      },
      {
        test: 'bids on two different auctions are checked at the same time',
        proves: 'There is no lock for the whole house, so a busy auction never stalls the others.',
      },
      {
        test: 'when two higher bids race, the bidder who was leading is told exactly once',
        proves: 'The previous leader is decided in the same locked step that records the bid.',
      },
      {
        test: 'four threads bidding on two auctions keep every history rising, with no sequence number skipped',
        proves: 'Under load, every accepted bid beats the one before by the increment, and each notice goes to the bidder just before.',
      },
      {
        test: 'a bid at or after the end time is refused, even before closing runs',
        proves: 'Lateness comes from the clock, not from whether closing has run yet.',
      },
      {
        test: 'AuctionHouse depends on the IncrementPolicy interface, never on a concrete policy',
        proves: 'An ArchUnit rule shows the house never names FixedIncrement, so new increment rules need no edit to it.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if the increment should grow with the price?',
        change:
          'Write `TieredIncrement`, another `IncrementPolicy`: 1.00 below 100.00, 5.00 below 1,000.00 and 25.00 from there up, and pass it to the house in `Main`. Nothing else changes, and the racing tests still pass, because the lock lives in the auction, not in the rule.',
        before: pickFiles(solution, ['onlineauction/Main.java']),
        after: unitFiles(`${EXT}/ext-tiered-increment`, { only: ['TieredIncrement.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a bid in the last two minutes pushes the end back, so nobody can snipe?',
        change:
          'This is a [[soft-close|soft close]]. The end time stops being final: `accept` moves it to two minutes after a late bid, and `endsAt` becomes guarded by the auction\'s lock like everything else. Because closing already checks the end time inside the same lock, a close can never slip in between a late bid and its extension.',
        before: pickFiles(solution, ['onlineauction/model/Auction.java', 'onlineauction/Main.java']),
        after: unitFiles(`${EXT}/ext-soft-close`, { only: ['Auction.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'bid', time: 'O(1): one lookup, one locked check and append, then one call per listener', space: 'O(1) per bid' },
      { operation: 'closeEnded, with A auctions', time: 'O(A): every auction is asked whether it has ended', space: 'O(A) for the closed list' },
      { operation: 'bids, with B bids on the auction', time: 'O(B) to copy the history', space: 'O(B)' },
    ],
    mistakes: [
      'Checking the amount outside the lock and recording inside it. Two equal bids both pass the check and both win.',
      'Calling listeners while holding the auction\'s lock. One slow email stalls every bidder on that auction.',
      'One lock for the whole house. Correct, but a hot auction in its last seconds stalls every other auction.',
      'Reading the current leader before the locked step that records the bid. Under load, the outbid notice goes to the wrong bidder.',
      'Closing without the auction\'s lock. A bid can land after the winner was announced.',
      'Deciding a bid is late from whether closing has run, instead of from the clock.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Bids, increments, the seller and leader rules and outbid notices work, with money in `long` cents.',
          'Closing picks the right winner, and a reserve that is not met leaves the item unsold.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Puts the increment rule and the listeners behind interfaces, and lets the auction own its own rules.',
          'Spots the check-then-act in a bid and guards each auction with its own lock.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Calls listeners outside the lock and explains how the notice still names the right bidder.',
          'Reasons about bids racing a close, reads the time on arrival, and knows what a soft close changes.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two people bid the same amount at the same moment. What happens?',
      a: 'Both bids reach `accept`, but only one can hold the auction\'s lock. The first is recorded; the second then sees the new highest bid and the higher minimum, and gets `BidTooLowException`. Without the lock, both would read the old highest and both would win.',
    },
    {
      q: 'Why are listeners called outside the lock?',
      a: 'A listener might send an email or call a slow service. Inside the lock, every other bidder on that auction would wait for it. Outside, the bid is already recorded, and the house still names the right bidder because it reads the bid numbered just before the new one.',
    },
    {
      q: 'How would you stop last-second sniping?',
      a: 'Add a soft close: a bid in the last two minutes moves the end time back. The end time then changes under the auction\'s lock, and closing already checks it inside the same lock, so the two can never cross.',
    },
    {
      q: 'How would you add automatic bidding up to a maximum?',
      a: 'Each automatic bidder becomes an object that answers new bids, and the house routes each bid to the agents that might respond. Bidders now react to each other through the house, which is the Mediator pattern, and the agents must not answer while the auction\'s lock is held.',
    },
    {
      q: 'Why does a bid read the clock before anything else?',
      a: 'A bid counts from the moment it arrives. If it read the clock after waiting for the lock, a bid that arrived at 09:59 could be judged at 10:00 and refused unfairly.',
    },
    {
      q: 'What changes if auctions live in a database?',
      a: 'The check and the record become one database transaction: lock the auction row, compare with the highest bid, insert the new bid. A version number on the auction with retry on conflict also works. Notifications go out after the commit, for the same reason they run outside the lock here.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Bids, increments, refusals, closing, the reserve and cancelling behave as the parts describe.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'Each auction is its own lock around check and record, closing takes the same lock, and listeners run after it is released.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'Observer for outbid and closing events, Strategy for the increment, and no Singleton for the house.', weight: 10, lessonId: 'observer' },
    { area: 'extensibility', item: 'The increment rule and the listeners plug in through interfaces, so neither change edits `AuctionHouse`.', weight: 10, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: '`Auction` owns its bids, status and rules; the house finds auctions, reads the clock and tells the listeners.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Low, late, self and leader bids, bad listings and forbidden cancels fail with named exceptions and change nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Bids are immutable records, and an auction\'s state changes only through its own methods.', weight: 10, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests force each race with a gated increment rule and a slow listener, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
