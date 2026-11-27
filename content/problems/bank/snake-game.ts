import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/snake-game';

/** The snake game's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'food',
      name: 'Food',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'position', type: 'Position', isFinal: true },
        { visibility: '-', name: 'type', type: 'FoodType', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'source',
      name: 'FoodSource',
      kind: 'interface',
      x: 2,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'place', params: 'freeCells: List<Position>', returns: 'Food', isAbstract: true }],
    },
    {
      id: 'random',
      name: 'RandomFoodSource',
      kind: 'class',
      x: 2,
      y: 46,
      fields: [{ visibility: '-', name: 'random', type: 'Random', isFinal: true }],
      methods: [],
    },
    {
      id: 'game',
      name: 'SnakeGame',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [
        { visibility: '-', name: 'snake', type: 'Snake', isFinal: true },
        { visibility: '-', name: 'edges', type: 'EdgeRule', isFinal: true, since: 1 },
        { visibility: '-', name: 'foodSource', type: 'FoodSource', isFinal: true },
        { visibility: '-', name: 'scoring', type: 'ScoringRule', isFinal: true, since: 2 },
        { visibility: '-', name: 'food', type: 'Food' },
        { visibility: '-', name: 'pendingGrowth', type: 'int' },
        { visibility: '-', name: 'score', type: 'int', since: 2 },
        { visibility: '-', name: 'status', type: 'GameStatus', since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'turn', params: 'direction: Direction', returns: 'void' },
        { visibility: '+', name: 'step', params: '', returns: 'void' },
        { visibility: '+', name: 'status', params: '', returns: 'GameStatus', since: 1 },
        { visibility: '+', name: 'score', params: '', returns: 'int', since: 2 },
      ],
    },
    {
      id: 'snake',
      name: 'Snake',
      kind: 'class',
      x: 62,
      y: 50,
      fields: [
        { visibility: '-', name: 'body', type: 'Deque<Position>', isFinal: true },
        { visibility: '-', name: 'cells', type: 'Set<Position>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'advance', params: 'next, growing', returns: 'void' },
        { visibility: '+', name: 'occupies', params: 'cell: Position', returns: 'boolean' },
        { visibility: '+', name: 'tail', params: '', returns: 'Position' },
      ],
    },
    {
      id: 'edges',
      name: 'EdgeRule',
      kind: 'interface',
      x: 124,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'next', params: 'cell, heading, grid', returns: 'Optional<Position>', isAbstract: true }],
    },
    { id: 'wrap', name: 'WrapAroundEdges', kind: 'class', x: 116, y: 20, fields: [], methods: [] },
    { id: 'solid', name: 'SolidEdges', kind: 'class', x: 146, y: 20, fields: [], methods: [] },
    {
      id: 'scoring',
      name: 'ScoringRule',
      kind: 'interface',
      x: 124,
      y: 38,
      fields: [],
      methods: [{ visibility: '+', name: 'points', params: 'meal: Meal', returns: 'int', isAbstract: true }],
    },
    { id: 'flat', name: 'FlatScoring', kind: 'class', x: 112, y: 58, fields: [], methods: [] },
    {
      id: 'combo',
      name: 'ComboScoring',
      kind: 'class',
      x: 140,
      y: 58,
      fields: [
        { visibility: '-', name: 'base', type: 'ScoringRule', isFinal: true },
        { visibility: '-', name: 'window', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'points', params: 'meal: Meal', returns: 'int' }],
    },
    {
      id: 'meal',
      name: 'Meal',
      kind: 'record',
      x: 172,
      y: 38,
      fields: [
        { visibility: '-', name: 'type', type: 'FoodType', isFinal: true },
        { visibility: '-', name: 'stepsSinceLastMeal', type: 'int', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-snake', from: 'game', to: 'snake', kind: 'composition', label: 'snake', toMultiplicity: '1', field: 'snake' },
    { id: 'r-food', from: 'game', to: 'food', kind: 'association', navigable: true, label: 'food', toMultiplicity: '0..1', field: 'food' },
    { id: 'r-source', from: 'game', to: 'source', kind: 'association', navigable: true, label: 'foodSource', toMultiplicity: '1', field: 'foodSource' },
    { id: 'r-random', from: 'random', to: 'source', kind: 'realization' },
    { id: 'r-creates', from: 'source', to: 'food', kind: 'dependency', label: 'creates' },
    { id: 'r-edges', from: 'game', to: 'edges', kind: 'association', navigable: true, label: 'edges', toMultiplicity: '1', field: 'edges' },
    { id: 'r-wrap', from: 'wrap', to: 'edges', kind: 'realization' },
    { id: 'r-solid', from: 'solid', to: 'edges', kind: 'realization' },
    { id: 'r-scoring', from: 'game', to: 'scoring', kind: 'association', navigable: true, label: 'scoring', toMultiplicity: '1', field: 'scoring' },
    { id: 'r-flat', from: 'flat', to: 'scoring', kind: 'realization' },
    { id: 'r-combo', from: 'combo', to: 'scoring', kind: 'realization' },
    { id: 'r-reads', from: 'scoring', to: 'meal', kind: 'dependency', label: 'reads' },
  ],
  stages: [
    {
      caption: 'Part 1: SnakeGame runs each step, Snake keeps the body, and a FoodSource decides where food appears.',
      add: ['food', 'source', 'random', 'game', 'snake', 'r-snake', 'r-food', 'r-source', 'r-random', 'r-creates'],
      focus: ['snake', 'source'],
    },
    {
      caption: 'Part 2: what the edges do moves behind EdgeRule, with wrap-around and solid walls as two small classes.',
      add: ['edges', 'wrap', 'solid', 'r-edges', 'r-wrap', 'r-solid'],
      focus: ['edges'],
    },
    {
      caption: 'Part 3: each meal goes to a ScoringRule as a Meal. ComboScoring wraps another rule to double quick meals.',
      add: ['scoring', 'flat', 'combo', 'meal', 'r-scoring', 'r-flat', 'r-combo', 'r-reads'],
      focus: ['scoring', 'combo'],
    },
  ],
};

/** One step that eats an apple, as the final solution runs it with solid edges and combo scoring. */
const stepSequence: SequenceSpec = {
  participants: [
    { id: 'timer', label: 'game loop', kind: 'actor' },
    { id: 'game', label: 'game: SnakeGame' },
    { id: 'edges', label: 'edges: SolidEdges' },
    { id: 'snake', label: 'snake: Snake' },
    { id: 'scoring', label: 'scoring: ComboScoring' },
    { id: 'source', label: 'foodSource: FoodSource' },
  ],
  messages: [
    { from: 'timer', to: 'game', label: 'step()', kind: 'sync', caption: 'The game loop, or a test, asks for one step. The game is still running, so it goes on.' },
    {
      from: 'game',
      to: 'edges',
      label: 'next((2,1), RIGHT, grid)',
      kind: 'sync',
      caption: 'The edge rule says where the head goes. Solid edges would answer empty for a step off the grid.',
    },
    {
      from: 'edges',
      to: 'game',
      label: '(3,1)',
      kind: 'return',
      caption: 'The apple lies on (3,1), so the snake eats it and grows on this step. Growth is decided before the body check.',
    },
    { from: 'game', to: 'snake', label: 'occupies((3,1))', kind: 'sync', caption: 'One set lookup asks whether the cell is part of the body.' },
    { from: 'snake', to: 'game', label: 'false', kind: 'return', caption: 'It is not, so there is no crash.' },
    {
      from: 'game',
      to: 'snake',
      label: 'advance((3,1), true)',
      kind: 'sync',
      caption: 'The head moves onto the apple. The snake is growing, so the tail stays where it is, in the deque and in the set.',
    },
    {
      from: 'game',
      to: 'scoring',
      label: 'points(Meal(APPLE, 2))',
      kind: 'sync',
      caption: 'The game hands the meal to the scoring rule: an apple, eaten two steps after the last meal.',
    },
    {
      from: 'scoring',
      to: 'game',
      label: '20',
      kind: 'return',
      caption: 'Two steps is inside the combo window of three, so ComboScoring doubles the 10 points its base rule gives.',
    },
    {
      from: 'game',
      to: 'source',
      label: 'place(freeCells)',
      kind: 'sync',
      caption: 'The game lists every free cell, row by row, and asks for the next food.',
    },
    {
      from: 'source',
      to: 'game',
      label: 'Food((0,4), APPLE)',
      kind: 'return',
      caption: 'The game checks that (0,4) really is free before the apple goes there.',
    },
  ],
};

const parts = [
  problemPart('snake-game', 1, diagram, {
    requirement: 'Part 1: a snake moves on a grid whose edges wrap around, turns on command, eats food and grows.',
    brief: `Build \`SnakeGame\` in \`snakegame.service\` and \`RandomFoodSource\` in \`snakegame.strategy\`. \`Position\`, \`Direction\`, \`Grid\`, \`Food\`, \`FoodType\` and the \`FoodSource\` interface are given. Rows count down the screen, so \`UP\` lowers y. The tests call:

- \`new SnakeGame(Grid grid, Position start, FoodSource foodSource)\`: a one-cell snake on \`start\`, heading \`RIGHT\`, with the first food placed. Throw \`IllegalArgumentException\` for a start off the grid.
- \`void turn(Direction direction)\` sets the direction of the next step. A turn straight back from the direction of the last step is ignored, even after another turn in between.
- \`void step()\` moves the head one cell, and leaving the grid brings it back at the opposite edge. On food, the snake grows by the food's \`growth()\` (an apple grows it by one, so the tail stays put on that step), and new food is placed.
- \`Position head()\`, \`List<Position> body()\` from head to tail, \`int length()\`, \`Direction heading()\` and \`Optional<Food> food()\`, which is empty once the snake covers every cell.

Food goes only on free cells: list every cell the snake does not cover, row by row from the top left, pass the list to \`FoodSource.place\`, and throw \`IllegalStateException\` if it picks a cell that is not free. \`RandomFoodSource(Random random)\` puts an apple on \`freeCells.get(random.nextInt(freeCells.size()))\`. A design check makes sure the body lives in a \`Deque\`; part 2 deals with the snake running into itself, so these tests never make it happen.`,
    hints: [
      'Keep the body in a `Deque<Position>`, head first. A step adds the new head at the front and, unless the snake grows, removes the tail at the back; both ends cost O(1).',
      'Remember the direction of the last step separately from the heading. A turn is ignored when it is the opposite of the last step, so two quick turns cannot fold the snake back on itself.',
      '`grid.wrap(head.plus(heading))` gives the next cell on a wrap-around grid. For growth, keep a count of cells still to grow: add the food\'s growth when it is eaten, and skip removing the tail while the count is above zero.',
    ],
    solutionNotes:
      '`Snake` owns the body: a `Deque` from head to tail, with a `Set` of the same cells beside it, so listing free cells asks "is this cell taken?" in one lookup. `SnakeGame` decides each step: the next cell, whether it eats, and whether the tail moves. A pending-growth counter already handles food that grows the snake by more than one cell, which part 3 needs.',
    openFirst: 'snakegame/service/SnakeGame.java',
  }),
  problemPart('snake-game', 2, diagram, {
    requirement: 'Part 2: some levels have solid walls instead of wrapping edges, and the snake dies when it hits a wall or its own body.',
    brief: `Two kinds of edge now exist, so the edge rule becomes a strategy. \`EdgeRule\` and \`GameStatus\` are given:

- Replace the constructor with \`SnakeGame(Grid grid, Position start, EdgeRule edges, FoodSource foodSource)\`. Each step asks \`edges.next(head, heading, grid)\` for the next cell, and an empty answer means a wall.
- Write \`WrapAroundEdges\`, the part 1 behavior, and \`SolidEdges\`, which answers empty for a step off the grid.
- A step into a wall or into the snake's own body sets the status to \`CRASHED\` and changes nothing else. The tail's cell counts as free in a step where the tail moves away, but not in a step where the snake is growing.
- When the snake covers every cell, no food is left and the status is \`WON\`.
- \`GameStatus status()\` is \`RUNNING\` until then. Once the game is over, \`step\` and \`turn\` throw \`IllegalStateException\`.

Walking the body to look for a collision costs O(n) per step, so design checks make sure a \`Set\` of the snake's cells sits beside the \`Deque\`, and that \`SnakeGame\` names only the two interfaces, never a concrete rule. The part 1 rules still hold.`,
    hints: [
      'Ask the edge rule for the next cell first. An empty answer is a wall: set the status and return before anything moves.',
      'Work out whether the snake grows on this step before you check for a collision. If it does not grow, the tail is about to leave its cell, so moving the head there is safe.',
      'With a `Set` of occupied cells, the body check is `occupies(next) && (growing || !next.equals(tail))`. Put every status change before the move, so a crash leaves the snake exactly where it was.',
    ],
    solutionNotes:
      'The edges moved behind `EdgeRule`, so a new kind of level is a new class and `SnakeGame` never changes for it. Each step decides growth first, then checks the body with one set lookup, treating the tail\'s cell as free only when the tail is about to move. A crash returns before anything changes, so the game ends showing the moment before the mistake.',
    openFirst: 'snakegame/service/SnakeGame.java',
  }),
  problemPart('snake-game', 3, diagram, {
    requirement: 'Part 3: there are several kinds of food now, and points are scored by rules that will keep changing.',
    brief: `\`FoodType\` now has \`APPLE\` (grows 1, 10 points), \`GOLDEN_APPLE\` (grows 1, 50 points) and \`FEAST\` (grows 3, 20 points). \`Meal\` and the \`ScoringRule\` interface are given:

- Replace the constructor with \`SnakeGame(Grid grid, Position start, EdgeRule edges, FoodSource foodSource, ScoringRule scoring)\`, and add \`int score()\`, which starts at 0.
- A feast grows the snake by three: the tail stays put on the step that eats it and on the next two steps.
- After each meal, add \`scoring.points(new Meal(type, stepsSinceLastMeal))\` to the score. The steps count from the previous meal, or from the start for the first one, and include the step that eats, so eating on the very first step gives 1.
- \`FlatScoring\` gives each meal its food's points.
- \`ComboScoring(ScoringRule base, int window)\` wraps another rule and doubles its points when the meal's steps are at most \`window\`. Throw \`IllegalArgumentException\` for a window below 1.

A crash keeps the score. A design check makes sure \`SnakeGame\` names only the three interfaces, and the earlier rules still hold.`,
    hints: [
      "If your step adds the food's `growth()` to a pending count, a feast already works. If you hard-coded one cell, switch to the counter now.",
      'Count the steps since the last meal in a field: add one after every move, and after a meal hand the count to the scoring rule, then reset it to zero.',
      '`ComboScoring` holds another `ScoringRule`, asks it first, and doubles the answer inside the window. Because it is a `ScoringRule` itself, `new ComboScoring(new FlatScoring(), 3)` plugs in wherever a rule goes.',
    ],
    solutionNotes:
      'Food types carry their own growth and points, so the game only adds growth to its pending counter and hands each meal to the scoring rule. `Meal` is a [[parameter-object|parameter object]]: a rule that later needs more facts, such as the snake\'s length, gets a new field instead of a new method signature. `ComboScoring` wraps another rule, which is the [[decorator-pattern|Decorator pattern]], so combos stack on top of any base rule.',
    openFirst: 'snakegame/service/SnakeGame.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'snake-game',
  number: 21,
  title: 'Snake game',
  tier: 2,
  flagship: false,
  styles: ['CD'],
  minutes: 60,
  prompt: 'Design the classic snake game. A snake moves around a grid, eats food and grows longer.',
  askTheInterviewer: [
    {
      q: 'What happens at the edges of the grid?',
      answer: 'On the first level they wrap around: the snake leaves one side and comes back on the other. Later levels have solid walls.',
      importance: 'mustAsk',
      why: 'Two behaviors for one rule mark a [[variation-point|variation point]]: an `EdgeRule` interface, with wrap-around in part 1 and walls in part 2.',
    },
    {
      q: 'What ends the game?',
      answer: 'Hitting a wall, or the snake running into its own body. Covering every cell is a win.',
      importance: 'mustAsk',
      why: 'It defines the collision rules and a status. A body check on every step is why the snake keeps a set of its cells next to the ordered body.',
    },
    {
      q: 'How long can the snake get, and how fast must a step be?',
      answer: 'Up to the whole grid, a few thousand cells on a big board. A step should take the same small time however long the snake is.',
      importance: 'mustAsk',
      why: 'Constant time per step rules out scanning the body. A [[deque]] gives O(1) changes at the head and the tail, and a hash set gives O(1) collision checks.',
    },
    {
      q: 'Where does new food appear?',
      answer: 'On a random free cell. Tests need to control it, though.',
      importance: 'mustAsk',
      why: 'Random placement must be injectable: a `FoodSource` strategy, with a [[seeded-random|seeded Random]] in the real one, keeps every game repeatable.',
    },
    {
      q: 'Can the snake turn straight back on itself?',
      answer: 'No. A turn into the opposite direction is ignored.',
      importance: 'useful',
      why: 'Comparing with the direction of the last step, not the last key press, closes a classic bug where two quick turns fold the snake into itself.',
    },
    {
      q: 'Are there different kinds of food?',
      answer: 'Later, yes: some are worth more points, and some make the snake grow by more than one cell.',
      importance: 'useful',
      why: 'Food types carry their own growth and points, and growth spread over several steps needs a pending-growth counter.',
    },
    {
      q: 'How is the score worked out?',
      answer: 'By rules that will change: points per food today, with bonuses for quick meals soon.',
      importance: 'useful',
      why: 'Scoring changes on its own schedule, so it sits behind a `ScoringRule` interface that the game calls with the facts of each meal.',
    },
    {
      q: 'Does the game run on a timer, or does someone call step?',
      answer: 'Your code offers a step method. A timer or a test calls it.',
      importance: 'useful',
      why: 'Keeping time out of the model makes it deterministic: tests step the game exactly as often as they like, with no clock and no threads.',
    },
    {
      q: 'Can the head move into the cell the tail is leaving?',
      answer: 'Yes, as long as the snake is not growing on that step.',
      importance: 'useful',
      why: 'It is the subtle case of the collision check: the tail\'s cell is free only in a step where the tail really moves.',
    },
    {
      q: 'Can there be several pieces of food at once?',
      answer: 'No, one piece at a time.',
      importance: 'useful',
      why: 'One piece keeps the food a single optional field. Several pieces would need a set of food cells and a rule for when new ones appear.',
    },
    {
      q: 'What color should the snake be?',
      answer: 'Any color you like.',
      importance: 'irrelevant',
      why: "Drawing is the view's job. The model only knows cells.",
    },
    {
      q: 'Should there be a sound when the snake eats?',
      answer: 'That is not part of the round.',
      importance: 'irrelevant',
      why: 'A sound would react to an event from the game, and nothing in the model depends on it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Move a snake one cell per step, and let the player turn it, ignoring a turn straight back.',
        "Grow the snake when it eats, by the food's growth, and put new food on a free cell.",
        'Wrap around the edges or stop at walls, depending on the level.',
        'End the game when the snake hits a wall or its own body, and declare a win when it covers every cell.',
        'Score each meal with a rule that can change, such as flat points or a combo for quick meals.',
      ],
      nonFunctional: [
        "Constant time per step whatever the snake's length: no scan of the body.",
        'Deterministic: food comes from an injected source, so tests and demos repeat exactly.',
        'Extensible: edges, food placement and scoring each sit behind an interface.',
      ],
      outOfScope: [
        'Drawing, sound and keyboard handling; the model ends at turn and step.',
        'Timers and speed: whoever calls step decides the pace.',
        'Several snakes, or several pieces of food at once.',
      ],
    },
    useCases: [
      'The game loop calls step, and the snake moves one cell in its heading.',
      'The player presses left, and the snake turns on the next step.',
      'The snake eats a feast and grows by three cells over the next three steps.',
      'The snake turns into its own body, and the game reports a crash.',
      'A quick second meal shows double points on the scoreboard.',
    ],
    api: [
      {
        signature: 'SnakeGame(Grid grid, Position start, EdgeRule edges, FoodSource foodSource, ScoringRule scoring)',
        description: 'Starts a one-cell snake heading right and places the first food. Throws IllegalArgumentException for a start off the grid.',
      },
      {
        signature: 'void turn(Direction direction)',
        description: "Sets the next step's direction, ignoring a turn straight back. Throws IllegalStateException once the game is over.",
      },
      {
        signature: 'void step()',
        description: 'Moves the snake one cell, then eats, grows and scores, or crashes. Throws IllegalStateException once the game is over.',
      },
      { signature: 'GameStatus status()', description: 'RUNNING, CRASHED or WON.' },
      { signature: 'int score()', description: 'The points so far, as the scoring rule counted them.' },
      { signature: 'Food place(List<Position> freeCells)', description: "FoodSource's one method: food on one of the free cells." },
      {
        signature: 'Optional<Position> next(Position cell, Direction heading, Grid grid)',
        description: "EdgeRule's one method: where the head goes, or empty for a wall.",
      },
      { signature: 'int points(Meal meal)', description: "ScoringRule's one method: what one meal is worth." },
    ],
    entities: [
      { name: 'SnakeGame', why: 'Runs each step: the next cell, eating, growth, collisions, the status and the score.' },
      { name: 'Snake', why: 'The body as a deque from head to tail, with a set of the same cells for constant-time checks.' },
      { name: 'Food', why: 'A kind of food on one cell, as an immutable record.' },
      { name: 'FoodSource', why: 'The variation point for where food appears and what it is.' },
      { name: 'RandomFoodSource', why: 'Places apples with a seeded Random, so the same seed replays the same game.' },
      { name: 'EdgeRule', why: 'The variation point for what the edges do.' },
      { name: 'SolidEdges', why: 'Walls at the edges: a step off the grid is a crash.' },
      { name: 'ScoringRule', why: 'The variation point for points; FlatScoring and ComboScoring today.' },
      { name: 'ComboScoring', why: 'Wraps another rule and doubles its points for quick meals.' },
      { name: 'Meal', why: 'The facts a scoring rule may use, gathered in one parameter object.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'Three rules vary on their own: where food appears (`FoodSource`), what the edges do (`EdgeRule`) and how meals score (`ScoringRule`). Each is a small interface injected into `SnakeGame`, so a new level or a new scoring idea is a new class.',
      },
      {
        pattern: 'Decorator',
        why: '`ComboScoring` is a `ScoringRule` that wraps another one and doubles its answer for quick meals, so combos stack on top of any base rule without a subclass for every mix.',
      },
      {
        pattern: 'Dependency Injection',
        why: '`Main` passes the grid, the edges, a seeded food source and the scoring rule into the constructor, and the tests pass scripted food the same way.',
      },
      {
        pattern: 'Value Object',
        why: '`Position`, `Food` and `Meal` are immutable records, so they work as set members and map keys and can be shared freely.',
      },
    ],
    patternsNotUsed: [
      { pattern: 'Singleton', why: 'Every test needs its own game, and nothing about snake says there is only one.' },
      {
        pattern: 'State',
        why: 'The status is an enum with three values, checked by one guard. Separate state classes would add files without removing any branching.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the parts reacts to a meal or a crash. A screen or a high-score table would listen for them, which the listener extension adds.',
      },
      {
        pattern: 'Factory Method',
        why: 'Food kinds are data in an enum, and the food source makes the food. No subclass needs to decide what gets created.',
      },
    ],
    sequence: stepSequence,
    solution,
    solutionNotes: {
      'snakegame/model/Snake.java:12': 'The deque keeps the order, so a step adds the head at the front and drops the tail at the back in O(1).',
      'snakegame/model/Snake.java:13': 'The set holds the same cells, so "is this cell part of the snake?" is one lookup instead of a walk along the body.',
      'snakegame/model/Snake.java:42': 'The deque and the set change together inside one method, so they can never drift apart.',
      'snakegame/service/SnakeGame.java:57': 'The edge rule decides where the head goes; SnakeGame never knows whether the edges wrap or stop it.',
      'snakegame/service/SnakeGame.java:64': 'Growth is decided before the collision check, because whether the tail moves decides whether its cell is free.',
      'snakegame/service/SnakeGame.java:66': 'Every crash returns before anything moves, so a crashed game shows the moment before the mistake.',
      'snakegame/service/SnakeGame.java:111': 'The scoring rule gets a Meal, so a rule that needs one more fact later changes Meal, not every rule.',
      'snakegame/service/SnakeGame.java:118': 'The tail cell is free only in a step where the tail moves away: when the snake is not growing.',
      'snakegame/service/SnakeGame.java:130': 'The game checks the food source\'s answer, so a buggy source cannot drop food onto the snake.',
      'snakegame/strategy/ComboScoring.java:23':'The decorator asks the rule it wraps first, then doubles the answer inside the window.',
    },
    demoOutput: demoOutput('snake-game-p3'),
    concurrency: `**What would be shared.** Nothing in these parts: one \`SnakeGame\` belongs to one player, and whoever drives it calls \`turn\` and \`step\` from one place. In a real game, though, keyboard input often arrives on a different thread from the timer that calls \`step\`, and then the heading becomes [[shared-mutable-state|shared mutable state]].

**How to guard it.** The simplest fix keeps the game single-threaded: input events go onto a queue, and the game loop drains it before each step, so \`turn\` and \`step\` never overlap. If you must call the game from two threads, make \`turn\`, \`step\` and the queries \`synchronized\` on the game: a step reads the heading, moves the body and updates the set as one unit, and a turn must not land halfway through it.

**Why not a lock per structure.** The deque, the set, the heading and the pending growth change together in every step. Separate locks would let a reader see a body that has moved and a set that has not, which is exactly the mismatch the set must never have.`,
    edgeCases: [
      'The head may move into the cell the tail is leaving, but not while the snake is still growing.',
      'Two quick turns between steps, such as up then left while heading right, cannot reverse the snake.',
      'A crash changes nothing: the body, the food and the score stay as they were.',
      'When the snake covers every cell, there is no free cell for food, and the game is won.',
      'A food source that picks a taken cell is refused with IllegalStateException.',
      'A feast eaten while the snake is still growing adds to the growth already pending.',
      'A combo window below one step is rejected when the rule is built.',
    ],
    testsExplained: [
      {
        test: 'the head may move into the cell the tail is leaving',
        proves: "The tail's cell counts as free in a step where the tail moves away. A check made before the tail moves would crash a perfectly legal snake.",
      },
      {
        test: 'while the snake is still growing, the cell its tail is on is not free',
        proves: 'Growth is decided before the body check, so the tail cell stays taken while the snake grows.',
      },
      {
        test: 'two quick turns between steps cannot reverse the snake',
        proves: 'A turn is compared with the direction of the last step, not with the last key pressed.',
      },
      {
        test: 'a feast grows the snake by three, one cell on each of three steps',
        proves: 'The pending-growth counter spreads growth over several steps.',
      },
      {
        test: 'combo scoring doubles a meal eaten within the window',
        proves: 'The game counts the steps since the last meal and hands them to the rule inside a Meal.',
      },
      {
        test: "a Set of the snake's cells sits beside the Deque, so a collision check is one lookup",
        proves: 'A design check finds both structures, so the body check costs O(1) instead of a walk along the body.',
      },
      {
        test: 'SnakeGame depends only on the EdgeRule, FoodSource and ScoringRule interfaces, never on a concrete rule',
        proves: 'An ArchUnit rule keeps every concrete rule out of SnakeGame, so Main is the one place that chooses them.',
      },
      {
        test: 'a crash changes nothing: the body and the food stay as they were',
        proves: 'Every status change happens before the move, so a crash is a clean stop.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a level has walls inside the grid, not only at the edges?',
        change:
          'Wrap any edge rule in `ObstacleEdges`, which turns chosen cells into walls: its `next` filters out a wall cell, so moving there is a crash. Food must not land on a wall either, so `EdgeRule` gains a default method, `isOpen(cell)`, that answers true; old rules compile unchanged, and `SnakeGame` adds one filter when it lists free cells. Wrapping one rule in another of the same interface is the [[decorator-pattern|Decorator pattern]] again.',
        before: pickFiles(solution, ['snakegame/strategy/EdgeRule.java', 'snakegame/service/SnakeGame.java']),
        after: unitFiles(`${EXT}/ext-obstacles`, { only: ['EdgeRule.java', 'ObstacleEdges.java', 'SnakeGame.java'] }),
      },
      {
        whatIf: 'What if a screen and a high-score table need to hear about meals and crashes?',
        change:
          'Add a `GameListener` interface with `onMeal` and `onGameOver`, and let `SnakeGame` keep a list of listeners, which is the [[observer-pattern|Observer pattern]]. Every end of the game now goes through one `finish` method, so listeners hear about a crash or a win exactly once. `HighScores` is one listener, and the game never knows what its listeners do.',
        before: pickFiles(solution, ['snakegame/service/SnakeGame.java']),
        after: unitFiles(`${EXT}/ext-game-listener`, { only: ['GameListener.java', 'HighScores.java', 'SnakeGame.java'] }),
      },
    ],
    complexity: [
      { operation: 'step, with a snake of n cells', time: 'O(1) on average: two deque ends and a few hash-set lookups', space: 'O(1)' },
      { operation: 'collision check', time: 'O(1) on average: one set lookup', space: 'O(n) for the set kept beside the deque' },
      { operation: 'step that eats, on a grid of W × H cells', time: 'O(W · H) to list the free cells for the food source', space: 'O(W · H)' },
      { operation: 'turn', time: 'O(1)', space: 'O(1)' },
      { operation: 'body()', time: 'O(n) to copy the cells', space: 'O(n)' },
    ],
    mistakes: [
      'Checking for a collision before the tail moves. A snake chasing its own tail is legal, and that check crashes it.',
      'Keeping the body only in a `List` and calling `contains` on every step. That is O(n) per step, and the set exists to make it O(1).',
      "Comparing a new turn with the current heading instead of the last step's direction. Two quick key presses then fold the snake into itself.",
      'Placing food with `new Random()` inside the game. Tests cannot predict it, so inject a food source and seed it in production.',
      'Growing the snake by adding several cells at once. Growth should show one cell per step, which a pending counter gives for free.',
      'Letting the deque and the set drift apart, such as removing the tail from one but not the other. Keep both inside one `Snake` class with a single `advance` method.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'The snake moves, grows and wraps, with the body in a deque and clear names.',
          'Crashes and wins end the game, and a finished game refuses more steps.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'A set beside the deque makes every step O(1), and the tail-leaving case is handled.',
          'Edges, food and scoring sit behind interfaces, and the tests inject scripted food.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why growth is decided before the collision check, and why a crash must change nothing.',
          'Discusses input on another thread, and why the deque and the set must change under one lock.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Keyboard input arrives on one thread while a timer calls step on another. What can go wrong?',
      a: "A turn can land halfway through a step, so the step reads one heading and records another as the last move, or a reader sees the deque moved before the set. Put input on a queue that the game loop drains before each step, or make `turn` and `step` synchronized on the game. The deque, the set and the heading change together, so one lock covers them all.",
    },
    {
      q: 'How would you add walls inside the grid?',
      a: 'Wrap the edge rule in an `ObstacleEdges` decorator that treats wall cells as off limits, and give `EdgeRule` a default `isOpen(cell)` so food avoids them. Old edge rules keep compiling, and `SnakeGame` adds one filter when it lists free cells.',
    },
    {
      q: 'Why keep both a deque and a set?',
      a: 'The deque keeps the order, which a step needs to drop the tail; the set answers "is this cell taken?" in one lookup. Either one alone makes a step O(n): a set has no tail, and a deque has no fast contains.',
    },
    {
      q: 'Listing free cells costs O(W · H). How would you place food faster on a huge grid?',
      a: 'Keep the free cells in a list plus a map from each cell to its index. Removing a cell swaps it with the last entry, so adding, removing and a random pick all cost O(1), at the price of updating the structure on every step.',
    },
    {
      q: 'How would you give long snakes more points?',
      a: 'Add the length to `Meal`, which is a parameter object, and write a `LengthBonusScoring` decorator. `SnakeGame` passes one more fact, and no rule that ignores the length has to change.',
    },
    {
      q: 'How would two snakes share one grid?',
      a: "Each snake keeps its own deque and set, and a new head is checked against both sets, plus two heads moving into the same cell. Either apply the moves in a fixed order, or move both and then check collisions together, so the result never depends on who went first.",
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Moves, growth, wrap-around, walls, crashes, wins and scoring behave as the parts describe, including the tail-leaving case.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'extensibility', item: 'Edges, food placement and scoring each sit behind an injected interface.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: '`Snake` owns the body structures, and `SnakeGame` owns the rules of a step.', weight: 10, lessonId: 'responsibilities' },
    { area: 'patterns', item: 'Strategy for the three rules and a Decorator for combos, each for a reason the parts create.', weight: 10, lessonId: 'strategy' },
    { area: 'encapsulation', item: 'The deque and the set are private to `Snake` and change only through one method, so they never drift apart.', weight: 10, lessonId: 'encapsulation' },
    { area: 'validation', item: 'A start off the grid, food on a taken cell and moves after the end fail fast with clear exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Tests script the food and cover the tail and growth cases, and `Main` replays a seeded game.', weight: 10, lessonId: 'testing-design' },
    { area: 'time', item: 'Moving and growing work before walls and scoring, and the code compiles after each part.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;
