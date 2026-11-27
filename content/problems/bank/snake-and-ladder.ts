import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/snake-and-ladder';

/** Snake and ladder's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'dice',
      name: 'Dice',
      kind: 'interface',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'roll', params: '', returns: 'int', isAbstract: true }],
    },
    {
      id: 'random',
      name: 'RandomDie',
      kind: 'class',
      x: 2,
      y: 20,
      fields: [
        { visibility: '-', name: 'random', type: 'Random', isFinal: true },
        { visibility: '-', name: 'sides', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'roll', params: '', returns: 'int' }],
    },
    {
      id: 'sum',
      name: 'SumOfDice',
      kind: 'class',
      x: 24,
      y: 20,
      fields: [{ visibility: '-', name: 'dice', type: 'List<Dice>', isFinal: true }],
      methods: [{ visibility: '+', name: 'roll', params: '', returns: 'int' }],
    },
    {
      id: 'game',
      name: 'Game',
      kind: 'class',
      x: 50,
      y: 2,
      fields: [
        { visibility: '-', name: 'board', type: 'Board', isFinal: true },
        { visibility: '-', name: 'dice', type: 'Dice', isFinal: true },
        { visibility: '-', name: 'turnOrder', type: 'Deque<String>', isFinal: true },
        { visibility: '-', name: 'positionByPlayer', type: 'Map<String, Integer>', isFinal: true },
        { visibility: '-', name: 'winner', type: 'String' },
      ],
      methods: [
        { visibility: '+', name: 'playTurn', params: '', returns: 'Move' },
        { visibility: '+', name: 'currentPlayer', params: '', returns: 'String' },
        { visibility: '+', name: 'positionOf', params: 'player', returns: 'int' },
        { visibility: '+', name: 'winner', params: '', returns: 'Optional<String>' },
      ],
    },
    {
      id: 'move',
      name: 'Move',
      kind: 'record',
      x: 50,
      y: 42,
      fields: [
        { visibility: '-', name: 'player', type: 'String', isFinal: true },
        { visibility: '-', name: 'roll', type: 'int', isFinal: true },
        { visibility: '-', name: 'from', type: 'int', isFinal: true },
        { visibility: '-', name: 'landedOn', type: 'int', isFinal: true },
        { visibility: '-', name: 'to', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'board',
      name: 'Board',
      kind: 'class',
      x: 100,
      y: 2,
      fields: [
        { visibility: '-', name: 'size', type: 'int', isFinal: true, since: 1 },
        { visibility: '-', name: 'cellByPosition', type: 'Map<Integer, Cell>', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'builder', params: 'size', returns: 'Builder', isStatic: true, since: 1 },
        { visibility: '+', name: 'size', params: '', returns: 'int' },
        { visibility: '+', name: 'destinationFrom', params: 'landedOn', returns: 'int' },
      ],
    },
    {
      id: 'cell',
      name: 'Cell',
      kind: 'interface',
      x: 96,
      y: 30,
      minWidth: 74,
      fields: [],
      methods: [{ visibility: '+', name: 'destination', params: 'landedOn', returns: 'int', isAbstract: true }],
    },
    { id: 'snake', name: 'Snake', kind: 'class', x: 96, y: 50, fields: [{ visibility: '-', name: 'tail', type: 'int', isFinal: true }], methods: [] },
    { id: 'ladder', name: 'Ladder', kind: 'class', x: 116, y: 50, fields: [{ visibility: '-', name: 'top', type: 'int', isFinal: true }], methods: [] },
    { id: 'boost', name: 'BoostCell', kind: 'class', x: 136, y: 50, fields: [{ visibility: '-', name: 'steps', type: 'int', isFinal: true }], methods: [] },
    { id: 'trap', name: 'TrapCell', kind: 'class', x: 156, y: 50, fields: [], methods: [] },
  ],
  relations: [
    { id: 'r-dice', from: 'game', to: 'dice', kind: 'association', navigable: true, label: 'dice', toMultiplicity: '1', field: 'dice' },
    { id: 'r-random', from: 'random', to: 'dice', kind: 'realization' },
    { id: 'r-sum', from: 'sum', to: 'dice', kind: 'realization' },
    { id: 'r-board', from: 'game', to: 'board', kind: 'association', navigable: true, label: 'board', toMultiplicity: '1', field: 'board' },
    { id: 'r-move', from: 'game', to: 'move', kind: 'dependency', label: 'returns' },
    { id: 'r-cells', from: 'board', to: 'cell', kind: 'association', navigable: true, label: 'cellByPosition', toMultiplicity: '0..*', field: 'cellByPosition' },
    { id: 'r-snake', from: 'snake', to: 'cell', kind: 'realization' },
    { id: 'r-ladder', from: 'ladder', to: 'cell', kind: 'realization' },
    { id: 'r-boost', from: 'boost', to: 'cell', kind: 'realization' },
    { id: 'r-trap', from: 'trap', to: 'cell', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: the classic game. Game owns the turn queue and the positions, rolls an injected Dice, and asks Board where each landing leads.',
      add: ['dice', 'random', 'game', 'move', 'board', 'r-dice', 'r-random', 'r-board', 'r-move'],
      focus: ['game', 'board'],
    },
    {
      caption: 'Part 2: Board is built to any size and keeps Cell objects; snakes and ladders are two kinds of cell, and SumOfDice is a Dice made of dice.',
      add: ['cell', 'snake', 'ladder', 'sum', 'r-cells', 'r-snake', 'r-ladder', 'r-sum'],
      focus: ['cell', 'sum'],
    },
    {
      caption: 'Part 3: BoostCell and TrapCell are two more cells. Nothing else changes, Game least of all.',
      add: ['boost', 'trap', 'r-boost', 'r-trap'],
      focus: ['boost', 'trap'],
    },
  ],
};

/** Turn 11 of the demo: Bo rolls two dice and lands on the boost. */
const boostSequence: SequenceSpec = {
  participants: [
    { id: 'driver', label: 'driver', kind: 'actor' },
    { id: 'game', label: 'game: Game' },
    { id: 'dice', label: 'dice: SumOfDice' },
    { id: 'board', label: 'board: Board' },
    { id: 'boost', label: 'cell14: BoostCell' },
  ],
  messages: [
    { from: 'driver', to: 'game', label: 'playTurn()', kind: 'sync', caption: "Turn 11 of the demo: it is Bo's turn, and Bo is on cell 4." },
    { from: 'game', to: 'dice', label: 'roll()', kind: 'sync', caption: 'The game asks its Dice for a roll. It does not know that two dice are inside.' },
    { from: 'dice', to: 'game', label: '10', kind: 'return', caption: 'SumOfDice rolled both dice and added them up: 10.' },
    {
      from: 'game',
      to: 'board',
      label: 'destinationFrom(14)',
      kind: 'sync',
      caption: '4 + 10 = 14 is still on the board, so the game asks where a token that lands on 14 ends up.',
    },
    { from: 'board', to: 'boost', label: 'destination(14)', kind: 'sync', caption: 'Cell 14 holds a BoostCell. The board asks it, without knowing what kind of cell it is.' },
    { from: 'boost', to: 'board', label: '18', kind: 'return', caption: 'The boost adds its 4 steps.' },
    { from: 'board', to: 'game', label: '18', kind: 'return', caption: 'The board passes the answer back. A plain cell would have answered 14.' },
    {
      from: 'game',
      to: 'driver',
      label: 'Move(Bo, 10, 4, 14, 18)',
      kind: 'return',
      caption: 'The game moves Bo to 18, sends Bo to the back of the queue, and returns the move for the driver to print.',
    },
  ],
};

const parts = [
  problemPart('snake-and-ladder', 1, diagram, {
    requirement: 'Part 1: build the classic game: players take turns rolling one die on a 100-cell board with snakes and ladders.',
    brief: `Build \`Board\` in \`snakeandladder.model\` and \`Game\` in \`snakeandladder.service\`. \`Dice\`, \`RandomDie\` and \`Move\` are given; the tests call:

- \`new Board(Map<Integer, Integer> snakes, Map<Integer, Integer> ladders)\` for the classic board of 100 cells. Snakes map each head to its tail, and ladders each bottom to its top. Throw \`IllegalArgumentException\` for a snake that goes up, a ladder that goes down, a start outside 1 to 99, an end outside 1 to 100, or two on one cell.
- \`int size()\`, which is 100, and \`int destinationFrom(int landedOn)\`: a snake's tail, a ladder's top, or the same cell.
- \`new Game(Board board, Dice dice, List<String> players)\`: at least two players with distinct, non-blank names, all on cell 0, playing in the order given.
- \`Move playTurn()\`: the player at the front of the queue rolls and moves. A roll that would pass the last cell is wasted and the token stays put; otherwise the token follows the snake or ladder it lands on, and only that one, because jumps never chain. Landing on the last cell wins; otherwise the player goes to the back of the queue.
- \`String currentPlayer()\`, \`int positionOf(String player)\`, \`Optional<String> winner()\` and \`boolean isOver()\`.

After a win, \`playTurn\` throws \`IllegalStateException\`, and so does a roll below 1, which leaves the turn with the same player. \`positionOf\` throws \`IllegalArgumentException\` for an unknown player. A design check makes sure \`Game\` names only the \`Dice\` interface.`,
    hints: [
      'A queue gives the turn order for free: poll the player at the front, and add them to the back after their move.',
      "Keep each player's position in a map. The move has three steps: work out the cell the roll reaches, stay put if that passes the end, otherwise ask the board where that cell leads.",
      'The board can keep snakes and ladders in one map from start cell to end cell, and `getOrDefault(landedOn, landedOn)` answers "is there a jump here?" and "where to?" at once.',
    ],
    solutionNotes:
      '`Game` owns the turn queue and the positions, and `Board` owns where each cell leads, so the game loop never mentions snakes or ladders. The dice arrive through the constructor, so tests script every roll and the demo seeds a random die. Rolling before polling the queue means a bad roll leaves the turn with the same player.',
    openFirst: 'snakeandladder/service/Game.java',
  }),
  problemPart('snake-and-ladder', 2, diagram, {
    requirement: 'Part 2: boards come in any size with their own snakes and ladders, and a game may roll several dice at once.',
    brief: `\`Cell\` is given: a special cell answers where a token that lands on it ends up. Add to \`Board\`:

- \`static Builder builder(int size)\`, and on \`Board.Builder\`: \`snake(head, tail)\`, \`ladder(bottom, top)\`, \`place(position, cell)\` for any \`Cell\`, and \`build()\`. A board needs at least 10 cells, and special cells go on positions 1 to size − 1, one per position. \`build()\` refuses any cell that would send a token below 0 or past the last cell. All of these throw \`IllegalArgumentException\`.
- Snakes and ladders become \`Cell\` classes, and \`destinationFrom\` asks the cell on that position, if there is one. The part 1 constructor keeps building the classic 100-cell board.

Then write \`SumOfDice(List<Dice> dice)\` in \`snakeandladder.dice\`: a \`Dice\` whose roll is the sum of its dice, which refuses an empty list. \`Game\` should not change at all. A design check makes sure \`Board\` keeps its special cells as \`Cell\` objects.`,
    hints: [
      'A small `Builder` that collects cells in a map and checks them in `build()` keeps every rule in one place, and the board stays immutable once built.',
      'Snake and ladder each become a tiny class that implements `Cell` and returns its tail or its top. `destinationFrom` looks up the cell and asks it, with no `if` on what kind it is.',
      'A cell sits on a fixed position, so `build()` can ask each cell `destination(position)` and refuse an answer below 0 or above the size. `SumOfDice` holds a `List<Dice>` and adds up their rolls.',
    ],
    solutionNotes:
      'The board now keeps `Cell` objects and asks the one a token lands on, so snakes and ladders are just the first two kinds of cell. A `Builder` collects the cells and checks them once, so a built board can never send a token off its edge. `SumOfDice` is a `Dice` made of dice, so `Game` rolls one die or five without knowing which.',
    openFirst: 'snakeandladder/model/Board.java',
  }),
  problemPart('snake-and-ladder', 3, diagram, {
    requirement: 'Part 3: add two new special cells, a boost and a trap, without editing the game loop.',
    brief: `Write two \`Cell\` classes in \`snakeandladder.cell\`, and place them with \`Board.Builder.place\`:

- \`BoostCell(int steps)\` carries a token that lands on it \`steps\` cells further forward. Fewer than 1 step throws \`IllegalArgumentException\`.
- \`TrapCell()\` sends a token that lands on it back to cell 0.

\`Game.java\` must stay exactly as it is: a check compares it with the original. The part 2 rules still apply to the new cells: a boost that would carry a token past the last cell is refused when the board is built, a boost onto the last cell wins, and a boost's end never triggers another special cell. A design check makes sure neither \`Board\` nor \`Game\` names \`BoostCell\` or \`TrapCell\`.`,
    hints: [
      'Look at how `Snake` and `Ladder` implement `Cell`. A boost and a trap have the same shape: one method that answers a cell number.',
      'A boost answers `landedOn + steps`, and a trap answers 0. Neither needs to know the board, because the board checks every answer when it is built.',
      'Place them like any other cell: `Board.builder(40).place(14, new BoostCell(4)).place(26, new TrapCell()).build()`. If you find yourself editing `Game` or adding an `instanceof` to `Board`, step back.',
    ],
    solutionNotes:
      'Two tiny classes, and nothing else changed: `Game` asks the board, the board asks the cell, and neither knows which kind of cell answers. That is the Open/Closed Principle this part tests: part 2 put the variation point, `Cell`, in the right place, so part 3 is new code only.',
    openFirst: 'snakeandladder/cell/BoostCell.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'snake-and-ladder',
  number: 5,
  title: 'Snake and ladder',
  tier: 1,
  flagship: false,
  styles: ['MC'],
  minutes: 90,
  prompt: 'Design snakes and ladders. Players roll a die and move along a board; snakes send them down, ladders carry them up, and the first to reach the end wins.',
  askTheInterviewer: [
    {
      q: 'What happens when a roll would take a token past the last cell?',
      answer: 'The roll is wasted and the token stays where it is. You must land exactly on the last cell to win.',
      importance: 'mustAsk',
      why: 'It decides the one branch in the move rule, and one test to prove it.',
    },
    {
      q: 'How many dice, and how many sides?',
      answer: 'One six-sided die to start. Later, several dice whose rolls add up.',
      importance: 'mustAsk',
      why: 'It makes the dice a [[variation-point|variation point]]: a `Dice` interface, with several dice hidden behind the same interface.',
    },
    {
      q: 'Is the board always 100 cells with the same snakes and ladders?',
      answer: 'The classic board first. Later each game sets its own size, snakes and ladders.',
      importance: 'mustAsk',
      why: 'It decides whether the board is hard-coded or built, which is where a [[builder-pattern|builder]] earns its place.',
    },
    {
      q: 'Will there be other special cells besides snakes and ladders?',
      answer: 'Yes. New kinds will arrive, and the game loop should not change when they do.',
      importance: 'mustAsk',
      why: "This is the round's central design question: cells as [[polymorphism|polymorphic]] objects behind a `Cell` interface, so a new kind is a new class.",
    },
    {
      q: "What happens if a ladder ends on a snake's head?",
      answer: 'Nothing more. Only the cell a roll reaches acts.',
      importance: 'useful',
      why: 'It rules out chained jumps, which keeps the move rule to one lookup and removes the risk of a loop.',
    },
    {
      q: 'How should tests control the dice?',
      answer: 'However you like, as long as games can be replayed.',
      importance: 'useful',
      why: 'Injected dice make every test scriptable, and a [[seeded-random|seeded Random]] makes the demo repeat exactly.',
    },
    {
      q: 'How many players, and who goes first?',
      answer: 'Two or more, in the order given.',
      importance: 'useful',
      why: 'It gives a turn queue, with the first player at the front.',
    },
    {
      q: 'Can two players stand on the same cell?',
      answer: 'Yes. Tokens never block each other.',
      importance: 'useful',
      why: 'It keeps positions in a plain map from player to cell, with no collision rules.',
    },
    {
      q: 'What should the game report after each turn?',
      answer: 'Who rolled what, where they landed, and where they ended up.',
      importance: 'useful',
      why: 'It suggests a small immutable `Move` [[record]] that a driver can print and a test can compare.',
    },
    {
      q: 'Does a game need saving?',
      answer: 'No. One game at a time, in memory.',
      importance: 'useful',
      why: 'It keeps storage out of the round.',
    },
    {
      q: 'What should the snakes look like on screen?',
      answer: 'Not your concern today.',
      importance: 'irrelevant',
      why: 'Drawing changes nothing in the model.',
    },
    {
      q: 'Should the dice make a sound?',
      answer: 'No.',
      importance: 'irrelevant',
      why: 'Sound is presentation. No class depends on it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Players take turns, in order, rolling the dice and moving their token from cell 0 towards the last cell.',
        'A snake slides a token down and a ladder carries it up, and only the cell reached by the roll acts.',
        'A roll that would pass the last cell is wasted; landing exactly on the last cell wins.',
        'Boards come in any size with any special cells, including boosts and traps, and games can roll several dice.',
      ],
      nonFunctional: [
        'Extensible: a new kind of special cell is a new class, and the game loop never changes.',
        'Deterministic: dice are injected, scripted in tests and seeded in the demo.',
        'In memory and single-threaded, with an immutable board once it is built.',
      ],
      outOfScope: [
        'Drawing the board, animation and sound.',
        'Rules that change the turn order, such as a six rolling again; the extensions discuss it.',
        'Saving games and playing over a network.',
      ],
    },
    useCases: [
      'Two to four friends play the classic board, taking turns until one reaches 100.',
      'A host sets up a 40-cell board with their own snakes, ladders, boosts and traps.',
      'A game rolls two dice instead of one, and tokens move by the sum.',
      'A test scripts every roll and checks exactly where each token ends up.',
    ],
    api: [
      {
        signature: 'Move playTurn()',
        description: 'The next player rolls, moves and follows the special cell they land on, then goes to the back of the queue. Throws IllegalStateException after a win or for a roll below 1.',
      },
      {
        signature: 'Board.Builder place(int position, Cell cell)',
        description: 'Puts any special cell on a position from 1 to size - 1, one per position; build() refuses a cell that would send a token off the board.',
      },
      {
        signature: 'int destinationFrom(int landedOn)',
        description: 'Where a token that lands on this cell ends up: what its special cell says, or the same cell.',
      },
      { signature: 'int destination(int landedOn)', description: "Cell's one method: the cell a token ends up on after landing here." },
      { signature: 'SumOfDice(List<Dice> dice)', description: 'A Dice whose roll is the sum of several dice. Refuses an empty list.' },
    ],
    entities: [
      { name: 'Game', why: 'The game loop: the turn queue, the positions and the winner.' },
      { name: 'Board', why: 'The size and the special cells, built and checked once, then immutable.' },
      { name: 'Cell', why: 'The variation point: what happens to a token that lands on a special cell.' },
      { name: 'Snake', why: 'A cell that answers its tail.' },
      { name: 'Ladder', why: 'A cell that answers its top.' },
      { name: 'BoostCell', why: "Part 3's new cell: a few steps further forward." },
      { name: 'TrapCell', why: "Part 3's new cell: back to the start." },
      { name: 'Dice', why: 'Anything that rolls: a scripted lambda, a seeded die, or several dice.' },
      { name: 'SumOfDice', why: 'Several dice behind the one Dice interface.' },
      { name: 'Move', why: 'One turn, as an immutable record a driver prints and a test compares.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: '`Dice` is a one-method interface injected into `Game`: a scripted lambda in tests, a seeded `RandomDie` in the demo, two dice in part 2. `Cell` works the same way for special cells: the board asks whichever cell it holds, so a new kind of cell is a new class.',
      },
      {
        pattern: 'Composite',
        why: '`SumOfDice` is a `Dice` made of dice, so a game rolls one die or five through the same interface.',
      },
      {
        pattern: 'Builder',
        why: '`Board.Builder` collects snakes, ladders and other cells, checks them once in `build()`, and hands back an immutable board.',
      },
      {
        pattern: 'Value Object',
        why: '`Move` is an immutable record, so a driver can print it and a test can compare it with `equals`.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Factory Method',
        why: 'No subclass needs to decide which cell to create: the builder takes cells that are already made. If boards came from text such as "snake 17 4", a reader with a map from each kind to a maker would do the creating, as the second extension shows; that is a simple factory, not Factory Method.',
      },
      {
        pattern: 'Template Method',
        why: 'A turn has a fixed shape (roll, move, ask the board, pass the turn), but nothing in it varies by subclass. The part that varies, what a cell does, is an object the board asks, which is composition rather than an abstract game with hooks.',
      },
      {
        pattern: 'Singleton',
        why: 'There is nothing to share globally: each game owns its board, dice and queue, and every test builds a fresh one.',
      },
      {
        pattern: 'State',
        why: 'A game is either in progress or won, which one field records. State would earn its place with modes such as paused or replaying.',
      },
    ],
    sequence: boostSequence,
    solution,
    solutionNotes: {
      'snakeandladder/service/Game.java:20': 'The turn order is a queue: the next player is polled from the front and goes to the back after moving.',
      'snakeandladder/service/Game.java:46': 'The game asks its Dice for a roll and never knows whether one die or several are behind it.',
      'snakeandladder/service/Game.java:50': 'The player leaves the queue only after the roll is checked, so a bad roll leaves the turn where it was.',
      'snakeandladder/service/Game.java:52': 'A roll that would pass the last cell is wasted: the token stays put.',
      'snakeandladder/service/Game.java:53': 'The whole game loop knows one thing about cells: ask the board where a landing leads. That is why part 3 needs no edit here.',
      'snakeandladder/model/Board.java:16': 'Special cells are Cell objects keyed by position, so a new kind of cell needs no new field and no new branch.',
      'snakeandladder/model/Board.java:26': 'Every cell is checked once, when the board is built, so a built board can never send a token off its edge.',
      'snakeandladder/model/Board.java:42': 'One lookup and one call: a plain cell answers itself, and a special cell answers whatever its class says.',
      'snakeandladder/model/Board.java:76': 'snake and ladder are conveniences that check the direction, then place an ordinary Cell.',
      'snakeandladder/model/Board.java:88': 'place accepts any Cell, which is the door part 3 walks through.',
      'snakeandladder/dice/SumOfDice.java:20': 'A Dice made of dice: the roll is the sum, and Game cannot tell it from a single die.',
      'snakeandladder/cell/BoostCell.java:16': 'A boost knows only its steps; the board checks that its answer stays on the board.',
    },
    demoOutput: demoOutput('snake-and-ladder-p3'),
    concurrency: `**What would be shared.** Nothing in these three parts: one game runs on one thread, and players take turns by design. In an online version, two clients of the same game could call \`playTurn\` at once, and the queue poll, the position update and the queue add would interleave, so a player could move twice or a turn could vanish.

**How you would guard it.** One lock per game around \`playTurn\`, so a whole turn is one atomic step, and reading positions takes the same lock. A built \`Board\` is immutable and every \`Cell\` is stateless, so any number of games can share one board with no locking at all.`,
    edgeCases: [
      'A roll that would pass the last cell is wasted, and the token stays put.',
      'Landing exactly on the last cell wins, including by a ladder or a boost.',
      "A jump never chains: a ladder that ends on a snake's head stops there.",
      'A roll below 1 throws IllegalStateException, and the turn stays with the same player.',
      'A snake that goes up, a ladder that goes down, two cells on one position, or a cell that sends a token off the board is refused when the board is built.',
      'Fewer than two players, a repeated name, or a board under 10 cells is refused.',
    ],
    testsExplained: [
      { test: 'a roll that would go past 100 is wasted, and the player stays put', proves: 'The move rule refuses to overshoot, and the turn order carries on.' },
      { test: "a jump never chains: a ladder that ends on a snake's head stops there", proves: 'Only the cell reached by the roll acts, so the move rule is one lookup.' },
      { test: 'new cells, snakes and ladders all run through the same game loop', proves: 'Boosts and traps work through the untouched Game, next to the snakes and ladders of part 2.' },
      {
        test: 'a cell that would send a token off the board is refused when the board is built',
        proves: 'Validation happens once, when the board is built, so play never meets a bad cell.',
      },
      {
        test: 'neither Board nor Game names BoostCell or TrapCell',
        proves: 'An ArchUnit rule shows that new cells arrive through place, so a new kind of cell never edits the board or the loop.',
      },
      { test: 'a game with two dice moves a token by their sum', proves: 'SumOfDice slots in behind the Dice interface with no change to Game.' },
      { test: 'a roll below 1 is refused, and the player keeps the turn', proves: 'The roll is checked before the player leaves the queue, so a bad roll changes nothing.' },
      { test: 'Board keeps its special cells as Cell objects', proves: 'A reflection check that cells are polymorphic objects, not rows in a map of numbers.' },
    ],
    extensions: [
      {
        whatIf: 'What if rolling a six gives the player another turn?',
        change:
          'This rule is about turn order, not about cells, so it belongs in the game loop: after a six, the player goes back to the front of the queue instead of the back. The extension edits `Game`, one branch, and that is fine: the Open/Closed Principle protects the parts that vary often, and turn order changes rarely. If turn rules started to multiply, a `TurnRule` interface would become the next variation point.',
        before: pickFiles(solution, ['snakeandladder/service/Game.java']),
        after: unitFiles(`${EXT}/ext-six-rolls-again`, { only: ['Game.java'] }),
      },
      {
        whatIf: 'What if boards are described as text, such as "snake 17 4" and "boost 14 4"?',
        change:
          'Add a `BoardReader` that keeps a map from each kind of cell to a small maker, and builds the board line by line through the same `Builder`. A new kind of cell is one `register` call, so the reader never changes either. This is a simple factory with a registry: creation varies by a name read from data, which is exactly when object creation belongs in one place.',
        before: pickFiles(solution, ['snakeandladder/Main.java']),
        after: unitFiles(`${EXT}/ext-text-layout`, { only: ['BoardReader.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'playTurn', time: 'O(D) for D dice, then O(1): two hash map operations and one queue move', space: 'O(1)' },
      { operation: 'destinationFrom', time: 'O(1): one map lookup and one call', space: 'O(1)' },
      { operation: 'build, with C special cells', time: 'O(C): each cell is placed and checked once', space: 'O(C)' },
      { operation: 'a whole game of T turns with P players', time: 'O(T)', space: 'O(P) for the queue and the positions' },
    ],
    mistakes: [
      'An if/else or a switch on the kind of cell in the game loop. Every new kind of cell then edits `Game`, which is exactly what part 3 forbids.',
      'Calling `new Random()` inside `Game`. Tests can no longer script rolls, and the demo changes on every run; inject `Dice` instead.',
      'Letting a jump trigger another jump without deciding it out loud. Chained jumps can even loop forever.',
      'Checking cells only when a token lands on them. Check every cell once in `build()`, so a bad board fails before play starts.',
      'Polling the player off the queue before checking the roll, so a bad roll loses the turn.',
      'A `type` field read by the game to decide what a cell does. Cells should answer the question themselves.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'The classic game works: turn order, snakes, ladders, the wasted overshoot and the exact win, with named exceptions for a bad setup.',
          'The dice are passed in, so tests can script every roll.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Cells are polymorphic objects behind `Cell`, the board is built and checked once, and `SumOfDice` slots in behind `Dice`.',
          'The new cells of part 3 need no edit to `Game`, and the candidate says why.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains which rules belong in cells and which in the loop, such as a six rolling again.',
          'Discusses chained jumps, validation at build time, sharing one immutable board across games, and a text layout with a registry of cell makers.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you add a square that sends a token to a random cell?',
      a: 'Write a class that implements Cell, with an injected seeded Random so tests stay repeatable, and keep its answers between 0 and the board size. Place it with the builder; neither Board nor Game changes.',
    },
    {
      q: 'What if rolling a six gives another turn?',
      a: 'That is a turn-order rule, so it belongs in Game: put the player back at the front of the queue after a six. Not every change is a new cell, and a rule that changes rarely does not need an interface of its own.',
    },
    {
      q: 'Why is Dice an interface?',
      a: 'So tests can script every roll, the demo can seed a random die, and several dice can hide behind the same interface. Game rolls whatever it is given.',
    },
    {
      q: 'How would you load boards from a file?',
      a: 'A reader that maps each kind of cell, such as "snake" or "boost", to a small maker, and builds the board through the same builder. A new kind is one register call.',
    },
    {
      q: 'Two clients of an online game call playTurn at the same moment. What happens?',
      a: 'The queue and the positions could interleave, so a player might move twice. Lock each game around playTurn; boards and cells are immutable, so games can still share a board without locking.',
    },
    {
      q: "Should a ladder that ends on a snake's head trigger the snake?",
      a: 'It is a rule to clarify, not to guess. Allowing chains means resolving in a loop with a guard against cycles; forbidding them keeps one lookup per move. This design forbids them, and a test proves it.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Turns, snakes, ladders, the wasted overshoot, the exact win and the new cells behave as the parts describe.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'extensibility', item: 'New kinds of cell are new classes placed through the builder, and `Game` is unchanged in part 3.', weight: 20, lessonId: 'ocp' },
    { area: 'patterns', item: 'Cells and dice are polymorphic objects behind interfaces, with SumOfDice as a composite and a builder for boards.', weight: 15, lessonId: 'replace-conditionals' },
    { area: 'responsibilities', item: '`Game` owns turns and positions, `Board` owns where cells lead, and each cell owns its own effect.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad boards and players fail fast when built, and a bad roll changes nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Dice are scripted in tests and seeded in the demo, and the tests cover each kind of cell.', weight: 15, lessonId: 'testing-design' },
    { area: 'encapsulation', item: "No public mutable state: a built board is immutable, and the game's fields are private.", weight: 5, lessonId: 'minimizing-mutability' },
    { area: 'time', item: 'The classic game playing end to end before the builder and the new cells.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
