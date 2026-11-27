import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'spreadsheet-with-formulas';
const EXT = `problems/${ID}`;

/** The spreadsheet's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'sheet',
      name: 'Spreadsheet',
      kind: 'class',
      x: 46,
      y: 2,
      fields: [
        { visibility: '-', name: 'cells', type: 'Map<String, Cell>', isFinal: true, since: 1 },
        { visibility: '-', name: 'values', type: 'Map<String, Long>', isFinal: true, since: 2 },
        { visibility: '-', name: 'graph', type: 'DependencyGraph', isFinal: true, since: 2 },
        { visibility: '-', name: 'listener', type: 'RecalcListener', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'set', params: 'cell: String, input: String', returns: 'void' },
        { visibility: '+', name: 'get', params: 'cell: String', returns: 'long' },
        { visibility: '+', name: 'contents', params: 'cell: String', returns: 'String' },
        { visibility: '-', name: 'recalculate', params: 'changed: String', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'graph',
      name: 'DependencyGraph',
      kind: 'class',
      x: 104,
      y: 2,
      fields: [
        { visibility: '-', name: 'reads', type: 'Map<String, Set<String>>', isFinal: true },
        { visibility: '-', name: 'readBy', type: 'Map<String, Set<String>>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'wouldCycle', params: 'cell, newReads', returns: 'boolean' },
        { visibility: '~', name: 'setReads', params: 'cell, newReads', returns: 'void' },
        { visibility: '~', name: 'recalculationOrder', params: 'changed', returns: 'List<String>' },
      ],
    },
    {
      id: 'listener',
      name: 'RecalcListener',
      kind: 'interface',
      x: 104,
      y: 26,
      fields: [],
      methods: [{ visibility: '+', name: 'evaluated', params: 'cell: String', returns: 'void', isAbstract: true }],
    },
    {
      id: 'parser',
      name: 'FormulaParser',
      kind: 'class',
      x: 2,
      y: 40,
      fields: [{ visibility: '-', name: 'TOKEN', type: 'Pattern', isStatic: true, isFinal: true }],
      methods: [
        { visibility: '+', name: 'parse', params: 'formula: String', returns: 'Expression', isStatic: true },
        { visibility: '-', name: 'operand', params: 'token, formula', returns: 'Expression', isStatic: true },
      ],
    },
    {
      id: 'cell',
      name: 'Cell',
      kind: 'record',
      x: 58,
      y: 40,
      fields: [
        { visibility: '-', name: 'contents', type: 'String', isFinal: true },
        { visibility: '-', name: 'expression', type: 'Expression', isFinal: true },
      ],
      methods: [{ visibility: '~', name: 'isFormula', params: '', returns: 'boolean', since: 2 }],
    },
    {
      id: 'expr',
      name: 'Expression',
      kind: 'interface',
      x: 58,
      y: 70,
      fields: [],
      methods: [
        { visibility: '+', name: 'evaluate', params: 'cellValues', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'references', params: '', returns: 'Set<String>', isAbstract: true },
      ],
    },
    {
      id: 'constant',
      name: 'Constant',
      kind: 'record',
      x: 14,
      y: 94,
      fields: [{ visibility: '-', name: 'value', type: 'long', isFinal: true }],
      methods: [],
    },
    {
      id: 'cellref',
      name: 'CellRef',
      kind: 'record',
      x: 48,
      y: 94,
      fields: [{ visibility: '-', name: 'cell', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'isCellName', params: 'text', returns: 'boolean', isStatic: true }],
    },
    {
      id: 'binary',
      name: 'BinaryOperation',
      kind: 'record',
      x: 96,
      y: 94,
      fields: [
        { visibility: '-', name: 'operator', type: 'Operator', isFinal: true },
        { visibility: '-', name: 'left', type: 'Expression', isFinal: true },
        { visibility: '-', name: 'right', type: 'Expression', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'evaluate', params: 'cellValues', returns: 'long' },
        { visibility: '+', name: 'references', params: '', returns: 'Set<String>' },
      ],
    },
    {
      id: 'operator',
      name: 'Operator',
      kind: 'enum',
      x: 96,
      y: 124,
      constants: ['PLUS', 'MINUS'],
      fields: [
        { visibility: '-', name: 'symbol', type: 'String', isFinal: true },
        { visibility: '-', name: 'arithmetic', type: 'LongBinaryOperator', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'apply', params: 'left, right', returns: 'long' },
        { visibility: '+', name: 'of', params: 'symbol', returns: 'Optional<Operator>', isStatic: true },
      ],
    },
  ],
  relations: [
    { id: 'r-cells', from: 'sheet', to: 'cell', kind: 'composition', label: 'cells', toMultiplicity: '0..*', field: 'cells' },
    { id: 'r-expression', from: 'cell', to: 'expr', kind: 'association', navigable: true, toMultiplicity: '1', field: 'expression' },
    { id: 'r-parses', from: 'sheet', to: 'parser', kind: 'dependency', label: 'parses with', fromSide: 'left', toSide: 'top' },
    { id: 'r-builds', from: 'parser', to: 'expr', kind: 'dependency', label: 'builds', fromSide: 'bottom', toSide: 'left' },
    { id: 'r-constant', from: 'constant', to: 'expr', kind: 'realization' },
    { id: 'r-cellref', from: 'cellref', to: 'expr', kind: 'realization' },
    { id: 'r-binary', from: 'binary', to: 'expr', kind: 'realization' },
    { id: 'r-operator', from: 'binary', to: 'operator', kind: 'association', navigable: true, toMultiplicity: '1', field: 'operator' },
    { id: 'r-graph', from: 'sheet', to: 'graph', kind: 'composition', label: 'graph', toMultiplicity: '1', field: 'graph' },
    { id: 'r-listener', from: 'sheet', to: 'listener', kind: 'association', navigable: true, label: 'listener', toMultiplicity: '1', field: 'listener' },
  ],
  stages: [
    {
      caption: 'Part 1: one class. The sheet maps each cell name to what was typed, and a missing cell reads as 0.',
      add: ['sheet'],
      focus: ['sheet'],
    },
    {
      caption: 'Part 2: formulas are parsed once into an Expression tree of leaves and branches, and each Cell keeps its text and its tree.',
      add: ['parser', 'cell', 'expr', 'constant', 'cellref', 'binary', 'operator', 'r-cells', 'r-expression', 'r-parses', 'r-builds', 'r-constant', 'r-cellref', 'r-binary', 'r-operator'],
      focus: ['expr', 'parser'],
    },
    {
      caption: 'Part 3: a DependencyGraph refuses loops and orders each recalculation, values are cached, and a RecalcListener hears every evaluation.',
      add: ['graph', 'listener', 'r-graph', 'r-listener'],
      focus: ['graph', 'sheet'],
    },
  ],
};

/** Changing one input, as the final solution runs it. */
const recalcSequence: SequenceSpec = {
  participants: [
    { id: 'user', label: 'user', kind: 'actor' },
    { id: 'sheet', label: 'sheet: Spreadsheet' },
    { id: 'graph', label: 'graph: DependencyGraph' },
    { id: 'b1', label: 'B1 tree: Expression' },
    { id: 'listener', label: 'listener: RecalcListener' },
  ],
  messages: [
    {
      from: 'user',
      to: 'sheet',
      label: 'set("A1", "100")',
      kind: 'sync',
      caption: 'B1 is =A1+A2, B2 is =A1+5, C1 is =B1+B2-A2, and D1 is =A2+1. The user changes A1, a plain number that reads no cells, so it cannot close a loop.',
    },
    {
      from: 'sheet',
      to: 'graph',
      label: 'recalculationOrder("A1")',
      kind: 'sync',
      caption: 'The sheet stores A1 and asks the graph what must be worked out again, and in what order.',
    },
    {
      from: 'graph',
      to: 'sheet',
      label: '[A1, B1, B2, C1]',
      kind: 'return',
      caption: 'The graph collects A1 and everything that reads it, directly or not, and sorts them so each comes after its inputs: C1 after both B1 and B2. D1 reads only A2, so it is left out.',
    },
    {
      from: 'sheet',
      to: 'b1',
      label: 'evaluate(this::get)',
      kind: 'sync',
      caption: "In that order, the sheet evaluates each cell's tree. B1's tree adds its two leaves, reading A1's new value from the cache.",
    },
    { from: 'b1', to: 'sheet', label: '120', kind: 'return', caption: 'The sheet stores 120 as B1\'s value. Reading cells inside an evaluation is a lookup, so no evaluation starts another.' },
    {
      from: 'sheet',
      to: 'listener',
      label: 'evaluated("B1")',
      kind: 'sync',
      caption: 'The listener hears each formula once: B1, then B2, then C1. That is how the tests prove nothing extra was evaluated.',
    },
    { from: 'sheet', to: 'user', label: '', kind: 'return', caption: 'set returns. Reading C1 now is one map lookup that evaluates nothing.' },
  ],
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: a grid of cells named like A1. Set a whole number in a cell, read it back, and clear it.',
    brief: `Build \`Spreadsheet\` in \`spreadsheet.sheet\`. The tests call:

- \`void set(String cell, String input)\` stores a whole number, such as "42" or "-7". An empty input clears the cell.
- \`long get(String cell)\` returns the cell's value, and an empty cell reads as 0.
- \`String contents(String cell)\` returns exactly what was set, or "" for an empty cell.

A cell name is capital letters for the column and a row number from 1, such as A1 or AB12; anything else, such as "a1", "1A" or "A0", throws \`IllegalArgumentException\`. Input that is not a whole number, such as "12.5", also throws \`IllegalArgumentException\` and leaves the cell as it was, and a null input throws \`NullPointerException\`.`,
    hints: [
      'A map from cell name to what was typed answers both `get` and `contents`, and a missing key is an empty cell.',
      'A regular expression such as `[A-Z]+[1-9][0-9]*` checks a cell name in one call, and `Long.parseLong` checks a number.',
      '`Long.parseLong` throws `NumberFormatException`, which is already an `IllegalArgumentException`: catch it only to give a clearer message, and run every check before you store anything.',
    ],
    solutionNotes:
      'A map from cell name to the text as typed is the whole model: `get` parses the text, `contents` returns it, and a missing key is an empty cell. Every input is checked before it is stored, so a refused edit leaves the cell as it was.',
    openFirst: 'spreadsheet/sheet/Spreadsheet.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: cells can now hold formulas such as =A1+B2, and a formula follows the cells it reads when they change.',
    brief: `\`Expression\` and \`FormulaException\` are given, and the part 1 rules still hold. The tests call:

- \`set(cell, input)\` with an input that starts with "=" stores a formula: whole numbers and cell names joined by + and -, read left to right, with spaces ignored. With A1 = 20 and B1 = 8, "=A1-B1+10" is 22. An empty cell counts as 0, and a formula may read other formulas.
- \`get\` returns a formula's value from the cells it reads now, so changing A1 changes every formula that uses it. \`contents\` returns the formula exactly as typed.
- \`FormulaParser.parse(String formula)\` turns a formula into an \`Expression\` tree. \`evaluate(cellValues)\` works out its value, reading cells through the function it is given, and \`references()\` lists the cells it names: for "=A1+B2-A1+3", A1 and B2.
- A formula that cannot be read throws \`FormulaException\` and leaves the cell as it was: "=", "=A1+", "=+A1", "=A1 B1", "=a1", "=A1*B1" and so on. There is no unary minus, so "=-5" is refused too.

For this part, you may assume that no formula reads itself, directly or through other cells; part 3 deals with loops. A design check makes sure the formula package never uses the sheet: an expression reads cells only through the function passed to \`evaluate\`.`,
    hints: [
      'Parse each formula once, when it is set, into a small tree: a leaf for a number, a leaf for a cell name, and a branch for "left operator right". Keep the typed text beside the tree for `contents`.',
      'Split the text after "=" into tokens with one regular expression for a name, a number or an operator, then check that values and operators take turns: an odd number of tokens, with operators at the odd positions.',
      'Build the tree left to right: start with the first value, and for each operator, make the tree so far the left child of a new branch. Evaluate with `cell -> get(cell)`, so a formula that reads another formula works by recursion.',
    ],
    solutionNotes:
      '`FormulaParser` turns the text into a tree of records: `Constant` and `CellRef` are leaves, and `BinaryOperation` joins a left and a right expression with an `Operator` enum that carries its own arithmetic. That is the [[interpreter-pattern|Interpreter pattern]], and the tree is a [[composite-pattern|Composite]], since `evaluate` and `references` recurse through it. The sheet keeps each cell\'s text and tree, and `get` evaluates the tree, reading other cells through itself.',
    openFirst: 'spreadsheet/formula/FormulaParser.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: refuse any edit that would make a cell depend on itself, and recompute only the formulas that depend on a change.',
    brief: `\`RecalcListener\` and \`CycleException\` are given. Add a constructor \`Spreadsheet(RecalcListener listener)\`: the listener hears the name of each formula cell the sheet evaluates, and the old constructor keeps working without one.

- A formula that would make a cell read itself, directly or through other cells, throws \`CycleException\` and changes nothing. With A1 = "=B1+1" and B1 = "=C1+1", setting C1 to "=A1+1" is refused.
- Values are worked out when cells change, not when they are read: \`get\` evaluates nothing.
- When a cell changes, every formula that depends on it, directly or through other formulas, is evaluated exactly once, after every cell it reads, and nothing else is evaluated. With B1 and C1 reading A1 and D1 reading both, changing A1 evaluates B1 and C1 in either order, then D1 once.
- Setting a formula evaluates it once, then the formulas that depend on it. Setting a number or clearing a cell evaluates only its dependents.
- A formula may read a cell that is still empty, and it is evaluated again once that cell is set.

The part 2 rules still hold. The tests count evaluations through the listener.`,
    hints: [
      'Keep two maps beside the cells: for each formula, the cells it reads, and for each cell, the formulas that read it. `references()` gives you the first; keep the second in step on every `set`.',
      'A loop exists if, starting from the cells the new formula reads and following "reads" edges, you can reach the cell being set. Check that before you change anything.',
      'To recalculate, collect the changed cell and everything that depends on it, count for each one how many of its inputs are in that set, and evaluate cells as their count drops to zero. Store each value in a map, so `get` is one lookup.',
    ],
    solutionNotes:
      'A `DependencyGraph` keeps both directions: the cells each formula reads, and the formulas that read each cell. Before an edit, a [[depth-first-search|depth-first walk]] along the reads looks for a path back to the edited cell; after it, the graph collects the cell and its dependents and orders them with Kahn\'s algorithm, a [[topological-sort|topological sort]], so each formula is evaluated once, after its inputs. Values are cached, so `get` is a lookup, and a refused edit never touches the graph.',
    openFirst: 'spreadsheet/sheet/Spreadsheet.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 39,
  title: 'Spreadsheet with formulas',
  tier: 3,
  flagship: false,
  styles: ['CD', 'PM'],
  minutes: 60,
  prompt: 'Design the core of a spreadsheet. Users type values and formulas into cells, and every formula stays up to date.',
  askTheInterviewer: [
    {
      q: 'What can a cell hold: numbers, text, formulas?',
      answer: 'Whole numbers for now, and formulas later. No text.',
      importance: 'mustAsk',
      why: 'It fixes the value type as `long` and keeps the parser to numbers and cell names.',
    },
    {
      q: 'What can a formula contain?',
      answer: 'Cell names and whole numbers joined by + and -, such as =A1+B2-3. No brackets or functions yet.',
      importance: 'mustAsk',
      why: 'It defines the grammar the interpreter must parse. Precedence and brackets would call for a recursive parser.',
    },
    {
      q: 'What should happen when formulas refer to each other in a loop?',
      answer: 'The edit that would close the loop is refused, and the sheet stays as it was.',
      importance: 'mustAsk',
      why: 'It puts the loop check before any change, so the dependency graph is checked first and updated second.',
    },
    {
      q: 'How large can a sheet get, and how often do cells change?',
      answer: 'Thousands of cells, and edits arrive one at a time as the user types.',
      importance: 'mustAsk',
      why: 'Recomputing every formula on each edit would be too slow, which leads to recomputing only what depends on the changed cell.',
    },
    {
      q: 'What does an empty cell count as in a formula?',
      answer: '0.',
      importance: 'useful',
      why: 'Formulas may read cells that are still empty, so the graph must track reads of cells that do not exist yet.',
    },
    {
      q: 'Must reading a cell be fast?',
      answer: 'Yes. Reads happen far more often than edits.',
      importance: 'useful',
      why: 'It favors working values out when a cell changes and caching them, so a read is one lookup.',
    },
    {
      q: 'Do we show the formula as it was typed?',
      answer: 'Yes. The editing bar shows exactly what was entered.',
      importance: 'useful',
      why: 'The sheet keeps the original text beside the parsed tree.',
    },
    {
      q: 'How are cells named?',
      answer: 'Capital letters for the column and a row number from 1, such as A1 or AB12.',
      importance: 'useful',
      why: 'It gives one validation rule for cell names, shared by the sheet and the parser.',
    },
    {
      q: 'Will several people edit the same sheet at once?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'It keeps locks out of the parts, and the walkthrough still says what would be shared.',
    },
    {
      q: 'Do we need undo?',
      answer: 'Not now.',
      importance: 'useful',
      why: 'Undo would add a history of edits, the Command or Memento pattern, which is a separate concern.',
    },
    {
      q: 'Which font should the cells use?',
      answer: 'Any.',
      importance: 'irrelevant',
      why: 'Drawing the grid is not part of the model.',
    },
    {
      q: 'Should it open files saved by other spreadsheet programs?',
      answer: 'No.',
      importance: 'irrelevant',
      why: 'File formats belong to an import step outside the model and its recalculation.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Store whole numbers and formulas in cells named like A1, and read back both values and the text as typed.',
        'Parse formulas of numbers and cell names joined by + and -, with empty cells counting as 0.',
        'Refuse any edit that would make a cell depend on itself, leaving the sheet unchanged.',
        'After an edit, evaluate each formula that depends on the changed cell exactly once, after its inputs, and nothing else.',
      ],
      nonFunctional: [
        'Fast reads: get is a lookup and never evaluates.',
        'Extensible formulas: a new operator or function is a new node or enum constant, and the sheet does not change.',
        'In-memory and single-user, with the formula code independent of the sheet so it can be tested alone.',
      ],
      outOfScope: [
        'Text cells, functions such as SUM, and brackets.',
        'Undo, saving files and several editors at once.',
        'Formatting and drawing the grid.',
      ],
    },
    useCases: [
      'A user types a number into A1 and sees it in the cell.',
      'A user types =A1+A2 into B1 and sees the sum.',
      'A user changes A1, and every total that uses it updates at once while unrelated totals are left alone.',
      'A user types a formula that would loop back to its own cell and sees an error, with the sheet unchanged.',
    ],
    api: [
      {
        signature: 'void set(String cell, String input)',
        description: 'Stores a number or a formula, or clears the cell, then recalculates its dependents. Throws IllegalArgumentException for a bad name or number, FormulaException for a formula it cannot read, and CycleException for a loop.',
      },
      {
        signature: 'long get(String cell)',
        description: 'The latest value; an empty cell reads as 0. It never evaluates anything.',
      },
      {
        signature: 'String contents(String cell)',
        description: 'Exactly what was typed, or an empty string.',
      },
      {
        signature: 'static Expression parse(String formula)',
        description: 'FormulaParser: turns "=A1+B2-3" into an expression tree, or throws FormulaException.',
      },
      {
        signature: 'long evaluate(ToLongFunction<String> cellValues)',
        description: 'Expression: the value, reading any cell through the function given.',
      },
      {
        signature: 'Set<String> references()',
        description: 'Expression: the cells this expression names, which the dependency graph is built from.',
      },
      {
        signature: 'void evaluated(String cell)',
        description: 'RecalcListener: hears each formula the sheet evaluates, in order.',
      },
    ],
    entities: [
      { name: 'Spreadsheet', why: 'The class users call: it stores cells, caches values and runs each recalculation.' },
      { name: 'Cell', why: 'What one cell holds: the text as typed and the tree parsed from it once.' },
      { name: 'DependencyGraph', why: 'Which cells each formula reads and which formulas read each cell; it refuses loops and orders recalculation.' },
      { name: 'RecalcListener', why: 'Hears every evaluation, so tests and demos can see exactly what was recomputed.' },
      { name: 'FormulaParser', why: 'Turns formula text into an expression tree, once per edit.' },
      { name: 'Expression', why: 'The interpreter\'s interface: every node can evaluate itself and list the cells it reads.' },
      { name: 'Constant', why: 'A leaf for a number in a formula.' },
      { name: 'CellRef', why: 'A leaf for a cell name, which also owns the rule for valid names.' },
      { name: 'BinaryOperation', why: 'A branch joining two expressions with an operator.' },
      { name: 'Operator', why: 'An enum of + and -, each carrying its own arithmetic.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Interpreter',
        why: 'Each formula is parsed once into a tree of `Expression` objects, and the tree evaluates itself: `Constant` and `CellRef` are the terminal expressions and `BinaryOperation` the nonterminal one. A new operator is one more `Operator` constant and one more rule in the parser, and evaluation does not change.',
      },
      {
        pattern: 'Composite',
        why: '`BinaryOperation` holds two child expressions, which may be branches themselves, and `evaluate` and `references` recurse through the tree without asking what kind of node they meet.',
      },
      {
        pattern: 'Observer',
        why: '`RecalcListener` lets tests and the demo watch every evaluation without the sheet knowing who listens, which is how the tests prove that recalculation is incremental.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Visitor',
        why: 'The tree has two operations, `evaluate` and `references`, written into each node. With more operations, such as printing a formula or simplifying it, a [[visitor-pattern|Visitor]] would keep them out of the node classes; with two, methods on the nodes are simpler.',
      },
      {
        pattern: 'Singleton',
        why: 'An app may open one sheet, but each test needs a fresh sheet with its own listener, so sheets are created and passed in.',
      },
      {
        pattern: 'Memento',
        why: 'A refused edit could be undone by restoring a snapshot, but checking the graph before changing anything means there is nothing to undo.',
      },
    ],
    sequence: recalcSequence,
    solution,
    solutionNotes: {
      'spreadsheet/sheet/Spreadsheet.java:19': 'Values are cached here, so get is one lookup; they change only during a recalculation.',
      'spreadsheet/sheet/Spreadsheet.java:36': 'The input is parsed before anything else, so a formula that cannot be read changes nothing.',
      'spreadsheet/sheet/Spreadsheet.java:38': 'The loop check runs on the graph as it is, before the edit, so a refused formula leaves the old reads and values in place.',
      'spreadsheet/sheet/Spreadsheet.java:65': 'One pass in dependency order: when a formula is evaluated, every input it reads already has its new value.',
      'spreadsheet/sheet/Spreadsheet.java:71': 'evaluate reads other cells through get, which only looks up cached values, so no evaluation ever starts another.',
      'spreadsheet/sheet/DependencyGraph.java:25': 'Reaching the edited cell from the cells the new formula reads means the edit would close a loop.',
      'spreadsheet/sheet/DependencyGraph.java:63': "Each affected cell waits for as many of its inputs as are affected too: Kahn's algorithm counts them down.",
      'spreadsheet/sheet/DependencyGraph.java:74': 'A formula becomes ready only when its last affected input is done, so a cell reached by two paths is evaluated once.',
      'spreadsheet/formula/FormulaParser.java:32': 'Each operator makes the tree built so far its left child, which gives the left-to-right order of + and -.',
      'spreadsheet/formula/BinaryOperation.java:19': 'The Composite at work: a branch evaluates by evaluating its children, whatever they are.',
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What would be shared.** Nothing in this round, because one user edits at a time. With several editors, the cells, the cached values and both maps of the dependency graph would be [[shared-mutable-state|shared mutable state]], and an edit is a long [[check-then-act]]: check for a loop, change the graph, then recalculate a chain of cells. Two edits that interleave could each pass the loop check and together close a loop, or a reader could see half a chain recalculated.

**How to guard it.** The simplest correct design is one lock for the whole sheet, held for the entire edit, from the loop check to the last evaluation. Reads take the same lock, or the read side of a [[read-write-lock|read-write lock]], so they never see a half-finished recalculation.

**Why that granularity.** Locking single cells does not work, because an edit touches every cell that depends on the changed one and those sets overlap from edit to edit. Collaborative spreadsheets usually put every edit through one ordered log instead, which is the [[single-writer|single writer]] idea.`,
    edgeCases: [
      'A formula that reads its own cell, such as A1 = =A1+1: CycleException.',
      'A loop through several cells, such as A1 to B1 to C1 and back: refused, and C1 keeps its old contents and value.',
      'A formula that reads an empty cell: that cell counts as 0, and the formula updates once the cell is set.',
      'Replacing a formula with one that reads other cells: the old reads are forgotten, so they no longer trigger it.',
      'Clearing a cell: its value becomes 0, and the formulas that read it are evaluated again.',
      'A malformed formula such as =A1+ or =A1*B1: FormulaException before any change.',
      'A cell reached by two paths, such as D1 = B1 + C1 where both read A1: evaluated once, after both.',
    ],
    testsExplained: [
      {
        test: 'a formula reached by two paths is evaluated once, after both',
        proves: 'The diamond: telling each dependent to recompute evaluates D1 twice, while a topological order evaluates it once, last.',
      },
      {
        test: 'changing a cell evaluates only the formulas that depend on it',
        proves: 'The listener shows that B2 is never evaluated when A1 changes: recalculation is incremental, not a full pass.',
      },
      {
        test: 'a loop through other cells is refused, and the sheet stays as it was',
        proves: 'The loop check follows the existing graph and runs before any change, so C1 keeps 7 and A1 keeps 9.',
      },
      {
        test: 'reading cells evaluates nothing',
        proves: 'Values are cached when cells change, so get is a lookup.',
      },
      {
        test: "a refused formula keeps the cell's old dependencies working",
        proves: 'A refused edit must not touch the graph: B1 still follows A1 afterwards.',
      },
      {
        test: 'a chain is evaluated in order, each formula once',
        proves: 'A chain of five formulas recalculates from its start to its end in one pass.',
      },
      {
        test: 'a parsed formula works with any source of cell values',
        proves: 'An expression reads cells only through the function it is given, so the interpreter can be tested without a sheet.',
      },
      {
        test: 'the formula package knows nothing about the sheet: formulas read cells through a function',
        proves: 'An ArchUnit rule keeps the interpreter independent of the sheet, so the two packages never depend on each other.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if formulas need multiplication and brackets, with * binding tighter than + and -?',
        change:
          'Add a `TIMES` constant to `Operator`, and rewrite `FormulaParser` as a [[recursive-descent-parser|recursive-descent parser]] with one method per grammar rule: a sum of products, where a product joins operands with * and an operand may be a bracketed sum. The tree nodes, the dependency graph and the sheet do not change, because a product is just another `BinaryOperation`.',
        before: pickFiles(solution, ['Operator.java', 'FormulaParser.java']),
        after: unitFiles(`${EXT}/ext-multiply`, { only: ['Operator.java', 'FormulaParser.java'] }),
      },
      {
        whatIf: 'What if a formula can add up a range of cells, such as =SUM(A1:B3)?',
        change:
          'Add one node, `SumRange`, whose `references()` lists every cell in the rectangle and whose `evaluate` adds them up, and teach the parser to read SUM(from:to). Because the dependency graph is built from `references()`, changing any cell in the range recalculates the sum, and a range that holds its own cell is a loop, with no change to the sheet at all.',
        before: pickFiles(solution, ['FormulaParser.java']),
        after: unitFiles(`${EXT}/ext-sum-range`, { only: ['SumRange.java', 'FormulaParser.java'] }),
      },
    ],
    complexity: [
      { operation: 'get a value', time: 'O(1)', space: 'O(1)' },
      { operation: 'parse a formula of t tokens', time: 'O(t)', space: 'O(t) for the tree' },
      { operation: 'check an edit for a loop, in a sheet of n cells and e reads', time: 'O(n + e) in the worst case, usually only the cells the formula can reach', space: 'O(n)' },
      { operation: 'recalculate a formulas affected by a change', time: 'O(a log a + e) plus one evaluation of each affected formula', space: 'O(a)' },
    ],
    mistakes: [
      'Evaluating formulas on every read. It is correct for part 2, but a long chain is re-evaluated every time anyone looks, and a loop overflows the stack.',
      'Telling each dependent to recompute, recursively. A cell reached by two paths is evaluated twice, and wide sheets repeat work many times over.',
      'Checking for a loop after changing the graph, and forgetting to undo the change when the check fails.',
      'Forgetting to remove the old reads when a formula is replaced, so cells it no longer reads still trigger it.',
      'Parsing the formula text again on every evaluation instead of once, into a tree, when the cell is set.',
      'Letting expression classes call the sheet directly. They can no longer be tested alone, and the two packages depend on each other.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Numbers and simple formulas work, with clear errors for bad cell names and malformed formulas.',
          'The formula is kept as typed beside its value.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Formulas are parsed once into an expression tree that evaluates itself, independent of the sheet.',
          'Loops are refused before any change, using the cells each formula reads.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Recalculates only the dependents of a change, once each, in topological order, and proves it with an evaluation count.',
          'Explains how precedence, brackets and range functions extend the interpreter without touching the sheet.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two people edit the same sheet at once. What could go wrong?',
      a: 'Two edits could each pass the loop check and together close a loop, or a reader could see half a recalculation. Hold one lock for the whole edit, from the loop check to the last evaluation, and let reads take the same lock or a read lock. Collaborative editors usually put every edit through one ordered log.',
    },
    {
      q: 'How would you add multiplication with the usual precedence?',
      a: 'Add a `TIMES` operator and give the parser one method per precedence level: a sum of products, where a product is a chain of operands joined by *. The tree, the graph and the sheet stay the same, as the first extension shows.',
    },
    {
      q: 'How would you add SUM(A1:A10)?',
      a: 'One more node, whose `references()` lists every cell in the range and whose `evaluate` adds them up. Since the graph is built from `references()`, recalculation and loop detection work at once.',
    },
    {
      q: 'Why cache values instead of evaluating on every read?',
      a: 'Reads are far more frequent than edits, and a chain of formulas would be re-evaluated on every read. Caching moves the work to the moment of change and limits it to the dependents.',
    },
    {
      q: 'How would you add undo?',
      a: 'Record each edit as a command holding the cell, the old input and the new input, and undo by setting the old input again. The same recalculation then repairs every dependent value.',
    },
    {
      q: 'How would you show which cells an edit will change, before the user commits it?',
      a: 'Walk the "read by" edges from the cell, the same walk the recalculation starts with, and highlight what it finds. Nothing is evaluated until the edit is made.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Numbers and formulas work, loops are refused with no change, and each dependent is evaluated once, after its inputs.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Formulas become an expression tree that evaluates itself, with branches that hold child expressions.', weight: 15, lessonId: 'specification-interpreter' },
    { area: 'responsibilities', item: 'The sheet stores cells, the graph tracks dependencies and orders recalculation, and the parser and nodes know only formulas.', weight: 15, lessonId: 'responsibilities' },
    { area: 'extensibility', item: 'A new operator or function is a new enum constant or node, and the sheet and graph do not change.', weight: 10, lessonId: 'ocp' },
    { area: 'validation', item: 'Bad cell names, numbers and formulas fail fast with named exceptions, before any change.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Tests count evaluations through a listener to prove that recalculation is incremental and ordered.', weight: 15, lessonId: 'testing-design' },
    { area: 'time', item: 'Evaluating on read gets part 2 working quickly, and caching with the graph arrives with part 3.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;
