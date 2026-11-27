import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/chess';

/** The chess classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'notation',
      name: 'MoveNotation',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '~', name: 'of', params: 'move, rivals, after', returns: 'String', isStatic: true }],
    },
    {
      id: 'command',
      name: 'Command',
      kind: 'interface',
      x: 2,
      y: 20,
      fields: [],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'undo', params: '', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'moveCommand',
      name: 'MoveCommand',
      kind: 'class',
      x: 2,
      y: 44,
      fields: [
        { visibility: '-', name: 'board', type: 'Board', isFinal: true },
        { visibility: '-', name: 'moved', type: 'Piece', isFinal: true },
        { visibility: '-', name: 'captured', type: 'Piece', isFinal: true },
        { visibility: '-', name: 'promotion', type: 'boolean', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: 'void' },
        { visibility: '+', name: 'undo', params: '', returns: 'void' },
      ],
    },
    {
      id: 'game',
      name: 'Game',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [
        { visibility: '-', name: 'board', type: 'Board', isFinal: true },
        { visibility: '-', name: 'played', type: 'Deque<PlayedMove>', isFinal: true, since: 2 },
        { visibility: '-', name: 'turn', type: 'Color' },
        { visibility: '-', name: 'status', type: 'GameStatus', since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'move', params: 'from: String, to: String', returns: 'void' },
        { visibility: '+', name: 'legalMoves', params: 'square: String', returns: 'Set<String>' },
        { visibility: '+', name: 'status', params: '', returns: 'GameStatus', since: 1 },
        { visibility: '+', name: 'winner', params: '', returns: 'Optional<Color>', since: 1 },
        { visibility: '+', name: 'undo', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'history', params: '', returns: 'List<String>', since: 2 },
      ],
    },
    {
      id: 'board',
      name: 'Board',
      kind: 'class',
      x: 62,
      y: 46,
      fields: [{ visibility: '-', name: 'squares', type: 'Piece[][]', isFinal: true }],
      methods: [
        { visibility: '+', name: 'parse', params: 'rows: String...', returns: 'Board', isStatic: true },
        { visibility: '+', name: 'pieceAt', params: 'at: Position', returns: 'Optional<Piece>' },
        { visibility: '+', name: 'place', params: 'at: Position, piece: Piece', returns: 'void' },
        { visibility: '+', name: 'pieces', params: 'color: Color', returns: 'Map<Position, Piece>' },
        { visibility: '+', name: 'copy', params: '', returns: 'Board' },
      ],
    },
    {
      id: 'rules',
      name: 'Rules',
      kind: 'class',
      x: 132,
      y: 2,
      fields: [],
      methods: [
        { visibility: '~', name: 'legalTargets', params: 'board, from', returns: 'Set<Position>', isStatic: true },
        { visibility: '~', name: 'isInCheck', params: 'board, side', returns: 'boolean', isStatic: true },
        { visibility: '~', name: 'statusFor', params: 'board, toMove', returns: 'GameStatus', isStatic: true },
      ],
    },
    {
      id: 'status',
      name: 'GameStatus',
      kind: 'enum',
      x: 132,
      y: 24,
      constants: ['IN_PROGRESS', 'CHECK', 'CHECKMATE', 'STALEMATE'],
      fields: [],
      methods: [{ visibility: '+', name: 'isOver', params: '', returns: 'boolean' }],
    },
    {
      id: 'piece',
      name: 'Piece',
      kind: 'abstract',
      x: 62,
      y: 80,
      fields: [
        { visibility: '-', name: 'color', type: 'Color', isFinal: true },
        { visibility: '-', name: 'type', type: 'PieceType', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'targets', params: 'board, from', returns: 'Set<Position>', isAbstract: true },
        { visibility: '+', name: 'symbol', params: '', returns: 'char' },
      ],
    },
    {
      id: 'position',
      name: 'Position',
      kind: 'record',
      x: 136,
      y: 80,
      fields: [
        { visibility: '-', name: 'file', type: 'int', isFinal: true },
        { visibility: '-', name: 'rank', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'of', params: 'square: String', returns: 'Position', isStatic: true }],
    },
    {
      id: 'directional',
      name: 'DirectionalPiece',
      kind: 'abstract',
      x: 40,
      y: 108,
      fields: [],
      methods: [
        { visibility: '+', name: 'targets', params: 'board, from', returns: 'Set<Position>' },
        { visibility: '#', name: 'steps', params: '', returns: 'List<Step>', isAbstract: true },
        { visibility: '#', name: 'maxSteps', params: '', returns: 'int' },
      ],
    },
    {
      id: 'pawn',
      name: 'Pawn',
      kind: 'class',
      x: 104,
      y: 108,
      fields: [],
      methods: [{ visibility: '+', name: 'targets', params: 'board, from', returns: 'Set<Position>' }],
    },
    {
      id: 'rook',
      name: 'Rook',
      kind: 'class',
      x: 20,
      y: 132,
      fields: [],
      methods: [{ visibility: '#', name: 'steps', params: '', returns: 'List<Step>' }],
    },
    {
      id: 'knight',
      name: 'Knight',
      kind: 'class',
      x: 64,
      y: 132,
      fields: [],
      methods: [
        { visibility: '#', name: 'steps', params: '', returns: 'List<Step>' },
        { visibility: '#', name: 'maxSteps', params: '', returns: 'int' },
      ],
    },
  ],
  relations: [
    { id: 'r-board', from: 'game', to: 'board', kind: 'composition', label: 'board', toMultiplicity: '1', field: 'board' },
    { id: 'r-squares', from: 'board', to: 'piece', kind: 'aggregation', label: 'squares', toMultiplicity: '0..*', field: 'squares' },
    { id: 'r-targets', from: 'piece', to: 'position', kind: 'dependency', label: 'targets' },
    { id: 'r-directional', from: 'directional', to: 'piece', kind: 'inheritance' },
    { id: 'r-pawn', from: 'pawn', to: 'piece', kind: 'inheritance' },
    { id: 'r-rook', from: 'rook', to: 'directional', kind: 'inheritance' },
    { id: 'r-knight', from: 'knight', to: 'directional', kind: 'inheritance' },
    { id: 'r-rules', from: 'game', to: 'rules', kind: 'dependency', label: 'asks' },
    { id: 'r-status', from: 'game', to: 'status', kind: 'association', navigable: true, label: 'status', toMultiplicity: '1', field: 'status' },
    { id: 'r-played', from: 'game', to: 'command', kind: 'association', navigable: true, label: 'played', toMultiplicity: '0..*', field: 'played' },
    { id: 'r-realizes', from: 'moveCommand', to: 'command', kind: 'realization' },
    { id: 'r-mc-board', from: 'moveCommand', to: 'board', kind: 'association', navigable: true, label: 'board', toMultiplicity: '1', field: 'board' },
    { id: 'r-writes', from: 'game', to: 'notation', kind: 'dependency', label: 'writes' },
  ],
  stages: [
    {
      caption: 'Part 1: Game moves pieces that each know their own rule. DirectionalPiece holds the walk that Rook and Knight, like Queen, Bishop and King, only configure.',
      add: ['game', 'board', 'piece', 'position', 'directional', 'pawn', 'rook', 'knight', 'r-board', 'r-squares', 'r-targets', 'r-directional', 'r-pawn', 'r-rook', 'r-knight'],
      focus: ['piece', 'directional'],
    },
    {
      caption: 'Part 2: Rules looks at the whole board for check, and Game keeps the GameStatus it reports. The pieces do not change.',
      add: ['rules', 'status', 'r-rules', 'r-status'],
      focus: ['rules'],
    },
    {
      caption: 'Part 3: every move becomes a MoveCommand that can undo itself, and MoveNotation writes each one down.',
      add: ['command', 'moveCommand', 'notation', 'r-played', 'r-realizes', 'r-mc-board', 'r-writes'],
      focus: ['command', 'moveCommand'],
    },
  ],
};

/** The mating move of the scholar's mate, as the final solution plays it. */
const moveSequence: SequenceSpec = {
  participants: [
    { id: 'player', label: 'white player', kind: 'actor' },
    { id: 'game', label: 'game: Game' },
    { id: 'rules', label: 'Rules' },
    { id: 'command', label: 'command: MoveCommand' },
    { id: 'board', label: 'board: Board' },
    { id: 'notation', label: 'MoveNotation' },
  ],
  messages: [
    {
      from: 'player',
      to: 'game',
      label: 'move("h5", "f7")',
      kind: 'sync',
      caption: 'White plays the queen from h5 to f7. Game parses both squares, checks that the game is not over, and checks that h5 holds a white piece.',
    },
    {
      from: 'game',
      to: 'rules',
      label: 'legalTargets(board, h5)',
      kind: 'sync',
      caption: "Rules asks the queen for its targets, tries each one on a copy of the board, and keeps the ones that leave white's king safe.",
    },
    { from: 'rules', to: 'game', label: '{..., f7, ...}', kind: 'return', caption: 'f7 is among them, so the move stands. No other white queen could reach f7, so the notation needs no extra file or rank.' },
    {
      from: 'game',
      to: 'command',
      label: 'new MoveCommand(board, h5, f7)',
      kind: 'create',
      caption: 'The command reads the board before anything changes: the white queen moves, the black pawn on f7 is captured, and nothing promotes.',
    },
    { from: 'game', to: 'command', label: 'execute()', kind: 'sync', caption: 'Game runs the command.' },
    {
      from: 'command',
      to: 'board',
      label: 'place(f7, queen)',
      kind: 'sync',
      caption: 'The queen lands on f7, replacing the pawn. The command keeps the pawn object, so an undo can put it back.',
    },
    {
      from: 'game',
      to: 'rules',
      label: 'statusFor(board, BLACK)',
      kind: 'sync',
      caption: "Game passes the turn and asks for black's status: black is in check, and no black piece has a legal move.",
    },
    { from: 'rules', to: 'game', label: 'CHECKMATE', kind: 'return', caption: 'Checkmate: the game is over, and white is the winner.' },
    {
      from: 'game',
      to: 'notation',
      label: 'of(command, [], CHECKMATE)',
      kind: 'sync',
      caption: 'MoveNotation writes the queen letter, an x for the capture, the target and # for checkmate.',
    },
    {
      from: 'notation',
      to: 'game',
      label: '"Qxf7#"',
      kind: 'return',
      caption: 'Game pushes the command and its notation onto the history. One undo would pop exactly this pair.',
    },
  ],
};

const parts = [
  problemPart('chess', 1, diagram, {
    requirement: 'Part 1: set up the board and let two players take turns moving their pieces by the rules of each piece, with captures and promotion.',
    brief: `Write the six pieces' movement rules and \`Game\` in \`chess.service\`. \`Board\`, \`Position\`, \`Color\`, \`PieceType\`, the abstract \`Piece\` and \`IllegalMoveException\` are given. \`Board.parse\` reads eight rows of letters, rank 8 first (\`KQRBNP\` for white, \`kqrbnp\` for black, a dot for an empty square), and the tests use it to set up positions. The tests call:

- \`new Game()\` for the standard start with white to move, and \`new Game(Board board, Color toMove)\` for any position. Copy the board, and throw \`IllegalArgumentException\` unless each color has exactly one king.
- \`Set<Position> targets(Board board, Position from)\` in \`King\`, \`Queen\`, \`Rook\`, \`Bishop\`, \`Knight\` and \`Pawn\`: the squares that piece's own rule reaches, ignoring check. A piece stops at the first piece in its way and may capture it if it is an enemy; a knight jumps. A pawn moves one square forward onto an empty square, two from its starting rank when both are empty, and one diagonally forward only to capture.
- \`Set<String> legalMoves(String square)\`: the targets of the piece on that square, such as \`[e3, e4]\`, whoever's turn it is. An empty square has none.
- \`void move(String from, String to)\` moves the current player's piece, captures whatever stands on the target and passes the turn. A pawn that reaches the last rank becomes a queen of its color.
- \`Color currentTurn()\`, \`Optional<Piece> pieceAt(String square)\` and \`List<String> boardRows()\`, the board in the same eight-row format.

Throw \`IllegalMoveException\` for an empty from-square, the other player's piece, or a target the piece cannot reach; a refused move changes nothing. \`Board.parse\` puts one piece object on every square with the same letter, so design checks make sure pieces keep only final fields and never store their own square. Castling and en passant are not part of this round.`,
    hints: [
      'Rooks, bishops and queens follow one rule: repeat a step, such as one file to the right, until the edge of the board or a piece stops you. Kings and knights take the same kind of steps once. Write that walk once, in an abstract class between `Piece` and those five, and let each piece name its steps.',
      'The pawn is the odd one: its forward moves need empty squares and its diagonal moves need an enemy piece. White moves up the board and starts on rank 2; black moves down and starts on rank 7.',
      'In `move`, run every check before changing anything: a piece on the from-square, the current player\'s color, and `piece.targets(board, from).contains(to)`. Then remove the piece, place it (or a new `Queen` on the last rank) on the target, and flip the turn.',
    ],
    solutionNotes:
      'Each piece answers one question, which squares its rule reaches, and `Game` decides whose turn it is. `DirectionalPiece` holds the walk that rooks, bishops, queens, kings and knights share, a [[template-method|Template Method]] whose steps and step limit are the hooks; only the pawn writes its own rule. Pieces never know their square: the board passes it in, which is what lets one pawn object stand on all eight pawn squares.',
    openFirst: 'chess/service/Game.java',
  }),
  problemPart('chess', 2, diagram, {
    requirement: 'Part 2: a player may never leave their own king in check, and the game must recognize check, checkmate and stalemate.',
    brief: `\`GameStatus\` is given: \`IN_PROGRESS\`, \`CHECK\`, \`CHECKMATE\` and \`STALEMATE\`, always for the side to move. Add to \`Game\`:

- \`GameStatus status()\`, worked out after every move and when a game starts from a position. A side is in check when an enemy piece's targets include its king's square. A side with no legal move is checkmated if it is in check, and stalemated if it is not.
- \`Optional<Color> winner()\`: the side that gave checkmate, and empty otherwise. Stalemate is a draw.
- \`legalMoves\` and \`move\` now leave out every move after which the mover's own king is in check: stepping onto an attacked square, moving a [[pin|pinned]] piece off its line, or ignoring a check.
- Once the status is \`CHECKMATE\` or \`STALEMATE\`, \`move\` throws \`IllegalMoveException\`.

The part 1 rules still hold, and the pieces stay as they are. Whether a move is safe depends on the whole board, so this rule belongs outside any one piece.`,
    hints: [
      "A king is in check when any enemy piece's targets include the king's square. That one test covers pawns too, because a pawn's diagonal target appears exactly when an enemy, here the king, stands there.",
      "To see whether a move is safe, play it on a copy of the board with `board.copy()`, then ask whether the mover's king is in check there. Keep the move only when it is not.",
      'After each move, ask two questions about the side to move: is it in check, and does any of its pieces have a legal move? The four answers give the four statuses. Store the status, and refuse moves once it is `CHECKMATE` or `STALEMATE`.',
    ],
    solutionNotes:
      'The pieces did not change. A new class, `Rules`, holds everything that needs the whole board: it filters each piece\'s targets by trying the move on a copy and looking at the king, and it turns "in check?" and "any legal move?" into a status. `Game` stores that status after every move, so `status()` and `winner()` are simple reads.',
    openFirst: 'chess/service/Game.java',
  }),
  problemPart('chess', 3, diagram, {
    requirement: 'Part 3: players can take back moves, one at a time, and the game keeps a record of every move in standard chess notation.',
    brief: `\`Command\` is given in \`chess.command\`, with \`execute()\` and \`undo()\`. Add to \`Game\`:

- \`void undo()\` takes back the last move: the piece returns, a captured piece comes back, a promoted queen turns back into the pawn, and the turn and the status are what they were. Undo works after checkmate too. With no move to take back, throw \`IllegalStateException\`.
- \`List<String> history()\`: every move so far in [[algebraic-notation|standard algebraic notation]], oldest first. Undo removes the last entry.

Make each move a \`MoveCommand\` in \`chess.command\` that implements \`Command\`, and keep the commands that ran, newest last. The notation rules:

- A piece's letter (\`K\`, \`Q\`, \`R\`, \`B\` or \`N\`) and then the target, such as \`Nf3\`. A pawn move is just the target, such as \`e4\`.
- An \`x\` before the target for a capture. A pawn capture starts with the pawn's file, such as \`exd5\`.
- \`=Q\` after a promotion, such as \`a8=Q\`, then \`+\` for check or \`#\` for checkmate at the very end.
- When another piece of the same kind and color could also move to the target, add the moving piece's file (\`Nbd2\`); if they share that file, its rank (\`R1a3\`); if both are shared, the whole square (\`Qh4e1\`).

Design checks make sure \`MoveCommand\` implements \`Command\` and that \`Game\` keeps commands. The earlier rules still hold.`,
    hints: [
      'A command has to remember everything it needs to reverse itself: the board, both squares, the piece that moved and the piece it captured. Read them from the board when you create the command, before `execute` changes anything.',
      'Undo a promotion by putting back the piece that moved, the pawn, not the queen that landed. Then put the captured piece back on the target, or empty the target if nothing was captured.',
      'Write the notation in two halves. Before the move, find the rivals: other pieces of the same kind whose legal moves include the target. After the move you know the capture, the promotion and the new status, which gives `+` or `#`. Store the text beside its command.',
    ],
    solutionNotes:
      'Every move is a `MoveCommand` that reads the board when it is made, so `undo` is one pop and one call, promotions included. `Game` stores each command beside its notation, written once when the move happens, because the rivals and the `+` depend on the position at that moment. `MoveNotation` turns a command, its rivals and the new status into text, which keeps the formatting rules out of `Game`.',
    openFirst: 'chess/service/Game.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'chess',
  number: 20,
  title: 'Chess',
  tier: 2,
  flagship: false,
  styles: ['OOD', 'MC'],
  minutes: 90,
  prompt: 'Design a game of chess for two players at one board. The game should know which moves are legal and when the game is over.',
  askTheInterviewer: [
    {
      q: 'Which rules are in scope: castling, en passant, promotion?',
      answer: 'Ordinary moves and captures for all six pieces, check, checkmate and stalemate. Leave out castling and en passant. A pawn that reaches the last rank always becomes a queen.',
      importance: 'mustAsk',
      why: 'This fixes the size of the round. Castling and en passant depend on earlier moves, so ruling them out keeps part 1 to each piece\'s own rule.',
    },
    {
      q: 'Must the game stop a player from leaving their own king in check?',
      answer: 'Yes, from part 2 on. A move that leaves your own king attacked is illegal, and the game must spot checkmate and stalemate.',
      importance: 'mustAsk',
      why: 'It is the hardest rule in the round, and it needs the whole board. That decides where the check logic lives: outside any single piece.',
    },
    {
      q: 'Can players take back moves?',
      answer: 'Yes, in part 3: undo the last move as many times as they like, and keep a written record of the game in standard notation.',
      importance: 'mustAsk',
      why: 'Undo means every move must be reversible, captured piece included. That points to the [[command-pattern|Command pattern]] and a history stack.',
    },
    {
      q: 'How do moves arrive: from a screen, or as text?',
      answer: 'As squares written as text, such as e2 to e4. Your code ends at a call like move("e2", "e4").',
      importance: 'mustAsk',
      why: 'It fixes the public methods. Squares arrive as strings and become `Position` [[value-object|value objects]] at the edge, so a bad square fails at once.',
    },
    {
      q: 'Will tests start only from the standard position?',
      answer: 'No. Tests will set up any position, as long as each side has exactly one king.',
      importance: 'useful',
      why: 'Custom positions make tests short and exact. The constructor must then check the kings, and copy the board it is given.',
    },
    {
      q: 'What should happen on an illegal move?',
      answer: 'Refuse it with a clear message, and change nothing.',
      importance: 'useful',
      why: 'It calls for a domain exception, `IllegalMoveException`, thrown before the board or the turn changes.',
    },
    {
      q: 'Is it always two people, or is there a computer player?',
      answer: 'Two people for now. A computer player may come later.',
      importance: 'useful',
      why: 'A computer player would be a [[strategy-pattern|strategy]] that picks moves through the game\'s public methods. It can wait, but nothing in the design should block it.',
    },
    {
      q: 'Are there draws besides stalemate, such as repetition or the fifty-move rule?',
      answer: 'No. Stalemate is the only draw this round.',
      importance: 'useful',
      why: 'Repetition rules need a history of whole positions. Leaving them out keeps the history to the moves themselves.',
    },
    {
      q: 'Will several games run at the same time?',
      answer: 'A server may host many games, but each game is played by two people taking turns.',
      importance: 'useful',
      why: 'Games share nothing, so each `Game` can stay single-threaded inside. The server only needs to deliver one game\'s moves one at a time.',
    },
    {
      q: 'Is there a chess clock?',
      answer: 'No clocks this round.',
      importance: 'useful',
      why: 'A clock would add time and probably a timer thread. Ruling it out keeps the round about moves and rules.',
    },
    {
      q: 'What should the pieces look like on screen?',
      answer: 'Anything you like. Drawing the board is not part of the round.',
      importance: 'irrelevant',
      why: 'Presentation does not change the model. The board\'s text rows are enough for tests and the demo.',
    },
    {
      q: 'Which rating system do the players use?',
      answer: 'Ratings belong to another system.',
      importance: 'irrelevant',
      why: 'No class in the game changes because of ratings. They would live in a player service outside it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Move each of the six pieces by its own rule, with captures, and turn a pawn that reaches the last rank into a queen.',
        'Take turns, and refuse a move from the wrong player, from an empty square or to a square the piece cannot reach.',
        "Refuse every move that leaves the mover's own king in check, and report check, checkmate and stalemate.",
        'Take back moves one at a time, all the way to the start, captures and promotions included.',
        'Keep a record of the game in standard algebraic notation.',
      ],
      nonFunctional: [
        'Extensible: a new kind of piece is one new class, and no code switches on the piece type to move it.',
        'In-memory and single-threaded inside each game, which one caller drives at a time.',
        'Testable: any position can be set up from eight rows of text, and nothing depends on a clock or randomness.',
      ],
      outOfScope: [
        'Castling and en passant, and promoting to anything but a queen.',
        'Draws other than stalemate: threefold repetition, the fifty-move rule and agreed draws.',
        'Clocks, ratings, a computer opponent and drawing the board on screen.',
      ],
    },
    useCases: [
      'A player asks where the knight on b1 can go, and the game answers a3 and c3.',
      'A player moves a pawn from e2 to e4, and the turn passes to black.',
      'A player tries to move a pinned bishop and is refused with a reason.',
      'A queen move gives checkmate, and the game names the winner and refuses further moves.',
      'A player takes back the last move, and the score sheet loses its last entry.',
    ],
    api: [
      {
        signature: 'Game(Board board, Color toMove)',
        description: 'Starts a game from any position with one king of each color, and copies the board. new Game() starts from the standard position. Throws IllegalArgumentException for a missing or extra king.',
      },
      {
        signature: 'Set<String> legalMoves(String square)',
        description: 'The squares the piece on that square may move to without exposing its own king; empty for an empty square.',
      },
      {
        signature: 'void move(String from, String to)',
        description: 'Plays the current player\'s move as a command and works out the new status. Throws IllegalMoveException for an illegal move or a finished game.',
      },
      {
        signature: 'GameStatus status()',
        description: 'IN_PROGRESS, CHECK, CHECKMATE or STALEMATE for the side to move. winner() names the side that gave checkmate.',
      },
      {
        signature: 'void undo()',
        description: 'Takes back the last move, captures and promotions included. Throws IllegalStateException when no move is left.',
      },
      {
        signature: 'List<String> history()',
        description: 'Every move so far in standard algebraic notation, such as e4, Nf3, exd5 and Qxf7#.',
      },
      {
        signature: 'Set<Position> targets(Board board, Position from)',
        description: "Piece's one abstract method: the squares its own rule reaches from a square, ignoring check.",
      },
    ],
    entities: [
      { name: 'Game', why: 'The service a player calls: whose turn it is, the status, and the history of commands.' },
      { name: 'Board', why: 'The 64 squares and the piece on each, plus the eight-row text format for setting up positions.' },
      { name: 'Position', why: 'A square such as e4, as an immutable record. Every piece is handed one.' },
      { name: 'Piece', why: 'A color, a kind and one abstract method, targets. It never knows its own square.' },
      { name: 'DirectionalPiece', why: 'The walk that rooks, bishops, queens, kings and knights share, as a template method.' },
      { name: 'Pawn', why: 'The one piece with a rule of its own: forward onto empty squares, diagonally only to capture.' },
      { name: 'Rules', why: 'Everything that needs the whole board: check, legal moves and the status.' },
      { name: 'GameStatus', why: 'The four ways a game can stand for the side to move.' },
      { name: 'MoveCommand', why: 'One move as an object that can be executed and undone, capture and promotion included.' },
      { name: 'MoveNotation', why: 'Turns a command, its rivals and the new status into text such as Nbd2 or Qxf7#.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Template Method',
        why: '`DirectionalPiece.targets` is the fixed walk: repeat each step until the edge, a piece or the step limit. `steps()` and `maxSteps()` are the [[hook-method|hooks]], so `Rook` names four straight steps and `Knight` names eight jumps with a limit of one, and none of them writes the walk again.',
      },
      {
        pattern: 'Command',
        why: 'Each move is a `MoveCommand` that remembers the moved piece, the captured piece and whether it promoted, so `undo` is one pop and one call. The same objects feed the notation its capture and promotion facts.',
      },
      {
        pattern: 'Flyweight',
        why: 'Pieces carry only [[intrinsic-state|intrinsic state]], their color and kind; the square is [[extrinsic-state|extrinsic state]] that the board passes into `targets`. `Board.parse` shares one object per letter, so the standard set uses 12 piece objects for 32 pieces, and the design checks keep pieces immutable so that sharing stays safe.',
      },
      {
        pattern: 'Value Object',
        why: '`Position` is an immutable [[record]] that validates itself, so a square such as i9 fails at the edge, and positions work as map keys.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'A server hosts many games, and every test needs a fresh one. Nothing in chess says there is only one board.',
      },
      {
        pattern: 'State',
        why: '`GameStatus` is worked out from the position after each move, and only one guard in `move` behaves differently by status. A State class for each status would spread one `if` across four classes.',
      },
      {
        pattern: 'Strategy',
        why: 'The rules of chess do not vary at run time in these parts. A computer player is the natural strategy, and the extension adds one without touching `Game`.',
      },
      {
        pattern: 'Memento',
        why: 'Undo could store a snapshot of the whole board before each move. A command stores only what changed, and it also hands the notation what it needs.',
      },
    ],
    sequence: moveSequence,
    solution,
    solutionNotes: {
      'chess/service/Game.java:24': 'The history is a stack of played moves, newest last: undo pops one, and history() reads them oldest first.',
      'chess/service/Game.java:68': "Legal means the piece's own rule allows the move and the mover's king is safe afterward. Both questions go to Rules.",
      'chess/service/Game.java:71': 'Rivals are found before the move. Afterward the target holds a piece of their own color, and no rival could move there.',
      'chess/service/Game.java:72': 'The command reads the board as it is now, the moved piece and anything on the target, so it can reverse itself later.',
      'chess/service/Game.java:76': 'The notation is written once, when the move happens, because the + or # depends on the position at that moment.',
      'chess/service/Game.java:84': 'Undo is one pop and one call. The status is worked out again rather than restored, so it always matches the board.',
      'chess/service/Rules.java:33': "A king is in check when an enemy piece's targets include its square. Pawns need no special case: a pawn's diagonal target appears exactly when an enemy stands there.",
      'chess/service/Rules.java:43': 'No legal move ends the game; whether the side is in check decides between checkmate and stalemate.',
      'chess/service/Rules.java:60': 'Each candidate move is tried on a copy of the board, so asking for legal moves never changes the real game.',
      'chess/model/DirectionalPiece.java:20': 'The template method is final, so no subclass can change the walk. Subclasses fill in steps() and maxSteps().',
      'chess/model/DirectionalPiece.java:41': 'The walk stops at the first piece in the way, and includes its square only when it holds an enemy.',
      'chess/model/Board.java:36': 'Flyweight: pieces know no square, so parse creates one object per letter and puts it on every square with that letter.',
      'chess/command/MoveCommand.java:29': 'The captured piece is read when the command is made, before execute removes it, so undo can put it back.',
      'chess/command/MoveCommand.java:43': 'Undo puts back the piece that moved, the pawn, so a promotion is reversed without any special case.',
      'chess/service/MoveNotation.java:41': 'Notation adds only what tells the piece apart: the file when no rival shares it, else the rank, else the whole square.',
    },
    demoOutput: demoOutput('chess-p3'),
    concurrency: `**What would be shared.** Nothing in these parts: one \`Game\` holds one board, and two players take turns through it. A server that hosts many games would share only its map of games, while each game's board, turn, status and history belong to that game alone.

**How to guard it if two requests arrived at once.** Two moves for one game, such as a double click that sends e2-e4 twice, must not interleave: each \`move\` is a [[check-then-act]] (is it legal? then play it), and the second request must see the first one's result. Give each game one lock and take it in \`move\`, \`undo\` and the queries, or put each game's requests on a single-threaded queue. Different games never touch each other's state, so they need no shared lock.

**Why not finer locks.** A move reads the whole board to test for check, so a lock per square would have to take all 64 in a fixed [[lock-ordering|order]] for every move. One lock per game is simple and almost never contended, because the two players take turns.`,
    edgeCases: [
      'A pawn with a piece right in front of it cannot move forward, and cannot jump two squares over a piece.',
      'A pinned piece may move only along the line of the pin, and a pinned bishop on a file may not move at all.',
      "In double check only the king may move, and a knight's check cannot be blocked.",
      'A king may not step onto an empty square that a pawn attacks, even though the pawn could not move there.',
      'A pawn that captures onto the last rank also becomes a queen, and undo turns it back into the pawn.',
      'A starting position may already be checkmate or stalemate, and the status says so at once.',
      'Squares such as i9 fail fast with IllegalArgumentException, and so does a position without exactly one king of each color.',
    ],
    testsExplained: [
      {
        test: 'a pinned piece may not leave the line to its king',
        proves: 'Legal moves come from Rules, which tries each move on a copy of the board. A rule inside the bishop alone would let it move and expose its king.',
      },
      {
        test: 'a king may not step onto a square a pawn attacks, even an empty one',
        proves: 'Check is tested with the king already moved, so a pawn\'s diagonal attack counts on a square that was empty.',
      },
      {
        test: "fool's mate ends the game in checkmate, and black wins",
        proves: 'The status is worked out after every move: in check with no legal move is checkmate, and winner() names the side that gave it.',
      },
      {
        test: 'undoing a promotion brings the pawn back',
        proves: 'The command remembers the piece that moved, so undo restores the pawn, not the queen that landed.',
      },
      {
        test: 'undoing every move brings back the starting position',
        proves: 'Seven undos reverse seven commands exactly, captures included, and the history and the status return to the start.',
      },
      {
        test: "when two knights can reach the same square, the moving knight's file is added",
        proves: 'Rivals are found before the move, from the legal moves of the other pieces of the same kind.',
      },
      {
        test: 'the history lists every move in algebraic notation',
        proves: 'Piece letters, captures and the checkmate sign all come out right over a whole short game.',
      },
      {
        test: 'pieces keep only final fields, so one piece object can stand on many squares',
        proves: "An ArchUnit rule keeps pieces immutable, which the board's shared piece objects rely on.",
      },
      {
        test: 'Game keeps its history as commands it can undo',
        proves: 'An ArchUnit rule shows that Game depends on the Command interface, so undo goes through commands rather than board snapshots.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if players can redo a move they took back?',
        change:
          'Keep a second stack. `undo` moves the played command onto it, `redo` pops it and calls `execute` again, notation and all, and any new move clears it, because the old future no longer follows from the board. This is the payoff of the [[command-pattern|Command pattern]]: no snapshot is needed, since each command already knows how to do and undo itself.',
        before: pickFiles(solution, ['chess/service/Game.java']),
        after: unitFiles(`${EXT}/ext-redo`, { only: ['Game.java'] }),
      },
      {
        whatIf: 'What if a computer plays one side?',
        change:
          'A computer player is a [[strategy-pattern|strategy]]: `MoveChooser` has one method that picks a move, and `GreedyChooser` takes the most valuable piece it can capture, or else the first legal move from a1 to h8. It works only through the public methods `currentTurn`, `pieceAt` and `legalMoves`, so `Game` does not change at all. A stronger player is another class, and the fixed tie-break keeps every choice repeatable in tests.',
        before: pickFiles(solution, ['chess/Main.java']),
        after: unitFiles(`${EXT}/ext-computer-player`, { only: ['MoveChooser.java', 'GreedyChooser.java', 'Move.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: "a piece's targets, with s the squares it reaches (27 at most)", time: 'O(s)', space: 'O(s)' },
      { operation: 'isInCheck, with p pieces on the other side', time: 'O(p · s): every enemy piece lists its targets', space: 'O(s)' },
      { operation: 'legalMoves for one piece', time: 'O(s · (64 + p · s)): each target is tried on a copied board and tested for check', space: 'O(64) for the trial board' },
      { operation: 'status after a move', time: 'O(p · s · (64 + p · s)) at worst, stopping at the first legal move found', space: 'O(64)' },
      { operation: 'undo', time: 'O(1) to reverse the command, plus the status as above', space: 'O(1)' },
    ],
    mistakes: [
      'Storing each piece\'s square inside the piece. The board and the piece then disagree after a capture or an undo, and one piece object can no longer stand on two squares.',
      'Putting the check rule inside `King` or inside each piece. Whether a move is legal depends on the whole board, so it belongs in a class that sees the whole board.',
      'One big `switch` on the piece type in `Game`. Every new piece edits the switch, while a `targets` method per piece keeps each rule in its own class.',
      'Undo that replays every move from the start, or that forgets the captured piece. A command that stores the moved and captured pieces reverses itself in constant time.',
      'A `hasMoved` flag on the pawn for its double step. The starting rank says the same thing and keeps pieces immutable.',
      'Testing a move by playing it on the real board and forgetting to take it back when it turns out to be illegal. Try it on a copy, or undo it every time.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          "Every piece moves by its rule, with an abstract `Piece` and one subclass per kind.",
          'Illegal moves fail with a named exception and change nothing.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'The shared sliding walk lives in one place, check is tested across the whole board, and pins and checkmate work.',
          'Undo uses one command per move that reverses captures and promotions.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Keeps pieces immutable and unaware of their square, and explains why that makes sharing, copying and undo cheap.',
          'Sees that castling\'s "has it moved?" belongs to the history rather than the piece, and sizes the cost of finding check.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you add castling?',
      a: 'Castling needs two facts the pieces do not hold: whether the king and that rook have ever moved, and whether the squares the king crosses are attacked. The history answers the first, since any command that started from e1 or h1 means a piece moved, so the pieces stay immutable. `Rules` adds the two-square king move when both hold, and a castling command moves the king and the rook together, so one undo reverses both.',
    },
    {
      q: 'Two moves for the same game reach the server at the same moment. What happens?',
      a: "Each `Game` is single-threaded, so the server must run one game's requests one at a time, with a lock or a queue per game. Inside that lock, the turn check refuses the second move if it is not that player's turn, so the board stays consistent. Different games share nothing, so they still run in parallel.",
    },
    {
      q: 'How would you add a computer opponent?',
      a: 'Make it a strategy: a `MoveChooser` interface with one method that picks a move through the game\'s public methods, and one class per playing style. `Game` does not change, and a fixed tie-break order or a seeded `Random` keeps the choices repeatable in tests.',
    },
    {
      q: 'Why not let each piece decide whether its move leaves the king in check?',
      a: 'A piece knows only its own movement rule. Whether a move is safe depends on every enemy piece and on what blocks them, so the question needs the whole board, and `Rules` is the one class that sees it.',
    },
    {
      q: 'How would you add en passant?',
      a: 'En passant depends on the last move only: a pawn that just moved two squares can be captured as if it had moved one. `Rules` reads the last command to add that target. The capture removes a pawn from a different square than the target, so it needs its own command class, or a field for the captured square.',
    },
    {
      q: 'Undo keeps commands. Why not snapshots of the whole board?',
      a: 'A snapshot works and is simple, the [[memento-pattern|Memento pattern]], but it copies 64 squares per move and says nothing about what changed. A command stores only the change, and the same object gives the notation its capture and promotion facts.',
    },
    {
      q: 'How would you save a game and load it later?',
      a: 'Save the history in standard notation, which the game already writes. Loading replays each move through `move`, so every rule is checked again and a damaged file fails on the bad move.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Every piece moves by its rule, illegal moves change nothing, and check, checkmate and stalemate come out right, pins included.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'responsibilities', item: 'Pieces know their movement, `Rules` knows check, and `Game` knows turns and history.', weight: 15, lessonId: 'responsibilities' },
    { area: 'patterns', item: 'One `MoveCommand` per move makes undo a single call, captures and promotions included.', weight: 10, lessonId: 'command' },
    { area: 'extensibility', item: 'The shared walk sits in one template method, so a new piece is one class that names its steps, and nothing switches on the piece type.', weight: 10, lessonId: 'template-method' },
    { area: 'encapsulation', item: 'Pieces are immutable and know no square; `Game` copies the board it is given and keeps its fields private.', weight: 10, lessonId: 'immutability-records' },
    { area: 'validation', item: 'Bad squares, missing kings and illegal moves fail fast with named exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'naming', item: 'Names such as `targets`, `legalMoves`, `statusFor` and `MoveNotation` say exactly what each part does.', weight: 5, lessonId: 'naming' },
    { area: 'tests', item: 'Tests set up positions from text rows and cover pins, double check, mates and every undo case, and `Main` shows each part.', weight: 10, lessonId: 'testing-design' },
    { area: 'time', item: 'All six pieces work before check is attempted, and the code compiles after each part.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
