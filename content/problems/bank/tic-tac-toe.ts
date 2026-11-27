import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/tic-tac-toe';

/** Tic-tac-toe's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'game',
      name: 'Game',
      kind: 'class',
      x: 48,
      y: 2,
      fields: [
        { visibility: '-', name: 'board', type: 'Board', isFinal: true },
        { visibility: '-', name: 'first', type: 'Player', isFinal: true },
        { visibility: '-', name: 'second', type: 'Player', isFinal: true },
        { visibility: '-', name: 'history', type: 'Deque<MoveCommand>', isFinal: true, since: 2 },
        { visibility: '-', name: 'current', type: 'Player' },
        { visibility: '-', name: 'status', type: 'GameStatus' },
      ],
      methods: [
        { visibility: '+', name: 'play', params: 'row, column', returns: 'GameStatus' },
        { visibility: '+', name: 'undo', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'playTurn', params: 'strategy', returns: 'GameStatus', since: 2 },
        { visibility: '+', name: 'board', params: '', returns: 'BoardView', since: 2 },
        { visibility: '+', name: 'winner', params: '', returns: 'Optional<Player>' },
        { visibility: '+', name: 'size', params: '', returns: 'int', since: 1 },
      ],
    },
    {
      id: 'player',
      name: 'Player',
      kind: 'record',
      x: 2,
      y: 32,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'mark', type: 'Mark', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'mark',
      name: 'Mark',
      kind: 'enum',
      x: 2,
      y: 54,
      constants: ['X', 'O'],
      fields: [],
      methods: [{ visibility: '+', name: 'opponent', params: '', returns: 'Mark' }],
    },
    {
      id: 'board',
      name: 'Board',
      kind: 'class',
      x: 48,
      y: 46,
      fields: [
        { visibility: '-', name: 'size', type: 'int', isFinal: true, since: 1 },
        { visibility: '-', name: 'cells', type: 'Mark[][]', isFinal: true },
        { visibility: '-', name: 'counters', type: 'LineCounters', isFinal: true, since: 1 },
        { visibility: '-', name: 'filled', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'place', params: 'row, column, mark', returns: 'boolean' },
        { visibility: '+', name: 'clear', params: 'row, column', returns: 'void', since: 2 },
        { visibility: '+', name: 'wouldWin', params: 'position, mark', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'isFull', params: '', returns: 'boolean' },
      ],
    },
    {
      id: 'counters',
      name: 'LineCounters',
      kind: 'class',
      x: 48,
      y: 80,
      fields: [
        { visibility: '-', name: 'size', type: 'int', isFinal: true },
        { visibility: '-', name: 'rows', type: 'int[]', isFinal: true },
        { visibility: '-', name: 'columns', type: 'int[]', isFinal: true },
        { visibility: '-', name: 'diagonal', type: 'int' },
        { visibility: '-', name: 'antiDiagonal', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'record', params: 'row, column, mark', returns: 'boolean' },
        { visibility: '+', name: 'unrecord', params: 'row, column, mark', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'command',
      name: 'Command',
      kind: 'interface',
      x: 92,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'undo', params: '', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'movecmd',
      name: 'MoveCommand',
      kind: 'class',
      x: 92,
      y: 46,
      fields: [
        { visibility: '-', name: 'board', type: 'Board', isFinal: true },
        { visibility: '-', name: 'row', type: 'int', isFinal: true },
        { visibility: '-', name: 'column', type: 'int', isFinal: true },
        { visibility: '-', name: 'mark', type: 'Mark', isFinal: true },
        { visibility: '-', name: 'completedLine', type: 'boolean' },
      ],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: 'void' },
        { visibility: '+', name: 'undo', params: '', returns: 'void' },
      ],
    },
    {
      id: 'strategy',
      name: 'MoveStrategy',
      kind: 'interface',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'chooseMove', params: 'board, mark', returns: 'Position', isAbstract: true }],
    },
    {
      id: 'bot',
      name: 'RuleBasedBot',
      kind: 'class',
      x: 2,
      y: 18,
      fields: [],
      methods: [{ visibility: '+', name: 'chooseMove', params: 'board, mark', returns: 'Position' }],
    },
  ],
  relations: [
    { id: 'r-players', from: 'game', to: 'player', kind: 'association', navigable: true, label: 'first, second', toMultiplicity: '2' },
    { id: 'r-mark', from: 'player', to: 'mark', kind: 'association', navigable: true, label: 'mark', toMultiplicity: '1', field: 'mark' },
    { id: 'r-board', from: 'game', to: 'board', kind: 'composition', label: 'board', toMultiplicity: '1', field: 'board' },
    { id: 'r-cells', from: 'board', to: 'mark', kind: 'association', navigable: true, label: 'cells', toMultiplicity: '*', field: 'cells' },
    { id: 'r-counters', from: 'board', to: 'counters', kind: 'composition', label: 'counters', toMultiplicity: '1', field: 'counters' },
    { id: 'r-history', from: 'game', to: 'command', kind: 'association', navigable: true, label: 'history', toMultiplicity: '0..*', field: 'history' },
    { id: 'r-movecmd', from: 'movecmd', to: 'command', kind: 'realization' },
    { id: 'r-acts', from: 'movecmd', to: 'board', kind: 'association', navigable: true, label: 'places on', toMultiplicity: '1', field: 'board' },
    { id: 'r-strategy', from: 'game', to: 'strategy', kind: 'dependency', label: 'playTurn' },
    { id: 'r-bot', from: 'bot', to: 'strategy', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: a 3×3 board. Game owns the turns and the status, and Board owns the cells and checks its eight lines.',
      add: ['game', 'player', 'mark', 'board', 'r-players', 'r-mark', 'r-board', 'r-cells'],
      focus: ['game', 'board'],
    },
    {
      caption: 'Part 2: any N×N board. LineCounters keeps one count per line, so Board asks it about a win instead of scanning.',
      add: ['counters', 'r-counters'],
      focus: ['counters'],
    },
    {
      caption: 'Part 3: every move becomes a MoveCommand on a history stack, and a MoveStrategy can choose the move. Board also implements the read-only BoardView a strategy sees.',
      add: ['command', 'movecmd', 'strategy', 'bot', 'r-history', 'r-movecmd', 'r-acts', 'r-strategy', 'r-bot'],
      focus: ['movecmd', 'strategy'],
    },
  ],
};

/** The bot's reply in the demo: it blocks X at 0,2. */
const botTurnSequence: SequenceSpec = {
  participants: [
    { id: 'driver', label: 'driver', kind: 'actor' },
    { id: 'game', label: 'game: Game' },
    { id: 'bot', label: 'bot: RuleBasedBot' },
    { id: 'board', label: 'board: Board' },
    { id: 'move', label: 'move: MoveCommand' },
    { id: 'counters', label: 'counters: LineCounters' },
  ],
  messages: [
    {
      from: 'driver',
      to: 'game',
      label: 'playTurn(bot)',
      kind: 'sync',
      caption: 'It is O\'s turn. X holds 0,0 and 0,1, and O holds the center. The driver hands the game a strategy instead of a cell.',
    },
    { from: 'game', to: 'bot', label: 'chooseMove(board, O)', kind: 'sync', caption: 'The game passes its board as a read-only BoardView, and the mark to play.' },
    {
      from: 'bot',
      to: 'board',
      label: 'wouldWin(cell, O)',
      kind: 'sync',
      caption: 'First rule: can O win now? The bot asks about each free cell in row order, and the counters answer each question in O(1).',
    },
    { from: 'board', to: 'bot', label: 'false', kind: 'return', caption: 'No cell wins for O, so the bot asks the same question about X. That is the block rule.' },
    { from: 'bot', to: 'board', label: 'wouldWin(0,2, X)', kind: 'sync', caption: 'Row 0 already counts two X marks, so one more would make three.' },
    { from: 'board', to: 'bot', label: 'true', kind: 'return', caption: '0,2 is where X would win, so it is where O must block.' },
    { from: 'bot', to: 'game', label: '0,2', kind: 'return', caption: 'The bot returns a cell and never touches the board itself.' },
    {
      from: 'game',
      to: 'move',
      label: 'new MoveCommand(board, 0, 2, O)',
      kind: 'create',
      caption: 'The game wraps the move in a command, so it can be undone later.',
    },
    { from: 'game', to: 'move', label: 'execute()', kind: 'sync', caption: 'Running the command places the mark.' },
    { from: 'move', to: 'board', label: 'place(0, 2, O)', kind: 'sync', caption: 'The board refuses a taken cell or a cell off the board before it changes anything.' },
    {
      from: 'board',
      to: 'counters',
      label: 'record(0, 2, O)',
      kind: 'sync',
      caption: 'Three counts change: row 0, column 2 and the anti-diagonal. No other cell is read.',
    },
    { from: 'counters', to: 'board', label: 'false', kind: 'return', caption: 'No line reached three O marks, so the move did not win.' },
    {
      from: 'game',
      to: 'driver',
      label: 'IN_PROGRESS',
      kind: 'return',
      caption: 'The game pushes the command onto its history and passes the turn back to X.',
    },
  ],
};

const parts = [
  problemPart('tic-tac-toe', 1, diagram, {
    requirement: 'Part 1: two players take turns on a 3×3 board. Report a win, a draw or an illegal move.',
    brief: `Build \`Game\` in \`tictactoe.service\`. \`Mark\`, \`Player\`, \`GameStatus\` and \`InvalidMoveException\` are given; the tests call:

- \`new Game(Player first, Player second)\`: a 3×3 game in which \`first\` moves first. Throw \`IllegalArgumentException\` when both players have the same mark, and \`NullPointerException\` for a missing player.
- \`GameStatus play(int row, int column)\` places the current player's mark, passes the turn, and returns \`IN_PROGRESS\`, \`X_WON\`, \`O_WON\` or \`DRAW\`. Rows and columns count from 0.
- \`Player currentPlayer()\`, \`GameStatus status()\`, \`Optional<Player> winner()\` and \`Optional<Mark> markAt(int row, int column)\`.

A player wins by filling a whole row, column or diagonal. A full board with no line is a draw, but a line filled by the very last cell is a win. Throw \`InvalidMoveException\` for a cell off the board, a taken cell, or any move once the game is over; a refused move changes nothing, not even whose turn it is.`,
    hints: [
      'Keep the cells in a small class of their own, such as a `Board` with a `Mark[][]` grid, so `Game` only deals with turns and the result.',
      'On a 3×3 board there are exactly eight lines: three rows, three columns and two diagonals. After a move, checking whether the mover filled any of them is quick and correct.',
      'Check the move first (game over, off the board, taken), then place the mark, then work out the status: a filled line first, then a full board, else still in progress. Pass the turn last.',
    ],
    solutionNotes:
      '`Board` owns the cells and refuses a bad move before it changes anything, and `Game` owns the turn and the status. On a 3×3 board, checking the eight lines after a move takes constant time, because the board never grows. Part 2 changes that, which is why the check lives in one method.',
    openFirst: 'tictactoe/service/Game.java',
  }),
  problemPart('tic-tac-toe', 2, diagram, {
    requirement: 'Part 2: the board can be any size, N by N, and spotting a win must still take constant time per move.',
    brief: `Add \`Game(int size, Player first, Player second)\` for a size-by-size board, and \`int size()\`. The 3×3 constructor keeps working, and a board smaller than 3×3 throws \`IllegalArgumentException\`. A win now needs a full row, column or diagonal of N marks.

Scanning the lines through a cell costs O(N) per move, so build \`LineCounters\` in \`tictactoe.model\` (a stub is given):

- \`new LineCounters(int size)\` keeps one count per row, one per column, and one for each diagonal.
- \`boolean record(int row, int column, Mark mark)\` adds the mark to the lines through that cell in O(1), and returns true when that completes one of them. Count X as +1 and O as −1, so a line is full when its count reaches N or −N. Throw \`IllegalArgumentException\` for a cell off the board.

Use \`record\`'s answer as the game's win check. Design checks make sure \`LineCounters\` holds only \`int\` and \`int[]\` fields and that the game's own code calls \`record\`. The part 1 rules still hold.`,
    hints: [
      'A cell lies on its row and its column, on the main diagonal when its row equals its column, and on the [[anti-diagonal]] when its row plus its column equals N − 1.',
      'With X counting +1 and O counting −1, a line can reach N only when all N of its cells hold X, because any O pulls the count down. So "is this line full?" is one comparison.',
      'Give `Board` a `LineCounters` and make `place` return `counters.record(row, column, mark)`. `Game` then decides: a completed line wins, otherwise a full board is a draw.',
    ],
    solutionNotes:
      '`LineCounters` turns the win check into at most four additions and four comparisons per move, whatever the size of the board. The trick is the sign: X adds 1 and O takes 1 away, so only a line of one mark can reach N or −N. `Board` still keeps the cells, because a taken cell must be refused, but it never scans them.',
    openFirst: 'tictactoe/model/LineCounters.java',
  }),
  problemPart('tic-tac-toe', 3, diagram, {
    requirement: 'Part 3: players can undo the last move, and a simple computer player can take a turn.',
    brief: `Four types are given: \`Position\`, the read-only \`BoardView\`, \`Command\` and \`MoveStrategy\`. Add to \`Game\`:

- \`void undo()\` takes back the last move, whoever made it: the cell is free again, the game is back in progress, and the player who made the move has the turn. Undo works after a win or a draw too. With no move to take back, throw \`IllegalStateException\`.
- \`GameStatus playTurn(MoveStrategy strategy)\` asks the strategy for a cell for the current player and plays it, so an illegal choice throws \`InvalidMoveException\` and changes nothing. Once the game is over, \`playTurn\` throws \`InvalidMoveException\` too.
- \`BoardView board()\` hands strategies a view of the board: its size, each cell's mark, whether a cell is free, and whether a mark placed there would win.

Make each move a \`MoveCommand\` in \`tictactoe.command\` that implements \`Command\`: \`execute()\` places the mark and \`undo()\` takes it back, counters included. Then finish \`RuleBasedBot\`, whose fixed rule is: take a winning cell if there is one, else block the opponent's winning cell, else take the center of an odd-sized board, else the first free cell, scanning row by row. A design check makes sure \`Game\` never names \`RuleBasedBot\`.`,
    hints: [
      'A command remembers everything it needs to reverse itself: the board, the cell and the mark. Keep the commands that ran on a stack, the [[undo-stack|undo stack]], newest on top.',
      'Undo must reverse the counters too, or a row that was filled and then undone stays counted forever. Subtract what `record` added, and count the cell as empty again.',
      "The bot needs \"would this cell win?\" for either mark, and `LineCounters` can answer it in O(1) without recording anything: add the mark's step to each line's count and compare with N or −N. Ask about the bot's own mark first, then the opponent's.",
    ],
    solutionNotes:
      'Every move is a `MoveCommand`, so undo is one pop and one `undo()`, and the counters run backwards in O(1). `RuleBasedBot` reads the board only through `BoardView`, and the counters answer each of its "would this win?" questions without placing a mark. `Game` takes any `MoveStrategy`, so a stronger bot is a new class and `Game` never changes.',
    openFirst: 'tictactoe/service/Game.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'tic-tac-toe',
  number: 1,
  title: 'Tic-tac-toe',
  tier: 1,
  flagship: false,
  styles: ['DS', 'MC'],
  minutes: 90,
  prompt: 'Design tic-tac-toe for two players. They take turns placing marks, and the game should know the moment someone wins.',
  askTheInterviewer: [
    {
      q: 'Is the board always 3 by 3, or can it be bigger?',
      answer: 'Start with 3 by 3. Later the same game must run on any N by N board, where a win is a full row, column or diagonal.',
      importance: 'mustAsk',
      why: 'It decides whether the win check can be hard-coded. Scanning the lines after each move costs O(N) on a big board, and counters keep it constant.',
    },
    {
      q: 'How quickly must the game spot a win?',
      answer: 'Right after every move, in constant time, even on a large board.',
      importance: 'mustAsk',
      why: 'This is the data-structure heart of the round: one count per row and column and two for the diagonals, updated in O(1) per move.',
    },
    {
      q: 'What should happen on an illegal move?',
      answer: 'Refuse a taken cell, a cell off the board or any move after the game ends, with a clear error, and leave the game as it was.',
      importance: 'mustAsk',
      why: 'It fixes a domain exception, `InvalidMoveException`, and the rule that a refused move changes nothing, not even whose turn it is.',
    },
    {
      q: 'Will players need to undo moves?',
      answer: 'Yes, in a later part: take back the last move, even a winning one.',
      importance: 'mustAsk',
      why: 'Undo calls for the [[command-pattern|Command pattern]] and a history stack, and it means the win counters must run backwards too.',
    },
    {
      q: 'Who moves first?',
      answer: 'The first player passed in. By convention that is X, but the game should not assume it.',
      importance: 'useful',
      why: 'It keeps the turn order in `Game` rather than in the marks, and gives one small test.',
    },
    {
      q: 'Can one of the players be the computer?',
      answer: 'Yes, a simple bot later. It must play the same way every time, so tests can rely on it.',
      importance: 'useful',
      why: 'A bot is a [[strategy-pattern|strategy]] for choosing moves, and "the same way every time" rules out unseeded randomness: a fixed rule or a [[seeded-random|seeded Random]].',
    },
    {
      q: 'How should the game report the result?',
      answer: 'After each move: in progress, X won, O won, or a draw.',
      importance: 'useful',
      why: 'It suggests a `GameStatus` [[enum]] returned by `play`, so callers never inspect the board to find out.',
    },
    {
      q: 'Can the players choose their marks?',
      answer: 'Each player has a name and a mark, and the two marks must differ.',
      importance: 'useful',
      why: 'It gives a `Player` [[record]] and one check in the `Game` constructor.',
    },
    {
      q: 'Should the game end early when nobody can win any more?',
      answer: 'No. A draw is a full board with no winner.',
      importance: 'useful',
      why: 'Spotting hopeless positions early is extra work that no part asks for. Counting filled cells detects a draw in O(1).',
    },
    {
      q: 'Do games need saving between runs?',
      answer: 'No. One game at a time, in memory.',
      importance: 'useful',
      why: 'It takes storage out of the round, so the board can be a plain array.',
    },
    {
      q: 'Should the board be drawn with graphics?',
      answer: "Drawing is someone else's job. Your design ends at the game's methods.",
      importance: 'irrelevant',
      why: 'Presentation changes nothing in the model; a small driver can print the board as text.',
    },
    {
      q: 'What color should the marks be?',
      answer: 'Any color you like.',
      importance: 'irrelevant',
      why: 'Colors are presentation too. No class depends on them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Two players take turns placing their marks on an N-by-N board, the first player first.',
        'After every move, report whether the game is in progress, won by X, won by O, or drawn.',
        'Refuse a cell off the board, a taken cell, or any move after the game ends, without changing anything.',
        'Undo the last move, even a winning one, and give the turn back to whoever made it.',
        'Let a computer player choose a move with a fixed rule: win, else block, else the center, else the first free cell.',
      ],
      nonFunctional: [
        'Constant time per move: spotting a win takes O(1), whatever the size of the board.',
        'Extensible: a new bot is a new `MoveStrategy`, and `Game` never changes.',
        'Deterministic and in memory: the bot never uses unseeded randomness, so tests and demos repeat exactly.',
      ],
      outOfScope: [
        'Drawing the board, beyond the text a driver prints.',
        'Saving games, keeping scores across games, or playing over a network.',
        'A bot that looks several moves ahead; the follow-ups discuss it.',
      ],
    },
    useCases: [
      'Two people share a screen and take turns until one fills a line or the board is full.',
      "A player takes back a move, or two to take back the bot's reply as well, and plays on.",
      'A player plays against the bot, which answers each move at once.',
      'A tournament plays on a 15×15 board, and each move costs the same as on 3×3.',
    ],
    api: [
      {
        signature: 'Game(int size, Player first, Player second)',
        description: 'A size-by-size game in which first moves first. Throws IllegalArgumentException for a board smaller than 3×3 or two players with the same mark; Game(first, second) makes a 3×3 game.',
      },
      {
        signature: 'GameStatus play(int row, int column)',
        description: "Places the current player's mark, passes the turn and returns the status. Throws InvalidMoveException for a cell off the board, a taken cell, or a finished game.",
      },
      {
        signature: 'void undo()',
        description: 'Takes back the last move and gives that player the turn again. Throws IllegalStateException when there is nothing to undo.',
      },
      {
        signature: 'GameStatus playTurn(MoveStrategy strategy)',
        description: 'Plays the cell the strategy chooses for the current player, with the same checks as play.',
      },
      {
        signature: 'boolean record(int row, int column, Mark mark)',
        description: "LineCounters' main method: adds the mark to the lines through the cell in O(1) and says whether one of them is now full.",
      },
      {
        signature: 'Position chooseMove(BoardView board, Mark mark)',
        description: "MoveStrategy's one method: picks a free cell for the mark. RuleBasedBot is today's rule.",
      },
    ],
    entities: [
      { name: 'Game', why: 'The service a driver calls. It owns whose turn it is, the status and the history of moves.' },
      { name: 'Board', why: 'The N-by-N cells. It refuses a bad move before anything changes, and implements the view strategies read.' },
      { name: 'LineCounters', why: 'One count per row and column and two for the diagonals: the O(1) win check, and it runs backwards for undo.' },
      { name: 'Player', why: 'A name and a mark, as an immutable record.' },
      { name: 'Mark', why: 'X or O, an enum that knows its opponent.' },
      { name: 'MoveCommand', why: 'One move as an object that can execute and undo itself.' },
      { name: 'Command', why: 'The interface that makes undo uniform: execute and undo.' },
      { name: 'MoveStrategy', why: 'The variation point for choosing a move: a bot, or a lambda in a test.' },
      { name: 'RuleBasedBot', why: 'A deterministic bot: win, else block, else the center, else the first free cell.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Command',
        why: '`MoveCommand` turns each move into an object with `execute` and `undo`, and `Game` keeps the commands on a stack. Undo is one pop, and redo would be a second stack, as the first extension shows.',
      },
      {
        pattern: 'Strategy',
        why: '`MoveStrategy` is the variation point for choosing a move. `RuleBasedBot` is one strategy and a test can pass a lambda; `Game.playTurn` takes any of them, so a stronger bot never edits `Game`.',
      },
      {
        pattern: 'Value Object',
        why: '`Player` and `Position` are immutable [[record|records]] compared by value, so a test can build `new Position(1, 1)` and compare it with the bot\'s choice.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'One game at a time is not a rule of the domain: every test needs a fresh game, and a tournament plays many at once. Create games with `new`.',
      },
      {
        pattern: 'State',
        why: 'The status is four values with simple rules, so an enum and one method in `Game` read better than a class per state. State would earn its place if each status had behavior of its own, such as a game that can be paused and resumed.',
      },
      {
        pattern: 'Memento',
        why: 'Undo could save a snapshot of the whole board after every move, but that costs O(N²) memory per move and must copy the counters too. A command that reverses one cell costs O(1).',
      },
      {
        pattern: 'Observer',
        why: 'Nothing reacts to a move yet. A screen that redraws after each move would make the game a subject with listeners.',
      },
    ],
    sequence: botTurnSequence,
    solution,
    solutionNotes: {
      'tictactoe/model/LineCounters.java:6': 'X adds 1 and O takes 1 away, so a count of N, or −N, can only mean that every cell in the line holds the same mark.',
      'tictactoe/model/LineCounters.java:23': 'At most four counts change per move, and four comparisons decide the win: O(1) whatever the size of the board.',
      'tictactoe/model/LineCounters.java:28': 'Undo runs the same additions backwards, so the counters never need rebuilding.',
      'tictactoe/model/LineCounters.java:53': 'A diagonal counts only when the move is on it; otherwise a diagonal filled earlier would be reported again.',
      'tictactoe/model/Board.java:34': 'The board asks the counters instead of scanning its cells, which is the whole of part 2.',
      'tictactoe/model/Board.java:65': 'The bot asks "would this win?" without placing a mark, so the counters answer in O(1) and nothing needs undoing.',
      'tictactoe/service/Game.java:24': 'The history stack holds commands, newest on top, so undo is one poll and one undo.',
      'tictactoe/service/Game.java:48': "execute runs the board's checks first, so an illegal move throws before anything is pushed or the turn changes.",
      'tictactoe/service/Game.java:63': 'Undo always reopens the game: any move that could be undone was played while the game was in progress.',
      'tictactoe/service/Game.java:70': "The strategy sees only a BoardView, and its answer goes through play, so a buggy bot gets the same checks as a person.",
      'tictactoe/strategy/RuleBasedBot.java:14': 'The rules are tried in order with Optional.or, which reads like the rule itself: win, block, center, first free cell.',
      'tictactoe/command/MoveCommand.java:24': 'The command remembers whether its move completed a line, because Command.execute returns nothing.',
    },
    demoOutput: demoOutput('tic-tac-toe-p3'),
    concurrency: `**What would be shared.** Nothing in these three parts: one game runs on one thread, and the driver calls it in turn. In an online version, two requests for the same game could arrive together: both players' clicks, or one player's double click. \`play\` is a [[check-then-act]] across the cell, the counters, the history and the turn, so two interleaved moves could both pass the "whose turn is it?" check.

**How you would guard it.** One lock per game: make \`play\`, \`undo\` and \`playTurn\` synchronized on the game, or give it a private lock object, so each move is one atomic step. Games never share state, so many games need many small locks and no global one, and the bot can think inside the lock because it reads only its own game's board.

**What would not help.** Swapping the arrays for atomic integers: a move changes up to four counts, a cell, the history and the turn together, and only a lock makes them change as one.`,
    edgeCases: [
      'A line filled by the last free cell is a win, not a draw, because the win check runs before the draw check.',
      'A move on a taken cell, off the board, or after the game ends throws InvalidMoveException and leaves the turn unchanged.',
      'Undo after a win or a draw reopens the game; undo with an empty history throws IllegalStateException.',
      'A diagonal counts only when the move is on it, so a move elsewhere never reports an old diagonal.',
      'On an even-sized board there is no single center, so the bot skips that rule.',
      'A strategy that picks a taken cell gets the same InvalidMoveException as a person, and nothing changes.',
      'Two players with the same mark, or a board smaller than 3×3, are refused when the game is built.',
    ],
    testsExplained: [
      {
        test: 'a line filled by the last free cell is a win, not a draw',
        proves: 'The win check runs before the draw check, so the ninth move that fills a line counts as a win.',
      },
      {
        test: 'a 1,000 by 1,000 game is won by the first full row',
        proves: 'The design copes with a huge board: 1,999 moves, each answered by the counters, with no scan of a row or column.',
      },
      {
        test: 'LineCounters keeps only counters: every field is an int or an int array',
        proves: 'The win check cannot look at other cells, because the class that answers it holds nothing but counts.',
      },
      {
        test: 'undo takes the mark out of its lines, so the same row can be won again',
        proves: 'Undo reverses the counters as well as the cell. Without that, the row would stay counted and the second win would never be spotted.',
      },
      {
        test: 'the bot prefers its own win to blocking the opponent',
        proves: 'The rules run in order, so a win beats a block.',
      },
      {
        test: 'two bots playing each other reach the same final board every time',
        proves: 'The bot is deterministic, so tests and replays can rely on its moves.',
      },
      {
        test: "playTurn refuses a strategy's taken cell and changes nothing",
        proves: "A strategy's choice goes through the same checks as a person's move.",
      },
      {
        test: 'Game depends on the MoveStrategy interface, never on a concrete bot',
        proves: 'An ArchUnit rule shows that a new bot plugs in without editing Game.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if players can redo a move they undid?',
        change:
          'Keep a second stack. `undo` pushes the command it reversed onto it, `redo` pops it and runs `execute` again, and any new move clears it, because a redo after a different move would replay a history that never happened. Each command already knows how to run and reverse itself, so redo is a few lines in `Game` and no new class.',
        before: pickFiles(solution, ['tictactoe/service/Game.java']),
        after: unitFiles(`${EXT}/ext-redo`, { only: ['Game.java'] }),
      },
      {
        whatIf: 'What if a win needs only K in a row on a bigger board, like five in a row on 15×15?',
        change:
          'Counters cannot tell five neighbors from five scattered marks in a row of 15, so a shorter win needs a local check instead. After a move, walk out from the cell in each of the four directions and count the same mark, stopping at K − 1 on each side. That is O(K) per move, still independent of the board size, and `Board` keeps the counters for boards where a win is still a full line.',
        before: pickFiles(solution, ['tictactoe/model/Board.java', 'tictactoe/service/Game.java']),
        after: unitFiles(`${EXT}/ext-k-in-a-row`, { only: ['Board.java', 'Game.java'] }),
      },
    ],
    complexity: [
      { operation: 'play, on an N-by-N board', time: 'O(1): one cell write, then up to four count updates and comparisons', space: 'O(N²) for the cells and O(N) for the counts, once per game' },
      { operation: 'undo', time: 'O(1): one pop, one cell cleared and up to four counts reversed', space: 'O(M) for the M moves on the history stack' },
      { operation: 'wouldWin, one question from the bot', time: 'O(1): up to four additions and comparisons, with nothing recorded', space: 'O(1)' },
      { operation: 'RuleBasedBot.chooseMove', time: 'O(N²): up to three scans of the cells, each cell checked in O(1)', space: 'O(1)' },
      { operation: 'scanning the lines through the cell instead, as part 2 replaces', time: 'O(N) per move: the row, the column and both diagonals', space: 'O(1)' },
    ],
    mistakes: [
      'Scanning the whole board after every move. On N by N that is O(N²) per move, and even scanning the four lines through the cell is O(N), which part 2 rules out.',
      'Keeping separate X and O counts per line, then forgetting that a line holding both marks can never be won. The signed count handles both in one number.',
      'Checking for a draw before checking for a win, so a line filled by the last cell is reported as a draw.',
      'Undoing by restoring a saved copy of the board. It works, but it costs O(N²) memory per move, and it forgets to rewind the counters unless you copy them too.',
      'A bot that picks a random free cell with an unseeded `Random`. Tests can no longer rely on its moves; use a fixed rule or a seeded Random.',
      "Letting the bot change the board directly. It should only read a `BoardView` and return a cell, so its moves go through the same checks as a person's.",
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Turns, wins on rows, columns and diagonals, draws and illegal moves all work on 3×3, with an enum for the status and a named exception for a bad move.',
          '`Board` and `Game` are separate classes, and a refused move leaves the game unchanged.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Spots that scanning costs O(N) per move and replaces it with row, column and diagonal counts, explaining the signed count.',
          'Undo as a Command on a stack with the counters reversed, and the bot behind a `MoveStrategy` interface.',
        ],
      },
      {
        level: 'senior',
        signals: [
          "Explains why the bot reads a read-only view and why its moves go through `play`, and keeps the bot deterministic.",
          'Says what breaks with K in a row on a big board, and the O(K) local check that replaces the counters there.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How do you check for a win in constant time on an N-by-N board?',
      a: 'Keep one count per row and column and two for the diagonals, with X counting +1 and O counting −1. A move changes at most four counts, and a line is full exactly when its count reaches N or −N, so the check is four comparisons whatever N is.',
    },
    {
      q: 'How would you add redo?',
      a: 'A second stack: undo pushes the reversed command onto it, redo pops it and executes it again, and any new move clears it. The commands already know how to run and reverse themselves, so nothing else changes.',
    },
    {
      q: 'What if a win is five in a row on a 15×15 board?',
      a: 'Full-line counts no longer answer that, because five scattered marks in a row of 15 are not five in a row. After each move, walk out from the cell in the four directions and count the same mark, stopping at four on each side: O(K) per move, still independent of N.',
    },
    {
      q: 'How would you make the bot stronger?',
      a: "Write another MoveStrategy, such as a minimax bot that tries each free cell, recurses on the opponent's best reply and takes the move back. Game does not change, because it only knows the interface. On 3×3 the whole game tree is small enough to search; on bigger boards you would limit the depth.",
    },
    {
      q: 'In an online version, two clicks for the same game arrive at once. What happens?',
      a: 'Without a guard, both could pass the turn check and place marks. Make play, undo and playTurn synchronized on the game, one lock per game, so each move is one atomic step; games never share state, so no global lock is needed.',
    },
    {
      q: 'Why not save a copy of the board for undo?',
      a: 'A copy per move costs O(N²) memory each time, and the counters must be copied too. A command that reverses one cell costs O(1) in time and memory per move.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Turns, wins, draws and refusals behave as the parts describe, including a win on the last cell and a refused move that changes nothing.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'correctness', item: 'Each move costs O(1): row, column and diagonal counts answer the win check, and nothing scans the board.', weight: 15, lessonId: 'collections' },
    { area: 'patterns', item: 'Command for undo, with the counters reversed, and Strategy for choosing a move.', weight: 15, lessonId: 'command' },
    { area: 'extensibility', item: 'The bot sits behind `MoveStrategy`, and `Game` never names a concrete bot.', weight: 10, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: '`Board` owns the cells, `LineCounters` owns the win check, and `Game` owns the turns, the status and the history.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad moves, matching marks and tiny boards fail fast with named exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: "No public mutable state: `Game` and `Board` keep their fields private, and strategies see only a read-only `BoardView`.", weight: 5, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Tests cover each kind of line, the draw, undo after a win and a deterministic bot, and the driver runs every part.', weight: 10, lessonId: 'testing-demoing' },
    { area: 'time', item: 'A working 3×3 game before the counters, and the counters before undo and the bot.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
