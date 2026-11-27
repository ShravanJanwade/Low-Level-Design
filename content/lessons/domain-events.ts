import type { PatternScenePreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-8-5-domain-events';

/** Step 1: the service calls every reaction itself. */
const painDiagram: UmlDiagram = {
  classes: [
    {
      id: 'members',
      name: 'MembershipService',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'mailer', type: 'WelcomeMailer', isFinal: true },
        { visibility: '-', name: 'rewards', type: 'RewardsWallet', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'join', params: 'name: String, email: String', returns: 'String' }],
    },
    {
      id: 'mailer',
      name: 'WelcomeMailer',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'sendWelcome', params: 'name: String, email: String', returns: 'void' }],
    },
    {
      id: 'rewards',
      name: 'RewardsWallet',
      kind: 'class',
      x: 56,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'addReward', params: 'memberId: String, reward: String', returns: 'void' }],
    },
  ],
  relations: [
    { id: 'r-mailer', from: 'members', to: 'mailer', kind: 'association', navigable: true, label: 'mailer', toMultiplicity: '1' },
    { id: 'r-rewards', from: 'members', to: 'rewards', kind: 'association', navigable: true, label: 'rewards', toMultiplicity: '1' },
  ],
};

/** Steps 2 and 3: the event, the bus, the publisher and two listeners. */
export const domainEventsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'members',
      name: 'MembershipService',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'events', type: 'EventBus', isFinal: true }],
      methods: [{ visibility: '+', name: 'join', params: 'name: String, email: String', returns: 'String' }],
    },
    {
      id: 'bus',
      name: 'EventBus',
      kind: 'class',
      x: 56,
      y: 2,
      fields: [{ visibility: '-', name: 'handlers', type: 'Map<Class, List<Consumer>>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'subscribe', params: 'type, handler', returns: 'void' },
        { visibility: '+', name: 'publish', params: 'event: DomainEvent', returns: 'void' },
      ],
    },
    {
      id: 'joined',
      name: 'MemberJoined',
      kind: 'record',
      x: 22,
      y: 22,
      fields: [
        { visibility: '+', name: 'memberId', type: 'String' },
        { visibility: '+', name: 'name', type: 'String' },
        { visibility: '+', name: 'email', type: 'String' },
      ],
      methods: [],
    },
    {
      id: 'event',
      name: 'DomainEvent',
      kind: 'interface',
      x: 62,
      y: 24,
      fields: [],
      methods: [],
    },
    {
      id: 'mailer',
      name: 'WelcomeMailer',
      kind: 'class',
      x: 2,
      y: 42,
      fields: [],
      methods: [{ visibility: '+', name: 'onMemberJoined', params: 'e: MemberJoined', returns: 'void' }],
    },
    {
      id: 'rewards',
      name: 'RewardsWallet',
      kind: 'class',
      x: 50,
      y: 42,
      fields: [],
      methods: [{ visibility: '+', name: 'onMemberJoined', params: 'e: MemberJoined', returns: 'void' }],
    },
  ],
  relations: [
    { id: 'r-joined', from: 'joined', to: 'event', kind: 'realization' },
    { id: 'r-events', from: 'members', to: 'bus', kind: 'association', navigable: true, label: 'events', toMultiplicity: '1' },
    { id: 'r-publishes', from: 'members', to: 'joined', kind: 'dependency', label: 'publishes' },
    { id: 'r-delivers', from: 'bus', to: 'event', kind: 'dependency', label: 'delivers' },
    { id: 'r-mailer', from: 'mailer', to: 'joined', kind: 'dependency', label: 'handles' },
    { id: 'r-rewards', from: 'rewards', to: 'joined', kind: 'dependency', label: 'handles' },
  ],
  stages: [
    { caption: 'MemberJoined names what happened, and every event is a DomainEvent.', add: ['joined', 'event', 'r-joined'], focus: ['joined'] },
    { caption: 'MembershipService holds only the bus, and publishes the event to it.', add: ['members', 'bus', 'r-events', 'r-publishes', 'r-delivers'], focus: ['members', 'bus'] },
    { caption: 'Each listener knows only the event. No arrow joins a listener to the service.', add: ['mailer', 'rewards', 'r-mailer', 'r-rewards'], focus: ['mailer', 'rewards'] },
  ],
};

/** Step 4: one published event reaches every subscriber, and a new one joins without an edit. */
export const fanOutScene: PatternScenePreset = {
  title: 'One sign-up, many reactions',
  nodes: [
    { id: 'members', label: 'members : MembershipService', x: 2, y: 5 },
    { id: 'event', kind: 'item', label: 'MemberJoined(M1, Maya)', x: 22, y: 14 },
    { id: 'bus', label: 'bus : EventBus', lines: ['MemberJoined: 2 handlers'], x: 2, y: 24 },
    { id: 'subscribers', kind: 'frame', label: 'Subscribers', x: 56, y: 3, w: 36, h: 36 },
    { id: 'mailer', label: 'mailer : WelcomeMailer', x: 59, y: 7 },
    { id: 'rewards', label: 'rewards : RewardsWallet', x: 59, y: 17 },
    { id: 'newsletter', label: 'newsletter : NewsletterList', x: 59, y: 27 },
  ],
  links: [
    { id: 'l-events', from: 'members', to: 'bus' },
    { id: 'l-mailer', from: 'bus', to: 'mailer' },
    { id: 'l-rewards', from: 'bus', to: 'rewards' },
    { id: 'l-newsletter', from: 'bus', to: 'newsletter' },
  ],
  steps: [
    {
      caption: 'At startup, Main subscribes two handlers. The bus keeps a list of handlers per event type, and the service holds only the bus.',
      code: 'bus.subscribe(MemberJoined.class, mailer::onMemberJoined);',
      focus: ['bus'],
    },
    {
      caption: 'Maya signs up. join checks her email and saves her, then builds a MemberJoined event: a small immutable record of what happened.',
      code: 'members.join("Maya", "maya@example.com");',
      add: ['event'],
      focus: ['event'],
    },
    {
      caption: 'join hands the event to the bus. The service does not know who is listening, or whether anyone is.',
      code: 'events.publish(new MemberJoined(memberId, name, email));',
      signals: [{ path: ['members', 'bus'], label: 'publish(event)' }],
    },
    {
      caption: 'The bus calls every handler for MemberJoined in the order they subscribed: the mailer first, then the wallet.',
      code: 'handler.accept(event);',
      signals: [
        { path: ['bus', 'mailer'], label: 'onMemberJoined' },
        { path: ['bus', 'rewards'], wave: 1 },
      ],
      badges: { mailer: 'welcome email', rewards: 'free cookie' },
    },
    {
      caption: 'publish returns once every handler has run, and then join returns M1. All of it happened on one thread, inside join.',
      code: 'return memberId;',
      signals: [{ path: ['bus', 'members'], back: true }],
    },
    {
      caption: 'Marketing wants a newsletter. Main subscribes one more handler, and MembershipService.java does not change.',
      code: 'bus.subscribe(MemberJoined.class, newsletter::onMemberJoined);',
      add: ['newsletter', 'l-newsletter'],
      update: { bus: { lines: ['MemberJoined: 3 handlers'] } },
      focus: ['newsletter'],
      badges: { members: 'no edit' },
    },
    {
      caption: 'Sam signs up, and the same single publish now reaches three handlers.',
      code: 'members.join("Sam", "sam@example.com");',
      update: { event: { label: 'MemberJoined(M2, Sam)' } },
      signals: [
        { path: ['members', 'bus'], label: 'publish(event)' },
        { path: ['bus', 'mailer'], wave: 1 },
        { path: ['bus', 'rewards'], wave: 2 },
        { path: ['bus', 'newsletter'], wave: 3 },
      ],
    },
  ],
};

/** Step 5: a failing listener inside a synchronous publish. */
const failureSequence: SequenceSpec = {
  participants: [
    { id: 'members', label: 'members: MembershipService' },
    { id: 'bus', label: 'bus: EventBus' },
    { id: 'mailer', label: 'mailer: WelcomeMailer' },
    { id: 'rewards', label: 'rewards: RewardsWallet' },
  ],
  messages: [
    { from: 'members', to: 'bus', label: 'publish(MemberJoined)', kind: 'sync', caption: 'join has saved Maya, so it publishes MemberJoined. publish runs every handler right now, on this same thread.' },
    { from: 'bus', to: 'mailer', label: 'onMemberJoined(event)', kind: 'sync', caption: 'Handlers run in the order they subscribed, so the mailer goes first.' },
    { from: 'mailer', to: 'bus', label: 'IllegalStateException', kind: 'return', caption: 'The mail server is down, and the mailer throws.' },
    {
      from: 'bus',
      to: 'rewards',
      label: 'onMemberJoined(event)',
      kind: 'sync',
      caption: 'The bus catches the exception, hands it to onFailure to be logged, and moves on. The wallet still adds the free cookie.',
    },
    { from: 'rewards', to: 'bus', label: '', kind: 'return', caption: 'The wallet returns normally.' },
    {
      from: 'bus',
      to: 'members',
      label: '',
      kind: 'return',
      caption: 'publish returns only after every handler has run. join returns M1: Maya is a member, and the failed email can be sent again later.',
    },
  ],
};

const MEMBERS_ORDER = [
  'MembershipService.java',
  'DomainEvent.java',
  'MemberJoined.java',
  'EventBus.java',
  'WelcomeMailer.java',
  'RewardsWallet.java',
  'NewsletterList.java',
  'Main.java',
  'MembershipServiceTest.java',
  'ListenersTest.java',
  'NewsletterListTest.java',
];

const before = unitFiles(`${U}/before`, { order: MEMBERS_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: MEMBERS_ORDER });
const after = unitFiles(`${U}/after`, { order: MEMBERS_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: MEMBERS_ORDER });

export const domainEventsLesson: StandardLesson = {
  id: 'domain-events',
  module: 'm8',
  order: 5,
  number: '8.5',
  title: 'Events inside one application',
  idea: 'A service publishes a domain event, an immutable record of what just happened, and listeners subscribed on an in-process event bus react to it, so new side effects plug in without editing the service.',
  minutes: 13,
  prerequisites: ['observer', 'service-layer'],
  outcomes: [
    'Name domain events as past-tense facts, and publish them only after the change they describe.',
    'Build a small in-process event bus, and subscribe listeners in the composition root.',
    'Explain what a bus adds over Observer, what it costs, and when a direct call is the better choice.',
  ],
  analogy: {
    title: 'The school bell',
    body: 'When the bell rings at noon, teachers end their lessons, students head to lunch and the cook opens the serving hatch. The bell knows none of them, and it does not care what each one does.\n\nA new lunchtime club can start meeting at the bell without anyone rewiring it. The cost: to learn everything that happens at noon, you have to ask around, because the bell cannot tell you.',
  },
  pain: {
    story:
      "Daily Grind's loyalty app lets customers sign up. `MembershipService.join` checks the email and saves the new member, then sends a welcome email through `WelcomeMailer` and drops a free cookie into the member's `RewardsWallet`. It calls both directly, and it works.",
    code: unitFiles(`${U}/pain`, { order: MEMBERS_ORDER }),
    changeRequest: '"Marketing wants every new member added to the newsletter list."',
    hurts: [
      'Each new reaction edits `MembershipService`: a field, a constructor parameter and one more call in `join`. The class that signs people up becomes the place every marketing idea passes through.',
      '`MembershipServiceTest` builds a real mailer and wallet just to test sign-up, and its constructor call breaks each time a collaborator is added.',
      'If the mailer throws, `join` fails halfway: the member is already saved, the cookie never arrives, and the caller sees an error.',
    ],
  },
  steps: [
    {
      title: 'Count what one sign-up sets off',
      md: 'Signing up is one [[use case]]: check the email and save the member. The welcome email and the free cookie are reactions to it, [[side-effect|side effects]] that other parts of the café care about. Yet `MembershipService` names each of them, so it changes whenever marketing has a new idea.',
      diagram: { kind: 'uml', diagram: painDiagram, caption: 'MembershipService holds every collaborator that reacts to a sign-up.', title: 'MembershipService and the classes it calls' },
    },
    {
      title: 'Name what happened',
      md: 'A [[domain-event|domain event]] is a small object that records something that happened in the business, named in the past tense: `MemberJoined`, not `SendWelcomeEmail`. It carries the facts a listener may need. As a [[record]] it is [[immutable]], so any number of listeners can read the same event safely, and the `DomainEvent` interface marks which objects count as events.',
      diagram: { kind: 'uml', diagram: domainEventsDiagram, stage: 0, caption: 'The event is plain data with a past-tense name.', title: 'The MemberJoined event' },
    },
    {
      title: 'Put a bus in the middle',
      md: 'An [[event-bus|event bus]] keeps a list of handlers for each event type. Listeners register a handler with `subscribe`; `MembershipService` saves the member and calls `publish`. Look at the finished diagram: no arrow joins the service to a listener, and each listener knows only `MemberJoined`.',
      diagram: { kind: 'uml', diagram: domainEventsDiagram, stage: 2, caption: '`EventBus` is the hub, `MembershipService` publishes, and `WelcomeMailer` and `RewardsWallet` handle the event.', title: 'The publisher, the bus and two listeners' },
    },
    {
      title: 'Watch one event fan out',
      md: 'Step through two sign-ups. Between them, marketing gets its newsletter, and the whole change is one `subscribe` line in `Main`, the [[composition root]].',
      diagram: { kind: 'visualizer', id: 'object-scene', preset: fanOutScene, caption: 'Publish once, and every subscriber reacts in its own way.' },
    },
    {
      title: 'When a listener fails',
      md: 'This bus is synchronous: `publish` runs every handler on the caller’s thread and returns when they are done. So a slow or failing listener happens inside `join`. The bus catches each handler’s exception and passes it to `onFailure`, so one broken listener cannot stop the others or undo a sign-up that already happened.',
      diagram: { kind: 'sequence', spec: failureSequence, caption: 'The mailer throws; the wallet still runs, and join still succeeds.', title: 'Sequence of a publish with a failing listener' },
      callout: {
        tone: 'mistake',
        md: 'A step that must succeed for the action to count, such as charging a card, is not a listener. Call it directly, so its failure stops the action instead of becoming a line in a log.',
      },
    },
    {
      title: 'Observer, or a bus?',
      md: 'The [[observer-pattern|Observer pattern]] from [lesson 7.2](/learn/m7/observer) already lets a subject announce changes to listeners it does not know. A bus adds one hub between them: publishers and listeners never meet, and one bus carries every event type in the program. The price is that you can no longer read one method to see what a sign-up sets off; you search for every subscriber of `MemberJoined`.',
      diagram: {
        kind: 'table',
        columns: ['', 'Direct calls', 'Observer', 'Event bus'],
        rows: [
          ['Who knows whom', 'The service knows every collaborator', 'Listeners know the subject they subscribe to', 'Both sides know only the bus and the event'],
          ['Adding a reaction', 'Edit the service', 'Subscribe to the subject', 'Subscribe to the bus, usually in the composition root'],
          ['Finding every reaction', 'Read one method', 'Find who subscribes to that subject', 'Search for every handler of the event type'],
          ['A good fit for', 'One or two steps that must happen', 'One subject with a few listeners', 'Many event types and listeners across the program'],
        ],
        caption: 'Three ways to set off side effects, from the most direct to the most decoupled.',
      },
    },
  ],
  example: {
    intro: 'Seven files: the event and the interface that marks it, the bus, the service that publishes, two listeners, and `Main`, which wires them together. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: MEMBERS_ORDER }),
    mainClass: 'dailygrind.members.Main',
    lineNotes: {
      'dailygrind/members/MembershipService.java:10': 'The only collaborator is the bus. No mailer, no wallet, no newsletter.',
      'dailygrind/members/MembershipService.java:20': 'The rules of joining stay in the service and run before anything is announced.',
      'dailygrind/members/MembershipService.java:25': 'Publish after the member is saved, so the event states a fact, not a hope.',
      'dailygrind/members/DomainEvent.java:4': 'A marker interface: the bus accepts domain events, not any object at all.',
      'dailygrind/members/MemberJoined.java:6': 'A past-tense name and plain values. A record is immutable and compares by value, which tests rely on.',
      'dailygrind/members/EventBus.java:13': 'Handlers per event type. The bus never names a listener class.',
      'dailygrind/members/EventBus.java:17': 'What to do when a handler throws is a policy, so it is injected: log it, count it, or alert someone.',
      'dailygrind/members/EventBus.java:26': 'Each handler is wrapped once. The cast is safe because only events of exactly this type reach it.',
      'dailygrind/members/EventBus.java:33': 'Loop over a copy, so a handler that subscribes another handler cannot break the loop.',
      'dailygrind/members/EventBus.java:35': 'Synchronous: the handler runs now, on the publisher’s thread, before publish returns.',
      'dailygrind/members/EventBus.java:37': 'One failing handler is reported, and the rest still run.',
      'dailygrind/members/WelcomeMailer.java:10': 'A handler knows the event, not who published it.',
      'dailygrind/members/Main.java:6': 'The failure policy for this program: print it. A real app would log it.',
      'dailygrind/members/Main.java:9': 'These subscribe lines are the one place to read who reacts to MemberJoined.',
      'dailygrind/members/Main.java:11': 'A lambda is a listener too. It prints during join, which is why the Joined lines come first.',
      'dailygrind/members/Main.java:13': 'The service is built with the bus alone.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the sign-up written both ways, with its tests: the service calling each reaction itself, and the service publishing `MemberJoined` on a bus. Then marketing’s newsletter lands on each.',
    changeRequest: '"Marketing wants every new member added to the newsletter list."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the newsletter edits `MembershipService` (a field, a constructor parameter and a call), its test, whose constructor call changes, and `Main`. After, it adds `NewsletterList` and its test, and edits only `Main`, with one `subscribe` line and one line of output.',
  },
  exerciseId: 'domain-events-order-placed',
  visualizerIds: ['object-scene'],
  tryIt:
    "Daily Grind's `OrderService` tells the kitchen and the loyalty scheme about each order by calling them directly. Make it publish `OrderPlaced` on the café's bus instead, give `KitchenQueue` and `LoyaltyStamps` a handler for the event, and subscribe them in `Cafe`, the composition root. A design check makes sure `OrderService` knows neither listener; the animation replays the sign-up broadcast.",
  whenToUse: {
    useWhen: [
      'One action sets off several reactions that belong to other parts of the program, such as emails, loyalty points and reports.',
      'The reactions change more often than the action itself.',
      'You want to test the action without building everything that reacts to it.',
    ],
    avoidWhen: [
      'A step must succeed for the action to count, such as charging the card. Call it directly, so a failure stops the action.',
      'There is one reaction and no sign of a second. A direct call is easier to read.',
      'The caller needs an answer back. An event announces a fact; it returns nothing.',
    ],
    costs: [
      'It is harder to follow: to see what a sign-up sets off, you search for subscribers instead of reading one method.',
      'Ordering and failures need rules: which handler runs first, and what happens when one throws.',
      'Handlers run inside the publishing call on the same thread, so a slow one slows down every sign-up.',
    ],
    alternatives: [
      'Direct calls, while there are only one or two reactions.',
      'The [[observer-pattern|Observer pattern]], when one subject has a few listeners of its own.',
      'A message broker between separate programs, when events must survive a crash or reach another service.',
    ],
  },
  inTheJdk: [
    {
      api: '`java.util.EventObject` and `java.util.EventListener`',
      explanation:
        'The JavaBeans event model behind AWT and Swing. Every event extends `EventObject`, which carries its source, and every listener interface extends the `EventListener` marker interface, much as `MemberJoined` implements `DomainEvent`.',
    },
    {
      api: '`javax.swing.event.EventListenerList`',
      explanation:
        'Swing components keep their listeners in one of these, stored by listener type: `add(ActionListener.class, listener)` and `getListeners(ActionListener.class)`. It is the same type-to-handlers map that the bus keeps.',
    },
    {
      api: '`java.awt.EventQueue`',
      explanation:
        'AWT puts every mouse click and key press on one queue and dispatches them one at a time on the event dispatch thread. `EventQueue.invokeLater(task)` posts your own work to that queue: an asynchronous cousin of the bus in this lesson.',
    },
  ],
  interview: {
    whenToMention:
      'When an action in the prompt sets off side effects in other parts of the system: a ride assignment that notifies the rider, an order that updates stock and loyalty, a payment that writes an audit log. Name the event, say who publishes it and who subscribes, and say whether delivery is synchronous.',
    sayItLikeThis: [
      '`placeOrder` saves the order and publishes `OrderPlaced`. The kitchen screen and the loyalty service subscribe to it, so the order service never needs to know them.',
      'The bus is in-process and synchronous, so handlers run before `placeOrder` returns. I catch a failing handler, so it cannot cancel an order that is already saved.',
      'Charging the card is not a listener. If it fails, the order must fail, so the service calls the payment gateway directly.',
    ],
    followUps: [
      {
        q: 'What happens when a listener throws?',
        a: 'That is a policy choice. Here the bus catches it per handler and reports it, so the other handlers still run and the saved order stands; the failed reaction is logged and can be retried. If a reaction must succeed for the action to count, it should not be a listener at all.',
      },
      {
        q: 'How would you make delivery asynchronous?',
        a: 'Hand each handler call to an [[executor-service|ExecutorService]], so `publish` returns at once. Then handlers can run in any order and at the same time, so listeners must be thread-safe, and events still waiting in memory are lost if the program stops.',
      },
      {
        q: 'How is this different from a message broker such as Apache Kafka?',
        a: 'An in-process bus is a loop of method calls inside one program, and its events vanish when the program stops. A broker stores events durably and delivers them to other programs, which is what you need between services.',
      },
    ],
    redFlags: [
      'Events named as commands, such as `SendWelcomeEmail`, which tie the publisher to one listener anyway.',
      'An event for a step that must succeed, such as charging the card, with no plan for when its listener fails.',
      'Listeners that publish events that set off other listeners, until nobody can say what one action causes.',
      'Publishing before the change is saved, so listeners react to something that may not have happened.',
    ],
  },
  mistakes: [
    'Publishing the event before the member is validated and saved. A rejected sign-up then still gets a welcome email.',
    'Naming events as commands, such as `SendWelcomeEmail`. An event states a fact, and each listener decides what to do about it.',
    'Letting the service subscribe its own listeners. Wiring belongs in the composition root, or the service knows its listeners again.',
    'Putting mutable objects inside an event. Every listener shares the same event, so one listener could change what the next one sees.',
    'Moving a must-succeed step into a listener, where its failure only becomes a log line.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'evt-q1',
      prompt: 'This tiny bus has three handlers, and the second one throws. What does the program print?',
      snippetId: 'domain-events-failing-listener',
      distractors: ['join\ndone\nmail Maya\ncookie Maya', 'join\nmail Maya\nfailed: printer jam\ndone', 'join\nmail Maya\ncookie Maya\ndone'],
      distractorWhy: [
        'publish runs every handler right away, on the same thread, so the handlers print before "done", not after it.',
        'The bus catches the exception inside the loop, so the third handler still runs and prints "cookie Maya".',
        'The failing handler is not skipped silently: the catch block prints "failed: printer jam" before the next handler runs.',
      ],
      why: 'The bus is synchronous, so all three handlers run inside publish, in subscription order. The second handler throws, the catch block reports it, and the loop moves on to the third, all before "done" prints.',
    },
    {
      kind: 'single',
      id: 'evt-q2',
      prompt: 'What does an in-process event bus add over the Observer pattern?',
      options: [
        {
          text: 'Publishers and listeners know only the bus and the event types, never each other, and one bus carries every kind of event.',
          correct: true,
          why: 'With Observer, a listener subscribes to a particular subject. With a bus, the hub sits between them, so neither side holds a reference to the other.',
        },
        {
          text: 'Events are delivered on a background thread, so publish never waits for a listener.',
          correct: false,
          why: 'The bus in this lesson runs handlers on the publisher’s thread before publish returns. Asynchronous delivery is an option, not what makes it a bus.',
        },
        {
          text: 'A listener can never throw an exception.',
          correct: false,
          why: 'Listeners can throw. The bus only decides what happens next, here by reporting the failure and calling the other handlers.',
        },
        {
          text: 'It removes the need for any wiring code.',
          correct: false,
          why: 'Someone still subscribes each listener. The wiring moves to one place, usually the composition root.',
        },
      ],
    },
    {
      kind: 'single',
      id: 'evt-q3',
      prompt: 'Which of these is the best name for a domain event?',
      options: [
        { text: '`MemberJoined`', correct: true, why: 'A past-tense fact. It says what happened and leaves every listener free to react in its own way.' },
        { text: '`SendWelcomeEmail`', correct: false, why: 'That is a command aimed at one handler. The publisher would still be deciding what happens next.' },
        { text: '`MemberEvent`', correct: false, why: 'Too vague: it does not say what happened, so every listener has to dig through its fields to find out.' },
        { text: '`JoinMember`', correct: false, why: 'An instruction, not a fact. It reads like a request that could still be refused, while an event reports something already done.' },
      ],
    },
    {
      kind: 'multi',
      id: 'evt-q4',
      prompt: 'Which of these belong in a `MemberJoined` listener rather than inside `MembershipService.join`?',
      options: [
        { text: 'Sending the welcome email', correct: true, why: 'A reaction to the sign-up that another part of the café owns. It can fail and be retried without undoing the membership.' },
        { text: 'Adding the email to the newsletter list', correct: true, why: 'Marketing’s reaction, and exactly the kind of feature that should not edit the sign-up code.' },
        { text: 'Giving the new member a free cookie', correct: true, why: 'The rewards wallet decides what a new member gets, so it reacts to the event.' },
        { text: 'Rejecting an email that is already a member', correct: false, why: 'That is a rule of joining. It must run before the member exists, so it stays in the service, before anything is published.' },
        { text: 'Saving the new member', correct: false, why: 'Saving is the use case itself. The event announces it after it has happened.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'evt-q5',
      prompt: 'This `MembershipService` has a bus but undoes what it is for. Click the three lines that cause trouble.',
      file: unitFile(`${U}/quiz-spot`, 'MembershipService.java'),
      answerLines: [14, 19, 24],
      why: {
        14: 'The service subscribes its own listener, so it chooses who reacts. Wiring belongs in the composition root, and this mailer is one that nothing else can even read.',
        19: 'The event is published before the duplicate check and the save. A rejected sign-up has already been announced, so listeners welcome someone who never joined.',
        24: 'A direct call to a listener couples the service to the wallet again, and this brand-new wallet is thrown away with the cookie in it.',
      },
    },
  ],
  takeaways: [
    'A domain event is an immutable record of something that happened, named in the past tense, such as `MemberJoined`.',
    'An event bus lets a service publish and listeners subscribe without either knowing the other, so a new reaction is a new class and one subscribe line.',
    'The price is traceability: decide the handler order and the failure rule, and keep must-succeed steps as direct calls.',
  ],
  deeper: [
    {
      title: 'asynchronous delivery',
      blocks: [
        {
          kind: 'prose',
          md: 'A synchronous bus is easy to reason about: handlers run in order, on the caller’s thread, before `publish` returns. To stop a slow listener delaying sign-ups, a bus can hand each call to an [[executor-service|ExecutorService]] instead. Then `publish` returns at once, handlers may run in any order and at the same time, and an event still waiting in memory is lost if the program stops.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'The example’s bus uses a plain `HashMap` and `ArrayList`, which is fine when every `subscribe` happens at startup, before the bus is handed to other threads. If threads publish while others subscribe, keep the handlers in a `ConcurrentHashMap` of `CopyOnWriteArrayList`s, the [[copy-on-write]] list Observer uses. Listeners must then be [[thread-safe]] too, because one `RewardsWallet` hears from every thread that publishes.',
        },
      ],
    },
    {
      title: 'events between programs',
      blocks: [
        {
          kind: 'prose',
          md: 'Inside one program, a bus is a list of method calls. Between programs, the same idea needs a message broker, and a new problem appears: saving the member and sending the event can no longer happen in one step, so a crash between them loses the event. The usual fix is the transactional outbox: save the event in the same database transaction as the member, and let a separate process send it.',
        },
      ],
    },
    {
      title: 'records, sealed events and the classic form',
      blocks: [
        {
          kind: 'prose',
          md: 'Records arrived in Java 16, so `MemberJoined` is one line plus its checks. Before that, an event was a final class with private final fields, a constructor, getters, and hand-written `equals` and `hashCode` so that tests could compare events. Since Java 17 you can also write `sealed interface DomainEvent permits MemberJoined, MemberLeft`, so the compiler knows every event type.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'This bus matches an event’s exact class, so a handler subscribed to `DomainEvent.class` hears nothing. Libraries such as Guava’s `EventBus` also deliver an event to handlers of its supertypes. And the mailer records emails instead of sending them, so the example runs anywhere.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What is a domain event?', back: 'An immutable record of something that happened in the business, named in the past tense, such as MemberJoined or OrderPlaced.' },
    { front: 'What does an in-process event bus do?', back: 'It keeps handlers per event type and calls every handler for an event when someone publishes it, so publishers and listeners never reference each other.' },
    { front: 'Event bus versus Observer?', back: 'With Observer, each subject keeps its own listener list. A bus is one hub: publishers and listeners know only the bus and the event types.' },
    { front: 'When should a step not be an event listener?', back: 'When it must succeed for the action to count, such as charging a card. Call it directly, so a failure stops the action.' },
    { front: 'When should a service publish its event?', back: 'After the change is validated and saved, so the event states a fact.' },
    { front: 'What is the main cost of an event bus?', back: 'It is harder to follow: you find what an action sets off by searching for subscribers, not by reading one method.' },
    { front: 'What does a synchronous bus mean for a slow listener?', back: 'It runs inside the publishing call, on the same thread, so it slows down every caller.' },
  ],
  glossaryTerms: [
    'domain-event',
    'event-bus',
    'event',
    'side-effect',
    'use-case',
    'service',
    'observer-pattern',
    'record',
    'immutable',
    'composition-root',
    'lambda',
    'method-reference',
    'executor-service',
    'copy-on-write',
    'thread-safe',
    'unit-test',
  ],
  related: ['observer', 'service-layer', 'mediator', 'extension-points', 'testing-demoing', 'producer-consumer'],
};

export default domainEventsLesson;
