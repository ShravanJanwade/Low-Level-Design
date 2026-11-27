import type { PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-2-observer';

/** The pain: the stock room calls each screen by name. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'room',
      name: 'StockRoom',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'board', type: 'MenuBoard', isFinal: true },
        { visibility: '-', name: 'reorders', type: 'ReorderList', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'use', params: 'ingredient: String, count: int', returns: '' }],
    },
    {
      id: 'board',
      name: 'MenuBoard',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'markSoldOut', params: 'ingredient: String', returns: '' },
        { visibility: '+', name: 'markAvailable', params: 'ingredient: String', returns: '' },
      ],
    },
    {
      id: 'reorders',
      name: 'ReorderList',
      kind: 'class',
      x: 56,
      y: 22,
      fields: [],
      methods: [
        { visibility: '+', name: 'add', params: 'ingredient: String', returns: '' },
        { visibility: '+', name: 'remove', params: 'ingredient: String', returns: '' },
      ],
    },
  ],
  relations: [
    { id: 'r-board', from: 'room', to: 'board', kind: 'association', navigable: true, label: 'board' },
    { id: 'r-reorders', from: 'room', to: 'reorders', kind: 'association', navigable: true, label: 'reorders' },
  ],
};

/** The Observer structure: StockRoom keeps a list of StockListener; each screen implements it. */
export const observerDiagram: UmlDiagram = {
  classes: [
    {
      id: 'room',
      name: 'StockRoom',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'listeners', type: 'List<StockListener>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'subscribe', params: 'listener: StockListener', returns: '' },
        { visibility: '+', name: 'unsubscribe', params: 'listener: StockListener', returns: '' },
        { visibility: '+', name: 'use', params: 'ingredient: String, count: int', returns: '' },
      ],
    },
    {
      id: 'listener',
      name: 'StockListener',
      kind: 'interface',
      x: 2,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'stockChanged', params: 'ingredient: String, unitsLeft: int', returns: '', isAbstract: true }],
    },
    {
      id: 'board',
      name: 'MenuBoard',
      kind: 'class',
      x: 2,
      y: 46,
      fields: [{ visibility: '-', name: 'soldOut', type: 'Set<String>', isFinal: true }],
      methods: [{ visibility: '+', name: 'soldOut', params: '', returns: 'List<String>' }],
    },
    {
      id: 'reorders',
      name: 'ReorderList',
      kind: 'class',
      x: 44,
      y: 46,
      fields: [
        { visibility: '-', name: 'LOW_LEVEL', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'items', type: 'Set<String>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'items', params: '', returns: 'List<String>' }],
    },
  ],
  relations: [
    { id: 'r-listeners', from: 'room', to: 'listener', kind: 'association', navigable: true, label: 'listeners', toMultiplicity: '*', field: 'listeners' },
    { id: 'r-board', from: 'board', to: 'listener', kind: 'realization' },
    { id: 'r-reorders', from: 'reorders', to: 'listener', kind: 'realization' },
  ],
  stages: [
    { caption: 'One interface names what every listener can hear: stockChanged.', add: ['listener', 'board', 'reorders', 'r-board', 'r-reorders'], focus: ['listener'] },
    { caption: 'StockRoom keeps a list of StockListener and never names a screen.', add: ['room', 'r-listeners'], focus: ['r-listeners'] },
  ],
};

/** Step 4: one change, one call per listener, and a listener nobody removed. */
export const observerScene: PatternScenePreset = {
  title: 'The stock room broadcasting to its screens',
  nodes: [
    { id: 'room', label: 'room : StockRoom', lines: ['Oat milk: 5'], x: 2, y: 24 },
    { id: 'note', kind: 'note', label: 'keeps a List<StockListener>', x: 2, y: 33 },
    { id: 'listeners', kind: 'frame', label: 'subscribed listeners', x: 48, y: 2, w: 30, h: 55 },
    { id: 'board', label: 'board : MenuBoard', lines: ['sold out: none'], x: 50, y: 9 },
    { id: 'reorders', label: 'reorders : ReorderList', lines: ['to order: none'], x: 50, y: 21 },
    { id: 'loyalty', label: 'loyalty : LoyaltyApp', lines: ['hidden: none'], x: 50, y: 33 },
    { id: 'newBoard', label: 'newBoard : MenuBoard', lines: ['sold out: none'], x: 50, y: 45 },
  ],
  links: [
    { id: 'to-board', from: 'room', to: 'board' },
    { id: 'to-reorders', from: 'room', to: 'reorders' },
    { id: 'to-loyalty', from: 'room', to: 'loyalty' },
    { id: 'to-newBoard', from: 'room', to: 'newBoard' },
  ],
  steps: [
    {
      caption: 'The stock room keeps a list of listeners. It knows only the StockListener interface, never the screens behind it.',
      code: 'room.subscribe(board); room.subscribe(reorders);',
      focus: ['room', 'note'],
    },
    {
      caption: 'Three units are used, leaving two. Every listener hears about it, and only the reorder list cares about a low count.',
      code: 'room.use("Oat milk", 3);',
      update: { room: { lines: ['Oat milk: 2'] }, reorders: { lines: ['to order: Oat milk'] } },
      signals: [{ path: ['room', 'reorders'], label: 'stockChanged("Oat milk", 2)' }, { path: ['room', 'board'] }],
      badges: { reorders: 'adds a reorder line' },
    },
    {
      caption: 'A new listener joins while the café is open. StockRoom.java did not change, and neither did the other listeners.',
      code: 'room.subscribe(loyalty);',
      add: ['loyalty', 'to-loyalty'],
      focus: ['loyalty'],
    },
    {
      caption: 'The last two are used. The board marks oat milk drinks sold out and the app hides them; the stock room decided neither.',
      code: 'room.use("Oat milk", 2);',
      update: {
        room: { lines: ['Oat milk: 0'] },
        board: { lines: ['sold out: Oat milk'] },
        loyalty: { lines: ['hidden: Oat milk'] },
      },
      signals: [{ path: ['room', 'board'], label: 'stockChanged("Oat milk", 0)' }, { path: ['room', 'reorders'] }, { path: ['room', 'loyalty'] }],
      badges: { board: 'marks it sold out', loyalty: 'hides oat milk drinks' },
    },
    {
      caption: 'A delivery arrives. One call reaches all three listeners, and each one undoes its own change.',
      code: 'room.restock("Oat milk", 6);',
      update: {
        room: { lines: ['Oat milk: 6'] },
        board: { lines: ['sold out: none'] },
        reorders: { lines: ['to order: none'] },
        loyalty: { lines: ['hidden: none'] },
      },
      signals: [{ path: ['room', 'loyalty'], label: 'stockChanged("Oat milk", 6)' }, { path: ['room', 'board'] }, { path: ['room', 'reorders'] }],
      badges: { reorders: 'off the reorder list' },
    },
    {
      caption: 'The menu board tablet is swapped for a new one. The new board subscribes, but nobody unsubscribes the old one.',
      code: 'room.subscribe(newBoard);',
      add: ['newBoard', 'to-newBoard'],
      update: { board: { label: 'oldBoard : MenuBoard', ghost: true } },
      badges: { board: 'never unsubscribed' },
    },
    {
      caption: 'The next change still reaches the old board. The stock room’s list keeps it reachable, so the garbage collector can never reclaim it: a lapsed listener.',
      code: 'room.use("Oat milk", 1);',
      update: { room: { lines: ['Oat milk: 5'] } },
      signals: [
        { path: ['room', 'board'], label: 'stockChanged("Oat milk", 5)' },
        { path: ['room', 'reorders'] },
        { path: ['room', 'loyalty'] },
        { path: ['room', 'newBoard'] },
      ],
      badges: { board: 'still listening' },
    },
    {
      caption: 'Unsubscribing removes the reference. The old board hears nothing more, and the garbage collector can reclaim it.',
      code: 'room.unsubscribe(oldBoard);',
      remove: ['board', 'to-board'],
    },
  ],
};

const PAIN_ORDER = ['StockRoom.java', 'MenuBoard.java', 'ReorderList.java', 'Main.java'];
const EXAMPLE_ORDER = ['StockListener.java', 'StockRoom.java', 'MenuBoard.java', 'ReorderList.java', 'Main.java'];
const BEFORE_ORDER = ['StockRoom.java', 'MenuBoard.java', 'ReorderList.java', 'LoyaltyApp.java', 'StockRoomTest.java'];
const AFTER_ORDER = ['StockListener.java', 'StockRoom.java', 'MenuBoard.java', 'ReorderList.java', 'LoyaltyApp.java', 'StockRoomTest.java', 'ScreensTest.java', 'LoyaltyAppTest.java'];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: AFTER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: AFTER_ORDER });

export const observerLesson: StandardLesson = {
  id: 'observer',
  module: 'm7',
  order: 2,
  number: '7.2',
  title: 'Observer, or telling everyone who cares without knowing who they are',
  idea: 'Observer lets an object announce its changes to a list of subscribers behind one interface, so new listeners can join without any edit to the object that changes.',
  minutes: 13,
  prerequisites: ['program-to-interface', 'lambdas-streams', 'collections'],
  outcomes: [
    'Turn hard-coded calls to other classes into a list of listeners behind one interface.',
    'Choose between push and pull notifications, and unsubscribe so listeners do not leak.',
    'Explain Observer in an interview, including its ordering, threading and memory pitfalls.',
  ],
  analogy: {
    title: 'Subscribing to a channel',
    body: 'When you subscribe to a video channel, you get an alert each time it uploads. The channel does not know who you are or what you do with the alert; it sends the alert to everyone on its list.\n\nNew subscribers join without the channel changing anything, and unsubscribing stops the alerts. Forget to unsubscribe from a channel you no longer watch, and the alerts keep coming anyway.',
  },
  pain: {
    story:
      'Daily Grind’s `StockRoom` counts what is left of every ingredient. When oat milk runs out, it tells the `MenuBoard` to show oat milk drinks as sold out, and when stock runs low it adds a line to the manager’s `ReorderList`. It calls both screens directly, and it works.',
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"The loyalty app should hide drinks we have run out of, and the supplier wants a message when stock runs low."',
    hurts: [
      'Each new screen edits `StockRoom`: a field, a constructor parameter and calls inside `change`. The class that counts milk becomes the place every feature passes through.',
      '`StockRoom` decides what "low" means (`LOW_LEVEL`), a rule that belongs to the reorder list, not to the stock count.',
      'The set of screens is fixed when `StockRoom` is built, so a screen cannot join or leave while the café is open.',
    ],
  },
  steps: [
    {
      title: 'Count who the stock room knows',
      md: '`StockRoom` holds a `MenuBoard` and a `ReorderList` and calls each one by name. Every new screen adds a field, a constructor parameter and a call inside `change`, so the class that counts milk keeps growing for reasons that have nothing to do with milk. It is tightly [[coupling|coupled]] to every screen it serves.',
      diagram: { kind: 'uml', diagram: painDiagram, caption: 'StockRoom knows each screen by its concrete class.', title: 'StockRoom and the screens it calls' },
    },
    {
      title: 'Give the listeners one interface',
      md: 'What the screens have in common is that they want to hear about stock changes. `StockListener` says exactly that with one method, `stockChanged(ingredient, unitsLeft)`, and `MenuBoard` and `ReorderList` [[implementation|implement]] it. In the [[Observer pattern]], one of the classic [[behavioral pattern|behavioral patterns]], these are the observers.',
      diagram: { kind: 'uml', diagram: observerDiagram, stage: 0, caption: 'Every screen is now a StockListener.', title: 'The StockListener interface and two listeners' },
    },
    {
      title: 'Let the subject keep a list',
      md: '`StockRoom` becomes the [[subject]]. It keeps a `List<StockListener>`, adds to it in `subscribe`, removes from it in `unsubscribe`, and calls `stockChanged` on each listener after every change, so it never names a screen again. The rule for "low" moves into `ReorderList`, the class it belongs to.',
      diagram: {
        kind: 'umlCode',
        diagram: observerDiagram,
        files: unitFiles(`${U}/example`, { only: ['StockRoom.java', 'StockListener.java', 'MenuBoard.java', 'ReorderList.java'] }),
        caption: 'Click a class to open its code; point at the listeners arrow to find the list.',
        title: 'The subject, its listener interface and two listeners',
      },
    },
    {
      title: 'Watch a change go out',
      md: 'Step through a morning of oat milk. One change becomes one call per listener, a listener can join while the café is open, and a listener that nobody unsubscribes keeps receiving calls. That last one is the [[lapsed listener]] problem, and it is a memory leak.',
      diagram: { kind: 'visualizer', id: 'observer-broadcast', preset: observerScene, caption: 'One subject, a changing list of listeners, and the one nobody removed.' },
    },
    {
      title: 'Push or pull',
      md: 'This design uses the [[push model]]: the change travels with the call. In the [[pull model]], the subject only says that it changed, often by passing itself, and each listener asks for what it needs. Push keeps listeners simple; pull keeps the interface stable when listeners need different data.',
      diagram: {
        kind: 'table',
        columns: ['Question', 'Push model', 'Pull model'],
        rows: [
          ['What a listener receives', 'The change: stockChanged("Oat milk", 2)', 'A nudge and the subject: stockChanged(room)'],
          ['How it gets more data', 'It cannot; the subject chose what to send', 'It asks: room.unitsOf("Oat milk")'],
          ['Good when', 'Every listener needs the same few facts', 'Listeners need different data, or a lot of it'],
          ['Watch out for', 'The method grows each time one listener wants more', 'Listeners lean on the subject’s getters and may read a later state'],
        ],
        caption: 'Many real listeners get both: the key facts pushed, plus the source to pull from.',
      },
    },
  ],
  example: {
    intro: 'The listener interface, the subject, two listeners and a driver. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.stock.Main',
    lineNotes: {
      'dailygrind/stock/StockListener.java:6': 'One method, so a lambda can be a listener, as the tests show.',
      'dailygrind/stock/StockRoom.java:12': 'The subject’s list of observers, typed by the interface. StockRoom never names a screen.',
      'dailygrind/stock/StockRoom.java:15': 'Subscribing is adding to the list. requireNonNull stops a null from breaking every later notification.',
      'dailygrind/stock/StockRoom.java:19': 'List.remove takes out the first match only. A listener subscribed twice would stay subscribed once; a Set avoids that.',
      'dailygrind/stock/StockRoom.java:40': 'Loop over a copy. A listener that unsubscribes during the loop would otherwise cause a ConcurrentModificationException.',
      'dailygrind/stock/StockRoom.java:41': 'Push model: the change itself, the ingredient and the units left, travels with the call.',
      'dailygrind/stock/MenuBoard.java:13': 'The board decides what the news means for it: zero is sold out, anything else is available.',
      'dailygrind/stock/ReorderList.java:9': 'The reorder threshold moved here from StockRoom. Each listener interprets a change its own way.',
      'dailygrind/stock/Main.java:9': 'Wiring happens outside the subject. Adding a screen is one more subscribe call here.',
      'dailygrind/stock/Main.java:18': 'From here on the reorder list hears nothing, which is why the last line still lists oat milk: it missed the delivery.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the stock room and its screens written both ways, with their tests: direct calls, and listeners. Then the same change request lands on each.',
    changeRequest: '"The loyalty app should hide drinks we have run out of."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the loyalty app edits `StockRoom` (a field, a constructor parameter and two calls) and its test, which builds the room with every screen. After, `LoyaltyApp` is a new listener with its own test, and no existing file changes.',
  },
  exerciseId: 'observer-order-status',
  visualizerIds: ['observer-broadcast'],
  tryIt:
    'Daily Grind’s orders move from placed to paid to brewing to ready, and two screens want to know: the kitchen’s queue and the customer’s app. Make `Order` a subject that remembers its listeners and announces every status change, then write the two listeners. The animation replays the stock room broadcasting to its screens.',
  whenToUse: {
    useWhen: [
      'Several objects must react when one object changes, and the set of reactions grows or changes over time.',
      'The object that changes should not know about, or depend on, the objects that react.',
      'Listeners come and go at run time, such as screens that connect and disconnect.',
    ],
    avoidWhen: [
      'There is exactly one reaction and no sign of a second. A direct call is easier to follow.',
      'The reactions must happen in a guaranteed order or all-or-nothing. A list of listeners hides the sequence, so call the steps explicitly.',
      'Listeners would change the subject and notify each other in a loop. Cascades like that are hard to debug; a single coordinator, such as a Mediator, is clearer.',
    ],
    costs: [
      'The flow is indirect: reading `StockRoom` no longer tells you what happens when stock runs out.',
      'Every subscribe needs a matching unsubscribe, or listeners leak.',
      'A slow or failing listener delays or breaks the notification for everyone after it.',
    ],
    alternatives: [
      'A direct call, when there is one fixed reaction.',
      'An event bus or a Mediator, when many objects publish and many listen, so nobody keeps lists of the others.',
      'Returning a value and letting the caller act on it, when the caller is the only one who cares.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.beans.PropertyChangeSupport` and `PropertyChangeListener`',
      explanation:
        'In the Java Development Kit (JDK), a class keeps a `PropertyChangeSupport`, adds listeners with `addPropertyChangeListener`, and calls `firePropertyChange` when a property changes. Each listener gets a `PropertyChangeEvent` with the old value, the new value and the source, so it can use the pushed values or pull more from the source.',
    },
    {
      api: '`java.util.concurrent.Flow` and `SubmissionPublisher`',
      explanation:
        'Since Java 9, `Flow.Publisher` and `Flow.Subscriber` define a standard Observer for streams of items, and `SubmissionPublisher` implements the publisher side. A subscriber asks for items with `Subscription.request(n)`, so a slow listener is not flooded.',
    },
    {
      api: '`java.util.Observable` and `java.util.Observer`',
      explanation:
        'The original pair, deprecated since Java 9. Its documentation explains that the order of notifications is unspecified and that changes do not match notifications one for one, and it points to `java.beans` and `Flow` instead.',
    },
  ],
  interview: {
    whenToMention:
      'When the prompt says "notify", "alert" or "when this changes, that should update": order status in food delivery, outbid alerts in an auction, low-ingredient alerts in a coffee machine, or a reserved book coming back to a library. Name the subject and the listeners as you draw the classes.',
    sayItLikeThis: [
      'The order is the subject. The kitchen screen and the customer app implement `OrderListener`, and the order calls each one when its status changes, so a new screen never edits `Order`.',
      'I’ll push the old and new status with the call and pass the order too, so a listener can pull anything else it needs.',
      'Listeners run on the caller’s thread, in subscription order. If one could be slow, I’d hand notifications to an executor.',
    ],
    followUps: [
      {
        q: 'What happens if a listener throws an exception?',
        a: 'In a plain loop it stops the loop, and the listeners after it never hear about the change. Catch and log each listener’s exception inside the loop, or deliver on an executor so one failure stays contained.',
      },
      {
        q: 'How do you stop listeners from leaking?',
        a: 'Unsubscribe whenever a listener’s owner goes away, ideally through a handle that `subscribe` returns and that is closed in one place. Weak references are a fallback, not a design: a listener held only weakly can be collected while you still need it.',
      },
      {
        q: 'Is your subject thread-safe?',
        a: 'Not with a plain `ArrayList`. A `CopyOnWriteArrayList` lets threads subscribe while others notify, and it suits lists that are read far more often than they change. The listeners still run on the notifying thread, so they must be safe to call from it.',
      },
    ],
    redFlags: [
      'A subject that calls concrete listener classes by name.',
      'A subscribe with no unsubscribe anywhere in the design.',
      'Listeners that change the subject inside the notification, starting a cascade nobody can follow.',
    ],
  },
  mistakes: [
    'Forgetting to unsubscribe. The subject keeps the listener reachable, so it keeps getting events and is never [[garbage-collection|garbage collected]].',
    'Looping over the live list while notifying. A listener that unsubscribes during the loop triggers a `ConcurrentModificationException`; loop over a copy or use a `CopyOnWriteArrayList`.',
    'Subscribing the same listener twice by accident, so it hears every change twice. Keep listeners in a set, or check before adding.',
    'Letting one slow or failing listener hold up the rest. Catch per listener, or deliver on an executor.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'obs-q1',
      prompt: '`logger` is subscribed twice and then unsubscribed once. What does the program print?',
      snippetId: 'observer-double-subscribe',
      distractors: ['log 3\nalarm 3\nalarm 1', 'log 3\nalarm 3\nlog 3\nalarm 1', 'log 3\nalarm 3\nlog 3\nlog 1\nalarm 1'],
      distractorWhy: [
        'A list does not stop duplicates: `logger` is in it twice, so `set(3)` logs twice, and one `unsubscribe` leaves one copy behind.',
        '`List.remove` takes out only the first match. One copy of `logger` stays subscribed, so it still logs 1.',
        'Removing the first `logger` leaves the list as the alarm, then `logger`, so the alarm fires first on `set(1)`.',
      ],
      why: 'Each add is a separate entry, so a listener subscribed twice hears every change twice. `remove` deletes only the first entry, which leaves the alarm and then `logger`.',
    },
    {
      kind: 'spotLines',
      id: 'obs-q2',
      prompt: 'Every new screen forces an edit in the pain version’s `StockRoom`. Click the declarations that fix which screens it can update.',
      file: unitFile(`${U}/pain`, 'StockRoom.java'),
      answerLines: [12, 13, 15],
      why: {
        12: 'A field typed as the concrete `MenuBoard`. The room can update this board and nothing else.',
        13: 'Another concrete screen type. A third screen means a third field.',
        15: 'The constructor takes both screens, so the set of screens is fixed when the room is built.',
      },
    },
    {
      kind: 'single',
      id: 'obs-q3',
      prompt: 'Most stock listeners need only the ingredient and the units left, but a new supplier listener also needs the supplier’s phone number and the last delivery date. What is the better change?',
      options: [
        {
          text: 'Keep pushing the two facts, and let the supplier listener pull the rest from the stock room.',
          correct: true,
          why: 'Every listener still gets the small, common facts, and only the one that needs more asks for it, so the interface stays the same.',
        },
        {
          text: 'Add the phone number and the delivery date to `stockChanged` for every listener.',
          correct: false,
          why: 'Every existing listener must change its method signature for data that only one of them uses.',
        },
        { text: 'Let the stock room call the supplier listener directly with the extra data.', correct: false, why: 'That brings back the direct dependency that Observer removed.' },
        {
          text: 'Give the supplier listener a copy of the stock room’s internal map.',
          correct: false,
          why: 'That exposes the subject’s internals, and the copy goes stale as soon as stock changes.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'obs-q4',
      prompt: 'A kitchen tablet creates a new screen object every time it reconnects and subscribes it, but never unsubscribes the old one. What happens over a long day?',
      options: [
        {
          text: 'The subject keeps every old screen reachable, so memory grows and old screens keep receiving events.',
          correct: true,
          why: 'This is the lapsed listener problem: the subject’s list is a strong reference, so the garbage collector cannot reclaim the old screens.',
        },
        {
          text: 'The garbage collector removes the old screens once the tablet stops using them.',
          correct: false,
          why: 'An object is collected only when nothing refers to it, and the subject’s list still does.',
        },
        {
          text: 'The subject throws an exception when it notifies an old screen.',
          correct: false,
          why: 'Nothing fails: each old screen still exists and handles every event, which is why the leak goes unnoticed.',
        },
        { text: 'Each new subscription replaces the previous one automatically.', correct: false, why: 'A subject removes a listener only when someone calls unsubscribe.' },
      ],
    },
    {
      kind: 'multi',
      id: 'obs-q5',
      prompt: 'Which of these JDK types put the Observer pattern to work and are still a good choice in new code?',
      options: [
        {
          text: '`PropertyChangeSupport` with `PropertyChangeListener`',
          correct: true,
          why: 'A class fires property changes, and every registered listener receives the old and new values.',
        },
        {
          text: '`Flow.Publisher` and `Flow.Subscriber`, as in `SubmissionPublisher`',
          correct: true,
          why: 'A standard Observer for streams of items, with a way for slow subscribers to ask for less.',
        },
        {
          text: '`java.util.Observable`',
          correct: false,
          why: 'It is the original Observer, but it has been deprecated since Java 9, partly because its notification order is unspecified.',
        },
        { text: '`Comparator`', correct: false, why: 'A comparator is a strategy you pass to a sort. Nothing subscribes to it or gets notified.' },
      ],
    },
  ],
  takeaways: [
    'Observer turns hard-coded calls into a list of listeners behind one interface, so a new reaction needs no edit to the subject.',
    'Push the small facts every listener needs, and let listeners pull anything more; passing both is common.',
    'Every subscribe needs an unsubscribe: a forgotten listener stays reachable, keeps receiving events and leaks memory.',
  ],
  deeper: [
    {
      title: 'unsubscribing without forgetting',
      blocks: [
        {
          kind: 'prose',
          md: 'One way to make unsubscribing hard to forget is to have `subscribe` return a handle, such as an `AutoCloseable` whose `close` method removes the listener. The owner keeps the handle and closes it in one place, for example when a screen shuts down. Some designs hold listeners through weak references instead, but then a listener with no other owner can vanish while you still expect it to fire.',
        },
      ],
    },
    {
      title: 'thread safety and ordering',
      blocks: [
        {
          kind: 'prose',
          md: 'Listeners run on whatever thread calls `use` or `restock`, one after another, in subscription order. If threads subscribe while others notify, store the listeners in a `CopyOnWriteArrayList`, a [[copy-on-write]] list that gives each loop a stable snapshot, the same idea as `List.copyOf` in the example. A slow listener delays everyone after it, so hand long work to an executor and keep `stockChanged` quick.',
        },
      ],
    },
    {
      title: 'listeners as lambdas, and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: '`StockListener` has one method, so it is a [[functional interface]], and a [[lambda]] such as `(ingredient, left) -> log.add(ingredient)` is a complete listener; the tests use exactly that. Before Java 8, listeners were anonymous classes, such as `new StockListener() { public void stockChanged(String i, int left) { ... } }`, a shape that older Swing code is full of.',
        },
      ],
    },
    {
      title: 'when the lists turn into a web',
      blocks: [
        {
          kind: 'prose',
          md: 'With Observer, every subject keeps its own list. When many objects both publish and listen, those lists become a web that is hard to trace, and a Mediator or an event bus puts one hub in the middle, so publishers and listeners only know the hub.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The example notifies on every change, even when nothing a listener cares about has changed. Real systems often filter, batch or delay events; this lesson leaves that out to keep the flow easy to follow.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Observer pattern solve?', back: 'One object must tell several others about its changes without depending on them. It keeps a list of listeners behind an interface and calls each one.' },
    { front: 'Subject versus observer?', back: 'The subject is the object that changes and keeps the list. Observers subscribe to it and get called on each change.' },
    { front: 'Push versus pull?', back: 'Push sends the changed data with the call. Pull only signals a change, and each observer asks the subject for what it needs.' },
    { front: 'What is a lapsed listener?', back: 'A listener nobody unsubscribed. The subject still refers to it, so it keeps getting events and can never be garbage collected.' },
    { front: 'Why notify over a copy of the listener list?', back: 'So a listener can unsubscribe during the loop without a ConcurrentModificationException.' },
    { front: 'What happens when one listener throws?', back: 'In a plain loop, the listeners after it are skipped. Catch per listener, or deliver on an executor.' },
    { front: 'Name an Observer in the JDK.', back: 'PropertyChangeSupport with PropertyChangeListener, or Flow.Publisher and Flow.Subscriber. java.util.Observable is deprecated.' },
  ],
  glossaryTerms: [
    'observer-pattern',
    'subject',
    'push-model',
    'pull-model',
    'lapsed-listener',
    'behavioral-pattern',
    'coupling',
    'interface',
    'implementation',
    'functional-interface',
    'lambda',
    'garbage-collection',
    'copy-on-write',
    'concurrent-modification',
    'thread-safe',
    'open-closed-principle',
    'design-pattern',
  ],
  related: ['mediator', 'domain-events', 'command', 'strategy', 'program-to-interface', 'concurrent-collections'],
};

export default observerLesson;
