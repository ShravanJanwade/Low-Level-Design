import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'http-router-with-middleware';
const EXT = `problems/${ID}`;

/** The router's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'router',
      name: 'Router',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'root', type: 'RouteNode', isFinal: true },
        { visibility: '-', name: 'middleware', type: 'List<Middleware>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'method, pattern, handler', returns: 'void' },
        { visibility: '+', name: 'use', params: 'step: Middleware', returns: 'void', since: 2 },
        { visibility: '+', name: 'handle', params: 'request: Request', returns: 'Response' },
        { visibility: '-', name: 'chainFrom', params: 'index: int', returns: 'Chain', since: 2 },
        { visibility: '-', name: 'route', params: 'request: Request', returns: 'Response', since: 2 },
      ],
    },
    {
      id: 'middleware',
      name: 'Middleware',
      kind: 'interface',
      x: 60,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'handle', params: 'request, next', returns: 'Response', isAbstract: true }],
    },
    {
      id: 'chain',
      name: 'Chain',
      kind: 'interface',
      x: 60,
      y: 20,
      fields: [],
      methods: [{ visibility: '+', name: 'proceed', params: 'request: Request', returns: 'Response', isAbstract: true }],
    },
    {
      id: 'node',
      name: 'RouteNode',
      kind: 'class',
      x: 2,
      y: 40,
      fields: [
        { visibility: '-', name: 'exact', type: 'Map<String, RouteNode>', isFinal: true },
        { visibility: '-', name: 'handlers', type: 'Map<Method, Handler>', isFinal: true },
        { visibility: '-', name: 'param', type: 'RouteNode', since: 1 },
        { visibility: '-', name: 'paramName', type: 'String', since: 1 },
        { visibility: '-', name: 'wildcard', type: 'RouteNode', since: 1 },
      ],
      methods: [
        { visibility: '~', name: 'child', params: 'segment: String', returns: 'RouteNode' },
        { visibility: '~', name: 'setHandler', params: 'method, handler, pattern', returns: 'void' },
        { visibility: '~', name: 'match', params: 'segments, index, accepts, params', returns: 'Optional<RouteNode>' },
        { visibility: '~', name: 'handler', params: 'method: Method', returns: 'Optional<Handler>' },
        { visibility: '~', name: 'handles', params: 'method: Method', returns: 'boolean', since: 1 },
        { visibility: '~', name: 'hasHandlers', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'handler',
      name: 'Handler',
      kind: 'interface',
      x: 2,
      y: 86,
      fields: [],
      methods: [{ visibility: '+', name: 'handle', params: 'request: Request', returns: 'Response', isAbstract: true }],
    },
    {
      id: 'request',
      name: 'Request',
      kind: 'record',
      x: 50,
      y: 86,
      fields: [
        { visibility: '-', name: 'method', type: 'Method', isFinal: true },
        { visibility: '-', name: 'path', type: 'String', isFinal: true },
        { visibility: '-', name: 'headers', type: 'Map<String, String>', isFinal: true },
        { visibility: '-', name: 'params', type: 'Map<String, String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'of', params: 'method, path', returns: 'Request', isStatic: true },
        { visibility: '+', name: 'param', params: 'name: String', returns: 'Optional<String>' },
        { visibility: '+', name: 'withParams', params: 'found', returns: 'Request' },
      ],
    },
    {
      id: 'method',
      name: 'Method',
      kind: 'enum',
      x: 104,
      y: 86,
      constants: ['GET', 'POST', 'PUT', 'DELETE'],
      fields: [],
      methods: [],
    },
    {
      id: 'response',
      name: 'Response',
      kind: 'record',
      x: 2,
      y: 108,
      fields: [
        { visibility: '-', name: 'status', type: 'int', isFinal: true },
        { visibility: '-', name: 'body', type: 'String', isFinal: true },
        { visibility: '-', name: 'headers', type: 'Map<String, String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'ok', params: 'body: String', returns: 'Response', isStatic: true },
        { visibility: '+', name: 'notFound', params: '', returns: 'Response', isStatic: true },
        { visibility: '+', name: 'methodNotAllowed', params: '', returns: 'Response', isStatic: true },
        { visibility: '+', name: 'withHeader', params: 'name, value', returns: 'Response' },
      ],
    },
  ],
  relations: [
    { id: 'r-root', from: 'router', to: 'node', kind: 'composition', label: 'root', toMultiplicity: '1', field: 'root' },
    { id: 'r-handlers', from: 'node', to: 'handler', kind: 'association', navigable: true, label: 'handlers', toMultiplicity: '0..*', field: 'handlers' },
    { id: 'r-reads', from: 'handler', to: 'request', kind: 'dependency', label: 'reads' },
    { id: 'r-returns', from: 'handler', to: 'response', kind: 'dependency', label: 'returns' },
    { id: 'r-method', from: 'request', to: 'method', kind: 'association', navigable: true, toMultiplicity: '1', field: 'method' },
    { id: 'r-middleware', from: 'router', to: 'middleware', kind: 'association', navigable: true, label: 'middleware', toMultiplicity: '0..*', field: 'middleware' },
    { id: 'r-next', from: 'middleware', to: 'chain', kind: 'dependency', label: 'next' },
  ],
  stages: [
    {
      caption: 'Part 1: a trie of path segments. Router walks it from the root, and each RouteNode keeps a child per next segment and the handlers of the path that ends there.',
      add: ['router', 'node', 'handler', 'request', 'response', 'method', 'r-root', 'r-handlers', 'r-reads', 'r-returns', 'r-method'],
      focus: ['router', 'node'],
    },
    {
      caption: 'Part 2: no new classes. Each RouteNode gains one parameter child and one wildcard child, and match searches exact, then parameter, then wildcard.',
      add: [],
      focus: ['node'],
    },
    {
      caption: 'Part 3: middleware. Router keeps a list and builds a chain per request, and each Middleware gets the rest of the chain as next.',
      add: ['middleware', 'chain', 'r-middleware', 'r-next'],
      focus: ['middleware', 'chain'],
    },
  ],
};

/** One request through two middleware and a parameter route, as the final solution runs it. */
const handleSequence: SequenceSpec = {
  participants: [
    { id: 'client', label: 'client', kind: 'actor' },
    { id: 'router', label: 'router: Router' },
    { id: 'logging', label: 'logging: Middleware' },
    { id: 'auth', label: 'apiKey: Middleware' },
    { id: 'root', label: 'root: RouteNode' },
    { id: 'handler', label: 'users/:id: Handler' },
  ],
  messages: [
    {
      from: 'client',
      to: 'router',
      label: 'handle(GET /users/42)',
      kind: 'sync',
      caption: 'The router starts the chain at the first middleware added. The end of the chain is its own routing step.',
    },
    { from: 'router', to: 'logging', label: 'handle(request, next)', kind: 'sync', caption: 'Logging was added first, so it runs first, outermost, and gets the rest of the chain as next.' },
    { from: 'logging', to: 'auth', label: 'next.proceed(request)', kind: 'sync', caption: 'Logging passes the request on unchanged and waits for the response.' },
    {
      from: 'auth',
      to: 'router',
      label: 'next.proceed(request)',
      kind: 'sync',
      caption: 'The access key is right, so this middleware calls next. With a wrong key it would answer 401 here, and nothing after it would run.',
    },
    {
      from: 'router',
      to: 'root',
      label: 'match([users, 42], handles GET)',
      kind: 'sync',
      caption: 'Routing walks the trie: users is an exact child; 42 has no exact child, so the :id child is tried, and its node has a GET handler.',
    },
    { from: 'root', to: 'router', label: 'the users/:id node, id = 42', kind: 'return', caption: 'The parameter is recorded on the way back, because its branch matched.' },
    { from: 'router', to: 'handler', label: 'handle(request with id = 42)', kind: 'sync', caption: 'The handler gets a copy of the request that carries the path parameters.' },
    { from: 'handler', to: 'router', label: '200 user 42', kind: 'return', caption: 'The handler answers with a plain Response record.' },
    { from: 'router', to: 'auth', label: '200 user 42', kind: 'return', caption: 'The response travels back out through the chain, in reverse order.' },
    { from: 'auth', to: 'logging', label: '200 user 42', kind: 'return', caption: 'Each middleware may change the response on its way out; this one does not.' },
    { from: 'logging', to: 'client', label: '200 user 42', kind: 'return', caption: 'Logging records "/users/42 200" and hands the response to the client.' },
  ],
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: register handlers for exact paths and methods, and send each request to the right one.',
    brief: `Build \`Router\` in \`httprouter.routing\`. \`Method\`, \`Request\`, \`Response\` and the \`Handler\` interface are given: plain records and an interface, with no server or network. The tests call:

- \`void add(Method method, String path, Handler handler)\` registers a handler for one method and path, such as GET /users. The same method and path twice throws \`IllegalArgumentException\`, and a path must start with "/".
- \`Response handle(Request request)\` returns the handler's response for the request's method and path.
- A path that no route has gets \`Response.notFound()\`, status 404. A path whose routes take only other methods gets \`Response.methodNotAllowed()\`, status 405. A path that is only the start of a route, such as /users when only /users/admins exists, is 404.
- Paths split on "/", and empty segments are ignored, so /users, /users/ and //users are the same path. The root / has no segments, and segments are case sensitive.

Keep the routes in a [[trie]] of path segments: each node has a child for each next segment and the handlers of the path that ends there. Part 2 builds on it.`,
    hints: [
      'Split each path on "/" and drop the empty pieces, once, in one helper that both `add` and `handle` use.',
      'A node holds a `Map<String, RouteNode>` of children and an `EnumMap<Method, Handler>`. `add` walks down, creating children as needed, and puts the handler in the last node.',
      '`handle` walks the same way. No node, or a node with no handlers at all, is 404; a node with handlers, but not for this method, is 405.',
    ],
    solutionNotes:
      'The routes live in a trie: each `RouteNode` maps the next segment to a child and keeps an `EnumMap` of handlers for the path that ends there. Both `add` and `handle` split paths with one helper, so trailing and doubled slashes behave the same everywhere. A node with no handlers is only the start of longer routes, which is why it answers 404 rather than 405.',
    openFirst: 'httprouter/routing/Router.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: routes can now have parameters such as /users/:id and a final * wildcard, with exact segments before parameters before wildcards.',
    brief: `The part 1 rules still hold, with two new kinds of segment in \`add\`:

- \`:name\` matches any one segment, and the handler reads it with \`request.param("name")\`, a [[path-parameter|path parameter]]. A route can have several, such as /users/:userId/posts/:postId.
- \`*\`, only as the last segment, matches one or more remaining segments, and \`request.param("*")\` gives them joined by "/": /files/* matches /files/reports/q3.pdf with "reports/q3.pdf". It does not match /files alone.
- At each segment the most specific kind wins: an exact segment, then a parameter, then a wildcard. When a branch fails further down, routing backs off and tries the next kind: with /users/new/edit and /users/:id/posts, the path /users/new/posts goes to the second route with id "new".
- A route matches only if it has a handler for the request's method, so GET /users/new can fall through to GET /users/:id when /users/new has only POST. 405 means some route matches the path, but none for this method.
- Only the parameters of the route that matched reach the handler.
- \`add\` throws \`IllegalArgumentException\` for a \`*\` that is not last, a ":" with no name, or a second name for the parameter in a place that already has one, such as :userId where :id is.`,
    hints: [
      'Give each node, besides its exact children, at most one parameter child with its name and at most one wildcard child. `add` picks the kind of child from the segment.',
      'Match recursively: at each node try the exact child, then the parameter child, then the wildcard, and return the first branch that reaches a node with a handler for the method.',
      'Record a parameter only once the branch below it has succeeded, as the recursion returns, so a failed branch leaves no stale value. For 404 versus 405, run the same search once more, accepting any node with handlers.',
    ],
    solutionNotes:
      'Each `RouteNode` has exact children, one optional parameter child with its name, and one optional wildcard child, and `match` tries them in that order with a depth-first search that backs off on failure, which is [[backtracking]]. A predicate says what counts as a match: for routing, a node with a handler for the method, and for telling 404 from 405, any node with handlers. Parameters are written on the way back up, so only the winning branch leaves values behind.',
    openFirst: 'httprouter/routing/RouteNode.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: add middleware that runs around every request in order, and can answer early without calling the rest.',
    brief: `\`Middleware\` and \`Chain\` are given, and the part 2 rules still hold.

- \`void use(Middleware middleware)\` adds a [[middleware]]. Middleware runs in the order it was added, around the routes: the first one added is the outermost, so with A and then B, a request goes through A, B and the handler, then back out through B and A.
- \`Middleware.handle(request, next)\` gets the request and \`next\`, the rest of the chain. Calling \`next.proceed(request)\` runs the later middleware and then the routes, and returns their response.
- A middleware may pass on a changed request, such as one with an extra header, change the response it gets back, or answer at once without calling \`next\`, a [[short-circuit]]. The later middleware and the handler then never run.
- Middleware runs for every request, including those that end in 404 or 405. It runs before routing, so it sees no path parameters yet; the handler still gets them.
- \`use(null)\` throws \`NullPointerException\`.`,
    hints: [
      'The chain is "this middleware, then the rest". If the chain for index i calls middleware i with the chain for index i + 1, the end of the list is the routing step itself.',
      'Move the part 2 body of `handle` into a private `route(request)` method, and make `handle` start the chain at index 0.',
      '`chainFrom(index)` returns `this::route` when the index equals the size of the list, and otherwise `request -> middleware.get(index).handle(request, chainFrom(index + 1))`.',
    ],
    solutionNotes:
      'The middleware list becomes a [[chain-of-responsibility|Chain of Responsibility]] built per request: `chainFrom(i)` hands middleware i the rest of the chain as `next`, and the end of the chain is the router\'s own routing step. A middleware that never calls `next` short-circuits, and one that wraps the call can change both the request and the response. Nothing in the trie changed, because routing is simply the last link of the chain.',
    openFirst: 'httprouter/routing/Router.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 41,
  title: 'HTTP router with middleware',
  tier: 3,
  flagship: false,
  styles: ['CD', 'DS'],
  minutes: 60,
  prompt: 'Design the router of a small Hypertext Transfer Protocol (HTTP) framework: handlers registered for paths such as /users/:id, and middleware that runs around every request.',
  askTheInterviewer: [
    {
      q: 'Which kinds of path segments must a route support?',
      answer: 'Exact segments, parameters such as :id, and a * wildcard at the end that matches the rest of the path.',
      importance: 'mustAsk',
      why: 'It decides the trie: each node needs exact children, one parameter child and one wildcard child.',
    },
    {
      q: 'When several routes match a path, which one wins?',
      answer: 'The most specific: an exact segment beats a parameter, and a parameter beats a wildcard, segment by segment.',
      importance: 'mustAsk',
      why: 'It fixes the search order at each node, and it means the search must back off and try the next kind when a branch fails further down.',
    },
    {
      q: 'What should happen when no route matches, or a route matches but not for this method?',
      answer: '404 Not Found when no route matches the path, and 405 Method Not Allowed when routes match but none takes the method.',
      importance: 'mustAsk',
      why: 'Two different answers mean the router must tell an unknown path from a wrong method, which takes a second search.',
    },
    {
      q: 'What can middleware do, and in what order does it run?',
      answer: 'It runs in the order it was added, around the routes. It can change the request or the response, or answer at once without calling the rest.',
      importance: 'mustAsk',
      why: 'That is the [[chain-of-responsibility|Chain of Responsibility]]: each middleware gets the request and the rest of the chain.',
    },
    {
      q: 'Is this a real server?',
      answer: 'No. Requests and responses are plain objects, with no sockets and no network.',
      importance: 'useful',
      why: 'It keeps the round on the data structure and the chain, and makes everything testable in memory.',
    },
    {
      q: 'Does a trailing slash matter?',
      answer: 'No. /users and /users/ are the same path.',
      importance: 'useful',
      why: 'Splitting on / and dropping empty segments handles it in one place.',
    },
    {
      q: 'Must a wildcard match at least one segment?',
      answer: 'Yes. /files/* does not match /files alone.',
      importance: 'useful',
      why: 'It settles an edge case: /files needs its own route if it should answer.',
    },
    {
      q: 'Can two routes give different names to the parameter in the same place?',
      answer: 'No. Refuse that as a mistake.',
      importance: 'useful',
      why: 'One parameter child per node keeps matching simple; two names in one place would make a match ambiguous.',
    },
    {
      q: 'How many routes will there be?',
      answer: 'Hundreds, and lookups must not slow down as routes are added.',
      importance: 'useful',
      why: 'A trie makes the cost of a lookup depend on the number of segments in the path, not the number of routes.',
    },
    {
      q: 'Will routes be added while requests are being served?',
      answer: 'No. Routes and middleware are set up at startup.',
      importance: 'useful',
      why: 'A router that only reads after startup can be shared by many threads with no locks.',
    },
    {
      q: 'Which port should the server listen on?',
      answer: 'There is no server here.',
      importance: 'irrelevant',
      why: 'Networking is outside the router; the design ends at handle(request).',
    },
    {
      q: 'Which logo should the error pages show?',
      answer: 'Any logo you like.',
      importance: 'irrelevant',
      why: 'How an error page looks has nothing to do with routing.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Register handlers by method and path, with exact segments, :parameters and a final * wildcard.',
        'Send each request to the most specific route for its method: exact, then parameter, then wildcard, backing off when a branch fails.',
        'Answer 404 for an unknown path and 405 for a known path without the method.',
        'Run middleware around every request, in order, and let any middleware change the request or the response, or answer early.',
      ],
      nonFunctional: [
        'Fast lookups: the cost depends on the number of segments in the path, not the number of routes.',
        'Extensible: new behavior around requests is a new middleware, and the router does not change.',
        'In-process only: plain request and response records, with no server or network, so everything is testable.',
      ],
      outOfScope: [
        'Sockets, parsing raw requests, and query strings.',
        'Regular expressions in routes, and middleware for single routes.',
        'Adding routes while requests are being served.',
      ],
    },
    useCases: [
      'A developer registers GET /users/:id and GET /files/*, and requests reach the right handlers with their parameters.',
      'A request for an unknown path gets 404, and a request with the wrong method gets 405.',
      'An access-key middleware turns away requests without a key before any route runs.',
      'A logging middleware records every request and the status it ended with, errors included.',
    ],
    api: [
      {
        signature: 'void add(Method method, String pattern, Handler handler)',
        description: 'Registers a route. Throws IllegalArgumentException for a duplicate, a * that is not last, an unnamed parameter or a clashing parameter name.',
      },
      {
        signature: 'Response handle(Request request)',
        description: 'Runs the middleware in order, then the most specific matching route, or answers 404 or 405.',
      },
      {
        signature: 'void use(Middleware middleware)',
        description: 'Adds middleware; the first one added runs first, outermost.',
      },
      {
        signature: 'Response handle(Request request, Chain next)',
        description: 'Middleware: does its work and calls next.proceed(request), or answers at once.',
      },
      {
        signature: 'Response proceed(Request request)',
        description: 'Chain: runs the rest of the middleware, then the routes.',
      },
      {
        signature: 'Optional<String> param(String name)',
        description: "Request: a path parameter such as id, or * for a wildcard's rest of the path.",
      },
    ],
    entities: [
      { name: 'Router', why: 'Registers routes and middleware, builds the chain for each request, and dispatches at its end.' },
      { name: 'RouteNode', why: 'One segment of the trie, with exact, parameter and wildcard children, and the search that ranks them.' },
      { name: 'Handler', why: 'The code behind one route, from request to response.' },
      { name: 'Request', why: 'An immutable request, carrying the path parameters once routing has found them.' },
      { name: 'Response', why: 'An immutable response with status, body and headers.' },
      { name: 'Method', why: 'The closed set of request methods, which keys each node\'s handlers.' },
      { name: 'Middleware', why: 'One link of the chain: it may change the request or the response, or answer early.' },
      { name: 'Chain', why: 'The rest of the chain, handed to each middleware as next.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Chain of Responsibility',
        why: 'Each middleware gets the request and the rest of the chain, and decides whether to pass it on. Logging, an access-key check and error handling are separate links, and the routes are simply the last one.',
      },
      {
        pattern: 'Value Object',
        why: '`Request` and `Response` are immutable records, so a middleware changes them by making copies, and no link can change what an earlier link already saw.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Decorator',
        why: 'Each middleware wraps the rest, much like a Decorator wraps an object, but a middleware may also refuse to call what it wraps, and the chain is built from a list per request rather than wired once by hand.',
      },
      {
        pattern: 'Composite',
        why: 'The trie is a tree, but every node is the same kind of object, so there is no leaf-versus-branch interface to hide.',
      },
      {
        pattern: 'Singleton',
        why: 'An app may have one router, but every test builds its own with its own routes, and nothing needs global access.',
      },
    ],
    sequence: handleSequence,
    solution,
    solutionNotes: {
      'httprouter/routing/Router.java:30': 'A * anywhere but last is refused before any node is created, so a bad pattern leaves the trie as it was.',
      'httprouter/routing/Router.java:50': 'Every request starts at the first middleware, so even 404s and 405s pass through the chain.',
      'httprouter/routing/Router.java:56': "The end of the chain is the router's own routing step: to the middleware, routing is just one more link.",
      'httprouter/routing/Router.java:59': 'Each link gets the rest of the chain as next. A middleware that never calls it short-circuits everything after it.',
      'httprouter/routing/Router.java:66': 'The first search accepts only nodes with a handler for this method, so GET can fall through an exact segment that has only POST.',
      'httprouter/routing/Router.java:70': 'A second search that accepts any method tells 405 from 404.',
      'httprouter/routing/RouteNode.java:55': 'Exact children come first: the most specific kind of segment wins.',
      'httprouter/routing/RouteNode.java:62': 'If the exact branch failed further down, the search backs off and tries the parameter.',
      'httprouter/routing/RouteNode.java:65': 'The parameter is recorded only after its branch succeeded, so a failed branch leaves no stale value.',
      'httprouter/routing/RouteNode.java:70': 'The wildcard takes every remaining segment, joined back together with slashes.',
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What would be shared.** The trie and the middleware list, which every request reads. Routes and middleware are set up at startup and only read afterwards, so many threads can call \`handle\` at once without a lock: each request builds its own chain, its own parameter map and its own responses, all local to the call.

**What would need care.** Routes added while requests arrive would make the trie [[shared-mutable-state|shared mutable state]]. Build a new trie and publish it through a \`volatile\` field or an \`AtomicReference\`, so a request sees the old routes or the new ones, never a half-built node. Middleware with state of its own, such as the request counter in the demo, must guard that state itself, which is why the demo uses an \`AtomicInteger\`.

**Why not lock the router.** A lock around \`handle\` would make every request wait for every other one, to protect data that never changes. Immutable after startup, or [[copy-on-write]] when routes must change, keeps lookups free of locks.`,
    edgeCases: [
      'A trailing or doubled slash: /users/ and //users are both /users.',
      'A path that is only the start of a route, such as /users when only /users/admins exists: 404, not 405.',
      '/files when only /files/* exists: 404, because a wildcard needs at least one segment.',
      '/users/new/posts with routes /users/new/edit and /users/:id/posts: the search backs off the exact branch and matches :id = new.',
      'GET /users/new when /users/new has only POST but /users/:id has GET: the parameter route answers.',
      'Two names for one parameter place, a * that is not last, or a bare ":": IllegalArgumentException when the route is added.',
      'A middleware that short-circuits: the middleware after it and the handler never run, but the ones before it still see the response.',
      'A handler that throws: an outer middleware can catch the exception and answer 500.',
    ],
    testsExplained: [
      {
        test: 'routing backs off an exact segment when the rest of the path does not match below it',
        proves: 'The search is depth-first with back-off, not a greedy walk that gives up at the first wrong turn.',
      },
      {
        test: 'an exact route wins over a parameter route',
        proves: 'Exact children are tried first at every node.',
      },
      {
        test: 'a parameter route wins over a wildcard route',
        proves: 'The wildcard is the last resort at each node.',
      },
      {
        test: 'parameters from a branch that did not match are not passed on',
        proves: 'Parameters are recorded only on the way back from a successful match.',
      },
      {
        test: 'middleware runs in the order it was added, around the handler',
        proves: 'The first middleware added is the outermost: in first, out last.',
      },
      {
        test: 'a middleware can answer without calling the rest of the chain',
        proves: 'A short-circuit skips the later middleware and the handler.',
      },
      {
        test: 'middleware also runs for 404 and 405 responses',
        proves: 'Routing is the last link of the chain, so logging sees every outcome.',
      },
      {
        test: 'an outer middleware can turn an exception from inside into a 500',
        proves: 'Wrapping next in a try block makes error handling one more middleware.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if some middleware should run only for some routes, such as a role check under /admin?',
        change:
          'Add `Handlers.wrap(handler, middleware...)`, which wraps one route\'s handler in a little chain of its own. It runs after routing, so it can read path parameters such as :id, and only that route pays for it. The router does not change at all, because a wrapped handler is still a `Handler`.',
        before: pickFiles(solution, ['Handler.java']),
        after: unitFiles(`${EXT}/ext-route-middleware`, { only: ['Handlers.java', 'HandlersTest.java'] }),
      },
      {
        whatIf: 'What if a 405 must say which methods the path does take, as the HTTP standard asks?',
        change:
          "When no route takes the method, run the search once per method and list the ones that match in an Allow header, such as GET, POST. Only the router's routing step changes, because the trie can already answer the question for any method.",
        before: pickFiles(solution, ['Router.java']),
        after: unitFiles(`${EXT}/ext-allow-header`, { only: ['Router.java'] }),
      },
    ],
    complexity: [
      { operation: 'add a route with k segments', time: 'O(k) map lookups', space: 'O(k) new nodes at most' },
      { operation: 'match a path of k segments with no back-off', time: 'O(k)', space: 'O(p) for p parameters' },
      { operation: 'match with back-off at every level', time: 'O(2^k) in the worst case; real route tables stay close to O(k)', space: 'O(k) for the recursion' },
      { operation: 'tell 404 from 405', time: 'one more search of the same cost', space: 'O(k)' },
      { operation: 'run m middleware', time: 'O(m) calls, plus whatever each middleware does', space: 'O(m) for the chain' },
    ],
    mistakes: [
      'A list of patterns tried one by one with a regular expression each. It works, but every request pays for every route, and precedence depends on the order of registration.',
      'Walking the trie greedily: taking the exact child and giving up when it fails deeper, instead of backing off to the parameter child.',
      'Filling path parameters on the way down, so a failed branch leaves stale values in the map.',
      'Answering 405 for a path that is only the start of a route. No route matches that path, so it is 404.',
      'Running middleware in reverse order, or only around matched routes, so logging never sees a 404.',
      'Middleware that keeps data about the current request in its own fields, which breaks as soon as two requests run at once.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Exact routes work with 404 and 405, and paths are split in one place.',
          'Middleware runs in order and can short-circuit.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'A trie with exact, parameter and wildcard children, searched with back-off in the stated order.',
          'Parameters recorded only for the winning branch, and middleware that sees every outcome.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains that a lookup costs segments, not routes, and what back-off costs in the worst case.',
          'Discusses middleware for single routes, the Allow header, and why a router that only reads needs no locks.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Many requests arrive at once on different threads. Is the router safe?',
      a: 'Yes, as long as routes and middleware are set up before serving. Each request builds its own chain and parameter map, and the trie is only read. If routes must change while serving, build a new trie and swap it in through an `AtomicReference`.',
    },
    {
      q: 'How would you run some middleware only for some routes?',
      a: "Wrap those routes' handlers in a chain of their own, as the first extension does with `Handlers.wrap`. That middleware runs after routing, so it can read path parameters, and other routes never pay for it.",
    },
    {
      q: 'Why a trie instead of a map from path to handler?',
      a: 'A map works only for exact paths: /users/:id has no single key. A trie matches segment by segment, so parameters and wildcards fit, and a lookup costs the number of segments rather than the number of routes.',
    },
    {
      q: 'How would you add a parameter that must be digits, such as an order number?',
      a: 'Give the parameter child an optional pattern, and check it before descending. Try constrained parameters before plain ones, so the most specific route still wins.',
    },
    {
      q: 'What does a 405 response need in real HTTP?',
      a: 'An Allow header listing the methods the path does take. The second extension finds them by running the search once per method.',
    },
    {
      q: 'How would you test a middleware on its own?',
      a: 'Call it directly with a request and a fake next that records what it received. A short-circuit test checks that next was never called.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Exact routes, parameters, wildcards, precedence with back-off, 404 versus 405, and middleware order all behave as described.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Middleware is a chain in which each link gets the rest as next and can short-circuit.', weight: 15, lessonId: 'chain-of-responsibility' },
    { area: 'responsibilities', item: 'The router builds the chain and dispatches, RouteNode matches segments, handlers answer, and requests and responses stay plain values.', weight: 15, lessonId: 'responsibilities' },
    { area: 'extensibility', item: 'New behavior around requests is a new middleware, and the router and the trie do not change.', weight: 10, lessonId: 'extension-points' },
    { area: 'validation', item: 'Bad patterns, duplicate routes and missing arguments fail fast when routes are added.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Requests and responses are immutable records, and middleware changes them by making copies.', weight: 10, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests pin down precedence, back-off, stale parameters, and middleware order and short-circuits.', weight: 15, lessonId: 'testing-design' },
  ],
};

export default problem;
