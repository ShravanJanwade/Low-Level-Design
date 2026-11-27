import type { PatternScenePreset, SequenceSpec, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-6-4-proxy';

/** The Proxy structure: CachingPriceService is a PriceService and holds the real one. */
export const proxyDiagram: UmlDiagram = {
  classes: [
    {
      id: 'real',
      name: 'SupplierPriceService',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'catalog', type: 'Map<String, Long>', isFinal: true },
        { visibility: '-', name: 'calls', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'priceCents', params: 'item: String', returns: 'long' },
        { visibility: '+', name: 'calls', params: '', returns: 'int' },
      ],
    },
    {
      id: 'subject',
      name: 'PriceService',
      kind: 'interface',
      x: 44,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'priceCents', params: 'item: String', returns: 'long', isAbstract: true }],
    },
    { id: 'client', name: 'MenuBoard', kind: 'class', x: 2, y: 26, fields: [], methods: [] },
    {
      id: 'proxy',
      name: 'CachingPriceService',
      kind: 'class',
      x: 66,
      y: 26,
      fields: [
        { visibility: '-', name: 'supplier', type: 'PriceService', isFinal: true },
        { visibility: '-', name: 'cache', type: 'Map<String, Long>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'priceCents', params: 'item: String', returns: 'long' }],
    },
  ],
  relations: [
    { id: 'r-real', from: 'real', to: 'subject', kind: 'realization' },
    { id: 'r-proxy', from: 'proxy', to: 'subject', kind: 'realization' },
    {
      id: 'holds',
      from: 'proxy',
      to: 'subject',
      kind: 'association',
      navigable: true,
      label: 'supplier',
      toMultiplicity: '1',
      fromSide: 'top',
      toSide: 'right',
      field: 'supplier',
    },
    { id: 'r-client', from: 'client', to: 'subject', kind: 'association', navigable: true, label: 'prices', fromSide: 'right', toSide: 'bottom' },
  ],
  stages: [
    {
      caption: 'MenuBoard depends on PriceService; SupplierPriceService does the slow, real work.',
      add: ['subject', 'real', 'r-real', 'client', 'r-client'],
      focus: ['subject'],
    },
    { caption: 'CachingPriceService implements PriceService and holds the real one.', add: ['proxy', 'r-proxy', 'holds'], focus: ['proxy', 'holds'] },
  ],
};

/** The proxy-cache animation: a miss goes through to the supplier, a hit comes straight back. */
export const proxyScene: PatternScenePreset = {
  title: 'A cache miss, then a hit',
  nodes: [
    { id: 'board', label: 'board : MenuBoard', x: 2, y: 2 },
    { id: 'proxy', label: 'prices : CachingPriceService', x: 2, y: 15 },
    { id: 'cache', kind: 'frame', label: 'cache : HashMap', x: 2, y: 25, w: 33, h: 10 },
    { id: 'latte', kind: 'item', label: 'latte = 450', x: 4, y: 29 },
    { id: 'mocha', kind: 'item', label: 'mocha = 480', x: 20, y: 29 },
    { id: 'network', kind: 'frame', label: 'over the network', x: 58, y: 0, w: 42, h: 13 },
    { id: 'supplier', label: 'supplier : SupplierPriceService', lines: ['calls: 0'], x: 62, y: 4 },
  ],
  links: [
    { id: 'ref-prices', from: 'board', to: 'proxy', label: 'prices' },
    { id: 'ref-supplier', from: 'proxy', to: 'supplier', label: 'supplier' },
    { id: 'ref-cache', from: 'proxy', to: 'cache', label: 'cache' },
  ],
  steps: [
    {
      caption: 'The menu board asks for the latte price. It holds a PriceService and cannot tell that a proxy is answering. The proxy looks in its cache first and finds nothing.',
      code: 'prices.priceCents("latte")',
      signals: [{ path: ['board', 'proxy'], label: 'priceCents("latte")' }],
      badges: { cache: 'miss' },
      focus: ['cache'],
    },
    {
      caption: 'On a miss, the proxy forwards the call to the real service. This is the slow part: a trip to the supplier, now counted on its card.',
      code: 'long price = supplier.priceCents(item);',
      signals: [{ path: ['proxy', 'supplier'], label: 'priceCents("latte")' }],
      update: { supplier: { lines: ['calls: 1'] } },
      badges: { supplier: 'slow round trip' },
    },
    {
      caption: 'The price comes back, and the proxy saves it before passing it on.',
      code: 'cache.put(item, price);',
      signals: [{ path: ['supplier', 'proxy'], label: '450', back: true }],
      add: ['latte'],
      focus: ['latte'],
    },
    {
      caption: 'The board gets 450, exactly what the supplier said.',
      code: 'return price;',
      signals: [{ path: ['proxy', 'board'], label: '450', back: true }],
    },
    {
      caption: 'The second request is a hit, answered straight from the cache. The supplier is not called, so its count stays at 1.',
      code: 'prices.priceCents("latte")',
      signals: [
        { path: ['board', 'proxy'], label: 'priceCents("latte")' },
        { path: ['proxy', 'board'], label: '450', back: true, wave: 1 },
      ],
      badges: { cache: 'hit' },
      focus: ['latte'],
    },
    {
      caption: 'A new item is a miss again: one trip, then the price is saved. Two prices cost two trips, however often the board asks.',
      code: 'prices.priceCents("mocha")',
      signals: [
        { path: ['board', 'proxy'], label: 'priceCents("mocha")' },
        { path: ['proxy', 'supplier'], wave: 1 },
        { path: ['supplier', 'proxy'], label: '480', back: true, wave: 2 },
        { path: ['proxy', 'board'], label: '480', back: true, wave: 3 },
      ],
      update: { supplier: { lines: ['calls: 2'] } },
      add: ['mocha'],
      badges: { cache: 'miss' },
    },
  ],
};

/** A virtual proxy: the real service is created on the first call that needs it. */
const lazySequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'lazy', label: 'prices: LazyPriceService' },
    { id: 'supplier', label: 'supplier: SupplierPriceService' },
  ],
  messages: [
    { from: 'main', to: 'lazy', label: 'priceCents("latte")', kind: 'sync', caption: 'The proxy was cheap to create: nothing has connected to the supplier yet.' },
    {
      from: 'lazy',
      to: 'supplier',
      label: 'new SupplierPriceService(catalog)',
      kind: 'create',
      caption: 'On the first call that needs it, the proxy creates the real service, which is the slow, expensive step.',
    },
    { from: 'lazy', to: 'supplier', label: 'priceCents("latte")', kind: 'sync', caption: 'Then it forwards the call.' },
    { from: 'supplier', to: 'lazy', label: '450', kind: 'return', caption: 'The real service answers.' },
    { from: 'lazy', to: 'main', label: '450', kind: 'return', caption: 'Later calls reuse the same real service, and a day with no lookups never creates it at all.' },
  ],
};

/** A protection proxy: reads go through for everyone, price changes only for managers. */
const guardSequence: SequenceSpec = {
  participants: [
    { id: 'till', label: 'till: Till' },
    { id: 'guard', label: 'guard: GuardedPrices' },
    { id: 'book', label: 'book: PriceBook' },
  ],
  messages: [
    {
      from: 'till',
      to: 'guard',
      label: 'setPriceCents("latte", 400)',
      kind: 'sync',
      caption: "A barista's till tries to change a price. It holds what looks like the price book.",
    },
    {
      from: 'guard',
      to: 'till',
      label: 'throws SecurityException',
      kind: 'return',
      caption: 'The proxy checks who is signed in. Baristas may read prices but not change them, so the call stops here and the real book never sees it.',
    },
    { from: 'till', to: 'guard', label: 'priceCents("latte")', kind: 'sync', caption: 'Reading a price is allowed for everyone.' },
    { from: 'guard', to: 'book', label: 'priceCents("latte")', kind: 'sync', caption: 'So this call is forwarded unchanged.' },
    { from: 'book', to: 'guard', label: '450', kind: 'return', caption: 'The real price book answers.' },
    {
      from: 'guard',
      to: 'till',
      label: '450',
      kind: 'return',
      caption: "A manager's till would get both calls through. The interface is the same; only the permissions differ.",
    },
  ],
};

const EXAMPLE_ORDER = ['PriceService.java', 'SupplierPriceService.java', 'CachingPriceService.java', 'Main.java'];
const PAIN_ORDER = ['MenuBoard.java', 'Till.java', 'PriceService.java', 'SupplierPriceService.java', 'Main.java'];
const BEFORE_ORDER = ['MenuBoard.java', 'Till.java', 'PriceService.java', 'SupplierPriceService.java', 'MenuBoardTest.java', 'TillTest.java'];
const AFTER_ORDER = ['CachingPriceService.java', 'MenuBoard.java', 'Till.java', 'PriceService.java', 'SupplierPriceService.java', 'CachingPriceServiceTest.java'];

const before = unitFiles(`${U}/before`, { order: BEFORE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: BEFORE_ORDER });
const after = unitFiles(`${U}/after`, { order: AFTER_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: AFTER_ORDER });

export const proxyLesson: StandardLesson = {
  id: 'proxy',
  module: 'm6',
  order: 4,
  number: '6.4',
  title: 'Proxy, or a stand-in that controls access',
  idea: 'A proxy stands in for another object with the same interface and decides how calls reach it: creating it late, checking permissions, reusing saved answers or crossing the network.',
  minutes: 13,
  prerequisites: ['decorator', 'program-to-interface', 'dependency-injection'],
  outcomes: [
    'Name the four classic kinds of proxy, virtual, protection, caching and remote, and spot where each one fits.',
    'Write a caching proxy in Java and test it without sleeping, by counting calls and injecting a clock.',
    'Tell a proxy from a decorator and an adapter, and explain the risk of stale answers in an interview.',
  ],
  analogy: {
    title: 'The receptionist',
    body: "At a busy office, visitors do not walk straight into the director's room. The receptionist at the front desk greets them, checks the appointment list, answers simple questions from memory, and only sends a visitor through when it is really needed.\n\nTo the visitor, the receptionist is the way in. A proxy plays that role for an object: the same front door, but someone decides who gets through and when.",
  },
  pain: {
    story:
      "Daily Grind's prices live on the supplier's server, and `SupplierPriceService` fetches each one over the network: always right, but slow. So the `MenuBoard` keeps its own map of prices it has seen, and the `Till` copied the same few lines. It works, and the screens are fast again. But two screens now hold two caches of the same prices, mixed in with their real jobs.",
    code: unitFiles(`${U}/pain`, { order: PAIN_ORDER }),
    changeRequest: '"The supplier publishes new prices every morning, so forget the saved prices when that happens."',
    hurts: [
      'Forgetting old prices means finding every cache: one in `MenuBoard`, one in `Till`, and one in whichever screen comes next.',
      "The caches do not share. Run the code: the board's latte costs one trip to the supplier, and the till's latte costs another.",
      'Each screen now has two jobs, showing prices and managing a cache, so its tests need a supplier and a call counter.',
    ],
  },
  steps: [
    {
      title: 'Put the slow service behind an interface',
      md: 'Start by naming what callers need: `PriceService`, an [[interface]] with one method, `priceCents(item)`. `SupplierPriceService` implements it with the slow trip to the supplier, and `MenuBoard` depends only on the interface. Callers no longer care which object answers.',
      diagram: { kind: 'uml', diagram: proxyDiagram, stage: 0, caption: 'MenuBoard knows only PriceService. SupplierPriceService is the slow, real thing.', title: 'PriceService and the real supplier service' },
    },
    {
      title: 'Stand a proxy in front of it',
      md: '`CachingPriceService` implements `PriceService` too, and holds the real service in a field. It looks like any other price service, so the board cannot tell it was given a stand-in. That stand-in is the [[proxy-pattern|Proxy pattern]]: an object that controls access to another object with the same interface.',
      diagram: {
        kind: 'uml',
        diagram: proxyDiagram,
        stage: 1,
        caption: 'The roles: PriceService plays the subject, SupplierPriceService the real subject, CachingPriceService the proxy, and MenuBoard the client.',
        title: 'The full Proxy structure',
      },
    },
    {
      title: 'Watch a miss, then a hit',
      md: 'The first request for a price is a miss: the proxy forwards it to the supplier and saves the answer. Every later request for the same item is a hit, answered from memory. This is a [[caching-proxy|caching proxy]], the kind you will build in the exercise.',
      diagram: { kind: 'visualizer', id: 'proxy-cache', preset: proxyScene, caption: 'Step through one miss, one hit and one more miss, and watch the supplier count.' },
    },
    {
      title: 'Create the real object only when needed',
      md: 'A [[virtual-proxy|virtual proxy]] delays creating an expensive object until the first call that needs it, so a day with no lookups never pays for it. `SupplierPriceService` itself works like a [[remote-proxy|remote proxy]]: a local object that sends each call over the network. Java Remote Method Invocation (RMI) stubs and generated web-service clients work the same way.',
      diagram: { kind: 'sequence', spec: lazySequence, caption: 'The real service appears only when the first price is needed.', title: 'Sequence of a virtual proxy creating its real service' },
    },
    {
      title: 'Check who is asking',
      md: "A [[protection-proxy|protection proxy]] checks permissions before it forwards a call. Here a barista's till may read prices but not change them, while a manager's till may do both, through the same interface. The real price book stays free of role checks.",
      diagram: { kind: 'sequence', spec: guardSequence, caption: 'One call is refused at the proxy; the other passes through unchanged.', title: 'Sequence of a protection proxy screening two calls' },
    },
  ],
  example: {
    intro: 'Four files: the interface, the slow real service, the caching proxy and a driver. `Main` asks for three prices and counts how many trips reached the supplier. Turn on line notes for the reasoning behind each choice.',
    files: unitFiles(`${U}/example`, { order: EXAMPLE_ORDER }),
    mainClass: 'dailygrind.prices.Main',
    lineNotes: {
      'dailygrind/prices/PriceService.java:5': 'One method. Anything that can answer it, the real service or a stand-in, can serve the menu board.',
      'dailygrind/prices/SupplierPriceService.java:7': 'The real subject: the object that does the actual work, here a slow trip to the supplier.',
      'dailygrind/prices/SupplierPriceService.java:17': 'In real life this line would wait on the network. Counting calls lets the output show how many trips the proxy saved.',
      'dailygrind/prices/CachingPriceService.java:8': 'The same interface as the real service. That is what lets it stand in without any caller noticing.',
      'dailygrind/prices/CachingPriceService.java:9': 'The real service it guards, typed as the interface so a test can pass a fast fake.',
      'dailygrind/prices/CachingPriceService.java:10': 'The saved answers. A plain HashMap is fine for one thread; Go deeper covers many.',
      'dailygrind/prices/CachingPriceService.java:20': 'A hit: answered from memory, and the supplier never hears about it.',
      'dailygrind/prices/CachingPriceService.java:22': 'A miss: the one place a call reaches the real service. If it throws, nothing is saved.',
      'dailygrind/prices/CachingPriceService.java:23': 'Save the answer before returning it, so the next caller gets a hit.',
      'dailygrind/prices/Main.java:9': 'The only line that knows a proxy exists. Everything after it just sees a PriceService.',
      'dailygrind/prices/Main.java:12': 'The second latte is a hit, so the count at the end is 2, not 3.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro: 'Here are the board and the till written both ways, each with its tests: every screen keeping its own saved prices, and one caching proxy that both screens share. Then the morning price update lands on each.',
    changeRequest: '"The supplier publishes new prices every morning, so forget the saved prices when that happens."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, forgetting prices edits `MenuBoard.java`, `Till.java` and both of their tests. After, it adds one method to `CachingPriceService.java` and one test, and neither screen changes.',
  },
  exerciseId: 'proxy-caching-prices',
  visualizerIds: ['proxy-cache'],
  tryIt:
    'Daily Grind wants prices cached, but only for ten minutes, because the supplier can change them during the day. Write a `CachingPriceService` that saves each price with the time it was fetched, using an injected `Clock`, and never caches a failed lookup. The tests count calls on a fast fake supplier and move a test clock forward, so nothing ever sleeps.',
  whenToUse: {
    useWhen: [
      'The real object is slow or costly to call, and the same questions repeat: a caching proxy.',
      'The real object is expensive to create and not always needed: a virtual proxy.',
      'Some callers may use only some operations, such as baristas reading prices but not changing them: a protection proxy.',
      'The real object lives in another process or on another machine: a remote proxy.',
    ],
    avoidWhen: [
      'The real object is fast and cheap. A proxy adds a class, and a cache adds stale answers, for no gain.',
      'Callers must always see the latest value, such as a card balance during a payment.',
      "You want to change what the object returns. That is a decorator's job, not a proxy's.",
    ],
    costs: [
      'Another layer to read and debug, and, for a cache, memory and answers that can go stale.',
      'A cache needs decisions: when entries expire, how many to keep, and what to do with failures.',
      'A protection proxy is only as strong as the guarantee that callers cannot reach the real object directly.',
    ],
    alternatives: [
      'A cache library such as Caffeine, when you need size limits and expiry policies.',
      'Saving answers inside the service itself, when it is your own class and every caller wants the cache.',
      'A decorator, when the wrapper should change or add to the result rather than control access.',
    ],
    comparison: {
      caption: 'The four classic kinds of proxy, each controlling a different thing.',
      columns: ['Kind', 'What it controls', 'Daily Grind example', 'In real code'],
      rows: [
        ['Virtual', 'When the real object is created', 'Create the supplier client on the first lookup', 'Hibernate’s lazily loaded entities'],
        ['Protection', 'Who may call which method', 'Baristas read prices; managers change them', '`Collections.unmodifiableList`'],
        ['Caching', 'Whether a call reaches the real object', 'Save each price after the first lookup', 'A read-through cache in front of a database'],
        ['Remote', 'Where the real object runs', "A client for the supplier's server", 'Java RMI stubs'],
      ],
    },
  },
  inTheJdk: [
    {
      api: '`Collections.unmodifiableList(list)`',
      explanation: 'A protection proxy: it implements `List`, forwards every read to your list, and throws `UnsupportedOperationException` from every method that would change it.',
    },
    {
      api: '`java.lang.reflect.Proxy.newProxyInstance(...)`',
      explanation: 'It builds a proxy class at run time for the interfaces you name and sends every call to one `InvocationHandler`. Spring uses these dynamic proxies to wrap interface-based beans with transactions and security checks.',
    },
    {
      api: '`java.rmi` remote objects',
      explanation: 'A client calls a local stub that implements the same remote interface and sends each call over the network to the real object. Since Java 5, these stubs are generated with `java.lang.reflect.Proxy`.',
    },
  ],
  interview: {
    whenToMention:
      'Bring up Proxy when something should stand between a caller and an expensive, remote or sensitive object: a cache in front of a slow pricing or inventory service, lazy loading of a large catalog, permission checks on admin operations, or a connection pool whose connections return to the pool on `close()`. Name the kind you mean, since a caching proxy and a protection proxy solve different problems.',
    sayItLikeThis: [
      "Price lookups go over the network and repeat all day, so I'll put a `CachingPriceService` in front of the supplier client. It implements the same `PriceService` interface, so nothing else changes.",
      "Cached prices can go stale, so each entry gets a time to live. I'll inject a `Clock` so the tests can move time instead of sleeping.",
      "If two tills share it, I'll use a `ConcurrentHashMap` with `computeIfAbsent`, so one missing price causes one supplier call, not two.",
    ],
    followUps: [
      {
        q: 'How is a proxy different from a decorator?',
        a: 'Same shape, different job. A decorator adds behavior and changes or extends the answer, and callers choose to stack it. A proxy controls access to the real object and returns what it would return, often deciding by itself whether to create it, call it or block the call.',
      },
      {
        q: 'How do you keep a caching proxy from serving stale prices?',
        a: 'Give each entry a time to live, checked against an injected `Clock`, or clear the cache when the source announces a change. With many keys, also cap the size with an eviction policy such as least recently used.',
      },
      {
        q: 'Is your cache thread-safe?',
        a: 'Not with a plain `HashMap`. A `ConcurrentHashMap` with `computeIfAbsent` runs the lookup at most once per key, so two threads asking for the same new price cause one supplier call. The lookup should be short, because other updates to that part of the map wait while it runs.',
      },
    ],
    redFlags: [
      'A cache with no plan for expiry or size, so memory grows and prices go stale.',
      'A proxy that changes the answers, which is a decorator in disguise.',
      'Caching failures, such as saving a price of 0 when the supplier is down.',
      'Callers that build the real service themselves and skip the proxy.',
    ],
  },
  mistakes: [
    'Caching errors or missing values. If the supplier fails, let the exception through and save nothing.',
    'Keeping the cache in a static field, so every instance and every test shares it.',
    'Forgetting freshness. Decide when a saved price expires, and inject a `Clock` so you can test it.',
    'Letting callers create the real service themselves, so some of them go around the proxy.',
    'Sharing a plain `HashMap` across threads. Use `ConcurrentHashMap` and `computeIfAbsent`.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'prx-q1',
      prompt: 'The supplier changes the latte price after the first lookup. What does the program print?',
      snippetId: 'proxy-stale-cache',
      distractors: ['450\n500\nsupplier calls: 2', '450\n500\nsupplier calls: 1', '450\n450\nsupplier calls: 2'],
      distractorWhy: [
        'The proxy never asks again: `computeIfAbsent` finds the saved 450 and returns it, so neither the new price nor a second call happens.',
        'Nothing tells the cache about the change. It keeps returning the saved 450 until something clears it.',
        'A hit is answered from the map without calling the supplier, so the count stays at 1.',
      ],
      why: 'The first lookup is a miss: one supplier call, and 450 is saved. After the price changes, the second lookup is a hit and returns the stale 450, which is why caching proxies need an expiry rule.',
    },
    {
      kind: 'single',
      id: 'prx-q2',
      prompt: 'Creating the supplier client takes two seconds, and some days the board never needs a price. Which proxy fits?',
      options: [
        {
          text: 'A virtual proxy that creates the client on the first call that needs it',
          correct: true,
          why: 'Delaying an expensive creation until it is needed is exactly what a virtual proxy is for.',
        },
        {
          text: 'A caching proxy that saves every answer',
          correct: false,
          why: 'Caching saves repeat calls, but the real client is still created before the first one.',
        },
        { text: 'A protection proxy that checks roles', correct: false, why: 'Permission checks do nothing about the cost of creating the client.' },
        {
          text: 'A remote proxy that sends calls over the network',
          correct: false,
          why: 'That describes how the supplier client already works, not how to avoid paying for it.',
        },
      ],
    },
    {
      kind: 'multi',
      id: 'prx-q3',
      prompt: 'Which statements about `CachingPriceService` are true?',
      options: [
        { text: 'It implements the same interface as the service it stands in for.', correct: true, why: 'That is what lets it replace the real service without callers changing.' },
        {
          text: 'The menu board cannot tell whether it holds the proxy or the real service.',
          correct: true,
          why: 'The board depends only on `PriceService`, so either object fits.',
        },
        {
          text: 'It changes the prices the supplier sends.',
          correct: false,
          why: 'A caching proxy returns the same answers, sooner. Changing them would make it a decorator.',
        },
        {
          text: 'It must create the supplier service itself.',
          correct: false,
          why: 'It receives the supplier through its constructor. Creating it late is what a virtual proxy adds.',
        },
      ],
    },
    {
      kind: 'spotLines',
      id: 'prx-q4',
      prompt: 'This caching proxy compiles, but three lines will cause trouble. Click them.',
      file: unitFile(`${U}/quiz-spot`, 'CachingPriceService.java'),
      answerLines: [9, 24, 26],
      why: {
        9: "A static cache is shared by every instance and every test, so one test's prices leak into the next.",
        24: 'On a miss it calls the supplier a second time instead of returning the price it just saved, so every miss costs two slow trips.',
        26: 'It saves a failed lookup as a price of 0, so an unknown item would be sold for free from then on.',
      },
    },
    {
      kind: 'single',
      id: 'prx-q5',
      prompt: 'A class implements `PriceService`, holds a `PriceService`, and adds a 10% service charge to every price it returns. Which pattern is it?',
      options: [
        {
          text: 'Decorator',
          correct: true,
          why: 'It changes the answer by adding behavior on top of the wrapped service. A proxy would return what the real service returns.',
        },
        { text: 'Proxy', correct: false, why: "A proxy controls access but gives back the real answer; changing the price is a decorator's job." },
        { text: 'Adapter', correct: false, why: 'The interface in and out is the same `PriceService`, so nothing is converted.' },
        { text: 'Facade', correct: false, why: 'A facade puts a new, simpler interface over several classes; this wraps one object of the same interface.' },
      ],
    },
  ],
  takeaways: [
    'A proxy has the same interface as the object it stands in for, so callers cannot tell the two apart.',
    'It controls access: creating the real object late, checking permissions, saving answers or crossing the network.',
    'A caching proxy trades freshness for speed, so decide when saved answers expire, and test it with an injected clock.',
  ],
  deeper: [
    {
      title: 'proxies Java writes for you',
      blocks: [
        {
          kind: 'prose',
          md: '`java.lang.reflect.Proxy.newProxyInstance` builds a [[dynamic-proxy|dynamic proxy]] at run time: you name the interfaces, and every call on the proxy goes to one `InvocationHandler`, which can log, check, cache or forward it with `method.invoke`. Frameworks such as Spring use this to add transactions and security checks around your classes without a hand-written proxy per interface. It works only for interfaces; proxying a class needs a bytecode library.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-dynamic`, { only: ['Main.java'] }),
          runnable: false,
          output: unitOutput(`${U}/deeper-dynamic`),
          caption: 'A logging proxy built at run time. The handler is a lambda; before Java 8 it would be an anonymous InvocationHandler class.',
        },
      ],
    },
    {
      title: 'thread safety',
      blocks: [
        {
          kind: 'prose',
          md: "The example's `HashMap` is fine for one thread, but two tills sharing one proxy could corrupt it. A `ConcurrentHashMap` with `computeIfAbsent` is [[thread-safe]] and runs the lookup at most once per key, so two threads asking for the same new price cause one supplier call. Keep that lookup short, because other updates to the same part of the map wait while it runs.",
        },
      ],
    },
    {
      title: 'smart references and connection pools',
      blocks: [
        {
          kind: 'prose',
          md: 'A proxy can also act each time a reference is used, which the original pattern catalog calls a smart reference. A connection pool hands out connection proxies whose `close()` puts the real connection back in the pool instead of closing it, which is the design behind the Connection pool problem in the problem bank.',
        },
        {
          kind: 'callout',
          tone: 'simplification',
          md: 'The supplier service here counts its calls instead of waiting on a network, so the output and the tests stay fast and repeatable. A real one would be slow, which is the reason the proxy exists.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does a proxy do?', back: 'It stands in for another object with the same interface and controls how calls reach it.' },
    { front: 'Name the four classic kinds of proxy.', back: 'Virtual (create late), protection (check permissions), caching (save answers) and remote (call across the network).' },
    { front: 'Proxy versus Decorator?', back: 'The same shape. A proxy controls access and returns what the real object would; a decorator adds behavior and changes the result.' },
    { front: 'What is the main risk of a caching proxy?', back: 'Stale answers. Give entries a time to live, or clear them when the source changes.' },
    { front: 'What does java.lang.reflect.Proxy do?', back: 'It builds a proxy class at run time for the interfaces you name and routes every call to one InvocationHandler.' },
    { front: 'Name a protection proxy in the Java Development Kit (JDK).', back: 'Collections.unmodifiableList: reads go through, and writes throw UnsupportedOperationException.' },
    { front: 'How do you test expiry in a caching proxy?', back: 'Inject a Clock and move it forward in the test. Never sleep.' },
  ],
  glossaryTerms: [
    'proxy-pattern',
    'caching-proxy',
    'virtual-proxy',
    'protection-proxy',
    'remote-proxy',
    'dynamic-proxy',
    'wrapper',
    'decorator-pattern',
    'interface',
    'realization',
    'association',
    'lazy-evaluation',
    'test-double',
    'clock',
    'lru-cache',
    'reflection',
    'unsupported-operation-exception',
    'thread-safe',
  ],
  related: ['decorator', 'adapter', 'facade', 'object-pool', 'concurrent-collections', 'testing-design'],
};

export default proxyLesson;
