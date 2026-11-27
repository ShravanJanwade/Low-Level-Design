import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/car-rental';

/** The rental company's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'car',
      name: 'Car',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'plate', type: 'String', isFinal: true },
        { visibility: '-', name: 'carClass', type: 'CarClass', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'fleet',
      name: 'Fleet',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [
        { visibility: '-', name: 'cars', type: 'List<Car>', isFinal: true },
        { visibility: '-', name: 'branches', type: 'List<String>', isFinal: true },
        { visibility: '-', name: 'branchByPlate', type: 'Map<String, String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'carsAt', params: 'branch, carClass', returns: 'List<Car>' },
        { visibility: '+', name: 'branchOf', params: 'plate: String', returns: 'String' },
        { visibility: '+', name: 'move', params: 'plate, toBranch', returns: 'String' },
      ],
    },
    {
      id: 'service',
      name: 'RentalService',
      kind: 'class',
      x: 74,
      y: 2,
      fields: [
        { visibility: '-', name: 'fleet', type: 'Fleet', isFinal: true, since: 2 },
        { visibility: '-', name: 'pricing', type: 'PricingStrategy', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'reservations', type: 'Map<String, Reservation>', isFinal: true },
        { visibility: '-', name: 'nextReservationNumber', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'reserve', params: 'customer, …', returns: 'Reservation' },
        { visibility: '+', name: 'availableCars', params: '…', returns: 'List<Car>' },
        { visibility: '+', name: 'pickUp', params: 'reservationId: String', returns: 'Reservation' },
        { visibility: '+', name: 'returnCar', params: 'reservationId: String', returns: 'Receipt' },
        { visibility: '+', name: 'transfer', params: 'plate, toBranch', returns: 'Transfer', since: 2 },
      ],
    },
    {
      id: 'reservation',
      name: 'Reservation',
      kind: 'record',
      x: 74,
      y: 46,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'carClass', type: 'CarClass', isFinal: true },
        { visibility: '-', name: 'plate', type: 'String', isFinal: true },
        { visibility: '-', name: 'period', type: 'RentalPeriod', isFinal: true },
        { visibility: '-', name: 'addOns', type: 'Set<AddOn>', isFinal: true, since: 1 },
        { visibility: '-', name: 'status', type: 'ReservationStatus', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'withStatus', params: 'newStatus', returns: 'Reservation' },
        { visibility: '+', name: 'isOpen', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'period',
      name: 'RentalPeriod',
      kind: 'record',
      x: 74,
      y: 88,
      fields: [
        { visibility: '-', name: 'start', type: 'LocalDate', isFinal: true },
        { visibility: '-', name: 'end', type: 'LocalDate', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'of', params: 'start, end', returns: 'RentalPeriod', isStatic: true },
        { visibility: '+', name: 'days', params: '', returns: 'int' },
        { visibility: '+', name: 'overlaps', params: 'other: RentalPeriod', returns: 'boolean' },
      ],
    },
    {
      id: 'pricing',
      name: 'PricingStrategy',
      kind: 'interface',
      x: 150,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'priceCents', params: 'carClass, period', returns: 'long', isAbstract: true }],
    },
    {
      id: 'daily',
      name: 'DailyRates',
      kind: 'class',
      x: 204,
      y: 2,
      fields: [{ visibility: '-', name: 'centsPerDay', type: 'Map<CarClass, Long>', isFinal: true }],
      methods: [{ visibility: '+', name: 'priceCents', params: 'carClass, period', returns: 'long' }],
    },
    {
      id: 'charge',
      name: 'Charge',
      kind: 'interface',
      x: 150,
      y: 22,
      fields: [],
      methods: [
        { visibility: '+', name: 'lines', params: '', returns: 'List<ChargeLine>', isAbstract: true },
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
      ],
    },
    {
      id: 'rental',
      name: 'RentalCharge',
      kind: 'class',
      x: 136,
      y: 46,
      fields: [{ visibility: '-', name: 'line', type: 'ChargeLine', isFinal: true }],
      methods: [{ visibility: '+', name: 'lines', params: '', returns: 'List<ChargeLine>' }],
    },
    {
      id: 'addoncharge',
      name: 'AddOnCharge',
      kind: 'class',
      x: 180,
      y: 46,
      fields: [
        { visibility: '-', name: 'inner', type: 'Charge', isFinal: true },
        { visibility: '-', name: 'line', type: 'ChargeLine', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'lines', params: '', returns: 'List<ChargeLine>' }],
    },
    {
      id: 'latefee',
      name: 'LateReturnFee',
      kind: 'class',
      x: 224,
      y: 46,
      fields: [
        { visibility: '-', name: 'SURCHARGE_PERCENT', type: 'long', isStatic: true, isFinal: true },
        { visibility: '-', name: 'inner', type: 'Charge', isFinal: true },
        { visibility: '-', name: 'line', type: 'ChargeLine', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'lines', params: '', returns: 'List<ChargeLine>' }],
    },
    {
      id: 'addon',
      name: 'AddOn',
      kind: 'enum',
      x: 180,
      y: 68,
      constants: ['INSURANCE', 'GPS', 'CHILD_SEAT'],
      fields: [],
      methods: [
        { visibility: '+', name: 'label', params: '', returns: 'String' },
        { visibility: '+', name: 'priceCents', params: 'days: int', returns: 'long' },
      ],
    },
  ],
  relations: [
    { id: 'r-rents', from: 'service', to: 'car', kind: 'dependency', label: 'rents out' },
    { id: 'r-reservations', from: 'service', to: 'reservation', kind: 'association', navigable: true, label: 'reservations', toMultiplicity: '0..*', field: 'reservations' },
    { id: 'r-period', from: 'reservation', to: 'period', kind: 'association', navigable: true, toMultiplicity: '1', field: 'period' },
    { id: 'r-pricing', from: 'service', to: 'pricing', kind: 'association', navigable: true, label: 'pricing', toMultiplicity: '1', field: 'pricing' },
    { id: 'r-daily', from: 'daily', to: 'pricing', kind: 'realization' },
    { id: 'r-builds', from: 'service', to: 'charge', kind: 'dependency', label: 'builds' },
    { id: 'r-rental', from: 'rental', to: 'charge', kind: 'realization' },
    { id: 'r-addoncharge', from: 'addoncharge', to: 'charge', kind: 'realization' },
    { id: 'r-latefee', from: 'latefee', to: 'charge', kind: 'realization' },
    { id: 'r-addon-inner', from: 'addoncharge', to: 'charge', kind: 'association', navigable: true, label: 'inner', toMultiplicity: '1', field: 'inner', fromSide: 'top', toSide: 'right' },
    { id: 'r-late-inner', from: 'latefee', to: 'charge', kind: 'association', navigable: true, label: 'inner', toMultiplicity: '1', field: 'inner', fromSide: 'top', toSide: 'right' },
    { id: 'r-prices', from: 'addoncharge', to: 'addon', kind: 'dependency', label: 'prices' },
    { id: 'r-addons', from: 'reservation', to: 'addon', kind: 'association', navigable: true, toMultiplicity: '0..*', field: 'addOns' },
    { id: 'r-fleet', from: 'service', to: 'fleet', kind: 'association', navigable: true, label: 'fleet', toMultiplicity: '1', field: 'fleet' },
    { id: 'r-cars', from: 'fleet', to: 'car', kind: 'aggregation', label: 'cars', toMultiplicity: '0..*', field: 'cars' },
  ],
  stages: [
    {
      caption: 'Part 1: reserve, pick up and return. RentalService checks each car against its open reservations, and a PricingStrategy prices the days.',
      add: ['car', 'service', 'reservation', 'period', 'pricing', 'daily', 'r-rents', 'r-reservations', 'r-period', 'r-pricing', 'r-daily'],
      focus: ['service', 'pricing'],
    },
    {
      caption: 'Part 2: add-ons and late fees. The receipt is a chain of Charge decorators: the rental at the core, then one wrapper per add-on and one for a late return.',
      add: ['charge', 'rental', 'addoncharge', 'latefee', 'addon', 'r-builds', 'r-rental', 'r-addoncharge', 'r-latefee', 'r-addon-inner', 'r-late-inner', 'r-prices', 'r-addons'],
      focus: ['charge', 'addoncharge', 'latefee'],
    },
    {
      caption: 'Part 3: branches. Fleet knows where each car stands and moves it, so RentalService keeps only the reservations.',
      add: ['fleet', 'r-fleet', 'r-cars'],
      focus: ['fleet'],
    },
  ],
};

/** Returning an SUV with insurance one day late, as the final solution runs it. */
const returnSequence: SequenceSpec = {
  participants: [
    { id: 'clerk', label: 'clerk', kind: 'actor' },
    { id: 'rentals', label: 'rentals: RentalService' },
    { id: 'pricing', label: 'pricing: DailyRates' },
    { id: 'base', label: 'base: RentalCharge' },
    { id: 'insurance', label: 'insurance: AddOnCharge' },
    { id: 'late', label: 'late: LateReturnFee' },
  ],
  messages: [
    {
      from: 'clerk',
      to: 'rentals',
      label: 'returnCar("R2")',
      kind: 'sync',
      caption: 'Ben brings back the SUV he reserved from the 2nd to the 5th with insurance. It is the 6th. The service finds R2, checks that it is PICKED_UP and marks it RETURNED.',
    },
    { from: 'rentals', to: 'pricing', label: 'priceCents(SUV, 2nd to 5th)', kind: 'sync', caption: 'The service asks the pricing strategy for the three days reserved.' },
    { from: 'pricing', to: 'rentals', label: '27000', kind: 'return', caption: 'DailyRates charges three days at $90.00. The service never names DailyRates; Main chose it.' },
    { from: 'rentals', to: 'base', label: 'new RentalCharge("SUV rental", 27000)', kind: 'create', caption: 'The rental itself is the core of the chain: a charge with one line.' },
    {
      from: 'rentals',
      to: 'insurance',
      label: 'new AddOnCharge(base, INSURANCE, 3)',
      kind: 'create',
      caption: 'Each add-on wraps the charge before it. Insurance adds $15.00 for each of the three days reserved, never for the late day.',
    },
    { from: 'rentals', to: 'pricing', label: 'priceCents(SUV, 5th to 6th)', kind: 'sync', caption: 'The car came back after its return date, so the service prices the late day with the same strategy.' },
    { from: 'pricing', to: 'rentals', label: '9000', kind: 'return', caption: 'One late day at the usual SUV rate.' },
    { from: 'rentals', to: 'late', label: 'new LateReturnFee(insurance, 9000)', kind: 'create', caption: 'The late fee is the outermost wrapper. It adds half again: $135.00.' },
    {
      from: 'rentals',
      to: 'late',
      label: 'lines()',
      kind: 'sync',
      caption: 'The service asks only the outermost charge for its lines. Each wrapper asks the charge inside it first, then adds its own line.',
    },
    { from: 'late', to: 'rentals', label: 'rental, insurance, late return', kind: 'return', caption: 'Three lines in order: $270.00, $45.00 and $135.00.' },
    { from: 'rentals', to: 'clerk', label: 'receipt: $450.00', kind: 'return', caption: 'The receipt carries the lines and their total. The car is free again for anyone who reserves it.' },
  ],
};

/** A reservation's life, from reserve to return. */
const reservationStates: StateSpec = {
  states: [
    { id: 'reserved', label: 'RESERVED', x: 4, y: 8, description: 'A car is promised for the period. It blocks that car on those days.' },
    { id: 'pickedUp', label: 'PICKED_UP', x: 50, y: 8, description: 'The customer has the car. It still blocks its days, and it blocks the next pick-up until it comes back.' },
    { id: 'returned', label: 'RETURNED', x: 91, y: 8, description: 'The car is back and the receipt is paid. The reservation no longer blocks anything.' },
  ],
  initial: 'reserved',
  initialAt: { x: 11, y: 2 },
  transitions: [
    { id: 'pick-up', from: 'reserved', to: 'pickedUp', event: 'pickUp', guard: 'within its days, car back' },
    { id: 'return', from: 'pickedUp', to: 'returned', event: 'returnCar', action: 'build the receipt' },
  ],
  finals: [{ id: 'done', from: 'returned', event: 'receipt paid', x: 98, y: 22 }],
  events: ['pickUp', 'returnCar'],
  rejections: {
    'reserved:pickUp': 'Before the first day, on the return date or later, or while the car is still out with an earlier rental, pickUp throws IllegalStateException.',
    'reserved:returnCar': 'The car was never picked up, so returnCar throws IllegalStateException.',
    'pickedUp:pickUp': 'The customer already has the car: pickUp throws IllegalStateException.',
    'returned:pickUp': 'This rental is over. A new rental needs a new reservation.',
    'returned:returnCar': 'The car is already back, so returnCar throws IllegalStateException and charges nothing twice.',
  },
  description: 'A reservation is an immutable record, so each step stores a copy with the new status under the same id.',
};

const parts = [
  problemPart('car-rental', 1, diagram, {
    requirement: 'Part 1: customers reserve a class of car for some days, pick the car up, and pay when they bring it back.',
    brief: `Build \`RentalService\` in \`carrental.service\` and the pricing rule \`DailyRates\`. \`CarClass\`, \`Car\`, \`RentalPeriod\`, \`Reservation\`, \`ReservationStatus\`, \`ChargeLine\`, \`Receipt\`, the two exceptions, the \`PricingStrategy\` interface and \`ManualClock\` are given. A \`RentalPeriod\` runs from the pick-up date up to the return date, when the car is due back: \`RentalPeriod.of("2026-03-02", "2026-03-05")\` is three days, and \`overlaps\` says whether two periods share a day. The tests call:

- \`new RentalService(List<Car> fleet, PricingStrategy pricing, Clock clock)\`. Throw \`IllegalArgumentException\` for a plate listed twice.
- \`Reservation reserve(String customer, CarClass carClass, RentalPeriod period)\` reserves the car of the class with the lowest plate that is free for the whole period: no open reservation (\`RESERVED\` or \`PICKED_UP\`) of that car shares a day with it. Ids are \`"R1"\`, \`"R2"\` and so on.
- \`List<Car> availableCars(CarClass carClass, RentalPeriod period)\` lists those free cars, by plate.
- \`Reservation pickUp(String reservationId)\` turns a \`RESERVED\` reservation into \`PICKED_UP\`, from its first day until the day before its return date.
- \`Receipt returnCar(String reservationId)\` turns a \`PICKED_UP\` reservation into \`RETURNED\` and charges every day reserved, even after an early return. The receipt has one \`ChargeLine\`, such as \`"SUV rental"\` at \`pricing.priceCents(carClass, period)\`.
- \`Optional<Reservation> findReservation(String reservationId)\` finds a reservation by its id.
- \`new DailyRates(Map<CarClass, Long> centsPerDay)\` charges the class's rate for each day. Throw \`IllegalArgumentException\` when a class has no rate or a negative one.

Throw \`NoCarAvailableException\` when no car of the class is free; a refused reservation changes nothing and uses up no id. Throw \`ReservationNotFoundException\` for an unknown id, and \`IllegalStateException\` for a pick-up or return in the wrong status, a pick-up outside its days, or a pick-up while the car is still out with an earlier rental. A period that starts before today, by the clock, or a blank customer name throws \`IllegalArgumentException\` (a null name throws \`NullPointerException\`). A design check makes sure \`RentalService\` names only \`PricingStrategy\`, never \`DailyRates\`.`,
    hints: [
      'A car is free for a period when none of its open reservations overlaps it. Keep the reservations in a map by id, and the question becomes one filter over them for each car of the class.',
      'Sort the fleet by plate once, in the constructor, so "the free car with the lowest plate" is the first match. `RentalPeriod.overlaps` already treats the return date as free for the next customer.',
      '`Reservation` is a record, so `pickUp` and `returnCar` store `reservation.withStatus(...)` under the same id. Run every check first, including "is the car still out with someone else?", before you change anything.',
    ],
    solutionNotes:
      'Each reservation names one car, and a car is free for a period when none of its open reservations overlaps it, so availability is one filter over the reservations. The fleet is sorted by plate once, which makes the choice of car deterministic. Status changes store a new immutable record under the same id, and every check runs before any change.',
    openFirst: 'carrental/service/RentalService.java',
  }),
  problemPart('car-rental', 2, diagram, {
    requirement: 'Part 2: customers can add insurance and other extras, and a car that comes back late pays a late fee.',
    brief: `Customers can now add extras, and a late return costs more. \`AddOn\` (given) lists each extra with its receipt label and price: insurance $15.00 and GPS $5.00 for each day reserved, and a child seat $20.00 once per rental, and \`addOn.priceCents(days)\` works it out. \`Reservation\` now keeps its \`addOns\`, and the given \`Charge\` interface describes what a rental costs as receipt lines.

- \`Reservation reserve(String customer, CarClass carClass, RentalPeriod period, Set<AddOn> addOns)\` reserves as before and keeps the add-ons. The three-argument \`reserve\` means no add-ons.
- \`returnCar\` lists the rental first, then one line per add-on in \`AddOn\` order, priced for the days reserved and never for late days. An SUV for three days with insurance gives \`SUV rental\` 27000 and \`Insurance\` 4500.
- A car returned after its return date pays a \`"Late return"\` line last: the late days priced by the pricing strategy, plus half, rounded down to the cent. A car returned on its return date pays no late fee.

Build the receipt as a chain of [[decorator-pattern|decorators]]: the rental is the first \`Charge\`, and each add-on and the late fee is a \`Charge\` that wraps the one before it and adds its own line. A design check looks for a \`Charge\` that takes the \`Charge\` it wraps in its constructor, and the part 1 rules still hold.`,
    hints: [
      'A subclass for every mix of extras would explode. Instead, make one small `Charge` for the rental and wrap it once per add-on: each wrapper returns the lines of the charge inside it plus its own line.',
      'An `AddOnCharge(Charge inner, AddOn addOn, int days)` covers all three extras, because `AddOn` already knows how it is priced. The late fee is a second wrapper that takes the price of the late days and adds half.',
      'In `returnCar`, start from `new RentalCharge(carClass + " rental", price)`, loop over `reservation.addOns()` (they come in `AddOn` order) to wrap it, and wrap it once more when today is after `period.end()`, pricing `new RentalPeriod(period.end(), today)`.',
    ],
    solutionNotes:
      'The receipt is a chain of [[decorator-pattern|decorators]]: `RentalCharge` at the core, one `AddOnCharge` per extra, and a `LateReturnFee` on the outside when the car is late. Each wrapper adds one line and asks the charge inside it for the rest, so a new extra is one enum constant and the service never changes. The late fee reuses the pricing strategy for the late days, so a new rate plan prices late days too.',
    openFirst: 'carrental/service/RentalService.java',
  }),
  problemPart('car-rental', 3, diagram, {
    requirement: 'Part 3: the company opens several branches, each with its own cars, and managers move cars between branches.',
    brief: `Every car now stands at one branch, reservations are made at a branch, and managers move idle cars between branches. \`Transfer\` is given, and \`NoCarAvailableException\` gains a constructor that names the other branches.

- Replace the constructor with \`RentalService(Map<String, List<Car>> fleetByBranch, PricingStrategy pricing, Clock clock)\`. Throw \`IllegalArgumentException\` for no branches, a blank branch name, or a plate listed twice anywhere.
- \`reserve(String customer, String branch, CarClass carClass, RentalPeriod period)\`, and the same with \`Set<AddOn> addOns\`, take the free car of the class with the lowest plate at that branch. When there is none, throw \`NoCarAvailableException\` whose \`otherBranches()\` lists, by name, the other branches with a car of the class free for the whole period.
- \`List<Car> availableCars(String branch, CarClass carClass, RentalPeriod period)\` lists the branch's free cars of the class, by plate.
- \`Transfer transfer(String plate, String toBranch)\` moves the car and returns the plate, both branches and today's date. A car with an open reservation (\`RESERVED\` or \`PICKED_UP\`) cannot move: throw \`IllegalStateException\`.
- \`String branchOf(String plate)\` says where a car stands now.

Throw \`IllegalArgumentException\` for an unknown branch or plate, and for a transfer to the branch the car already stands at. The old constructor and the branch-less \`reserve\` and \`availableCars\` go away; pick-ups, returns and receipts work as before.`,
    hints: [
      'Which car stands where is a new responsibility, and it changes with every transfer. Give it its own class, such as a `Fleet`, so `RentalService` keeps only the reservations.',
      'A map from plate to branch answers `branchOf` and `carsAt(branch, carClass)`, and a transfer is one `put`. Keep the branch names sorted, so the refusal lists them in a fixed order.',
      'Before a transfer, look for an open reservation of the car and refuse if there is one: the reservation counts on finding the car where it was booked. For the refusal, ask `availableCars` of every other branch and keep those with a car.',
    ],
    solutionNotes:
      'A `Fleet` class now owns which car stands where: it validates the branches, lists the cars of a class at a branch, and moves a car on a transfer. `RentalService` keeps the reservations and refuses to move a car that an open reservation is counting on. The refusal asks every other branch the same availability question, so the clerk knows where a transfer could come from.',
    openFirst: 'carrental/service/RentalService.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'car-rental',
  number: 23,
  title: 'Car rental',
  tier: 2,
  styles: ['OOD'],
  minutes: 45,
  prompt: 'Design a car rental system. Customers reserve a car, pick it up, and pay when they bring it back.',
  askTheInterviewer: [
    {
      q: 'Do customers reserve a particular car, or a class of car?',
      answer: 'A class, such as economy or an SUV (sport utility vehicle). The company chooses the car; for this round, choose it when the reservation is made.',
      importance: 'mustAsk',
      why: 'It decides the inventory model. Choosing the car at reservation time turns "is a car free?" into an overlap check against that car\'s own reservations.',
    },
    {
      q: 'Is the return date one of the rental days?',
      answer: 'No. A car rented from the 2nd to the 5th is three days, due back on the 5th, and the next customer may take it that day.',
      importance: 'mustAsk',
      why: 'It makes a rental period a [[half-open-interval|half-open interval]]. Count the return date and every back-to-back rental is refused or charged a day twice.',
    },
    {
      q: 'How is a rental priced?',
      answer: 'A daily rate for each class, for now. Discounts for long rentals are already being discussed.',
      importance: 'mustAsk',
      why: '"For now" marks pricing as a [[variation-point|variation point]], so a `PricingStrategy` interface earns its place, with money in `long` cents.',
    },
    {
      q: 'What extras can customers add, and how is each one charged?',
      answer: 'Insurance and a GPS (Global Positioning System) navigator cost a fixed amount per day, and a child seat costs a fixed amount once. More extras will come.',
      importance: 'mustAsk',
      why: 'Extras stack in any mix and each adds a line to the receipt, which is exactly what the [[decorator-pattern|Decorator pattern]] is for. A subclass per mix would explode.',
    },
    {
      q: 'What happens when a car comes back late?',
      answer: 'Each late day costs the usual price for that day plus half.',
      importance: 'mustAsk',
      why: 'It adds a late fee that depends on the return date, so the service needs an injected [[clock]] and reuses the pricing strategy for the late days.',
    },
    {
      q: 'Does the company have more than one branch?',
      answer: 'Yes. Every car stands at one branch, and managers move cars between branches when one runs short.',
      importance: 'useful',
      why: 'It adds a location that changes over time, which belongs in its own class, and a rule: a car that a reservation counts on must not move.',
    },
    {
      q: 'Can a customer bring the car back early, and get money back?',
      answer: 'They can bring it back early, but they pay for every day reserved.',
      importance: 'useful',
      why: 'It keeps the price fixed at reservation time and frees the car for the days that are left.',
    },
    {
      q: 'What if the reserved car is not back yet when the next customer arrives?',
      answer: 'For this round, the clerk cannot hand it over, so refuse the pick-up with a clear error.',
      importance: 'useful',
      why: 'Late returns make this possible. It is a guard in `pickUp`, and swapping in another free car is a good follow-up.',
    },
    {
      q: 'Can two clerks reserve cars at the same moment?',
      answer: 'Assume one clerk at a time for now. We may come back to it.',
      importance: 'useful',
      why: 'It keeps locks out of the parts, but you should still say what would be shared and how you would guard it.',
    },
    {
      q: 'Do we take payment, or check driving licences?',
      answer: 'No. Other systems do both; you hand them the receipt.',
      importance: 'useful',
      why: 'It takes payment and identity out of the round, so a receipt is just lines and a total.',
    },
    {
      q: 'Do reservations need to survive a restart?',
      answer: 'No. Keep everything in memory for this round.',
      importance: 'useful',
      why: 'It lets the service keep reservations in a map instead of a repository and a database.',
    },
    {
      q: 'What colors do the cars come in?',
      answer: 'All sorts.',
      importance: 'irrelevant',
      why: 'No rule depends on color: customers reserve a class, not a look.',
    },
    {
      q: 'Should the receipt be printed or emailed?',
      answer: 'Whatever the branch prefers.',
      importance: 'irrelevant',
      why: 'Delivery is presentation. Your design ends at returning a `Receipt`.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Reserve a free car of a class for a period, choosing the car with the lowest plate, and refuse when none is free.',
        'Hand the car over from the first day of the period, and take it back with a receipt for every day reserved.',
        'Add extras such as insurance, GPS and a child seat, each priced its own way, as lines on the receipt.',
        'Charge a late return for each late day at the usual price plus half.',
        'Run several branches: reserve at a branch, name the branches that have a car when one does not, and move idle cars between branches.',
      ],
      nonFunctional: [
        'Extensible: new rate plans and new extras plug in without editing `RentalService`.',
        'Deterministic: the car chosen, the order of receipt lines and the branch list never depend on hash order or the system clock.',
        'In-memory storage only, with dates from an injected `Clock`, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'Taking payment, checking driving licences, and recording damage.',
        'Several clerks at once; the walkthrough and an extension show how to guard it.',
        'One-way rentals returned at another branch, and keeping reservations across restarts.',
      ],
    },
    useCases: [
      'A customer reserves an SUV at the city branch for three days and is told which car is waiting.',
      'The customer picks the car up, brings it back a day late, and gets a receipt with the rental, the insurance and a late fee.',
      'A clerk finds no free SUV at the city branch and learns that the airport branch has one.',
      'A manager moves an idle SUV from the airport to the city, and the next reservation there gets it.',
    ],
    api: [
      {
        signature: 'RentalService(Map<String, List<Car>> fleetByBranch, PricingStrategy pricing, Clock clock)',
        description: 'Builds the company from its branches and their cars. Throws IllegalArgumentException for no branches, a blank branch name or a plate listed twice.',
      },
      {
        signature: 'Reservation reserve(String customer, String branch, CarClass carClass, RentalPeriod period, Set<AddOn> addOns)',
        description: 'Reserves the free car of the class with the lowest plate at the branch. Throws NoCarAvailableException, which names the other branches that have one.',
      },
      {
        signature: 'Reservation pickUp(String reservationId)',
        description: 'Hands the car over within its days. Throws IllegalStateException in the wrong status, outside the days, or while the car is still out.',
      },
      {
        signature: 'Receipt returnCar(String reservationId)',
        description: 'Takes the car back and returns the receipt: the rental, each add-on and any late fee. Throws IllegalStateException if the car was never picked up.',
      },
      {
        signature: 'Transfer transfer(String plate, String toBranch)',
        description: 'Moves an idle car to another branch. Throws IllegalStateException when an open reservation counts on the car.',
      },
      {
        signature: 'long priceCents(CarClass carClass, RentalPeriod period)',
        description: "PricingStrategy's one method: the price of renting one car of the class for the period, in cents.",
      },
      {
        signature: 'List<ChargeLine> lines()',
        description: "Charge's one abstract method: the receipt lines of this charge and every charge it wraps, in order.",
      },
    ],
    entities: [
      { name: 'RentalService', why: 'The service every clerk calls. It owns the reservations and the rules for reserving, handing over and taking back.' },
      { name: 'Fleet', why: 'Which car stands at which branch; the only class that moves a car.' },
      { name: 'Car', why: 'A plate and a class, as the company bought it.' },
      { name: 'Reservation', why: 'One customer, one car, one period and the extras chosen; an immutable record with a status.' },
      { name: 'RentalPeriod', why: 'The days from pick-up up to the return date, with the overlap rule in one place.' },
      { name: 'PricingStrategy', why: 'The variation point for rates; DailyRates is the rule today.' },
      { name: 'Charge', why: 'What a rental costs, as receipt lines. Every add-on and fee is a Charge that wraps another.' },
      { name: 'AddOnCharge', why: 'The decorator for an extra: the lines inside it, plus one line for its add-on.' },
      { name: 'LateReturnFee', why: 'The decorator for a late return: the late days at the usual price plus half.' },
      { name: 'AddOn', why: 'The closed set of extras, each with its label and how it is priced.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Decorator',
        why: 'Extras stack in any mix, and each adds one line to the receipt. `RentalCharge` is the core, and `AddOnCharge` and `LateReturnFee` each wrap the `Charge` before them, so three extras are three wrappers instead of eight subclasses, and a new extra changes no class that charges.',
      },
      {
        pattern: 'Strategy',
        why: 'Rates vary on their own schedule, so pricing sits behind `PricingStrategy`, injected into the service. The late fee asks the same strategy for the late days, so a new rate plan prices late days too.',
      },
      {
        pattern: 'Value Object',
        why: '`Car`, `RentalPeriod`, `Reservation`, `ChargeLine` and `Receipt` are immutable [[record|records]]. A status change stores a copy, and `Reservation` copies its add-ons into an `EnumSet`, so nobody can change a reservation behind the service\'s back.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The service receives its pricing strategy and clock through the constructor, and `Main` is the [[composition-root|composition root]] that chooses them. The tests pass lambdas as pricing strategies the same way.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'One company today is not a rule of the domain, and a static instance would carry reservations from one test into the next. `Main` creates the service and passes it on.',
      },
      {
        pattern: 'State',
        why: 'A reservation moves through three statuses in one direction, and each method checks one status with a guard clause. The State pattern pays when each state behaves differently in many methods.',
      },
      {
        pattern: 'Builder',
        why: 'The five-argument `reserve` is close to the limit. If requests grew more options, such as a return branch or a promo code, a `ReservationRequest` record or a builder would read better than more parameters.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the parts reacts to a return. Telling the next customer that their car is back would add it.',
      },
    ],
    sequence: returnSequence,
    states: reservationStates,
    solution,
    solutionNotes: {
      'carrental/service/RentalService.java:30': 'Part 3 moved the cars and their branches into `Fleet`, so the service keeps only what it changes: the reservations.',
      'carrental/service/RentalService.java:52': 'The cars at the branch come sorted by plate, so "the first free car" is deterministic.',
      'carrental/service/RentalService.java:55': 'A refusal asks every other branch the same question, so the clerk learns where a transfer could come from.',
      'carrental/service/RentalService.java:73': 'A car that an open reservation counts on stays put, or the customer would arrive to find their car at another branch.',
      'carrental/service/RentalService.java:95': 'A late renter can still have the car when the next reservation starts, so pick-up checks that the car is back.',
      'carrental/service/RentalService.java:117': 'The chain starts with the rental itself, priced by the strategy for the days reserved.',
      'carrental/service/RentalService.java:120': 'One decorator per add-on. They come in `AddOn` order, because `Reservation` keeps them in an `EnumSet`.',
      'carrental/service/RentalService.java:124': 'The late fee wraps everything else and prices only the days after the return date.',
      'carrental/service/RentalService.java:141': 'Free means no open reservation of this car overlaps the period; a returned reservation no longer blocks it.',
      'carrental/model/RentalPeriod.java:31': 'The [[half-open-interval|half-open]] overlap rule: a period ending on the 5th and one starting on the 5th share no day.',
      'carrental/model/Fleet.java:26': 'A plate can stand at only one branch, so listing it twice is a configuration error caught at start-up.',
      'carrental/model/Fleet.java:64': 'A transfer is one map update: the car record itself never changes.',
      'carrental/charge/AddOnCharge.java:22': 'The decorator asks the charge it wraps for its lines, then adds its own. The service only ever talks to the outermost charge.',
      'carrental/charge/LateReturnFee.java:19': 'Half again, in whole cents: integer division rounds down.',
      'carrental/model/AddOn.java:26': 'Each extra knows how it is priced, per day or once, so `AddOnCharge` needs no switch.',
      'carrental/Main.java:33': 'Main is the composition root, the only place that names `DailyRates`.',
    },
    demoOutput: demoOutput('car-rental-p3'),
    concurrency: `**What would be shared.** Nothing in the three parts runs on two threads, but a real company has a clerk at every branch. Then the reservations and the fleet's branches are [[shared-mutable-state|shared mutable state]], and \`reserve\` is a [[check-then-act]]: find a free car, then record the reservation. Two clerks who both look before either records will promise one SUV to two customers, and \`transfer\` has the same shape: check that no reservation counts on the car, then move it.

**How to guard it.** One private lock in \`RentalService\` around both steps of \`reserve\` and \`transfer\`, and around the status changes in \`pickUp\` and \`returnCar\`, is enough. The same lock stops a transfer from moving a car that another clerk is promising at that moment. Building the receipt reads only the immutable reservation and the pricing strategy, so it runs after the lock is released, and the thread-safe extension does exactly this.

**Why not a lock per branch.** Most calls touch one branch, so a lock per branch sounds faster, but \`transfer\` touches two branches and the refusal looks at every branch. Taking two branch locks needs a fixed [[lock-ordering|order]], such as by branch name, or two transfers in opposite directions can [[deadlock]]. Reservations arrive minutes apart, so one lock costs nothing until measurements say otherwise.`,
    edgeCases: [
      'A car due back on the 5th can go out again on the 5th: rental periods are half-open.',
      'An early return frees the car for the days that are left, but the customer still pays for every day reserved.',
      'A car still out with a late renter cannot be picked up for the next reservation: IllegalStateException.',
      'A late return pays add-ons only for the days reserved; the late days pay the usual price plus half, rounded down to the cent.',
      'A pick-up before the first day, or on the return date or later, is refused.',
      'A transfer of a car with an open reservation, or to the branch it already stands at, is refused, and the car stays where it was.',
      'A branch with no free car names the other branches that have one, and an empty list when none does.',
      'A refused reservation changes nothing and uses no id.',
    ],
    testsExplained: [
      {
        test: 'add-ons appear in AddOn order, each priced its own way',
        proves: 'The decorators stack in a fixed order whatever order the customer asked in, and per-day and one-off prices both work.',
      },
      {
        test: 'a car returned two days late pays for the late days plus half',
        proves: 'The late fee wraps the rest of the receipt and prices only the late days, through the pricing strategy.',
      },
      {
        test: 'add-ons are charged for the days reserved, never for the late days',
        proves: 'Each wrapper adds exactly one line, and the late fee does not double-charge the extras.',
      },
      {
        test: 'a car due back on the 5th can be reserved again from the 5th',
        proves: 'Rental periods are half-open, so back-to-back rentals share no day.',
      },
      {
        test: 'a reservation takes a free car at its own branch, never one at another branch',
        proves: 'Availability is asked of one branch, so a car across town never satisfies a reservation here.',
      },
      {
        test: 'when a branch has no free car, the refusal names the branches that have one',
        proves: 'The refusal asks every other branch the same question, so the clerk knows where a transfer could come from.',
      },
      {
        test: 'a car with an open reservation cannot be transferred',
        proves: 'A transfer never strands a reservation, and a refused transfer leaves the car at its branch.',
      },
      {
        test: 'add-ons are decorators: some Charge takes the Charge it wraps in its constructor',
        proves: 'An ArchUnit check finds a `Charge` that wraps another, so the receipt is built by decoration rather than by one big method.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if the company adds roadside assistance at $3.00 a day?',
        change:
          'Add one constant to `AddOn`, with its label and its daily price. `AddOnCharge` already prices any add-on, the service already wraps one charge per add-on, and the receipt picks the new line up in enum order. No class that charges changes, which is the [[open-closed-principle|Open/Closed Principle]] at work.',
        before: pickFiles(solution, ['carrental/model/AddOn.java']),
        after: unitFiles(`${EXT}/ext-roadside-assistance`, { only: ['AddOn.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if rentals of a week or more get 10% off?',
        change:
          'Write `LongRentalDiscount`, a `PricingStrategy` that wraps another and takes the discount off long periods. It is a decorator again, this time around the pricing rule, so it combines with any rate plan. `Main` builds it around `DailyRates`, and `RentalService` does not change; late days are short, so they keep the normal price.',
        before: pickFiles(solution, ['carrental/Main.java']),
        after: unitFiles(`${EXT}/ext-long-rental-discount`, { only: ['LongRentalDiscount.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if clerks at every branch use the system at the same time?',
        change:
          'Give `RentalService` one private lock and hold it from "find a free car" to "record the reservation" in `reserve`, across the check and the move in `transfer`, and around the status changes. The receipt is still built after the lock is released. Its test holds two clerks inside `reserve` after they have chosen the last SUV: with the lock one gets it and the other is refused, and without it both get the same car.',
        before: pickFiles(solution, ['carrental/service/RentalService.java']),
        after: unitFiles(`${EXT}/ext-thread-safe`, { only: ['RentalService.java', 'ClerksTest.java'] }),
      },
    ],
    complexity: [
      { operation: 'reserve, with C cars of the class at the branch and R reservations', time: 'O(C × R): each car is checked against the reservations; an index from plate to its reservations makes it O(C × r)', space: 'O(C)' },
      { operation: 'returnCar, with A add-ons', time: 'O(A²) to copy the lines up the chain, which is tiny for a handful of extras', space: 'O(A)' },
      { operation: 'transfer', time: 'O(R) to look for an open reservation of the car', space: 'O(1)' },
      { operation: 'findReservation', time: 'O(1) on average: one hash map lookup', space: 'O(1)' },
    ],
    mistakes: [
      'A subclass for every mix of extras, such as `SuvWithInsuranceAndGps`. That is a [[class-explosion|class explosion]]; decorators stack the same extras at run time.',
      'A boolean per extra on the reservation and an `if` per boolean in the price code, so every new extra edits the service.',
      'Counting the return date as a rental day, which refuses back-to-back rentals or charges one day twice.',
      'Moving a car between branches while a reservation still counts on it, so the customer arrives to an empty bay.',
      'Picking "the first free car" from a `HashMap` or `HashSet`, so the car chosen changes from run to run.',
      'Charging add-ons for the late days on top of a late fee that already covers them, or reading the date from the system clock so the late-fee tests cannot pin it.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Reserve, pick up and return work, with records for the car, the period and the reservation, and money in cents.',
          'Full fleets and wrong statuses fail with named exceptions.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'A half-open period with one overlap rule, pricing behind an injected interface, and extras as decorators instead of flags or subclasses.',
          'A separate fleet class when branches arrive, and a transfer that refuses to strand a reservation.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Weighs choosing the car at reservation time against choosing it at pick-up, and explains what late returns do to each.',
          'Names the check-then-act in `reserve` and `transfer`, guards both with one lock, and explains why branch locks would need an order.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two clerks reserve the last SUV at the same moment. What happens?',
      a: 'In the parts as written, both could find the SUV free before either records a reservation, and both customers would be promised it. One lock around "find a free car, then record it" makes the second clerk see the car taken and refuse. The thread-safe extension adds that lock, and its test holds both clerks at the moment of choosing to prove it.',
    },
    {
      q: 'How would you add a new extra, such as roadside assistance?',
      a: 'Add a constant to `AddOn` with its label and price. `AddOnCharge` prices any add-on, so no class that charges changes, and the new line appears on receipts in enum order.',
    },
    {
      q: 'How would you give long rentals a discount?',
      a: 'Wrap the pricing strategy in a `LongRentalDiscount` that takes a percentage off periods of a week or more, and wire it in `Main`. The service only knows `PricingStrategy`, so it does not change.',
    },
    {
      q: 'What if the reserved car is not back when the next customer arrives?',
      a: 'Today `pickUp` refuses. A friendlier rule looks for another free car of the same class at the branch for the rest of the period, moves the reservation to it, and only refuses when there is none.',
    },
    {
      q: 'Why choose the car when the reservation is made, and not at pick-up?',
      a: 'It makes availability a simple overlap check per car, and it lets a transfer know which car is promised. Choosing at pick-up uses the fleet better, because reservations of a class only need a free car on each day, but then a late return or a transfer can leave a promised reservation with no car.',
    },
    {
      q: 'How would you support one-way rentals, returned at another branch?',
      a: 'Let `returnCar` take the return branch and move the car there in the same step. Any later reservation that expected the car at its old branch then needs another car, so check for one at return time, or refuse one-way returns for cars with later reservations.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Reserve, pick up, return, add-ons, late fees and transfers follow the rules, including half-open periods and refusals that change nothing.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Extras are decorators of one `Charge` interface, and pricing is a strategy; no subclass per mix of extras.', weight: 20, lessonId: 'decorator' },
    { area: 'extensibility', item: 'New rate plans and new extras plug in without editing `RentalService`.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: '`Fleet` owns where cars stand, `RentalService` owns reservations, and each charge owns one line of the receipt.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Unknown ids, branches and plates, wrong statuses and past periods fail fast with named exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'No public mutable state: reservations and receipts are immutable records, and add-ons are copied into an `EnumSet`.', weight: 5, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests pin the date with a manual clock and cover late, early and on-time returns, and `Main` shows every part running.', weight: 10, lessonId: 'testing-demoing' },
    { area: 'time', item: 'A working reserve, pick-up and return early, then extras and branches as they arrive.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
