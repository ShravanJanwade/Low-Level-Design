import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'text-editor-with-undo';
const EXT = `problems/${ID}`;

/** The editor's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'editor',
      name: 'Editor',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'buffer', type: 'GapBuffer', isFinal: true },
        { visibility: '-', name: 'undoStack', type: 'Deque<EditCommand>', isFinal: true },
        { visibility: '-', name: 'redoStack', type: 'Deque<EditCommand>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'insert', params: 'text: String', returns: 'void' },
        { visibility: '+', name: 'backspace', params: 'count: int', returns: 'void' },
        { visibility: '+', name: 'delete', params: 'count: int', returns: 'void' },
        { visibility: '+', name: 'moveTo', params: 'position: int', returns: 'void' },
        { visibility: '+', name: 'undo', params: '', returns: 'boolean' },
        { visibility: '+', name: 'redo', params: '', returns: 'boolean' },
        { visibility: '+', name: 'replaceAll', params: 'target, replacement', returns: 'int', since: 2 },
        { visibility: '-', name: 'execute', params: 'edit: EditCommand', returns: 'void' },
      ],
    },
    {
      id: 'buffer',
      name: 'GapBuffer',
      kind: 'class',
      x: 60,
      y: 2,
      fields: [
        { visibility: '-', name: 'chars', type: 'char[]' },
        { visibility: '-', name: 'gapStart', type: 'int' },
        { visibility: '-', name: 'gapEnd', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'insert', params: 'text: String', returns: 'void' },
        { visibility: '+', name: 'deleteBefore', params: 'count: int', returns: 'String' },
        { visibility: '+', name: 'deleteAfter', params: 'count: int', returns: 'String' },
        { visibility: '+', name: 'moveTo', params: 'position: int', returns: 'void' },
        { visibility: '+', name: 'cursor', params: '', returns: 'int' },
        { visibility: '+', name: 'text', params: '', returns: 'String' },
        { visibility: '+', name: 'substring', params: 'from, to', returns: 'String', since: 1 },
        { visibility: '-', name: 'ensureGap', params: 'needed: int', returns: 'void' },
      ],
    },
    {
      id: 'command',
      name: 'EditCommand',
      kind: 'interface',
      x: 2,
      y: 48,
      fields: [],
      methods: [
        { visibility: '+', name: 'apply', params: 'buffer: GapBuffer', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'revert', params: 'buffer: GapBuffer', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'insert',
      name: 'InsertCommand',
      kind: 'class',
      x: 2,
      y: 72,
      fields: [
        { visibility: '-', name: 'position', type: 'int', isFinal: true },
        { visibility: '-', name: 'text', type: 'String', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'apply', params: 'buffer: GapBuffer', returns: 'void' },
        { visibility: '+', name: 'revert', params: 'buffer: GapBuffer', returns: 'void' },
      ],
    },
    {
      id: 'delete',
      name: 'DeleteCommand',
      kind: 'class',
      x: 44,
      y: 72,
      fields: [
        { visibility: '-', name: 'start', type: 'int', isFinal: true },
        { visibility: '-', name: 'removed', type: 'String', isFinal: true },
        { visibility: '-', name: 'cursorBefore', type: 'int', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'apply', params: 'buffer: GapBuffer', returns: 'void' },
        { visibility: '+', name: 'revert', params: 'buffer: GapBuffer', returns: 'void' },
      ],
    },
    {
      id: 'macro',
      name: 'MacroCommand',
      kind: 'class',
      x: 86,
      y: 72,
      fields: [
        { visibility: '-', name: 'steps', type: 'List<EditCommand>', isFinal: true },
        { visibility: '-', name: 'cursorBefore', type: 'int', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'apply', params: 'buffer: GapBuffer', returns: 'void' },
        { visibility: '+', name: 'revert', params: 'buffer: GapBuffer', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'r-buffer', from: 'editor', to: 'buffer', kind: 'composition', label: 'buffer', toMultiplicity: '1', field: 'buffer' },
    { id: 'r-history', from: 'editor', to: 'command', kind: 'association', navigable: true, label: 'history', toMultiplicity: '0..*', field: 'undoStack' },
    { id: 'r-insert', from: 'insert', to: 'command', kind: 'realization' },
    { id: 'r-delete', from: 'delete', to: 'command', kind: 'realization' },
    { id: 'r-macro', from: 'macro', to: 'command', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: one class. GapBuffer keeps the text in a char array with a gap at the cursor.',
      add: ['buffer'],
      focus: ['buffer'],
    },
    {
      caption: 'Part 2: Editor runs every edit as an EditCommand that can apply and revert itself, and keeps two stacks of them.',
      add: ['editor', 'command', 'insert', 'delete', 'r-buffer', 'r-history', 'r-insert', 'r-delete'],
      focus: ['editor', 'command'],
    },
    {
      caption: 'Part 3: MacroCommand is an EditCommand made of EditCommands, so a whole replace takes one slot on the undo stack.',
      add: ['macro', 'r-macro'],
      focus: ['macro'],
    },
  ],
};

/** A replace-all and its undo, as the final solution runs them. */
const replaceSequence: SequenceSpec = {
  participants: [
    { id: 'user', label: 'user', kind: 'actor' },
    { id: 'editor', label: 'editor: Editor' },
    { id: 'macro', label: 'replace: MacroCommand' },
    { id: 'buffer', label: 'buffer: GapBuffer' },
  ],
  messages: [
    {
      from: 'user',
      to: 'editor',
      label: 'replaceAll("at", "AT")',
      kind: 'sync',
      caption: 'The text is "the cat sat on the mat". The editor finds every match first, at 5, 9 and 20, before it changes anything.',
    },
    {
      from: 'editor',
      to: 'macro',
      label: 'new MacroCommand(steps, cursor)',
      kind: 'create',
      caption: 'For each match it plans a DeleteCommand and an InsertCommand, shifting later positions by the change in length, and wraps them in one MacroCommand that remembers the cursor.',
    },
    {
      from: 'editor',
      to: 'macro',
      label: 'apply(buffer)',
      kind: 'sync',
      caption: 'execute applies the macro and pushes it on the undo stack as one entry, then clears the redo stack.',
    },
    {
      from: 'macro',
      to: 'buffer',
      label: 'moveTo(5), deleteAfter(2), insert("AT"), ...',
      kind: 'sync',
      caption: 'Each step moves the gap to its match and swaps the text. The matches run left to right, so the gap only ever moves forward.',
    },
    { from: 'editor', to: 'user', label: '3', kind: 'return', caption: 'replaceAll returns how many matches it replaced.' },
    { from: 'user', to: 'editor', label: 'undo()', kind: 'sync', caption: 'One undo pops the macro off the undo stack.' },
    {
      from: 'editor',
      to: 'macro',
      label: 'revert(buffer)',
      kind: 'sync',
      caption: 'The macro reverts its steps last to first, so each step finds the text exactly as it left it.',
    },
    { from: 'macro', to: 'buffer', label: 'moveTo(cursorBefore)', kind: 'sync', caption: 'Last, the cursor goes back to where it was before the replace.' },
    { from: 'editor', to: 'user', label: 'true', kind: 'return', caption: 'The text is "the cat sat on the mat" again, and the macro waits on the redo stack.' },
  ],
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: a buffer of text with a cursor. Insert and delete at the cursor, and move it, using a gap buffer.',
    brief: `Build \`GapBuffer\` in \`texteditor.buffer\`, a [[gap-buffer|gap buffer]]: the text lives in one \`char\` array with a gap at the cursor. The tests call:

- \`new GapBuffer()\` and \`new GapBuffer(int initialCapacity)\`, which throws \`IllegalArgumentException\` below 1. A new buffer is empty, with the cursor at 0.
- \`void insert(String text)\` types the text at the cursor, which ends up just after it.
- \`String deleteBefore(int count)\` removes count characters before the cursor, like backspace, and \`String deleteAfter(int count)\` removes count after it, like the delete key. Both return what they removed. A count below 0, or more than that side holds, throws \`IllegalArgumentException\` and changes nothing.
- \`void moveTo(int position)\` moves the cursor anywhere from 0 to the length, and throws \`IndexOutOfBoundsException\` outside that.
- \`int cursor()\`, \`int length()\`, \`String text()\`, \`char charAt(int index)\` and \`int capacity()\`, the size of the array.

When the gap is used up, double the array, so \`new GapBuffer(4)\` holding 4 characters has capacity 8 after one more. Moving the cursor moves the gap and never changes the capacity. A design check makes sure the text lives in a \`char[]\` field, with no \`String\` or \`StringBuilder\` field.`,
    hints: [
      'Keep three fields: the array, where the gap starts, which is the cursor, and where it ends. The text is everything outside the gap.',
      'Typing copies into the gap and moves its start right; backspace moves the start left; delete moves the end right. None of them copies the rest of the text.',
      'Moving the cursor left copies the characters between the new place and the gap to the far side of the gap with `System.arraycopy`; moving right does the opposite. To grow, copy the text before the gap to the front of a bigger array and the text after it to the back.',
    ],
    solutionNotes:
      'The text is one char array with a gap at the cursor, marked by `gapStart` and `gapEnd`. Typing and deleting only move an edge of the gap, and moving the cursor copies just the characters between the old and the new place. When the gap runs out the array doubles, so typing costs O(1) [[amortized]], as with an `ArrayList`.',
    openFirst: 'texteditor/buffer/GapBuffer.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: every edit can now be undone and redone.',
    brief: `Build \`Editor\` in \`texteditor.editor\`, over a \`GapBuffer\`. \`EditCommand\` is given: an edit that can \`apply\` itself to a buffer and \`revert\` itself. The tests call:

- \`insert(String text)\`, \`backspace(int count)\`, \`delete(int count)\` and \`moveTo(int position)\`, which work as in part 1. A count out of range throws \`IllegalArgumentException\` and records nothing, and an empty insert or a count of 0 is not an edit.
- \`boolean undo()\` reverses the last edit not yet undone and puts the cursor where it was just before that edit. \`boolean redo()\` applies the last undone edit again. Both return false, and change nothing, when there is nothing to do.
- Moving the cursor is not an edit, so undo skips over moves. A new edit after an undo clears what could be redone.
- \`String text()\` and \`int cursor()\` read the buffer.

For example, after typing "hello", moving to 1 and deleting 3, an undo gives back "hello" with the cursor at 1. A design check makes sure every class that implements \`EditCommand\` keeps its fields private and final, so a recorded edit never changes.`,
    hints: [
      'Make one command for each kind of edit. An insert needs its position and its text; a delete needs where the removed text started, the text itself, and where the cursor was before.',
      'Read the text a delete will remove before you run it, so the command is complete and immutable from the start. A small `substring` method on `GapBuffer` helps.',
      'Keep two stacks. A new edit is applied, pushed on the undo stack, and clears the redo stack; undo pops, reverts and pushes onto redo; redo pops, applies and pushes back onto undo.',
    ],
    solutionNotes:
      'Every edit is an immutable command: `InsertCommand` knows its position and text, and `DeleteCommand` knows the text it removed, where it started, and where the cursor was. The editor runs each edit through `execute`, which applies it, pushes it on the undo stack and clears the redo stack, so undo and redo are three lines each. Each command moves the cursor to its own position first, so it works however far the cursor has moved since.',
    openFirst: 'texteditor/editor/Editor.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: add find-and-replace, and make one undo reverse the whole replace.',
    brief: `Add \`int replaceAll(String target, String replacement)\` to \`Editor\`. The part 2 rules still hold.

- It replaces every match of target, found left to right in the text as it is now, and returns how many it replaced. Matches never overlap: "aaa" with target "aa" has one match. A replacement is never searched again, so "a" to "aa" on "banana" gives "baanaanaa".
- The whole replace is one edit: one undo puts back the original text with the cursor where it was before the replace, and one redo replays every replacement.
- Afterwards the cursor sits just after the last replacement.
- With no match, nothing changes, nothing is recorded, and it returns 0. An empty target throws \`IllegalArgumentException\`, and a null target or replacement throws \`NullPointerException\`.

Build it from the commands you already have: a [[macro-command|macro command]] is a command made of commands.`,
    hints: [
      'Find every match first, in the text as it stands, then plan the edits. Each replacement shifts the matches after it by the change in length.',
      'For each match, plan a `DeleteCommand` for the target and an `InsertCommand` for the replacement at the shifted position, and keep them in a list.',
      'A `MacroCommand` applies its steps in order, reverts them in reverse order, then moves the cursor back. Run it through the same `execute` method, so it takes one slot on the undo stack.',
    ],
    solutionNotes:
      '`replaceAll` finds every match up front and plans one delete and one insert per match, shifting positions as the text grows or shrinks. A `MacroCommand` wraps them: it applies its steps in order and reverts them last to first, so each step finds the text as it left it, then restores the cursor. Because the macro is itself an `EditCommand`, the undo stack, undo and redo needed no change at all.',
    openFirst: 'texteditor/editor/Editor.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 42,
  title: 'Text editor with undo',
  tier: 3,
  flagship: false,
  styles: ['DS', 'CD'],
  minutes: 60,
  prompt: 'Build the core of a text editor: typing, deleting and moving the cursor, with undo and redo.',
  askTheInterviewer: [
    {
      q: 'Where do edits happen: anywhere in the text, or mostly near the cursor?',
      answer: 'Near the cursor. People type and delete where they are, and move the cursor now and then.',
      importance: 'mustAsk',
      why: 'Edits near one spot are what a [[gap-buffer|gap buffer]] is good at: typing and deleting at the cursor are cheap, and moving costs only the distance moved.',
    },
    {
      q: 'Which edits must undo and redo cover, and does moving the cursor count?',
      answer: 'Inserts and deletes. Moving the cursor is not an edit.',
      importance: 'mustAsk',
      why: 'It decides what goes on the undo stack, and it means each edit must remember where it happened, since the cursor may have moved since.',
    },
    {
      q: 'After an undo, where should the cursor be?',
      answer: 'Where it was just before the edit that was undone.',
      importance: 'mustAsk',
      why: 'Each command must store the cursor position it needs to restore, not only the text.',
    },
    {
      q: 'What happens to redo after a new edit?',
      answer: 'It is lost, as in most editors.',
      importance: 'mustAsk',
      why: 'A new edit clears the redo stack; keeping it would need a tree of histories.',
    },
    {
      q: 'How large can the text get?',
      answer: 'A few megabytes at most.',
      importance: 'useful',
      why: 'One array with a gap is fine at that size; huge files would call for a rope or a piece table.',
    },
    {
      q: 'Must find-and-replace be one undo step?',
      answer: 'Yes. One undo should reverse the whole replace.',
      importance: 'useful',
      why: 'It calls for a macro command that groups many edits into one undoable step.',
    },
    {
      q: 'Can matches overlap, and is a replacement searched again?',
      answer: 'Matches are found left to right without overlapping, and a replacement is never searched again.',
      importance: 'useful',
      why: 'It fixes the matching rule and rules out an endless loop when "a" becomes "aa".',
    },
    {
      q: 'Should typing a word undo letter by letter?',
      answer: 'One step per call is fine for now.',
      importance: 'useful',
      why: 'Merging keystrokes is a refinement, and the first extension shows it.',
    },
    {
      q: 'Is there formatting, such as bold or fonts?',
      answer: 'No. Plain text only.',
      importance: 'useful',
      why: 'Styles would add runs of shared formatting, which is where the Flyweight pattern would come in.',
    },
    {
      q: 'Will several people edit the same text at once?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'Collaborative editing needs a way to merge concurrent edits, which is a different problem.',
    },
    {
      q: 'Which font size should the editor use?',
      answer: 'Any size you like.',
      importance: 'irrelevant',
      why: 'Drawing text is not part of the model.',
    },
    {
      q: 'Should the editor have a dark mode?',
      answer: 'That is up to the app.',
      importance: 'irrelevant',
      why: 'Themes are presentation and never touch the buffer or the history.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Type, backspace and delete at the cursor, and move the cursor anywhere in the text.',
        'Undo and redo every edit, with the cursor back where it was before the undone edit.',
        'Replace every match of a word, left to right, as one edit that one undo reverses.',
        'Clear the redo history when a new edit follows an undo.',
      ],
      nonFunctional: [
        'Cheap edits at the cursor: typing and deleting cost O(1) per character, and moving costs the distance moved.',
        'Undo costs only the size of the edit, never a copy of the whole text.',
        'In-memory plain text, for one user.',
      ],
      outOfScope: [
        'Formatting, fonts and drawing.',
        'Files, saving and very large documents.',
        'Several people editing at once.',
      ],
    },
    useCases: [
      'A writer types a sentence, goes back to fix a word, and keeps typing.',
      'A writer presses undo three times and redo once, and the text and the cursor follow.',
      'A writer replaces every "colour" with "color", then changes their mind and undoes it in one step.',
    ],
    api: [
      {
        signature: 'void insert(String text)',
        description: 'Editor: types text at the cursor, as one undoable edit.',
      },
      {
        signature: 'void backspace(int count)',
        description: 'Editor: deletes count characters before the cursor; delete(count) deletes after it. Throws IllegalArgumentException when that side is too short.',
      },
      {
        signature: 'boolean undo()',
        description: 'Editor: reverses the last edit and restores the cursor, or returns false when there is nothing to undo. redo() replays it.',
      },
      {
        signature: 'int replaceAll(String target, String replacement)',
        description: 'Editor: replaces every match as one edit and returns how many. Throws IllegalArgumentException for an empty target.',
      },
      {
        signature: 'void moveTo(int position)',
        description: 'GapBuffer: moves the cursor by moving the gap. Throws IndexOutOfBoundsException outside the text.',
      },
      {
        signature: 'void apply(GapBuffer buffer)',
        description: 'EditCommand: makes the edit; revert(buffer) reverses it exactly.',
      },
    ],
    entities: [
      { name: 'Editor', why: 'The class users call: it turns each edit into a command, runs it, and keeps the undo and redo stacks.' },
      { name: 'GapBuffer', why: 'The text itself: one char array with a gap at the cursor, so edits there are cheap.' },
      { name: 'EditCommand', why: 'The interface every edit implements: apply it, and revert it.' },
      { name: 'InsertCommand', why: 'Typed text and where it went, so undo can delete exactly that text.' },
      { name: 'DeleteCommand', why: 'The removed text, where it was, and where the cursor was, so undo can put all three back.' },
      { name: 'MacroCommand', why: 'Several commands that act as one, which makes a whole replace one undo step.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Command',
        why: 'Every edit is an `EditCommand` that can apply and revert itself. Undo pops one from the undo stack and reverts it, redo pops one from the redo stack and applies it again, and the editor never needs to know which kind of edit it holds.',
      },
      {
        pattern: 'Composite',
        why: '`MacroCommand` is an `EditCommand` made of `EditCommand`s, so the undo stack treats a whole replace as one entry, and undo and redo did not change when it arrived.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Memento',
        why: 'Undo could save a [[snapshot]] of the whole text before every edit, but that copies the document on each keystroke. Commands store only what changed. The checkpoint extension uses a Memento where a snapshot is the point: going back to the last save.',
      },
      {
        pattern: 'Flyweight',
        why: 'Flyweight shares state between many small objects, such as one object per character style. A `char[]` already stores each character as a primitive, so there are no character objects to share; styled text would be the place for it.',
      },
      {
        pattern: 'Singleton',
        why: 'An app may have one editor window, but each test needs a fresh editor, and a second document would need a second editor anyway.',
      },
    ],
    sequence: replaceSequence,
    solution,
    solutionNotes: {
      'texteditor/buffer/GapBuffer.java:13': 'The gap starts at the cursor, so the cursor needs no field of its own.',
      'texteditor/buffer/GapBuffer.java:32': 'Typing copies only the new characters into the gap; the rest of the text never moves.',
      'texteditor/buffer/GapBuffer.java:58': 'Moving left copies just the characters between the new place and the gap, from before the gap to after it.',
      'texteditor/buffer/GapBuffer.java:114': 'Doubling, as ArrayList does, makes typing O(1) amortized even though growing copies the whole array.',
      'texteditor/editor/Editor.java:33': 'The text a backspace will remove is read before the edit runs, so the command is complete and immutable from the start.',
      'texteditor/editor/Editor.java:66': 'Each match becomes a delete and an insert at its shifted position, since earlier replacements move everything after them.',
      'texteditor/editor/Editor.java:70': 'The whole replace goes through the same execute as a single keystroke, as one command.',
      'texteditor/editor/Editor.java:108': 'A new edit makes the undone edits impossible to redo, so the redo stack is cleared.',
      'texteditor/command/DeleteCommand.java:31': 'After the text is put back, the cursor returns to where it was, which differs for a backspace and a forward delete.',
      'texteditor/command/MacroCommand.java:26': 'Steps are reverted last to first, so each one finds the text exactly as it left it.',
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What would be shared.** Nothing in this round, since one writer edits one document. With two threads, such as a spell checker reading while the user types, the array and both gap indexes would be [[shared-mutable-state|shared mutable state]], and every edit changes several of them together. A reader that runs during a move could see the gap half moved, and \`text()\` would return characters from both sides of a copy.

**How to guard it.** The simplest correct design is to keep the editor on one thread, as user interface toolkits do, which is [[thread-confinement|thread confinement]], and to give other threads a copy of the text when they ask. If sharing cannot be avoided, one lock around every editor method, the stacks included, keeps each edit and each read atomic.

**Why not finer locks.** An edit, its command and the push onto the stack belong together: undo must never see a command for an edit that has not finished. A lock per field would let those come apart, and an editor never has enough threads for one lock to slow it down.`,
    edgeCases: [
      'Backspace at the start of the text, or more characters than the cursor has before it: IllegalArgumentException, and nothing is recorded.',
      'An empty insert or a delete of 0: not an edit, so undo skips it.',
      'Undo with nothing to undo, or redo after a new edit: false, and nothing changes.',
      'A cursor move between edits: not undone, and each command still finds its own position.',
      'replaceAll with overlapping matches, such as "aa" in "aaa": one match, found left to right.',
      'A replacement that contains the target, such as "a" to "aa": each match is replaced once, with no loop.',
      'replaceAll with no match: returns 0 and records nothing.',
      'Typing past the capacity: the array doubles, and the text after the cursor stays in place.',
    ],
    testsExplained: [
      {
        test: 'five hundred random edits give the same text as a plain StringBuilder',
        proves: 'The gap arithmetic holds in every case: inserts, deletes on both sides and moves, checked against a simple model after each step.',
      },
      {
        test: 'growing keeps the text after the cursor in place',
        proves: 'Growing copies the text after the gap to the end of the new array, not the start.',
      },
      {
        test: 'undo of a forward delete puts the cursor back before the restored text',
        proves: 'A delete command remembers where the cursor was, which differs for backspace and delete.',
      },
      {
        test: 'a random session with undo and redo matches a list of plain text snapshots',
        proves: 'Undo and redo always land exactly on an earlier text, through hundreds of mixed edits.',
      },
      {
        test: 'one undo reverses the whole replace',
        proves: 'The replace is a single macro command on the undo stack.',
      },
      {
        test: 'a replacement that contains the target is not replaced again',
        proves: 'Matches are found once, in the text before any replacement.',
      },
      {
        test: 'every EditCommand keeps its fields private and final, so a recorded edit never changes',
        proves: 'An ArchUnit rule: a command is replayed many times, so it must describe one edit exactly.',
      },
      {
        test: 'GapBuffer keeps its text in a char array, with no String or StringBuilder field',
        proves: 'A reflection check that the buffer really is a gap buffer, not a string copied on every edit.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a word typed letter by letter should undo in one step?',
        change:
          'When an insert continues the last one, starting where it ended and not being a space, the editor applies it and replaces the top of the undo stack with one merged `InsertCommand`. A space, a cursor move or any other edit starts a new step. Only the insert command and the editor\'s insert method change.',
        before: pickFiles(solution, ['InsertCommand.java', 'Editor.java']),
        after: unitFiles(`${EXT}/ext-merge-typing`, { only: ['InsertCommand.java', 'Editor.java'] }),
      },
      {
        whatIf: 'What if the user wants to jump back to a saved state, such as the text when the file was last saved?',
        change:
          'Add `Checkpoint`, a [[memento-pattern|Memento]]: `save()` returns the text and the cursor in an object only the editor can read, and `restore(checkpoint)` goes back to it as one macro command, so going back can itself be undone. A snapshot copies the text, which is fine once per save and far too much once per keystroke.',
        before: pickFiles(solution, ['Editor.java']),
        after: unitFiles(`${EXT}/ext-checkpoint`, { only: ['Checkpoint.java', 'Editor.java'] }),
      },
    ],
    complexity: [
      { operation: 'insert k characters at the cursor', time: 'O(k) amortized: the array doubles when the gap runs out', space: 'O(k)' },
      { operation: 'backspace or delete k characters', time: 'O(k) to return the removed text; the gap edge moves in O(1)', space: 'O(k)' },
      { operation: 'move the cursor by d positions', time: 'O(d) characters copied across the gap', space: 'O(1)' },
      { operation: 'undo or redo one edit', time: 'O(size of the edit + distance the cursor moves)', space: 'O(1) beyond the command' },
      { operation: 'replaceAll with m matches in a text of length n', time: 'O(n + m × (target + replacement)); the gap only moves forward', space: 'O(m) commands' },
    ],
    mistakes: [
      'Keeping the text in a String or StringBuilder and inserting in the middle, which copies everything after the cursor on every keystroke.',
      'Moving the whole text when the cursor moves, instead of only the characters between the old and the new place.',
      'Snapshot undo: copying the whole text before each edit, so memory grows with the document times the history.',
      'A delete command that forgets where the cursor was, so undoing a forward delete leaves the cursor in the wrong place.',
      'Replacing matches one by one through the public methods, so one replace takes many undo steps.',
      'Searching the text again after each replacement, which loops forever when the replacement contains the target.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Insert, delete and move work, and undo and redo restore the text.',
          'Bad counts and positions fail fast with clear messages.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'A real gap buffer with amortized growth, and immutable commands that each know their own position.',
          'replaceAll as a macro command, undone in one step.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Compares gap buffers with ropes and piece tables, and command undo with snapshots, using their costs.',
          'Talks through merging keystrokes, checkpoints as mementos, and keeping the editor on one thread.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'A spell checker on another thread reads the text while the user types. What can go wrong?',
      a: 'It could read the buffer in the middle of a gap move and see garbled text. Keep the editor on one thread and give the checker a copy of the text, or guard every editor method with one lock.',
    },
    {
      q: 'Why a gap buffer rather than a String or StringBuilder?',
      a: 'A StringBuilder that inserts in the middle copies everything after the cursor, on every keystroke. A gap buffer copies only when the cursor moves, and only the distance moved, which is exactly what typing near one spot needs.',
    },
    {
      q: 'Why commands instead of snapshots for undo?',
      a: 'A snapshot per edit copies the whole document each time, while a command stores just one edit, so history costs only what was typed. Snapshots still make sense for rare checkpoints, as the second extension shows.',
    },
    {
      q: 'How would you handle a file of hundreds of megabytes?',
      a: 'A single array makes every move across the file expensive. A rope, which is a balanced tree of string pieces, or a piece table, which records edits as spans over the original file, keeps edits cheap anywhere in the text.',
    },
    {
      q: 'How would you make typing a word one undo step?',
      a: 'Merge an insert into the previous one when it continues it, starting where it ended, and stop merging at a space or a cursor move. The first extension does this in one method.',
    },
    {
      q: 'How would you keep undone work that a new edit would throw away?',
      a: 'Keep the history as a tree instead of two stacks: an edit after an undo starts a new branch. The editor then needs a way to choose which branch redo follows.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Edits, undo and redo with the right cursor, and replaceAll as one step, all behave as the parts describe.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Every edit is a command that can apply and revert itself, and a macro command groups a replace.', weight: 15, lessonId: 'command' },
    { area: 'responsibilities', item: 'The buffer stores text, commands describe edits, and the editor runs them and keeps the history.', weight: 15, lessonId: 'responsibilities' },
    { area: 'encapsulation', item: "Commands are immutable, and the buffer's array and gap indexes are private.", weight: 10, lessonId: 'immutability-records' },
    { area: 'validation', item: 'Bad counts, positions and targets fail fast and record nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Model-based tests check the buffer and the history against plain strings, step by step.', weight: 15, lessonId: 'testing-design' },
    { area: 'time', item: 'The buffer works first, then undo, then the macro, each part building on the last.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;
