import type { DecisionNode, PatternScenePreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-7-8-mediator';

/** The pain: every device holds references to the devices it calls. */
const deviceWebDiagram: UmlDiagram = {
  classes: [
    { id: 'till', name: 'Till', kind: 'class', x: 2, y: 2, fields: [{ visibility: '-', name: 'screen', type: 'BaristaScreen', isFinal: true }], methods: [] },
    { id: 'screen', name: 'BaristaScreen', kind: 'class', x: 40, y: 2, fields: [{ visibility: '-', name: 'board', type: 'PickupBoard', isFinal: true }], methods: [] },
    {
      id: 'machine',
      name: 'EspressoMachine',
      kind: 'class',
      x: 2,
      y: 20,
      fields: [
        { visibility: '-', name: 'till', type: 'Till', isFinal: true },
        { visibility: '-', name: 'screen', type: 'BaristaScreen', isFinal: true },
      ],
      methods: [],
    },
    { id: 'board', name: 'PickupBoard', kind: 'class', x: 40, y: 20, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-till-screen', from: 'till', to: 'screen', kind: 'association', navigable: true, label: 'screen' },
    { id: 'r-screen-board', from: 'screen', to: 'board', kind: 'association', navigable: true, label: 'board' },
    { id: 'r-machine-till', from: 'machine', to: 'till', kind: 'association', navigable: true, label: 'till' },
    { id: 'r-machine-screen', from: 'machine', to: 'screen', kind: 'association', navigable: true, label: 'screen' },
  ],
};

const HUB_FIELD = { visibility: '-', name: 'hub', type: 'FloorHub', isFinal: true } as const;

/** The Mediator structure: every device knows the hub, and the hub knows the devices it calls. */
export const floorHubDiagram: UmlDiagram = {
  classes: [
    {
      id: 'hub',
      name: 'FloorHub',
      kind: 'class',
      x: 24,
      y: 16,
      fields: [
        { visibility: '-', name: 'till', type: 'Till' },
        { visibility: '-', name: 'screen', type: 'BaristaScreen' },
        { visibility: '-', name: 'board', type: 'PickupBoard' },
      ],
      methods: [
        { visibility: '+', name: 'orderPlaced', params: 'number: int, drink: String', returns: 'void' },
        { visibility: '+', name: 'drinkDone', params: 'number: int', returns: 'void' },
        { visibility: '+', name: 'beansOut', params: '', returns: 'void' },
      ],
    },
    { id: 'till', name: 'Till', kind: 'class', x: 2, y: 2, fields: [HUB_FIELD], methods: [] },
    { id: 'screen', name: 'BaristaScreen', kind: 'class', x: 70, y: 2, fields: [HUB_FIELD], methods: [] },
    { id: 'machine', name: 'EspressoMachine', kind: 'class', x: 2, y: 40, fields: [HUB_FIELD], methods: [] },
    { id: 'board', name: 'PickupBoard', kind: 'class', x: 70, y: 40, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-till', from: 'till', to: 'hub', kind: 'association', field: 'hub', reverseField: 'till' },
    { id: 'r-screen', from: 'screen', to: 'hub', kind: 'association', field: 'hub', reverseField: 'screen' },
    { id: 'r-machine', from: 'machine', to: 'hub', kind: 'association', navigable: true, field: 'hub' },
    { id: 'r-board', from: 'hub', to: 'board', kind: 'association', navigable: true, field: 'board' },
  ],
  stages: [
    { caption: 'FloorHub plays the mediator role: it knows every device it has to call.', add: ['hub'], focus: ['hub'] },
    {
      caption: 'Each device is a colleague: it knows the hub and no other device.',
      add: ['till', 'screen', 'machine', 'board', 'r-till', 'r-screen', 'r-machine', 'r-board'],
      focus: ['till', 'screen', 'machine', 'board'],
    },
  ],
};

/** Step 4: events travel through the hub, which decides who hears them. */
export const floorHubScene: PatternScenePreset = {
  title: 'Every message through the hub',
  nodes: [
    { id: 'hub', label: 'hub : FloorHub', x: 34, y: 16 },
    { id: 'till', label: 'till : Till', x: 4, y: 4 },
    { id: 'screen', label: 'screen : BaristaScreen', x: 62, y: 4 },
    { id: 'machine', label: 'machine : EspressoMachine', x: 2, y: 28 },
    { id: 'board', label: 'board : PickupBoard', x: 64, y: 28 },
    { id: 'app', label: 'app : CustomerApp', x: 33, y: 36 },
  ],
  links: [
    { id: 'l-till', from: 'till', to: 'hub' },
    { id: 'l-screen', from: 'screen', to: 'hub' },
    { id: 'l-machine', from: 'machine', to: 'hub' },
    { id: 'l-board', from: 'hub', to: 'board' },
    { id: 'l-app', from: 'app', to: 'hub' },
  ],
  steps: [
    {
      caption: 'Four devices on the café floor, and none of them knows another. The till, the screen and the machine each hold a reference to the hub, and the hub knows the devices it calls.',
      code: 'hub.connect(till, screen, board);',
      focus: ['hub', 'l-till', 'l-screen', 'l-machine'],
    },
    {
      caption: 'The till rings up order 12 and tells the hub. The hub’s rule says new orders go to the barista screen, so it passes the order on.',
      code: 'hub.orderPlaced(12, "latte");',
      signals: [
        { path: ['till', 'hub'], label: 'orderPlaced(12)' },
        { path: ['hub', 'screen'], label: 'queue(12)', wave: 1 },
      ],
      badges: { screen: '#12 latte' },
    },
    {
      caption: 'The barista finishes the drink. The screen tells the hub, and the hub puts number 12 on the pickup board, which holds no references at all.',
      code: 'hub.drinkDone(12);',
      signals: [
        { path: ['screen', 'hub'], label: 'drinkDone(12)' },
        { path: ['hub', 'board'], label: 'show(12)', wave: 1 },
      ],
      badges: { board: 'ready: 12' },
    },
    {
      caption: 'The change request adds the customer app. It is plugged into the hub, and only the hub’s rules change; the till, the screen and the board stay as they were.',
      code: 'hub.connect(till, screen, board, app);',
      add: ['app', 'l-app'],
      focus: ['app', 'hub'],
    },
    {
      caption: 'Order 13 reaches the hub, which now tells two devices: the screen queues the drink, and the app tells the customer it was received.',
      code: 'hub.orderPlaced(13, "mocha");',
      signals: [
        { path: ['till', 'hub'], label: 'orderPlaced(13)' },
        { path: ['hub', 'screen'], label: 'queue(13)', wave: 1 },
        { path: ['hub', 'app'], label: 'ordered(13)', wave: 1 },
      ],
    },
    {
      caption: 'The beans run out. The machine tells the hub, and the hub applies the café’s rule: pause the till, alert the barista and pause coffee in the app.',
      code: 'hub.beansOut();',
      signals: [
        { path: ['machine', 'hub'], label: 'beansOut()' },
        { path: ['hub', 'till'], label: 'pauseOrders()', wave: 1 },
        { path: ['hub', 'screen'], label: 'alert()', wave: 1 },
        { path: ['hub', 'app'], label: 'pauseCoffee()', wave: 1 },
      ],
      badges: { till: 'orders paused', screen: 'refill the beans', app: 'coffee paused' },
    },
    {
      caption: 'Every rule about who tells whom sits in one class. Each device can be built, tested and replaced on its own, while the hub grows with every new rule.',
      code: 'public final class FloorHub {',
      focus: ['hub'],
      badges: { hub: 'all the rules live here' },
    },
  ],
};

/** Step 5: Mediator, Observer or Facade. */
const middleObject: DecisionNode = {
  id: 'rules',
  question: 'Does the middle object decide who hears each message?',
  options: [
    {
      label: 'No, all hear it',
      next: { id: 'observer', recommendation: 'Observer', reason: 'A subject broadcasts each event to every subscriber, with no rules about who should react.' },
    },
    {
      label: 'Yes',
      next: {
        id: 'talk-back',
        question: 'Do the parts also send messages to it?',
        options: [
          {
            label: 'Yes',
            next: { id: 'mediator', recommendation: 'Mediator', reason: 'Colleagues report events to the hub, and the hub decides who reacts. Messages flow both ways.' },
          },
          {
            label: 'No, only callers',
            next: { id: 'facade', recommendation: 'Facade', reason: 'A simple front door that calls into a subsystem whose classes never know it exists.' },
          },
        ],
      },
    },
  ],
};

const FLOOR_ORDER = ['FloorHub.java', 'Till.java', 'BaristaScreen.java', 'EspressoMachine.java', 'PickupBoard.java', 'CustomerApp.java', 'FloorTest.java', 'CustomerAppTest.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: FLOOR_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: FLOOR_ORDER });
const after = unitFiles(`${U}/after`, { order: FLOOR_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: FLOOR_ORDER });

export const mediatorLesson: StandardLesson = {
  id: 'mediator',
  module: 'm7',
  order: 8,
  number: '7.8',
  title: 'Mediator, or letting objects talk through a hub',
  idea: 'The Mediator pattern puts one object in the middle of a group: each member reports to it instead of calling the others, and it decides who needs to know, so the rules of their interaction live in one place.',
  minutes: 12,
  prerequisites: ['cohesion-coupling', 'dependency-injection', 'observer'],
  outcomes: [
    'Spot a web of objects that call each other directly, and route their messages through one mediator.',
    'Implement a mediator in Java, with colleagues that know only the hub and rules that live in it.',
    'Tell Mediator apart from Observer and Facade, and say when the hub is growing too big.',
  ],
  analogy: {
    title: 'The control tower',
    body: 'Planes near a busy airport never radio each other. Each pilot talks only to the control tower, and the tower decides who lands, who waits and who takes off. Add a tenth plane and no pilot needs a new contact; the tower just takes one more call.\n\nThe rules of the airspace live in the tower, not in the cockpits.',
  },
  pain: {
    story:
      'Daily Grind’s floor has four devices that must stay in step: the till, the barista screen, the pickup board and the espresso machine. Each one calls the others directly: a new order goes from the till to the screen, a finished drink from the screen to the board, and when the beans run out, the machine stops the till and alerts the barista itself. It works, and every flow passes its tests.',
    code: unitFiles(`${U}/pain`, { order: FLOOR_ORDER }),
    changeRequest: '"Add the customer app: show each order when it is placed, buzz when it is ready, and pause coffee in the app while the beans are out."',
    hurts: [
      'The app must hear about three events, so `Till`, `BaristaScreen` and `EspressoMachine` each gain a reference to it and another call.',
      'Each device’s constructor takes the devices it talks to, so they must be built in exactly the right order, and testing one device means building most of the others.',
      'The café’s rules are scattered: to learn what happens when the beans run out, you read `EspressoMachine`.',
    ],
  },
  steps: [
    {
      title: 'Spot the web of references',
      md: 'Each device calls the others directly: the till tells the screen about orders, the screen tells the pickup board, and the espresso machine tells both the till and the screen. Four devices already have four references between them, and every new device can need one to each of the others. The rule for running out of beans lives inside `EspressoMachine`, though it is really about the till and the screen.',
      diagram: { kind: 'uml', diagram: deviceWebDiagram, caption: 'Every arrow is a field: each device knows the devices it calls.', title: 'Four devices that call each other' },
    },
    {
      title: 'Route every message through a hub',
      md: 'The [[Mediator pattern]] puts one object in the middle. Each device, a [[colleague]], keeps a reference to `FloorHub` and tells it what happened, such as `drinkDone(12)`; the hub decides who else needs to know. Colleagues never reference each other, which lowers their [[coupling]], so each one can be built and tested alone.',
      diagram: { kind: 'uml', diagram: floorHubDiagram, stage: 1, caption: 'FloorHub is the mediator; the four devices are its colleagues.', title: 'FloorHub and its colleagues' },
    },
    {
      title: 'Put the rules in the hub',
      md: '`FloorHub` holds the café’s coordination rules in three short methods: new orders go to the screen, finished drinks go to the board, and running out of beans pauses the till and alerts the barista. The devices only report events and carry out commands. In the Unified Modeling Language (UML) diagram, a line without arrowheads is a two-way reference: the till and the screen know the hub, and the hub knows them.',
      diagram: {
        kind: 'umlCode',
        diagram: floorHubDiagram,
        files: unitFiles(`${U}/example`, { only: ['FloorHub.java', 'Till.java', 'BaristaScreen.java', 'EspressoMachine.java', 'PickupBoard.java'] }),
        caption: 'Point at a line to find the field that creates it. Click a class to open its code.',
        title: 'The hub and the devices, beside their code',
      },
    },
    {
      title: 'Watch messages cross the hub',
      md: 'Follow a short morning: two orders, a finished drink, the new customer app, and the beans running out. Every message goes from a device to the hub and from the hub to whoever needs it. When the app arrives, only the hub learns about it.',
      diagram: { kind: 'visualizer', id: 'mediator-hub', preset: floorHubScene, caption: 'Colleagues send to the hub, and the hub forwards by its rules.' },
    },
    {
      title: 'Mediator, Observer or Facade?',
      md: 'Three patterns put an object in the middle, and they differ in who talks to it and who decides. An Observer subject tells every listener and has no rules; a Facade is a front door that the classes behind it never see. A mediator is talked to by its colleagues and decides who hears each message.',
      diagram: { kind: 'decision', title: 'Which object in the middle?', tree: middleObject, caption: 'Answer each question; the path ends in a pattern and the reason for it.' },
    },
  ],
  example: {
    intro: 'The hub, the four devices, and a driver that places orders, finishes one and runs out of beans. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: FLOOR_ORDER }),
    mainClass: 'dailygrind.floor.Main',
    lineNotes: {
      'dailygrind/floor/FloorHub.java:7': 'The hub knows every device it has to call. No device knows another device.',
      'dailygrind/floor/FloorHub.java:12': 'Devices are built first, holding the hub; then the hub is told about them. One side of a two-way reference has to be wired after construction.',
      'dailygrind/floor/FloorHub.java:19': 'A rule: new orders go to the barista screen. Change the rule here, and no device changes.',
      'dailygrind/floor/FloorHub.java:26': 'One event, two reactions. In the old design this rule hid inside EspressoMachine.',
      'dailygrind/floor/Till.java:7': 'The till’s only collaborator is the hub.',
      'dailygrind/floor/Till.java:18': 'The till reports what happened and never asks who cares.',
      'dailygrind/floor/BaristaScreen.java:23': 'The screen reports a finished drink; it does not know the pickup board exists.',
      'dailygrind/floor/EspressoMachine.java:14': 'The machine reports its problem. What the café does about it is the hub’s business.',
      'dailygrind/floor/PickupBoard.java:7': 'The board only receives, so it needs no reference to anything.',
      'dailygrind/floor/Main.java:11': 'All the wiring happens in one place: build the hub, build the devices with it, then connect them.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here is the floor written both ways, each with its tests: devices that call each other, and devices that talk through `FloorHub`. Then the same change request lands on each.',
    changeRequest: '"Add the customer app: show each order when it is placed, buzz when it is ready, and pause coffee in the app while the beans are out."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the app edits `Till`, `BaristaScreen`, `EspressoMachine` and the floor test that wires them. After, it edits `FloorHub`, where three rules gain a line each, and the floor test’s wiring; the devices themselves do not change.',
  },
  exerciseId: 'mediator-chat-room',
  visualizerIds: ['mediator-hub'],
  tryIt:
    'Build the staff chat room: each `Member` hands its messages to a `ChatRoom`, which delivers them to everyone else, supports direct messages and keeps members from ever referencing each other. The animation sends events across the café floor’s hub.',
  whenToUse: {
    useWhen: [
      'Several objects must react to each other, and their direct references are turning into a web.',
      'The rules for who tells whom change more often than the objects themselves.',
      'You want to build and test each part alone, such as the widgets on a form or the devices on a floor.',
    ],
    avoidWhen: [
      'Two or three objects with one simple interaction. A direct call is clearer.',
      'Every listener should hear every event with no rules in between. That is Observer.',
      'The hub would end up knowing everything about everyone. Split it before it becomes a [[god class]].',
    ],
    costs: [
      'The mediator grows with every rule and can become a god class that is hard to change.',
      'Every message takes one more hop, and debugging means looking in one more place.',
      'Colleagues and the hub refer to each other, so one side has to be wired after construction.',
    ],
    alternatives: [
      'Direct calls, when only two objects talk.',
      'Observer, when one subject broadcasts events to any number of listeners without coordination rules.',
      'An event bus, when senders and receivers should not even know the hub’s methods.',
    ],
    comparison: {
      caption: 'Four ways for a group of objects to talk, compared on what a new part costs.',
      columns: ['Approach', 'Who knows whom', 'Adding a part', 'Fits'],
      rows: [
        ['Direct references', 'Each part knows the parts it calls', 'Edit every part that must talk to it', 'Two or three parts'],
        ['Mediator', 'Parts know only the hub', 'A new class and new rules in the hub', 'Parts that coordinate by rules'],
        ['Observer', 'Listeners know the subject', 'Subscribe one more listener', 'One-way broadcasts with no rules'],
        ['Event bus', 'Everyone knows only the bus', 'Subscribe to the event types it needs', 'Many loosely related senders and receivers'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`javax.swing.ButtonGroup`',
      explanation:
        'In the Java Development Kit (JDK), radio buttons in a `ButtonGroup` never reference each other. When one is selected, the group deselects the one that was selected before, so the rule "only one at a time" lives in the group.',
    },
    {
      api: '`java.util.concurrent.ExecutorService`',
      explanation:
        'Code that submits tasks never talks to the worker threads, and the threads never talk to the submitters. The executor sits between them and decides which thread runs which task.',
    },
  ],
  interview: {
    whenToMention:
      'When several components must coordinate and you catch yourself drawing arrows between all of them: a controller for several traffic lights, an elevator dispatcher, a chat room, an auction house, or widgets on a form. Say that the components report events to a coordinator and that the coordination rules live in one place.',
    sayItLikeThis: [
      'The lights shouldn’t know about each other, so each one reports to a `JunctionController`, and the controller decides which light turns green next.',
      'All the rules about who reacts to what live in the mediator, so a new rule is one change there, and each light can be tested alone.',
      'If the controller grows too big, I’ll split it, for example one mediator per junction.',
    ],
    followUps: [
      {
        q: 'How is Mediator different from Observer?',
        a: 'Observer is a one-to-many broadcast: the subject tells every listener and has no rules about who should react. A mediator sits between many objects that talk in both directions, and it decides who hears what. Mediators are often built with observer-style notifications inside.',
      },
      {
        q: 'How is Mediator different from Facade?',
        a: 'A facade is a simple front door to a subsystem: callers use it, and the subsystem’s classes do not know it exists. With a mediator, the colleagues know the mediator and talk to it, so messages flow both ways.',
      },
      {
        q: 'What is the main risk of a mediator?',
        a: 'It can turn into a god class that knows every rule in the system. Keep it to coordination, keep each colleague’s own logic in the colleague, and split the mediator by area once it grows.',
      },
    ],
    redFlags: [
      'Colleagues that still call each other directly "just this once".',
      'A mediator full of logic that belongs in the colleagues.',
      'One giant mediator for the whole application.',
      'A mediator between two objects that only ever talk one way.',
    ],
  },
  mistakes: [
    'Letting colleagues keep a few direct references to each other. Every shortcut brings back the web the hub was meant to replace.',
    'Moving the colleagues’ own work into the hub. The hub decides who hears what; the devices still do their own jobs.',
    'Letting one mediator coordinate everything. Split it by area, such as one per junction or per form.',
    'Forgetting to wire the hub to its colleagues, so the first message fails on a null reference. Wire everything in one place, and fail fast if a device is missing.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'med-q1',
      prompt: 'The planes talk only to the tower, which clears one plane at a time. What does the program print?',
      snippetId: 'mediator-tower',
      distractors: ['DG1 cleared\nDG2 cleared\nDG3 cleared', 'DG1 cleared\nDG3 not cleared\nDG3 cleared\nDG2 cleared', 'DG1 cleared\nDG3 not cleared\nDG2 cleared'],
      distractorWhy: [
        'The tower clears one plane at a time. While DG1 is on the runway, DG2 and DG3 wait in its queue.',
        '`pollFirst` takes from the front of the queue, so the first plane to ask, DG2, is cleared first.',
        'The tower ignores DG3’s early touchdown but keeps DG3 in the queue, so it is cleared once DG2 lands.',
      ],
      why: 'Planes only talk to the tower. It clears DG1, queues DG2 and DG3, refuses DG3’s touchdown because DG3 was never cleared, then clears the queue in order as each plane lands.',
    },
    {
      kind: 'single',
      id: 'med-q2',
      prompt: 'With the hub in place, Daily Grind adds a kitchen printer that prints every new order. What changes?',
      options: [
        {
          text: 'A new `KitchenPrinter` class, one more line in `FloorHub.orderPlaced`, and plugging the printer into the hub',
          correct: true,
          why: 'The till still only tells the hub. The hub’s rule for new orders gains one call, and no other device changes.',
        },
        { text: '`Till` gets a reference to the printer and calls it after each order', correct: false, why: 'That rebuilds the web of references the hub removed, one device at a time.' },
        { text: 'Every device gets a `print()` method', correct: false, why: 'Only the printer prints. The other devices have nothing to add.' },
        { text: 'The printer subscribes to the till directly', correct: false, why: 'That splits the café’s rules between the hub and the till, and the till starts managing listeners again.' },
      ],
    },
    {
      kind: 'single',
      id: 'med-q3',
      prompt: 'How is Mediator different from Observer?',
      options: [
        {
          text: 'A mediator decides who hears each message, and its colleagues talk to it; an Observer subject broadcasts every event to every listener',
          correct: true,
          why: 'Both decouple objects, but only the mediator holds rules about who reacts, with messages going both ways.',
        },
        { text: 'Observer needs an interface, and Mediator does not', correct: false, why: 'Either can be written with or without interfaces; the difference is who decides.' },
        { text: 'A mediator only works with two objects', correct: false, why: 'A mediator pays off with many objects. With two, a direct call is simpler.' },
        { text: 'They are two names for the same pattern', correct: false, why: 'Mediators often use observer-style calls inside, but their intent differs: coordinate by rules versus broadcast.' },
      ],
    },
    {
      kind: 'single',
      id: 'med-q4',
      prompt: 'What is the main risk of the Mediator pattern?',
      options: [
        { text: 'The mediator grows into a god class that knows every rule', correct: true, why: 'All the coordination moves into one class, so keep it to coordination and split it by area.' },
        { text: 'The colleagues become tightly coupled to each other', correct: false, why: 'That is the problem a mediator removes: colleagues know only the hub.' },
        { text: 'Messages get lost because the hub works in the background', correct: false, why: 'This hub calls the devices directly on the same thread; nothing runs in the background.' },
        { text: 'Colleagues cannot be tested', correct: false, why: 'They are easier to test: give a colleague a hub, or a fake one, and check what it reports.' },
      ],
    },
    {
      kind: 'spotLines',
      id: 'med-q5',
      prompt: 'Click the lines in the old `EspressoMachine` that tie it to other devices.',
      file: unitFile(`${U}/pain`, 'EspressoMachine.java'),
      answerLines: [7, 8, 16, 17],
      why: {
        7: 'A field holding the till: the machine cannot be built or tested without one.',
        8: 'A field holding the barista screen, a second device the machine depends on.',
        16: 'The machine decides that the till must stop, a floor rule that does not belong to a machine.',
        17: 'And that the barista must be alerted: another rule about another device.',
      },
    },
  ],
  takeaways: [
    'The Mediator pattern routes messages between objects through one hub, so the objects never reference each other.',
    'The coordination rules live in the hub: a new rule or a new colleague changes the hub, not the other colleagues.',
    'Keep the hub to coordination and split it by area, or it grows into a god class.',
  ],
  deeper: [
    {
      title: 'wiring a mediator',
      blocks: [
        {
          kind: 'prose',
          md: 'Colleagues know the hub and the hub knows them, so one side has to be wired after construction. This lesson builds the devices with the hub, then calls `connect`; another option is for colleagues to register themselves, as each member does when it joins the chat room in the exercise. Whichever you choose, wire everything in one place and [[fail fast|fail fast]] when a colleague is missing.',
        },
      ],
    },
    {
      title: 'mediators, event buses and message queues',
      blocks: [
        {
          kind: 'prose',
          md: 'An event bus is a mediator with no rules of its own: senders publish typed events, and the bus delivers each one to whoever subscribed to its type. It decouples more, because nobody calls the hub’s methods by name, but the rules then spread back out into the subscribers. Message queues stretch the same idea across processes and machines.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: 'A hub is a natural place to keep coordination consistent. If devices report from different threads, either make the hub’s methods `synchronized`, so one rule finishes before the next starts, or hand every message to a single-threaded executor that applies them in order. Then each colleague’s own state is touched by one thread at a time, and the rules never interleave.',
        },
      ],
    },
    {
      title: 'the modern-Java form: colleagues that hold a function',
      blocks: [
        {
          kind: 'prose',
          md: 'A colleague does not need the whole hub. The till could take a `BiConsumer<Integer, String>` for "an order was placed" and be wired with the [[method reference]] `hub::orderPlaced`. The till then depends on one [[functional interface]], tests can pass it a [[lambda]], and the circular reference to the hub class disappears.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'These devices call each other synchronously, in one program, so the story fits on one screen. Real café devices talk over a network, so their hub would also have to handle a device that is offline or slow to answer.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What problem does the Mediator pattern solve?', back: 'Many objects calling each other directly, in a web. A mediator sits in the middle, and each object talks only to it.' },
    { front: 'What is a colleague in the Mediator pattern?', back: 'One of the objects that talk through the mediator. It knows the mediator and none of the other colleagues.' },
    { front: 'Where do the coordination rules live?', back: 'In the mediator: which colleagues react to which event, and how.' },
    { front: 'Mediator versus Observer?', back: 'Observer broadcasts from one subject to every listener; a mediator routes messages among many colleagues by its rules, in both directions.' },
    { front: 'Mediator versus Facade?', back: 'A facade is a front door to a subsystem that does not know it; colleagues know their mediator and talk to it.' },
    { front: 'What is the main risk of a mediator?', back: 'It can grow into a god class. Keep it to coordination and split it by area.' },
    { front: 'Name a mediator in the JDK.', back: 'javax.swing.ButtonGroup: radio buttons never reference each other, and the group deselects the others when one is selected.' },
  ],
  glossaryTerms: [
    'mediator-pattern',
    'colleague',
    'coupling',
    'god-class',
    'delegation',
    'fail-fast',
    'thread-safe',
    'functional-interface',
    'method-reference',
    'lambda',
  ],
  related: ['observer', 'facade', 'command', 'chain-of-responsibility', 'cohesion-coupling', 'domain-events'],
};

export default mediatorLesson;
