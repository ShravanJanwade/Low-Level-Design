import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/food-delivery';

/** The food delivery app's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'catalog',
      name: 'Catalog',
      kind: 'class',
      x: 2,
      y: 2,
      minWidth: 62,
      fields: [{ visibility: '-', name: 'restaurants', type: 'Map<String, Restaurant>', isFinal: true }],
      methods: [
        { visibility: '~', name: 'restaurant', params: 'restaurantId: String', returns: 'Restaurant' },
        { visibility: '~', name: 'search', params: 'specification', returns: 'List<Restaurant>' },
      ],
    },
    {
      id: 'restaurant',
      name: 'Restaurant',
      kind: 'record',
      x: 2,
      y: 26,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'cuisine', type: 'String', isFinal: true },
        { visibility: '-', name: 'zone', type: 'String', isFinal: true },
        { visibility: '-', name: 'ratingTenths', type: 'int', isFinal: true },
        { visibility: '-', name: 'deliveryMinutes', type: 'int', isFinal: true },
        { visibility: '-', name: 'menu', type: 'List<MenuItem>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'service',
      name: 'FoodDeliveryService',
      kind: 'class',
      x: 76,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'catalog', type: 'Catalog', isFinal: true },
        { visibility: '-', name: 'dispatcher', type: 'Dispatcher', isFinal: true, since: 2 },
        { visibility: '-', name: 'orders', type: 'Map<String, Order>', isFinal: true },
        { visibility: '-', name: 'listeners', type: 'List<OrderListener>', isFinal: true, since: 1 },
        { visibility: '-', name: 'nextOrderNumber', type: 'long' },
      ],
      methods: [
        { visibility: '+', name: 'search', params: 'specification', returns: 'List<Restaurant>' },
        { visibility: '+', name: 'menu', params: 'restaurantId: String', returns: 'List<MenuItem>' },
        { visibility: '+', name: 'placeOrder', params: 'customer, restaurantId, quantities', returns: 'Order' },
        { visibility: '+', name: 'findOrder', params: 'orderId: String', returns: 'Optional<Order>' },
        { visibility: '+', name: 'addListener', params: 'listener: OrderListener', returns: 'void', since: 1 },
        { visibility: '+', name: 'accept', params: 'orderId: String', returns: 'Order', since: 1 },
        { visibility: '+', name: 'markReady', params: 'orderId: String', returns: 'Order', since: 1 },
        { visibility: '+', name: 'pickUp', params: 'orderId: String', returns: 'Order', since: 1 },
        { visibility: '+', name: 'deliver', params: 'orderId: String', returns: 'Order', since: 1 },
        { visibility: '+', name: 'cancel', params: 'orderId: String', returns: 'Order', since: 1 },
        { visibility: '+', name: 'assignPartner', params: 'orderId: String', returns: 'Order', since: 2 },
        { visibility: '+', name: 'freePartners', params: '', returns: 'List<DeliveryPartner>', since: 2 },
      ],
    },
    {
      id: 'order',
      name: 'Order',
      kind: 'record',
      x: 76,
      y: 66,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'customer', type: 'String', isFinal: true },
        { visibility: '-', name: 'restaurantId', type: 'String', isFinal: true },
        { visibility: '-', name: 'lines', type: 'List<OrderLine>', isFinal: true },
        { visibility: '-', name: 'status', type: 'OrderStatus', isFinal: true, since: 1 },
        { visibility: '-', name: 'partnerId', type: 'String', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
        { visibility: '+', name: 'withStatus', params: 'newStatus', returns: 'Order', since: 1 },
        { visibility: '+', name: 'withPartner', params: 'newPartnerId', returns: 'Order', since: 2 },
        { visibility: '+', name: 'partner', params: '', returns: 'Optional<String>', since: 2 },
      ],
    },
    {
      id: 'spec',
      name: 'Specification',
      kind: 'interface',
      typeParams: 'T',
      x: 48,
      y: 112,
      fields: [],
      methods: [
        { visibility: '+', name: 'isSatisfiedBy', params: 'candidate: T', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other', returns: 'Specification<T>' },
        { visibility: '+', name: 'or', params: 'other', returns: 'Specification<T>' },
        { visibility: '+', name: 'not', params: '', returns: 'Specification<T>' },
      ],
    },
    {
      id: 'cuisine',
      name: 'CuisineIs',
      kind: 'class',
      x: 20,
      y: 140,
      fields: [{ visibility: '-', name: 'cuisine', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'isSatisfiedBy', params: 'restaurant', returns: 'boolean' }],
    },
    {
      id: 'rating',
      name: 'RatingAtLeast',
      kind: 'class',
      x: 76,
      y: 140,
      fields: [{ visibility: '-', name: 'ratingTenths', type: 'int', isFinal: true }],
      methods: [{ visibility: '+', name: 'isSatisfiedBy', params: 'restaurant', returns: 'boolean' }],
    },
    {
      id: 'listener',
      name: 'OrderListener',
      kind: 'interface',
      x: 132,
      y: 66,
      fields: [],
      methods: [{ visibility: '+', name: 'orderChanged', params: 'order: Order', returns: 'void', isAbstract: true }],
    },
    {
      id: 'dispatcher',
      name: 'Dispatcher',
      kind: 'class',
      x: 160,
      y: 2,
      fields: [
        { visibility: '-', name: 'partners', type: 'List<DeliveryPartner>', isFinal: true },
        { visibility: '-', name: 'strategy', type: 'AssignmentStrategy', isFinal: true },
        { visibility: '-', name: 'orderByPartner', type: 'Map<String, String>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'freePartners', params: '', returns: 'List<DeliveryPartner>' },
        { visibility: '~', name: 'assign', params: 'order, restaurant', returns: 'DeliveryPartner' },
        { visibility: '~', name: 'release', params: 'partnerId: String', returns: 'void' },
      ],
    },
    {
      id: 'strategy',
      name: 'AssignmentStrategy',
      kind: 'interface',
      x: 160,
      y: 34,
      fields: [],
      methods: [{ visibility: '+', name: 'choose', params: 'order, restaurant, free', returns: 'Optional<DeliveryPartner>', isAbstract: true }],
    },
    {
      id: 'samezone',
      name: 'SameZoneFirst',
      kind: 'class',
      x: 160,
      y: 50,
      fields: [],
      methods: [{ visibility: '+', name: 'choose', params: 'order, restaurant, free', returns: 'Optional<DeliveryPartner>' }],
    },
  ],
  relations: [
    { id: 'r-catalog', from: 'service', to: 'catalog', kind: 'association', navigable: true, label: 'catalog', toMultiplicity: '1', field: 'catalog' },
    { id: 'r-restaurants', from: 'catalog', to: 'restaurant', kind: 'association', navigable: true, toMultiplicity: '0..*', field: 'restaurants' },
    { id: 'r-filters', from: 'catalog', to: 'spec', kind: 'dependency', label: 'filters with' },
    { id: 'r-cuisine', from: 'cuisine', to: 'spec', kind: 'realization' },
    { id: 'r-rating', from: 'rating', to: 'spec', kind: 'realization' },
    { id: 'r-orders', from: 'service', to: 'order', kind: 'association', navigable: true, label: 'orders', toMultiplicity: '0..*', field: 'orders' },
    { id: 'r-listeners', from: 'service', to: 'listener', kind: 'association', navigable: true, label: 'listeners', toMultiplicity: '0..*', field: 'listeners' },
    { id: 'r-dispatcher', from: 'service', to: 'dispatcher', kind: 'association', navigable: true, label: 'dispatcher', toMultiplicity: '1', field: 'dispatcher' },
    { id: 'r-strategy', from: 'dispatcher', to: 'strategy', kind: 'association', navigable: true, label: 'strategy', toMultiplicity: '1', field: 'strategy' },
    { id: 'r-samezone', from: 'samezone', to: 'strategy', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: browse and order. The service is a facade over a Catalog, and every search is a Specification built from small rules.',
      add: ['catalog', 'restaurant', 'service', 'order', 'spec', 'cuisine', 'rating', 'r-catalog', 'r-restaurants', 'r-filters', 'r-cuisine', 'r-rating', 'r-orders'],
      focus: ['service', 'spec'],
    },
    {
      caption: 'Part 2: the lifecycle. An order carries its status, and every change is told to each OrderListener.',
      add: ['listener', 'r-listeners'],
      focus: ['listener', 'order'],
    },
    {
      caption: 'Part 3: partners. A Dispatcher tracks who is busy and asks an AssignmentStrategy to choose, all under the service\'s one lock.',
      add: ['dispatcher', 'strategy', 'samezone', 'r-dispatcher', 'r-strategy', 'r-samezone'],
      focus: ['dispatcher', 'strategy'],
    },
  ],
};

/** Accepting an order and assigning a partner, as the final solution runs it. */
const assignSequence: SequenceSpec = {
  participants: [
    { id: 'kitchen', label: 'restaurant app', kind: 'actor' },
    { id: 'app', label: 'app: FoodDeliveryService' },
    { id: 'dispatcher', label: 'dispatcher: Dispatcher' },
    { id: 'strategy', label: 'strategy: SameZoneFirst' },
    { id: 'tracker', label: 'tracker: OrderListener' },
  ],
  messages: [
    {
      from: 'kitchen',
      to: 'app',
      label: 'accept("O1")',
      kind: 'sync',
      caption: 'Spice Route accepts Asha\'s order. Under its lock, the service checks that PLACED may become ACCEPTED and stores the new record.',
    },
    { from: 'app', to: 'tracker', label: 'orderChanged(O1 ACCEPTED)', kind: 'sync', caption: 'The service releases the lock first, then tells each listener in the order they were added.' },
    {
      from: 'kitchen',
      to: 'app',
      label: 'assignPartner("O1")',
      kind: 'sync',
      caption: 'The restaurant asks for a rider. The service takes its lock and checks that O1 is ACCEPTED or READY and has no partner yet.',
    },
    { from: 'app', to: 'dispatcher', label: 'assign(O1, Spice Route)', kind: 'sync', caption: 'Still inside the lock, the dispatcher lists the free partners: kiran, meera and ravi.' },
    {
      from: 'dispatcher',
      to: 'strategy',
      label: 'choose(O1, Spice Route, free)',
      kind: 'sync',
      caption: 'The strategy decides who goes. A second dispatcher thread that calls assignPartner now waits at the lock, so it cannot choose from the same list.',
    },
    { from: 'strategy', to: 'dispatcher', label: 'kiran', kind: 'return', caption: 'Spice Route is in the centre, and kiran and ravi work there, so kiran wins on the lower id.' },
    { from: 'dispatcher', to: 'app', label: 'kiran', kind: 'return', caption: 'The dispatcher checks that kiran really was free and marks him busy with O1. The service stores O1 with its partner.' },
    { from: 'app', to: 'tracker', label: 'orderChanged(O1 with kiran)', kind: 'sync', caption: 'Only after releasing the lock does the service tell the listeners, so a slow screen never holds up a dispatcher.' },
    { from: 'app', to: 'kitchen', label: 'O1, carried by kiran', kind: 'return', caption: 'The restaurant sees who is coming. The waiting dispatcher now gets the lock and finds kiran busy.' },
  ],
};

/** An order's lifecycle. */
const orderStates: StateSpec = {
  states: [
    { id: 'placed', label: 'PLACED', x: 4, y: 8, description: 'The customer has ordered. The restaurant has not answered yet.' },
    { id: 'accepted', label: 'ACCEPTED', x: 40, y: 8, description: 'The kitchen is cooking. A partner may be assigned from here on.' },
    { id: 'ready', label: 'READY', x: 78, y: 8, description: 'The food is packed. It can no longer be cancelled.' },
    { id: 'pickedUp', label: 'PICKED_UP', x: 78, y: 30, description: 'The partner has the food and is on the way.' },
    { id: 'delivered', label: 'DELIVERED', x: 78, y: 52, description: 'The customer has the food, and the partner is free again.' },
    { id: 'cancelled', label: 'CANCELLED', x: 22, y: 30, description: 'Called off before the food was ready. Any partner is free again.' },
  ],
  initial: 'placed',
  initialAt: { x: 10, y: 2 },
  transitions: [
    { id: 'accept', from: 'placed', to: 'accepted', event: 'accept' },
    { id: 'ready', from: 'accepted', to: 'ready', event: 'markReady' },
    { id: 'pick-up', from: 'ready', to: 'pickedUp', event: 'pickUp', guard: 'a partner is assigned' },
    { id: 'deliver', from: 'pickedUp', to: 'delivered', event: 'deliver', action: 'free the partner' },
    { id: 'cancel-placed', from: 'placed', to: 'cancelled', event: 'cancel', toSide: 'left', fromSide: 'bottom' },
    { id: 'cancel-accepted', from: 'accepted', to: 'cancelled', event: 'cancel', action: 'free any partner', fromSide: 'bottom', toSide: 'right' },
  ],
  finals: [
    { id: 'end-delivered', from: 'delivered', event: 'done', x: 86, y: 68 },
    { id: 'end-cancelled', from: 'cancelled', event: 'done', x: 30, y: 46 },
  ],
  events: ['accept', 'markReady', 'pickUp', 'deliver', 'cancel'],
  rejections: {
    'placed:markReady': 'The restaurant has not accepted the order, so markReady throws IllegalStateException and nothing changes.',
    'ready:cancel': 'The food is already cooked and packed, so cancel throws IllegalStateException.',
    'pickedUp:cancel': 'The food is on its way, so cancel throws IllegalStateException.',
    'delivered:cancel': 'DELIVERED is final: nothing moves an order on from here.',
    'cancelled:accept': 'CANCELLED is final: a cancelled order never comes back.',
    '*:accept': 'Only a PLACED order can be accepted. Any other status throws IllegalStateException.',
    '*:markReady': 'Only an ACCEPTED order can become READY.',
    '*:pickUp': 'Only a READY order with a partner can be picked up.',
    '*:deliver': 'Only a PICKED_UP order can be delivered.',
    '*:cancel': 'Only a PLACED or ACCEPTED order can be cancelled.',
  },
  description: 'assignPartner gives an ACCEPTED or READY order a partner without changing its status. Every successful move is told to the listeners; a refused one tells nobody.',
};

const parts = [
  problemPart('food-delivery', 1, diagram, {
    requirement: 'Part 1: customers search restaurants by cuisine, rating and delivery time, see a menu, and place an order.',
    brief: `Build \`FoodDeliveryService\` in \`fooddelivery.service\`, the one class the app calls. \`Restaurant\`, \`MenuItem\`, \`Order\`, \`OrderLine\` and \`RestaurantNotFoundException\` are given. A rating is in tenths of a star, so 46 is 4.6.

Searches are [[specification-pattern|specifications]]: small rules you combine. Finish the three default methods of the given \`Specification<T>\` (\`and\`, \`or\` and \`not\`), and write three rules in \`fooddelivery.search\`:

- \`CuisineIs(String cuisine)\` matches the cuisine, ignoring case. A blank cuisine throws \`IllegalArgumentException\`.
- \`RatingAtLeast(int ratingTenths)\` matches a rating of at least that many tenths. Outside 0 to 50 throws \`IllegalArgumentException\`.
- \`DeliversWithin(int minutes)\` matches a delivery time of at most that many minutes. Less than 1 throws \`IllegalArgumentException\`.

The service:

- \`new FoodDeliveryService(List<Restaurant> restaurants)\`. Throw \`IllegalArgumentException\` for a restaurant id listed twice.
- \`List<Restaurant> search(Specification<Restaurant> specification)\` returns every match, best rated first, then by name.
- \`List<MenuItem> menu(String restaurantId)\` returns the menu in the order it is printed.
- \`Order placeOrder(String customer, String restaurantId, Map<String, Integer> quantities)\` takes dish ids and how many of each. The order's lines follow the menu's order, whatever order the map gives, and keep each dish's price. Order ids are \`"O1"\`, \`"O2"\` and so on.
- \`Optional<Order> findOrder(String orderId)\` finds an order by its id.

Throw \`RestaurantNotFoundException\` for an unknown restaurant, and \`IllegalArgumentException\` for a blank customer name (a null one throws \`NullPointerException\`), no dishes, a dish the restaurant does not serve, or a quantity below 1. A refused order changes nothing and uses up no id. A design check makes sure the service package names no concrete rule, only \`Specification\`.`,
    hints: [
      '`Specification` has one abstract method, so `and` can return a lambda: `candidate -> isSatisfiedBy(candidate) && other.isSatisfiedBy(candidate)`. `or` and `not` follow the same shape.',
      'Search is a filter and a sort: stream the restaurants, keep those the rule accepts, and sort with a comparator on rating (reversed), then name. Keep the restaurants in their own small class if the service starts to grow.',
      'Build the lines by walking the menu in order and looking each dish up in the map, so a `Map.of` in any order still gives the same lines. Check every dish id first, so a refused order leaves no trace.',
    ],
    solutionNotes:
      'Every search is a [[specification-pattern|specification]], and `and`, `or` and `not` are default methods that return lambdas, so a new filter is one small class and the service never changes. The service is a [[facade-pattern|facade]] over a `Catalog` that owns the restaurants and the sort. Order lines follow the menu, never the map, so the same order always prints the same way.',
    openFirst: 'fooddelivery/service/FoodDeliveryService.java',
  }),
  problemPart('food-delivery', 2, diagram, {
    requirement: 'Part 2: orders now go through a lifecycle, from placed to delivered or cancelled, and the customer and the restaurant hear about every step.',
    brief: `\`OrderStatus\`, \`OrderListener\` and \`OrderNotFoundException\` are given, and \`Order\` now carries its \`status\`: a new order is \`PLACED\`, and \`order.withStatus(...)\` returns a copy with a new status.

- \`accept\`, \`markReady\`, \`pickUp\` and \`deliver\` each take an order id and move the order one step: \`PLACED\` to \`ACCEPTED\`, to \`READY\`, to \`PICKED_UP\`, to \`DELIVERED\`. Each returns the order as it now stands.
- \`cancel\` moves a \`PLACED\` or \`ACCEPTED\` order to \`CANCELLED\`. Once an order is \`READY\`, it can no longer be cancelled.
- Any other move throws \`IllegalStateException\` and changes nothing. \`DELIVERED\` and \`CANCELLED\` are final. An unknown id throws \`OrderNotFoundException\`.
- \`void addListener(OrderListener listener)\` adds a listener. Every new order and every successful move calls \`orderChanged\` on each listener, in the order they were added, with the order as it now stands. A refused move tells nobody.
- A listener that throws stops neither the other listeners nor the change.

Write the lifecycle down in one place, so a reviewer can check every allowed move at a glance. The part 1 rules still hold.`,
    hints: [
      'All five methods do the same thing: find the order, check the move, store the new record, tell the listeners. One private `move(orderId, next)` keeps them to a line each.',
      'Put the allowed moves in one table, such as a `Map<OrderStatus, Set<OrderStatus>>` inside `OrderStatus` with a `canMoveTo(next)` method. Then the check is one call, and the table is the state diagram in code.',
      'Tell the listeners only after the new record is stored, and wrap each call in `try`/`catch (RuntimeException e)` so one broken screen cannot stop the rest. Placing an order tells them too.',
    ],
    solutionNotes:
      'The lifecycle is one table in `OrderStatus`, and one private `move` method checks it, stores the new record and tells the listeners, so the five public methods are one line each. Listeners are the [[observer-pattern|Observer pattern]]: the service knows only `OrderListener`, and phones and kitchen screens plug in without changing it. A failing listener is caught, because the change has already happened.',
    openFirst: 'fooddelivery/service/FoodDeliveryService.java',
  }),
  problemPart('food-delivery', 3, diagram, {
    requirement: 'Part 3: delivery partners are assigned to orders, several dispatchers work at the same time, and no partner may ever carry two orders.',
    brief: `\`DeliveryPartner\`, the \`AssignmentStrategy\` interface and \`NoPartnerAvailableException\` are given, and \`Order\` now carries a \`partnerId\`, read through \`partner()\`, which is empty until a partner is assigned.

- Replace the constructor with \`FoodDeliveryService(List<Restaurant> restaurants, List<DeliveryPartner> partners, AssignmentStrategy assignment)\`. Throw \`IllegalArgumentException\` for a partner id listed twice.
- \`Order assignPartner(String orderId)\` gives an \`ACCEPTED\` or \`READY\` order with no partner a free partner, chosen by the strategy from the free partners, and tells the listeners. Any other order throws \`IllegalStateException\`. No free partner, or an empty answer, throws \`NoPartnerAvailableException\`, and a partner who is not free throws \`IllegalStateException\`.
- \`SameZoneFirst\` chooses a free partner in the restaurant's zone if there is one, otherwise any free partner, and the lowest id wins a tie.
- \`List<DeliveryPartner> freePartners()\` lists the partners without an open order, by id. \`deliver\` and \`cancel\` free the order's partner, and \`pickUp\` now needs a partner.
- Every public method must be safe to call from several threads at once. No partner carries two open orders, no order gets two partners, and listeners are called after the service releases its lock.

The racing tests hold each dispatcher inside \`AssignmentStrategy.choose\`, after it has chosen, until every dispatcher has chosen or is waiting for a lock. Without a guard, two dispatchers choose the same partner from the same free list. The part 1 and part 2 rules still hold.`,
    hints: [
      'Assigning is a [[check-then-act]]: check the order, list the free partners, choose one, record it. Ask what a second dispatcher could do between any two of those steps.',
      'Guard the orders, the busy partners and the id counter with one lock, and hold it from the order check to the last update in `assignPartner`. Lifecycle moves and `freePartners` take the same lock.',
      'Build the change inside `synchronized (lock)`, keep the new order in a local variable, and call the listeners after the block ends. A `CopyOnWriteArrayList` of listeners can be read outside the lock.',
    ],
    solutionNotes:
      'One private lock guards the orders, the `Dispatcher` that knows who is busy, and the id counter, and `assignPartner` holds it from the order check to the last update, so choosing and recording are one atomic step. The listeners are called after the lock is released, which is an [[open-call|open call]]: a slow screen never stalls a dispatcher, and a listener may even call back into the service. The dispatcher checks the strategy\'s answer, so a buggy rule can fail an assignment but never double-book a rider.',
    openFirst: 'fooddelivery/service/FoodDeliveryService.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'food-delivery',
  number: 24,
  title: 'Food delivery',
  tier: 2,
  styles: ['MC'],
  minutes: 90,
  prompt: 'Build the core of a food delivery app. Customers find restaurants and order, restaurants cook, and riders deliver.',
  askTheInterviewer: [
    {
      q: 'How do customers look for restaurants?',
      answer: 'By cuisine, minimum rating and delivery time, combined any way they like. More filters will come.',
      importance: 'mustAsk',
      why: '"Combined any way" and "more will come" call for small rules that combine, the [[specification-pattern|Specification pattern]], instead of a search method for every mix of filters.',
    },
    {
      q: 'What happens to an order after it is placed?',
      answer: 'The restaurant accepts it and cooks it, marks it ready, a rider picks it up and delivers it. It can be cancelled until the food is ready.',
      importance: 'mustAsk',
      why: 'It is the lifecycle, so it sets the statuses, the allowed moves and the state diagram. Every lifecycle method checks one table of moves.',
    },
    {
      q: 'Who needs to hear about status changes?',
      answer: "The customer's app, the restaurant's screen and the rider's app, and more may come.",
      importance: 'mustAsk',
      why: 'Several parties that come and go call for the [[observer-pattern|Observer pattern]]: the service knows only a listener interface.',
    },
    {
      q: 'How are riders chosen for an order?',
      answer: "A free rider in the restaurant's zone if there is one, otherwise any free rider. The rule will change.",
      importance: 'mustAsk',
      why: 'A rule that will change is a [[variation-point|variation point]], so assignment sits behind an `AssignmentStrategy` interface.',
    },
    {
      q: 'Can several orders be dispatched at the same time?',
      answer: 'Yes. Dispatch runs on several threads, and a rider must never carry two orders at once.',
      importance: 'mustAsk',
      why: 'It makes the busy riders [[shared-mutable-state|shared mutable state]], and assigning one is a check-then-act that needs one lock.',
    },
    {
      q: 'Can a rider carry more than one order at a time?',
      answer: 'Not in this round. One order at a time.',
      importance: 'useful',
      why: 'It keeps "busy" a yes-or-no per rider. Batching orders would turn it into a capacity and a route.',
    },
    {
      q: 'Can one order include dishes from two restaurants?',
      answer: 'No. One order comes from one restaurant.',
      importance: 'useful',
      why: 'It keeps an order to one kitchen, one lifecycle and one rider.',
    },
    {
      q: 'If a restaurant changes a price, do placed orders change?',
      answer: 'No. An order keeps the prices it was placed at.',
      importance: 'useful',
      why: 'Each order line copies the price, so the order is an immutable record of what was agreed.',
    },
    {
      q: 'What if the restaurant screen is offline when an order changes?',
      answer: 'The order still moves on, and every other screen still hears about it.',
      importance: 'useful',
      why: 'A failing listener must stop neither the change nor the other listeners, so the service catches its error.',
    },
    {
      q: 'Do we handle payment and delivery fees?',
      answer: 'No. Totals are the menu prices; another system takes the money.',
      importance: 'useful',
      why: 'It takes payment out of the round, so an order total is the sum of its lines.',
    },
    {
      q: 'Do orders need to survive a restart?',
      answer: 'No. Keep everything in memory for this round.',
      importance: 'useful',
      why: 'It lets the service keep orders in a map instead of a repository and a database.',
    },
    {
      q: "Which map provider draws the rider's route?",
      answer: "That is the rider app's business.",
      importance: 'irrelevant',
      why: 'Routes and maps sit outside the model, so no class here depends on them.',
    },
    {
      q: 'What color should each status be in the app?',
      answer: 'Whatever the designers pick.',
      importance: 'irrelevant',
      why: 'Colors are presentation. The listeners hand the status to the screens, and the screens decide.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Search restaurants with rules that combine: cuisine, minimum rating and delivery time, with and, or and not.',
        'Show a menu and place an order whose lines follow the menu and keep the prices of the moment.',
        'Move an order from placed to delivered, or to cancelled before it is ready, refusing any other move.',
        'Tell every listener about each new order and each change, in the order they were added.',
        'Assign a free rider to an accepted or ready order, preferring the restaurant\'s zone, and never give a rider two orders.',
      ],
      nonFunctional: [
        'Extensible: new search rules, listeners and assignment rules plug in without editing the service.',
        'Thread-safe: dispatchers on several threads can assign riders and move orders at the same time.',
        'Deterministic and in memory: searches sort fully, order lines follow the menu, and ids count up, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'Payment, delivery fees and refunds.',
        'Maps, routes and delivery time estimates.',
        'Riders carrying several orders at once, and keeping orders across restarts.',
      ],
    },
    useCases: [
      'Asha searches for Indian food rated 4.0 or more that arrives within 35 minutes, and sees Spice Route.',
      'Asha orders butter chicken and naan; her phone and the kitchen screen hear about each step until it is delivered.',
      'Spice Route accepts the order and asks for a rider, and the dispatcher picks a free rider in the centre.',
      'Three orders need riders at the same moment with two riders free: two get different riders and the third is told none is free.',
    ],
    api: [
      {
        signature: 'FoodDeliveryService(List<Restaurant> restaurants, List<DeliveryPartner> partners, AssignmentStrategy assignment)',
        description: 'Builds the app from its restaurants, riders and assignment rule. Throws IllegalArgumentException for a restaurant or rider listed twice.',
      },
      {
        signature: 'List<Restaurant> search(Specification<Restaurant> specification)',
        description: 'Every restaurant the rule matches, best rated first, then by name.',
      },
      {
        signature: 'Order placeOrder(String customer, String restaurantId, Map<String, Integer> quantities)',
        description: 'Places an order with lines in menu order and tells the listeners. Throws RestaurantNotFoundException or IllegalArgumentException.',
      },
      {
        signature: 'Order accept(String orderId)',
        description: 'One of five lifecycle steps, with markReady, pickUp, deliver and cancel. Throws IllegalStateException for a move the lifecycle does not allow.',
      },
      {
        signature: 'Order assignPartner(String orderId)',
        description: 'Gives an ACCEPTED or READY order a free rider. Throws NoPartnerAvailableException when nobody is free, and is safe to call from any dispatcher thread.',
      },
      {
        signature: 'void addListener(OrderListener listener)',
        description: 'Adds a listener that hears about every new order and every change, after the change.',
      },
      {
        signature: 'Optional<DeliveryPartner> choose(Order order, Restaurant restaurant, List<DeliveryPartner> freePartners)',
        description: "AssignmentStrategy's one method: which free rider carries the order, or none.",
      },
    ],
    entities: [
      { name: 'FoodDeliveryService', why: 'The facade every app calls. It owns the orders and the one lock, and coordinates the rest.' },
      { name: 'Catalog', why: 'The restaurants by id, and the search that filters and sorts them.' },
      { name: 'Restaurant', why: 'Cuisine, zone, rating, delivery time and the menu, as one immutable record.' },
      { name: 'Specification', why: 'One search rule that combines with others through and, or and not.' },
      { name: 'Order', why: 'Who ordered what from where, its status and its rider; an immutable record replaced at each step.' },
      { name: 'OrderListener', why: 'Anything that wants to hear about orders: phones, kitchen screens, rider apps.' },
      { name: 'Dispatcher', why: 'Which rider is busy with which order, and the check on the strategy\'s answer.' },
      { name: 'AssignmentStrategy', why: 'The variation point for choosing a rider; SameZoneFirst is the rule today.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Facade',
        why: '`FoodDeliveryService` gives every app one small set of methods, while the `Catalog`, the orders, the `Dispatcher` and the listeners do the work behind it. Callers never learn how the parts fit together, so the parts can change without touching them.',
      },
      {
        pattern: 'Specification',
        why: 'Each search filter is a small rule, and `and`, `or` and `not` combine them, so "Indian, 4.0 stars or more, within 35 minutes" is one expression. A new filter is one class, and the search method never changes.',
      },
      {
        pattern: 'Observer',
        why: 'Phones, kitchen screens and rider apps register as `OrderListener`s, and the service tells each of them after every change. Adding a new kind of screen changes no service code.',
      },
      {
        pattern: 'Strategy',
        why: 'How a rider is chosen will change, so the rule sits behind `AssignmentStrategy`, injected through the constructor. The racing tests inject a gated strategy the same way.',
      },
      {
        pattern: 'Value Object',
        why: '`Restaurant`, `Order`, `OrderLine` and `DeliveryPartner` are immutable [[record|records]]. A listener receives an order that can never change under it, even when another thread moves the order on.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'State',
        why: 'Each status differs only in which moves it allows, so one table of moves in `OrderStatus` says it all. The State pattern, with a class per status, pays when each status behaves differently in many methods.',
      },
      {
        pattern: 'Singleton',
        why: 'One app today is not a rule of the domain, and a static instance would carry orders and busy riders from one test into the next. Each racing test needs a fresh service with its own gated strategy.',
      },
      {
        pattern: 'Command',
        why: 'The lifecycle steps are not undone, queued or logged. If restaurants needed to undo a "ready" pressed by mistake, each step could become a command object.',
      },
    ],
    sequence: assignSequence,
    states: orderStates,
    solution,
    solutionNotes: {
      'fooddelivery/service/FoodDeliveryService.java:25': 'A private lock object, not `this`, so no code outside the service can take it and stall the dispatchers.',
      'fooddelivery/service/FoodDeliveryService.java:26': 'The catalog never changes after construction, so search and menu need no lock at all.',
      'fooddelivery/service/FoodDeliveryService.java:29': 'A [[copy-on-write]] list, so listeners can be added from any thread and read outside the lock.',
      'fooddelivery/service/FoodDeliveryService.java:53': 'Validation runs before the lock; only the id and the map update need it.',
      'fooddelivery/service/FoodDeliveryService.java:57': 'Listeners are called after the lock is released: an [[open-call|open call]].',
      'fooddelivery/service/FoodDeliveryService.java:96': 'The whole check-then-act sits in one synchronized block: the order check, the choice and the record.',
      'fooddelivery/service/FoodDeliveryService.java:101': 'Checked under the same lock as the assignment, so two dispatchers cannot both see "no partner yet".',
      'fooddelivery/service/FoodDeliveryService.java:104': 'The strategy runs inside the lock, because its choice stays true only while no other dispatcher can claim a rider.',
      'fooddelivery/service/FoodDeliveryService.java:126': 'Part 3 adds one rule to the lifecycle: no pick-up without a rider.',
      'fooddelivery/service/FoodDeliveryService.java:131': 'Delivering or cancelling frees the rider in the same locked step that ends the order.',
      'fooddelivery/service/FoodDeliveryService.java:143': 'The change has already happened, so a failing listener is caught rather than allowed to stop the others.',
      'fooddelivery/service/Dispatcher.java:23': 'Busy is a map from rider to order. A rider is free exactly when they are not a key here.',
      'fooddelivery/service/Dispatcher.java:46': "The dispatcher checks the strategy's answer, so a buggy rule can fail an assignment but never double-book a rider.",
      'fooddelivery/model/OrderStatus.java:16': 'The whole lifecycle in one table: this map is the state diagram in code.',
      'fooddelivery/search/Specification.java:13': '`and` returns a new rule as a lambda, so rules combine without a class for every mix.',
      'fooddelivery/strategy/SameZoneFirst.java:16': 'false sorts before true, so riders in the restaurant\'s zone come first, and the id breaks ties.',
      'fooddelivery/service/Catalog.java:14': 'A full sort with [[tie-breaker|tie-breakers]], rating then name then id, so search results never depend on hash order.',
      'fooddelivery/Main.java:57': 'The concurrent demo uses a second service with no printing listener, so the captured output does not depend on thread timing.',
      'fooddelivery/Main.java:70': '`invokeAll` returns only when every dispatcher has finished, so the summary line is always the same.',
    },
    demoOutput: demoOutput('food-delivery-p3'),
    concurrency: `**What is shared.** The orders, the map of which rider is busy with which order, and the id counter. Several dispatcher threads read and change them, and one \`assignPartner\` is a [[check-then-act]]: check the order, list the free riders, choose one, record it. Two dispatchers that both list before either records will choose the same rider, and that is the [[race-condition|race]] the part 3 tests force by holding each dispatcher inside the strategy.

**What guards it.** One private lock inside the service. \`assignPartner\` holds it from the order check to the last update, so the check, the choice and the record are one atomic step, and the lifecycle moves take the same lock, so delivering or cancelling frees a rider in the same step that ends the order. The catalog never changes after construction, so searches take no lock at all.

**Listeners run outside the lock.** The service builds each change inside the lock and calls the listeners after releasing it, an [[open-call|open call]]. A slow phone or kitchen screen therefore never holds up a dispatcher, and a listener may even call back into the service, as the auto-dispatch extension does. The listener list is a [[copy-on-write]] list, so adding a listener needs no lock either.

**Why one lock.** [[lock-granularity|Lock granularity]] trades simplicity against dispatchers working in parallel, and an assignment takes microseconds. A lock for the orders and another for the riders would need a fixed [[lock-ordering|order]], or two threads taking them in opposite orders could [[deadlock]], and guarding each class on its own lets one order get two riders. A big city could split by zone, with a lock per zone's riders, once measurements show dispatchers waiting.`,
    edgeCases: [
      'Order lines follow the menu, whatever order the dish map gives, and keep each price as it was.',
      'A refused order, such as one with a dish the restaurant does not serve, changes nothing and uses no id.',
      'A move the lifecycle does not allow, such as cancelling a READY order, is refused and tells no listener.',
      'A listener that throws stops neither the other listeners nor the change.',
      'An order cannot be picked up until a rider is assigned.',
      'Two dispatchers assigning the same order at once: one rider, and the other dispatcher gets IllegalStateException.',
      'With no rider free, assignPartner throws NoPartnerAvailableException and the order waits with no rider.',
      'A strategy that names a rider who is not free is refused, so a buggy rule cannot double-book.',
    ],
    testsExplained: [
      {
        test: 'two orders assigned at the same moment get two different partners',
        proves: 'Choosing and recording are one atomic step. The test holds both dispatchers after they choose, so only a lock around the whole of assignPartner lets the second see the first rider taken.',
      },
      {
        test: 'two orders race for the last free partner: one gets the partner and the other is refused',
        proves: 'The last free rider goes to exactly one order, and the other dispatcher is told nobody is free.',
      },
      {
        test: 'one order assigned from two threads at once gets exactly one partner',
        proves: 'The "no partner yet" check sits under the same lock as the assignment. Guarding the dispatcher on its own still lets one order tie up two riders.',
      },
      {
        test: 'listeners are called after the service releases its lock',
        proves: 'A listener asks another thread to read an order. That thread gets in at once only because the service calls listeners outside its lock.',
      },
      {
        test: 'a listener that throws stops neither the other listeners nor the change',
        proves: 'One broken screen cannot hide an order change from the others, or undo it.',
      },
      {
        test: 'a move the lifecycle does not allow is refused and changes nothing',
        proves: 'Every move is checked against one table of allowed moves, and a refusal leaves the order where it was.',
      },
      {
        test: 'rules combine with and: Indian, 4.0 stars or more, delivered within 35 minutes',
        proves: 'Small rules combine into one search, so the service needs no method for each mix of filters.',
      },
      {
        test: 'the service package depends only on the AssignmentStrategy interface, never on a concrete rule',
        proves: 'An ArchUnit rule shows that new assignment rules plug in without editing the service.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if customers want restaurants with a dish under $5.00?',
        change:
          'Write one more rule, `HasDishUnder`, that matches a restaurant with any menu item priced under the limit. It combines with the others through `and`, `or` and `not`, so the search method, the catalog and the service do not change, which is the [[open-closed-principle|Open/Closed Principle]] at work. The demo adds one search line.',
        before: pickFiles(solution, ['fooddelivery/Main.java']),
        after: unitFiles(`${EXT}/ext-cheap-dish-search`, { only: ['HasDishUnder.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a rider should be assigned automatically when an order is accepted, and a waiting order should get the next rider who is freed?',
        change:
          'Add `AutoDispatch`, an `OrderListener` that calls `assignPartner` when it hears ACCEPTED, and remembers orders that found nobody free. When it hears DELIVERED or CANCELLED, it offers the freed rider to the order that has waited longest. Calling back into the service from a listener is safe only because the service calls listeners after releasing its lock; with the call inside the lock, a listener on another thread could [[deadlock]]. Register it after any printing listener, because its own assignment is told to the listeners before the step that triggered it finishes.',
        before: pickFiles(solution, ['fooddelivery/Main.java']),
        after: unitFiles(`${EXT}/ext-auto-dispatch`, { only: ['AutoDispatch.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'search, with N restaurants', time: 'O(N log N): filter, then sort', space: 'O(N)' },
      { operation: 'placeOrder, with K dishes ordered from a menu of M items', time: 'O(K × M) to check each dish against the menu', space: 'O(M) for the lines' },
      { operation: 'assignPartner, with P riders', time: 'O(P) to list the free riders and let the strategy pick one', space: 'O(P)' },
      { operation: 'a lifecycle move, with L listeners', time: 'O(1) for the move plus O(L) to tell the listeners, outside the lock', space: 'O(1)' },
    ],
    mistakes: [
      'A search method for every mix of filters, such as `searchByCuisineAndRating`. The methods multiply with every new filter; small rules that combine do not.',
      'Checking the order status in one locked block and assigning the rider in another, or letting the dispatcher guard itself. One order can then end up with two riders.',
      'Calling listeners while holding the lock. A slow screen stalls every dispatcher, and a listener that calls back from another thread can deadlock.',
      'Building order lines by iterating the dish map, so the same order prints in a different order from run to run.',
      'Moving statuses with scattered `if` checks in each method instead of one table, so a new status means editing every method and some moves slip through.',
      'Letting one failing listener throw out of the service, so the other screens never hear about a change that has already happened.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Search, ordering and the lifecycle work, with records for the data and enums for the statuses.',
          'Bad input and illegal moves fail with named exceptions, and the order lines come out in menu order.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Specifications for search, listeners for status updates, and a strategy for assignment, each behind a small interface.',
          'The lifecycle is one table of allowed moves, and the check-then-act in assignPartner is guarded by one lock.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Calls listeners after releasing the lock and explains the deadlock it avoids, and keeps a failing listener from stopping the rest.',
          'Explains why the order check and the rider update must share one lock, and when per-zone locks would pay.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two orders need a rider at the same moment and only one rider is free. What happens?',
      a: "Both dispatchers call `assignPartner`, but only one can hold the service's lock. The first checks its order, chooses the rider and records the choice inside the lock; the second then finds nobody free and gets `NoPartnerAvailableException`. Without the lock both would choose the same rider from the same free list, and the racing test shows exactly that.",
    },
    {
      q: 'How would you add a new search filter, such as a dish under $5.00?',
      a: 'Write one more `Specification<Restaurant>` that checks the menu prices, and combine it with the others through `and`. The search method and the service do not change.',
    },
    {
      q: 'How would you assign riders automatically when an order is accepted?',
      a: 'Add a listener that calls `assignPartner` when it hears ACCEPTED and queues the order when nobody is free, then retries when it hears DELIVERED or CANCELLED. It works because listeners are called outside the lock, so the call back in cannot deadlock.',
    },
    {
      q: 'Why not use the State pattern for orders?',
      a: 'Each status only decides which moves are allowed, and one table says that in six lines. A class per status would pay if each status behaved differently, such as computing fees or sending different messages in many methods.',
    },
    {
      q: 'How would you choose the nearest rider instead?',
      a: 'Give restaurants and riders a location, and write a `NearestPartner` strategy that sorts the free riders by distance, with the id breaking ties. `Main` injects it; the service and the dispatcher do not change.',
    },
    {
      q: 'What if a listener is slow, such as a push notification service?',
      a: 'The listener should hand the work to its own executor and return at once, or the service could give listeners a queue. Either way the dispatcher threads never wait for a phone.',
    },
    {
      q: 'How would dispatch scale to a large city?',
      a: 'Split the riders by zone, each zone with its own dispatcher and lock, so dispatchers in different zones never wait for each other. An order that borrows a rider from another zone then needs both zone locks, taken in a fixed order.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Search, ordering, the lifecycle, notifications and assignment follow the rules, including refusals that change nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock covers the whole check-then-act in `assignPartner`, the lifecycle moves share it, and listeners are called outside it.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'Specification for search, Observer for updates and Strategy for assignment, behind a facade, with no State classes where a table does the job.', weight: 15, lessonId: 'choosing-patterns' },
    { area: 'extensibility', item: 'New filters, listeners and assignment rules plug in without editing the service.', weight: 10, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: 'The catalog searches, the dispatcher tracks riders, the status table owns the lifecycle, and the service coordinates.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Unknown ids, bad orders and illegal moves fail fast with named exceptions, and a buggy strategy is caught.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Tests force the races with a gated strategy and check listeners outside the lock, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
    { area: 'encapsulation', item: 'No public mutable state: orders and restaurants are immutable records, and the busy map is private to the dispatcher.', weight: 5, lessonId: 'immutability-records' },
  ],
};

export default problem;
