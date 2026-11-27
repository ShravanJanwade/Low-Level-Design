import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/vending-machine';

/** The vending machine's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'inventory',
      name: 'Inventory',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'products', type: 'Map<String, Product>', isFinal: true },
        { visibility: '-', name: 'stock', type: 'Map<String, Integer>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'takeOne', params: 'code', returns: '' },
        { visibility: '~', name: 'add', params: 'code, quantity', returns: '', since: 2 },
        { visibility: '~', name: 'allEmpty', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'machine',
      name: 'VendingMachine',
      kind: 'class',
      x: 49,
      y: 2,
      fields: [
        { visibility: '-', name: 'inventory', type: 'Inventory', isFinal: true, since: 1 },
        { visibility: '-', name: 'state', type: 'VendingState' },
      ],
      methods: [
        { visibility: '+', name: 'select', params: 'code', returns: '' },
        { visibility: '+', name: 'insert', params: 'coin', returns: '' },
        { visibility: '+', name: 'pay', params: 'method', returns: '', since: 2 },
        { visibility: '+', name: 'cancel', params: '', returns: '' },
        { visibility: '+', name: 'collect', params: '', returns: 'Pickup' },
        { visibility: '+', name: 'startRefill', params: '', returns: '', since: 2 },
        { visibility: '+', name: 'restock', params: 'code, quantity', returns: '', since: 2 },
        { visibility: '+', name: 'finishRefill', params: '', returns: '', since: 2 },
        { visibility: '+', name: 'status', params: '', returns: 'Status' },
        { visibility: '+', name: 'stockOf', params: 'code', returns: 'int', since: 1 },
      ],
    },
    {
      id: 'state',
      name: 'VendingState',
      kind: 'interface',
      x: 89,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'status', params: '', returns: 'Status', isAbstract: true },
        { visibility: '+', name: 'select', params: 'code', returns: '' },
        { visibility: '+', name: 'insert', params: 'coin', returns: '' },
        { visibility: '+', name: 'pay', params: 'method', returns: '', since: 2 },
        { visibility: '+', name: 'cancel', params: '', returns: '' },
        { visibility: '+', name: 'collect', params: '', returns: 'Pickup' },
        { visibility: '+', name: 'startRefill', params: '', returns: '', since: 2 },
        { visibility: '+', name: 'restock', params: 'code, quantity', returns: '', since: 2 },
        { visibility: '+', name: 'finishRefill', params: '', returns: '', since: 2 },
      ],
    },
    { id: 'idle', name: 'IdleState', kind: 'class', x: 2, y: 50, fields: [], methods: [] },
    {
      id: 'selected',
      name: 'SelectedState',
      kind: 'class',
      x: 22,
      y: 50,
      fields: [
        { visibility: '-', name: 'product', type: 'Product', isFinal: true },
        { visibility: '-', name: 'inserted', type: 'List<Coin>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'dispensed',
      name: 'DispensedState',
      kind: 'class',
      x: 53,
      y: 50,
      fields: [{ visibility: '-', name: 'tray', type: 'Pickup', isFinal: true }],
      methods: [],
    },
    { id: 'soldOut', name: 'SoldOutState', kind: 'class', x: 76, y: 50, fields: [], methods: [] },
    { id: 'refill', name: 'RefillState', kind: 'class', x: 96, y: 50, fields: [], methods: [] },
    {
      id: 'pickup',
      name: 'Pickup',
      kind: 'record',
      x: 53,
      y: 68,
      fields: [
        { visibility: '-', name: 'items', type: 'List<Product>', isFinal: true },
        { visibility: '-', name: 'coins', type: 'List<Coin>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'payment',
      name: 'PaymentMethod',
      kind: 'interface',
      x: 22,
      y: 70,
      fields: [],
      methods: [{ visibility: '+', name: 'charge', params: 'cents: long', returns: '', isAbstract: true }],
    },
    {
      id: 'card',
      name: 'PrepaidCard',
      kind: 'class',
      x: 22,
      y: 88,
      fields: [{ visibility: '-', name: 'balanceCents', type: 'long' }],
      methods: [{ visibility: '+', name: 'charge', params: 'cents: long', returns: '' }],
    },
  ],
  relations: [
    { id: 'r-state', from: 'machine', to: 'state', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1', field: 'state' },
    { id: 'r-idle', from: 'idle', to: 'state', kind: 'realization' },
    { id: 'r-selected', from: 'selected', to: 'state', kind: 'realization' },
    { id: 'r-dispensed', from: 'dispensed', to: 'state', kind: 'realization' },
    { id: 'r-tray', from: 'dispensed', to: 'pickup', kind: 'association', navigable: true, label: 'tray', toMultiplicity: '1', field: 'tray' },
    { id: 'r-inventory', from: 'machine', to: 'inventory', kind: 'composition', label: 'inventory', toMultiplicity: '1', field: 'inventory' },
    { id: 'r-soldout', from: 'soldOut', to: 'state', kind: 'realization' },
    { id: 'r-refill', from: 'refill', to: 'state', kind: 'realization' },
    { id: 'r-charges', from: 'selected', to: 'payment', kind: 'dependency', label: 'charges' },
    { id: 'r-card', from: 'card', to: 'payment', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: VendingMachine hands every button to its current state, and three state classes cover choosing, paying and collecting.',
      add: ['machine', 'state', 'idle', 'selected', 'dispensed', 'pickup', 'r-state', 'r-idle', 'r-selected', 'r-dispensed', 'r-tray'],
      focus: ['state'],
    },
    {
      caption: 'Part 2: an Inventory keeps the stock, and a fourth state class handles a machine with every slot empty.',
      add: ['inventory', 'soldOut', 'r-inventory', 'r-soldout'],
      focus: ['inventory', 'soldOut'],
    },
    {
      caption: 'Part 3: refill mode is one more state class, and card payments arrive through the PaymentMethod interface.',
      add: ['refill', 'payment', 'card', 'r-refill', 'r-charges', 'r-card'],
      focus: ['refill', 'payment'],
    },
  ],
};

/** Buying chips with a dollar, as the final solution runs it. */
const buySequence: SequenceSpec = {
  participants: [
    { id: 'customer', label: 'customer', kind: 'actor' },
    { id: 'machine', label: 'machine: VendingMachine' },
    { id: 'idle', label: 'idle: IdleState' },
    { id: 'selected', label: 'selected: SelectedState' },
    { id: 'dispensed', label: 'dispensed: DispensedState' },
  ],
  messages: [
    { from: 'customer', to: 'machine', label: 'select("A2")', kind: 'sync', caption: 'The customer presses A2. The machine does not decide anything itself: it hands the button to its current state.' },
    { from: 'machine', to: 'idle', label: 'select("A2")', kind: 'sync', caption: 'IdleState checks that slot A2 exists and still has stock.' },
    { from: 'idle', to: 'selected', label: 'new SelectedState(chips)', kind: 'create', caption: 'It creates a SelectedState for the chips and makes it the machine’s state. The new state will hold the coins.' },
    { from: 'customer', to: 'machine', label: 'insert(DOLLAR)', kind: 'sync', caption: 'A dollar goes in, and the machine passes it to the state it now holds.' },
    {
      from: 'machine',
      to: 'selected',
      label: 'insert(DOLLAR)',
      kind: 'sync',
      caption: '100 cents covers the 65-cent price, so SelectedState takes one bag out of stock and works out 35 cents of change: a quarter and a dime.',
    },
    { from: 'selected', to: 'dispensed', label: 'new DispensedState(tray)', kind: 'create', caption: 'The chips and the change go into the tray, and DispensedState takes over.' },
    { from: 'customer', to: 'machine', label: 'collect()', kind: 'sync', caption: 'The customer opens the tray.' },
    { from: 'machine', to: 'dispensed', label: 'collect()', kind: 'sync', caption: 'DispensedState is the only state that can hand anything over.' },
    {
      from: 'dispensed',
      to: 'customer',
      label: 'chips, [QUARTER, DIME]',
      kind: 'return',
      caption: 'It returns the pickup and moves the machine back to IDLE, or to SOLD_OUT when that bag was the last item in the machine.',
    },
  ],
};

/** The final machine's life, with the events customers and operators can fire. */
const machineStates: StateSpec = {
  states: [
    { id: 'selected', label: 'Selected', x: 37, y: 4, description: 'A product is chosen and the machine waits for payment.' },
    { id: 'dispensed', label: 'Dispensed', x: 73, y: 20, description: 'The tray holds the product and change, or refunded coins.' },
    { id: 'idle', label: 'Idle', x: 17, y: 34, description: 'Waiting for a customer to choose.' },
    { id: 'refill', label: 'Refill', x: 2, y: 48, description: 'An operator is loading the slots.' },
    { id: 'soldOut', label: 'Sold out', x: 84, y: 56, description: 'Every slot is empty.' },
  ],
  initialAt: { x: 103, y: 58.5 },
  initial: 'soldOut',
  transitions: [
    { id: 't-select', from: 'idle', to: 'selected', event: 'select', guard: 'in stock', fromSide: 'top', toSide: 'left' },
    { id: 't-insert', from: 'selected', to: 'selected', event: 'insert coin' },
    { id: 't-pay', from: 'selected', to: 'dispensed', event: 'pay', guard: 'paid in full', action: 'dispense', fromSide: 'right', toSide: 'top' },
    { id: 't-cancel', from: 'selected', to: 'dispensed', event: 'cancel', action: 'return coins', fromSide: 'bottom', toSide: 'left' },
    { id: 't-collect', from: 'dispensed', to: 'idle', event: 'collect', guard: 'stock left', fromSide: 'bottom', toSide: 'right' },
    { id: 't-last', from: 'dispensed', to: 'soldOut', event: 'collect', guard: 'all empty', fromSide: 'right', toSide: 'top' },
    { id: 't-refill', from: 'idle', to: 'refill', event: 'start refill', fromSide: 'left', toSide: 'top' },
    { id: 't-finish', from: 'refill', to: 'idle', event: 'finish refill', guard: 'has stock', fromSide: 'right', toSide: 'bottom' },
    { id: 't-refill-empty', from: 'soldOut', to: 'refill', event: 'start refill', fromSide: 'left', toSide: 'bottom' },
  ],
  events: ['select', 'insert coin', 'pay', 'cancel', 'collect', 'start refill', 'finish refill'],
  rejections: {
    'idle:insert coin': 'Choose a product first: the machine takes coins only for a chosen product.',
    'dispensed:insert coin': 'Take your items from the tray first.',
    'soldOut:insert coin': 'Every slot is empty, so the machine refuses money it could not spend.',
    'refill:insert coin': 'An operator is refilling the machine, so it takes no coins.',
    'selected:select': 'One purchase at a time: cancel first to choose something else.',
    'dispensed:select': 'Take your items from the tray before choosing again.',
    'soldOut:select': 'Every slot is empty, so every choice is sold out.',
    'refill:select': 'The machine is being refilled, and customers wait until it closes.',
    'idle:pay': 'There is nothing to pay for until a product is chosen.',
    'dispensed:pay': 'This purchase is already paid, and the tray is waiting.',
    'soldOut:pay': 'Nothing can be sold, so nothing can be paid for.',
    'refill:pay': 'The machine is being refilled, and customers wait until it closes.',
    '*:cancel': 'Only a chosen product that is not yet paid for can be cancelled.',
    '*:collect': 'The tray is empty, so there is nothing to collect.',
    'selected:start refill': 'A customer is in the middle of a purchase, and they finish or cancel first.',
    'dispensed:start refill': 'The tray must be emptied before an operator opens the machine.',
    'refill:start refill': 'The machine is already in refill mode.',
    '*:finish refill': 'The machine is not in refill mode.',
  },
  description:
    'A machine built empty starts in Sold out, as drawn; one built with stock starts in Idle. "pay" is the coin that reaches the price, or an approved card, and restocking stays inside Refill.',
};

const parts = [
  problemPart('vending-machine', 1, diagram, {
    requirement: 'Part 1: a customer chooses a product by slot code, pays in coins, and collects the product with any change.',
    brief: `Build \`VendingMachine\` in \`vendingmachine.service\`. \`Coin\`, \`Product\`, \`Pickup\`, \`Status\` and the two exceptions are given; the tests call:

- \`new VendingMachine(Map<String, Product> products)\`, keyed by slot code such as \`"A1"\`. Throw \`IllegalArgumentException\` for an empty map. A new machine is \`IDLE\`, and stock is unlimited for now.
- \`select(String code)\`: \`IDLE\` to \`SELECTED\`. An unknown code throws \`UnknownProductException\`, and the machine stays \`IDLE\`.
- \`insert(Coin coin)\`: adds to \`balanceCents()\`. Once the coins cover the price, the machine moves to \`DISPENSED\` with the product and the change in its tray. Change uses the fewest coins, largest first: 35 cents is \`[QUARTER, DIME]\`.
- \`cancel()\`: puts exactly the coins inserted, in order, in the tray and moves to \`DISPENSED\`.
- \`collect()\`: returns the tray as a \`Pickup\` (items, coins) and goes back to \`IDLE\`.
- \`status()\` and \`balanceCents()\`, which is 0 when nothing is chosen.

A button the current state does not allow throws \`ActionNotAllowedException\` and changes nothing: a coin before a choice, a second choice, cancel with nothing chosen, or collect with an empty tray. The machine will gain more modes later, so give each state its own class.`,
    hints: [
      'List the states (IDLE, SELECTED, DISPENSED) and, for each button, what happens in each one. Most of the table says "refused".',
      'Make a `VendingState` interface with one method per button, and let default methods throw `ActionNotAllowedException`. Each state class then overrides only the buttons it accepts.',
      'SelectedState can hold the product and a list of inserted coins. When the balance covers the price, build a `Pickup` and call back into the machine to switch to a new DispensedState. For change, loop over the coins from largest to smallest.',
    ],
    solutionNotes:
      'Each state is a small class behind `VendingState`, and `VendingMachine` only forwards each button to its current state. Default methods refuse every button, so a state lists only what it accepts. The purchase data, the product and the coins inserted, lives in `SelectedState` and disappears with it.',
    openFirst: 'vendingmachine/service/VendingMachine.java',
  }),
  problemPart('vending-machine', 2, diagram, {
    requirement: 'Part 2: each slot now holds a limited number of items, and a slot or the whole machine can sell out.',
    brief: `\`Slot\` (code, product, quantity), \`SoldOutException\` and the \`SOLD_OUT\` status are given.

- Replace the constructor with \`VendingMachine(List<Slot> slots)\`. Throw \`IllegalArgumentException\` for no slots or a code listed twice; \`Slot\` itself rejects a negative quantity.
- Add \`int stockOf(String code)\`, which throws \`UnknownProductException\` for an unknown code.
- Choosing a slot with no stock throws \`SoldOutException\`, and the machine stays \`IDLE\`.
- A completed sale takes one item from its slot; a cancelled one takes nothing.
- When the tray is collected after the last item in the machine sells, the machine becomes \`SOLD_OUT\`. A machine built with no stock at all starts \`SOLD_OUT\`.
- In \`SOLD_OUT\`, choosing throws \`SoldOutException\` (or \`UnknownProductException\` for an unknown code), and every other button is refused with \`ActionNotAllowedException\`.

The part 1 rules still hold.`,
    hints: [
      'Keep the stock out of the states: an `Inventory` class with `productAt`, `stockOf`, `takeOne` and `allEmpty` gives every state one place to ask.',
      'Sold out for the whole machine is a new state class, `SoldOutState`. Only the state that hands over the tray needs to know when to move there.',
      'Give the machine one helper that returns a new IdleState while any slot has stock, or a new SoldOutState when every slot is empty. The constructor and `collect` both use it.',
    ],
    solutionNotes:
      '`Inventory` owns the stock, and the machine passes the states only the calls they need. Sold out became a fourth state class without changing what the other states do: `DispensedState` now asks the machine whether to go back to `IDLE` or on to `SOLD_OUT`. A choice of an empty slot is a rule inside `IdleState`, not a state of its own.',
    openFirst: 'vendingmachine/service/VendingMachine.java',
  }),
  problemPart('vending-machine', 3, diagram, {
    requirement: 'Part 3: operators need a refill mode, and customers want to pay with a prepaid card as well as coins.',
    brief: `The \`REFILL\` status, the \`PaymentMethod\` interface (\`charge(long cents)\`) and \`PaymentDeclinedException\` are given.

- \`pay(PaymentMethod method)\`: in \`SELECTED\` with no coins inserted, charges the price and moves to \`DISPENSED\` with no change. If coins are already in, throw \`ActionNotAllowedException\`. If the method throws \`PaymentDeclinedException\`, let it through: the machine stays \`SELECTED\` and the stock is untouched.
- \`PrepaidCard(String id, long balanceCents)\` implements \`PaymentMethod\`: it pays from its balance and throws \`PaymentDeclinedException\` for a price above it. Reject a negative balance or a charge of zero or less with \`IllegalArgumentException\`. Add \`long balanceCents()\`.
- \`startRefill()\`: from \`IDLE\` or \`SOLD_OUT\` to \`REFILL\`; refused in any other state.
- \`restock(String code, int quantity)\`: only in \`REFILL\`. Throw \`IllegalArgumentException\` for a quantity below 1 and \`UnknownProductException\` for an unknown code.
- \`finishRefill()\`: from \`REFILL\` to \`IDLE\`, but refused while every slot is still empty.

In \`REFILL\`, every customer button is refused. A design check makes sure no class in \`vendingmachine.service\` names \`PrepaidCard\` or any other concrete payment method.`,
    hints: [
      'A new mode is a new state class, `RefillState`. A new button is a new method on `VendingState`, with a default that refuses it, so only the states that accept it change.',
      'The customer chooses how to pay, so `pay` receives a `PaymentMethod` per call. `SelectedState` charges the price through it and reuses the same dispense step as coins.',
      'Charge first, then take the stock and move to DISPENSED: if `charge` throws, nothing has changed yet. In `finishRefill`, check that some slot has stock before moving to IDLE.',
    ],
    solutionNotes:
      'Refill mode is one new class, and the four new buttons are default methods on `VendingState` that refuse, so `IdleState` and `SoldOutState` override `startRefill` and nothing else changed. Payment methods are a Strategy passed into `pay`, so the machine never knows which card it is charging. `SelectedState` charges before it touches the stock, so a declined card leaves no trace.',
    openFirst: 'vendingmachine/service/VendingMachine.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'vending-machine',
  number: 3,
  title: 'Vending machine',
  tier: 1,
  flagship: true,
  styles: ['OOD', 'MC'],
  minutes: 90,
  prompt: 'Design a vending machine. A customer picks a product, pays, and gets the product and any change.',
  askTheInterviewer: [
    {
      q: 'How does a customer pay?',
      answer: 'Coins for now: nickels, dimes, quarters and dollar coins. Card payments may come later.',
      importance: 'mustAsk',
      why: 'It decides the `Coin` [[enum]], money as `long` cents, and change-making. "Cards later" warns you that payment will vary.',
    },
    {
      q: 'Does the customer choose first or pay first?',
      answer: 'Choose first, then pay. Cancel gives the coins back.',
      importance: 'mustAsk',
      why: 'The order of the buttons is the [[state-machine|state machine]]. Get it wrong and every state rejects the wrong events.',
    },
    {
      q: 'What should happen when a product runs out?',
      answer: 'Refuse that slot. When everything is empty, the machine shows sold out and refuses money.',
      importance: 'mustAsk',
      why: 'It adds stock tracking and a sold-out state for the whole machine, which is part 2.',
    },
    {
      q: 'Will the machine have other modes, such as maintenance or refilling?',
      answer: 'Yes. Staff will need a refill mode soon.',
      importance: 'mustAsk',
      why: 'More modes are coming, so a class per state pays off now, instead of status checks repeated in every method.',
    },
    {
      q: 'Does the machine ever run out of coins for change?',
      answer: 'Assume it always has enough for now.',
      importance: 'useful',
      why: 'With unlimited coins, a simple largest-first loop always finds the change. Limited coins would need a coin box and an "exact change only" rule.',
    },
    {
      q: 'Can one customer buy several items at once?',
      answer: 'No, one item per purchase.',
      importance: 'useful',
      why: 'It keeps a purchase to one product and one tray, so `Pickup` holds at most one item.',
    },
    {
      q: 'What happens to the product if the customer walks away?',
      answer: 'It waits in the tray, and the next customer can’t buy until someone takes it.',
      importance: 'useful',
      why: 'It gives the machine a Dispensed state between paying and the next customer.',
    },
    {
      q: 'Are prices always multiples of 5 cents?',
      answer: 'Yes.',
      importance: 'useful',
      why: 'The smallest coin is a nickel, so with that rule, change can always be made exactly.',
    },
    {
      q: 'Do we need sales reports or remote monitoring?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'It keeps the round to one machine. A sales log would be a listener added later.',
    },
    {
      q: 'Is the machine used by several people at once, for example through an app?',
      answer: 'No, one customer at a time at the keypad.',
      importance: 'useful',
      why: 'It means no locking is needed, though you should still say what would be shared if an app arrived.',
    },
    {
      q: 'What brand of coin acceptor does the machine use?',
      answer: 'Hardware is out of scope; assume coins arrive as Coin values.',
      importance: 'irrelevant',
      why: 'The design starts where a coin is already recognized. The device behind it changes nothing in the classes.',
    },
    {
      q: 'Should the screen show product photos?',
      answer: 'The screen is not part of this design.',
      importance: 'irrelevant',
      why: 'Display details belong to the user interface, not to the machine’s rules.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Let a customer choose a product by slot code, pay with coins, and collect the product with the fewest coins of change.',
        'Give back the inserted coins when the customer cancels.',
        'Track the stock of each slot, refuse an empty slot, and refuse all customers when every slot is empty.',
        'Let an operator start refill mode, restock slots, and finish refilling.',
        'Accept a prepaid card as well as coins.',
      ],
      nonFunctional: [
        'Extensible: a new payment method is a new class, and a new mode is a new state class.',
        'Every refused button throws a clear exception and changes nothing.',
        'In-memory only, and safe for one customer at a time; the walkthrough says what changes for several.',
      ],
      outOfScope: [
        'Coin acceptor and card reader hardware.',
        'Running out of change coins, sales reports and remote monitoring.',
        'Buying several items in one purchase.',
      ],
    },
    useCases: [
      'A customer chooses chips, inserts a dollar, and collects the chips with 35 cents of change.',
      'A customer chooses a cola, changes their mind, cancels, and collects their coins.',
      'A customer pays for a cola with a prepaid card.',
      'An operator refills a sold-out machine and puts it back in service.',
    ],
    api: [
      { signature: 'VendingMachine(List<Slot> slots)', description: 'Builds the machine. Throws IllegalArgumentException for no slots or a code listed twice; starts IDLE, or SOLD_OUT when nothing is in stock.' },
      { signature: 'void select(String code)', description: 'Chooses a product. Throws UnknownProductException, SoldOutException, or ActionNotAllowedException outside IDLE.' },
      { signature: 'void insert(Coin coin)', description: 'Adds a coin; once the price is covered, the product and change go to the tray. Throws ActionNotAllowedException outside SELECTED.' },
      { signature: 'void pay(PaymentMethod method)', description: 'Pays the whole price another way. Throws PaymentDeclinedException, or ActionNotAllowedException if coins are already in.' },
      { signature: 'Pickup collect()', description: 'Empties the tray and moves to IDLE or SOLD_OUT. Throws ActionNotAllowedException when the tray is empty.' },
      { signature: 'void startRefill()', description: 'An operator opens the machine for refilling. Throws ActionNotAllowedException unless the machine is IDLE or SOLD_OUT.' },
      { signature: 'void restock(String code, int quantity)', description: 'Adds stock during a refill. Throws IllegalArgumentException for a quantity below 1, and ActionNotAllowedException outside REFILL.' },
      { signature: 'void finishRefill()', description: 'Closes the machine after a refill. Throws ActionNotAllowedException while every slot is still empty.' },
    ],
    entities: [
      { name: 'VendingMachine', why: 'The one class callers use. It forwards each button to its current state.' },
      { name: 'VendingState', why: 'One method per button; default methods refuse, so each state lists only what it accepts.' },
      { name: 'SelectedState', why: 'Holds the chosen product and the coins inserted, and makes the change.' },
      { name: 'DispensedState', why: 'Holds the tray until the customer collects it.' },
      { name: 'SoldOutState', why: 'Refuses everything except a refill when every slot is empty.' },
      { name: 'RefillState', why: 'Lets an operator restock and turns customers away.' },
      { name: 'Inventory', why: 'Owns the stock, so no state keeps its own counts.' },
      { name: 'PaymentMethod', why: 'The variation point for paying without coins; PrepaidCard is the first.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'State',
        why: 'The same button means something different in each stage: a coin is refused when idle, counted when a product is chosen and refused again in refill mode. Each stage is a class behind `VendingState`, so the rules for one stage live in one file and a new mode is a new class.',
      },
      {
        pattern: 'Strategy',
        why: 'Payment methods vary independently of the machine, so `pay` takes any `PaymentMethod`. The customer chooses one per purchase, and a new method never edits the machine.',
      },
      {
        pattern: 'Facade',
        why: '`VendingMachine` is the single entry point for customers and operators. It hides the states, the inventory and the change-making behind a handful of buttons, and it stays small because the states hold the rules.',
      },
      {
        pattern: 'Value Object',
        why: '`Product`, `Slot` and `Pickup` are immutable [[record|records]], and `Coin` is an enum with its value in cents.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Chain of Responsibility',
        why: 'Change-making is the usual place to try it, with one handler per coin size. But every coin size takes its share and the shares add up, which is a loop over the coins from largest to smallest, a [[greedy-algorithm|greedy algorithm]]. A chain would add four classes and no flexibility the loop lacks.',
      },
      {
        pattern: 'Singleton',
        why: 'One machine today is not a rule of the domain, and every test needs a fresh machine. Create it in `Main` and pass it around.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing reacts to a sale yet. A sales report or a low-stock alert would add a listener notified after each sale.',
      },
    ],
    sequence: buySequence,
    states: machineStates,
    solution,
    solutionNotes: {
      'vendingmachine/service/VendingMachine.java:15': 'The one field that changes. Every public method forwards to whatever state object it holds.',
      'vendingmachine/service/VendingMachine.java:29': 'No if or switch on the status: the state object decides what a coin means.',
      'vendingmachine/service/VendingMachine.java:94': 'One rule picks the resting state from the stock, and the constructor and collect both use it.',
      'vendingmachine/service/VendingMachine.java:99': 'Package-private, like the state classes, so only code in this package can switch states.',
      'vendingmachine/service/VendingState.java:13': 'A package-private interface. Callers never see the states, only the buttons on VendingMachine.',
      'vendingmachine/service/VendingState.java:53': 'Every default method refuses through this one helper, so a state overrides only the buttons it accepts.',
      'vendingmachine/service/SelectedState.java:22': 'The purchase data lives in the state: a new choice gets a new SelectedState with an empty list.',
      'vendingmachine/service/SelectedState.java:54': 'Charge first. If the card is declined, the exception leaves before the stock or the state changes.',
      'vendingmachine/service/SelectedState.java:72': 'Greedy change-making: the largest coin that fits, again and again. It is exact for these coin values and prices in steps of 5 cents.',
      'vendingmachine/service/IdleState.java:23': 'A sold-out slot is a rule inside IDLE, not a state: the machine still sells the other slots.',
      'vendingmachine/service/RefillState.java:26': 'An empty machine cannot leave refill mode, so customers never meet a machine with nothing to sell.',
      'vendingmachine/strategy/PrepaidCard.java:24': 'The card checks its balance before taking anything, so a declined charge leaves the balance as it was.',
    },
    demoOutput: demoOutput('vending-machine-p3'),
    concurrency:
      'The three parts ask for one customer at a time, so nothing here is shared between threads. If a phone app could also buy from the machine while someone stood at the keypad, the machine’s current state and the stock would be shared, and every button is a [[check-then-act]]: read the state, act, switch to the next state.\n\nThe guard would be one lock for the whole machine, making each public method of `VendingMachine` `synchronized`. One lock is the right size because a machine is one state machine: two buttons must never run against the same state at once, and each button takes microseconds. Per-slot locks would not help, since a sale reads the state and the stock together.',
    edgeCases: [
      'A coin before any choice, a second choice, or cancel with nothing chosen: ActionNotAllowedException, and nothing changes.',
      'A slot with no stock: SoldOutException, while the other slots still sell.',
      'The last item sells: the machine stays DISPENSED until the tray is collected, then becomes SOLD_OUT.',
      'Overpaying with several coins, such as three quarters and a dollar for a 125-cent cola: change of two quarters.',
      'A declined card: PaymentDeclinedException, the machine stays SELECTED, and no stock is taken.',
      'Paying by card after inserting coins: refused, so a customer is never charged twice.',
      'Finishing a refill with every slot still empty: refused.',
    ],
    testsExplained: [
      {
        test: 'cancel puts the inserted coins in the tray, and collect gives them back',
        proves: 'A refund goes through the same tray as a sale, and the exact coins come back.',
      },
      {
        test: 'overpaying gives change in the fewest coins, largest first',
        proves: 'The change loop takes the largest coin that fits, and the tray lists it first.',
      },
      {
        test: 'selling the last item makes the machine SOLD_OUT once the tray is collected',
        proves: 'The move to SOLD_OUT happens on collect, not on payment, so the tray is never lost.',
      },
      {
        test: 'a declined card leaves the machine waiting for payment',
        proves: 'The charge happens before any change of stock or state.',
      },
      {
        test: 'refill mode turns customers away until the operator finishes',
        proves: 'In REFILL, every customer button is refused, and finishing goes back to IDLE.',
      },
      {
        test: 'finishing a refill with every slot still empty is refused',
        proves: 'The refill state checks the stock before it lets the machine close.',
      },
      {
        test: 'the machine and its states depend only on the PaymentMethod interface, never on a concrete method',
        proves: 'An ArchUnit rule proves no class in the service package names PrepaidCard, so a new payment method plugs in without edits.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if staff can charge snacks to their team’s monthly budget?',
        change:
          'Add `TeamBudget`, one more `PaymentMethod` that charges a budget and keeps each charge for the statement. Nothing in `vendingmachine.service` changes, which is the point of passing the payment method in. Only `Main` shows the new option.',
        before: pickFiles(solution, ['vendingmachine/Main.java']),
        after: unitFiles(`${EXT}/ext-team-budget`, { only: ['TeamBudget.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a technician can take the machine out of service for a repair?',
        change:
          'The new mode is one new class, `OutOfServiceState`, plus an `OUT_OF_SERVICE` status. The two new buttons are default methods on `VendingState` that refuse, so only `IdleState` and `SoldOutState`, where the technician may start, override `takeOutOfService`. This is the State pattern’s trade-off: a new state costs a class, and a new event touches the states that accept it.',
        before: pickFiles(solution, ['Status.java', 'VendingState.java', 'IdleState.java', 'SoldOutState.java', 'service/VendingMachine.java']),
        after: unitFiles(`${EXT}/ext-out-of-service`, {
          only: ['Status.java', 'VendingState.java', 'IdleState.java', 'SoldOutState.java', 'OutOfServiceState.java', 'service/VendingMachine.java'],
        }),
      },
    ],
    complexity: [
      { operation: 'select, with S slots', time: 'O(1): two hash map lookups', space: 'O(1)' },
      { operation: 'insert, with C coins inserted so far', time: 'O(C) to add up the balance, plus a few steps to make change', space: 'O(C) for the coins held' },
      { operation: 'collect, which checks whether every slot is empty', time: 'O(S)', space: 'O(1)' },
    ],
    mistakes: [
      'One big switch on the status inside every method of `VendingMachine`. Each new mode then edits every method; a class per state keeps a mode in one file.',
      'Keeping the inserted coins in `VendingMachine` instead of in `SelectedState`. Then they have to be reset by hand, and a forgotten reset hands the next customer someone else’s balance.',
      'Changing the stock before the card is charged. A declined card then leaves the stock one short.',
      'Making the state classes public, or giving the machine a public setState. Any caller could then jump the machine into any state.',
      'Building change-making as a Chain of Responsibility with a class per coin, when a loop over the coins does the same job.',
      'Money as double dollars, which turns 35 cents of change into 0.35000000000000003.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: ['Select, pay, change and cancel work for coins, with money in cents.', 'Wrong-state buttons fail with a clear exception instead of doing something odd.'],
      },
      {
        level: 'mid',
        signals: ['One class per state behind an interface, with the machine only forwarding buttons.', 'Stock lives in its own class, and payment methods sit behind an interface.'],
      },
      {
        level: 'senior',
        signals: [
          'Explains the State pattern’s trade-off: a new state is a class, while a new event touches every state that accepts it.',
          'Says when not to use patterns, such as change-making as a loop rather than a chain, and what one lock would guard if an app arrived.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Why use the State pattern instead of a status enum and a switch in each method?',
      a: 'With a switch, every method repeats the same status checks, and each new mode edits all of them. With a class per state, the rules for one stage sit in one file, and wrong buttons are refused in one place by default. For two or three states with little behavior, an enum and a switch would be fine.',
    },
    {
      q: 'How would you add a mobile wallet as a payment method?',
      a: 'Write a class that implements `PaymentMethod` and asks the wallet to approve the charge, then let the customer pass it to `pay`. The machine and its states do not change, and a design check already proves they never name a concrete method.',
    },
    {
      q: 'A customer at the keypad and a phone app buy the last cola at the same moment. What happens?',
      a: 'In this design only the keypad exists, so it cannot happen. With an app, both calls would read the same state and stock, so I would make every public method of `VendingMachine` synchronized on one lock. Then one purchase completes, and the other sees the slot sold out.',
    },
    {
      q: 'What if the machine can run out of coins for change?',
      a: 'Keep a coin box with counts per coin, take change only from what is in it, and refuse a sale it cannot change, keeping the customer in SELECTED. With limited coins, largest-first can fail where another mix works, so the change step would search for a mix instead.',
    },
    {
      q: 'Why is change-making not a Chain of Responsibility?',
      a: 'A chain fits when each handler decides whether to deal with a request or pass it on. Here every coin size takes its share and the results add up, which is simply a loop over the coins.',
    },
    {
      q: 'How would you add an out-of-service mode?',
      a: 'Add an `OutOfServiceState` class and an `OUT_OF_SERVICE` status, plus two buttons whose default refuses. Only the states a technician may start from override the new button, so the change is one new class and a few small edits.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Choose, pay, change, cancel and collect work; sold-out slots are refused; refill mode turns customers away.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'A class per state behind one interface, payment methods behind a Strategy, and no pattern where a loop will do.', weight: 15, lessonId: 'state' },
    { area: 'responsibilities', item: '`VendingMachine` only forwards buttons, each state decides its own, and `Inventory` owns the stock.', weight: 15, lessonId: 'responsibilities' },
    { area: 'extensibility', item: 'A new payment method needs no edits to the machine, and a new mode is a new state class.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'validation', item: 'Every refused button throws a clear exception and changes nothing, and a declined card leaves the stock alone.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'States and the inventory are package-private, so no caller can switch the machine into a state.', weight: 10, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Tests cover what each state refuses as well as the happy path, and `Main` walks through every part.', weight: 10, lessonId: 'testing-design' },
  ],
};

export default problem;
