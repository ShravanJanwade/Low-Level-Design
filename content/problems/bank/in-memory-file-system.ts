import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/in-memory-file-system';

/** The file system's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'path',
      name: 'Path',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '+', name: 'ROOT', type: 'Path', isStatic: true, isFinal: true },
        { visibility: '-', name: 'names', type: 'List<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'parse', params: 'text: String', returns: 'Path', isStatic: true },
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'parent', params: '', returns: 'Path' },
        { visibility: '+', name: 'child', params: 'name: String', returns: 'Path' },
        { visibility: '+', name: 'startsWith', params: 'other: Path', returns: 'boolean', since: 2 },
      ],
    },
    {
      id: 'fs',
      name: 'FileSystem',
      kind: 'class',
      x: 2,
      y: 34,
      fields: [{ visibility: '-', name: 'root', type: 'Directory', isFinal: true }],
      methods: [
        { visibility: '+', name: 'mkdir', params: 'path: String', returns: 'void' },
        { visibility: '+', name: 'ls', params: 'path: String', returns: 'List<String>' },
        { visibility: '+', name: 'writeFile', params: 'path, content', returns: 'void' },
        { visibility: '+', name: 'readFile', params: 'path: String', returns: 'String' },
        { visibility: '+', name: 'find', params: 'start, filter', returns: 'List<String>', since: 1 },
        { visibility: '+', name: 'move', params: 'from, to', returns: 'void', since: 2 },
        { visibility: '+', name: 'rename', params: 'path, newName', returns: 'void', since: 2 },
        { visibility: '+', name: 'setPermissions', params: 'path, permissions', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'dir',
      name: 'Directory',
      kind: 'class',
      x: 50,
      y: 34,
      fields: [{ visibility: '-', name: 'entries', type: 'NavigableMap<String, Node>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'get', params: 'name: String', returns: 'Optional<Node>' },
        { visibility: '+', name: 'add', params: 'name, node', returns: 'void' },
        { visibility: '+', name: 'remove', params: 'name: String', returns: 'Node', since: 2 },
        { visibility: '+', name: 'names', params: '', returns: 'List<String>' },
        { visibility: '+', name: 'accept', params: 'path, visitor', returns: 'void', since: 1 },
      ],
    },
    {
      id: 'node',
      name: 'Node',
      kind: 'abstract',
      x: 104,
      y: 34,
      fields: [{ visibility: '-', name: 'permissions', type: 'Set<Permission>', isFinal: true, since: 2 }],
      methods: [
        { visibility: '+', name: 'accept', params: 'path, visitor', returns: 'void', isAbstract: true, since: 1 },
        { visibility: '+', name: 'allows', params: 'permission', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'setPermissions', params: 'allowed', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'file',
      name: 'File',
      kind: 'class',
      x: 116,
      y: 72,
      fields: [
        { visibility: '-', name: 'content', type: 'String' },
        { visibility: '-', name: 'size', type: 'long', since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'read', params: '', returns: 'String' },
        { visibility: '+', name: 'write', params: 'content: String', returns: 'void' },
        { visibility: '+', name: 'size', params: '', returns: 'long', since: 1 },
        { visibility: '+', name: 'accept', params: 'path, visitor', returns: 'void', since: 1 },
      ],
    },
    {
      id: 'perm',
      name: 'Permission',
      kind: 'enum',
      x: 104,
      y: 2,
      constants: ['READ', 'WRITE'],
      fields: [],
      methods: [],
    },
    {
      id: 'visitor',
      name: 'NodeVisitor',
      kind: 'interface',
      x: 50,
      y: 72,
      fields: [],
      methods: [
        { visibility: '+', name: 'visitFile', params: 'path, file', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'visitDirectory', params: 'path, directory', returns: 'boolean', isAbstract: true },
      ],
    },
    {
      id: 'finder',
      name: 'FindVisitor',
      kind: 'class',
      x: 2,
      y: 72,
      fields: [
        { visibility: '-', name: 'filter', type: 'FileFilter', isFinal: true },
        { visibility: '-', name: 'matches', type: 'List<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'visitFile', params: 'path, file', returns: 'void' },
        { visibility: '+', name: 'visitDirectory', params: 'path, directory', returns: 'boolean' },
        { visibility: '+', name: 'matches', params: '', returns: 'List<String>' },
      ],
    },
    {
      id: 'filter',
      name: 'FileFilter',
      kind: 'interface',
      x: 2,
      y: 98,
      fields: [],
      methods: [
        { visibility: '+', name: 'matches', params: 'file: FileInfo', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other: FileFilter', returns: 'FileFilter' },
        { visibility: '+', name: 'or', params: 'other: FileFilter', returns: 'FileFilter' },
        { visibility: '+', name: 'not', params: '', returns: 'FileFilter' },
        { visibility: '+', name: 'named', params: 'name: String', returns: 'FileFilter', isStatic: true },
        { visibility: '+', name: 'hasExtension', params: 'extension', returns: 'FileFilter', isStatic: true },
        { visibility: '+', name: 'largerThan', params: 'bytes: long', returns: 'FileFilter', isStatic: true },
        { visibility: '+', name: 'smallerThan', params: 'bytes: long', returns: 'FileFilter', isStatic: true },
      ],
    },
    {
      id: 'info',
      name: 'FileInfo',
      kind: 'record',
      x: 56,
      y: 104,
      fields: [
        { visibility: '-', name: 'path', type: 'String', isFinal: true },
        { visibility: '-', name: 'size', type: 'long', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'extension', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [
    { id: 'r-parses', from: 'fs', to: 'path', kind: 'dependency', label: 'parses' },
    { id: 'r-root', from: 'fs', to: 'dir', kind: 'composition', label: 'root', toMultiplicity: '1', field: 'root' },
    { id: 'r-entries', from: 'dir', to: 'node', kind: 'composition', label: 'entries', toMultiplicity: '0..*', field: 'entries' },
    { id: 'r-dir', from: 'dir', to: 'node', kind: 'inheritance' },
    { id: 'r-file', from: 'file', to: 'node', kind: 'inheritance' },
    { id: 'r-creates', from: 'fs', to: 'finder', kind: 'dependency', label: 'creates' },
    { id: 'r-realizes', from: 'finder', to: 'visitor', kind: 'realization' },
    { id: 'r-accepts', from: 'node', to: 'visitor', kind: 'dependency', label: 'accepts' },
    { id: 'r-filter', from: 'finder', to: 'filter', kind: 'association', navigable: true, label: 'filter', toMultiplicity: '1', field: 'filter' },
    { id: 'r-info', from: 'filter', to: 'info', kind: 'dependency', label: 'matches' },
    { id: 'r-perms', from: 'node', to: 'perm', kind: 'association', navigable: true, label: 'permissions', toMultiplicity: '0..*', field: 'permissions' },
  ],
  stages: [
    {
      caption: 'Part 1: the tree. FileSystem parses each path and walks it from the root, and a Directory holds Nodes, so directories nest to any depth.',
      add: ['path', 'fs', 'dir', 'node', 'file', 'r-parses', 'r-root', 'r-entries', 'r-dir', 'r-file'],
      focus: ['dir', 'node', 'file'],
    },
    {
      caption: 'Part 2: find. Nodes accept a NodeVisitor, and FindVisitor keeps the files that a FileFilter matches, so the model never learns about searching.',
      add: ['visitor', 'finder', 'filter', 'info', 'r-creates', 'r-realizes', 'r-accepts', 'r-filter', 'r-info'],
      focus: ['visitor', 'finder', 'filter'],
    },
    {
      caption: 'Part 3: each Node carries its Permissions. Moving and renaming need no new class, because names live in the parent directories.',
      add: ['perm', 'r-perms'],
      focus: ['node', 'perm'],
    },
  ],
};

/** One search, as the final solution runs it. */
const findSequence: SequenceSpec = {
  participants: [
    { id: 'caller', label: 'caller', kind: 'actor' },
    { id: 'fs', label: 'fs: FileSystem' },
    { id: 'finder', label: 'finder: FindVisitor' },
    { id: 'docs', label: 'docs: Directory' },
    { id: 'notes', label: 'notes: File' },
    { id: 'rule', label: 'rule: FileFilter' },
  ],
  messages: [
    {
      from: 'caller',
      to: 'fs',
      label: 'find("/docs", hasExtension("txt"))',
      kind: 'sync',
      caption: 'The caller passes a start path and a rule built from the factories. The rule is a lambda that checks one fact about a file.',
    },
    {
      from: 'fs',
      to: 'finder',
      label: 'new FindVisitor(rule)',
      kind: 'create',
      caption: 'FileSystem parses /docs, walks to it from the root and checks READ. Then it creates one visitor for this call, so two searches never share their matches.',
    },
    {
      from: 'fs',
      to: 'docs',
      label: 'accept(/docs, finder)',
      kind: 'sync',
      caption: 'It hands the visitor to the start directory. From here on, the tree drives the walk.',
    },
    {
      from: 'docs',
      to: 'finder',
      label: 'visitDirectory(/docs, docs)',
      kind: 'sync',
      caption: 'A directory visits itself first, so the visitor can decide whether to go in. FindVisitor goes in only when the directory allows READ.',
    },
    { from: 'finder', to: 'docs', label: 'true', kind: 'return', caption: 'Yes: /docs can be listed, so its entries come next.' },
    {
      from: 'docs',
      to: 'notes',
      label: 'accept(/docs/notes.txt, finder)',
      kind: 'sync',
      caption: "The directory passes the visitor to each entry in name order, adding the entry's name to the path as it goes.",
    },
    {
      from: 'notes',
      to: 'finder',
      label: 'visitFile(/docs/notes.txt, notes)',
      kind: 'sync',
      caption: "The file calls the visitor's method for files. This second call is the double dispatch: the right method runs, and nobody needs instanceof.",
    },
    {
      from: 'finder',
      to: 'rule',
      label: 'matches(FileInfo)',
      kind: 'sync',
      caption: 'FindVisitor wraps the path and the size the file cached on its last write in a FileInfo value, and asks the rule.',
    },
    { from: 'rule', to: 'finder', label: 'true', kind: 'return', caption: 'The extension is txt, so the path joins the matches.' },
    {
      from: 'fs',
      to: 'caller',
      label: '[/docs/notes.txt]',
      kind: 'return',
      caption: 'When the walk is over, find returns an unmodifiable copy of the matches, in walk order.',
    },
  ],
};

const parts = [
  problemPart('in-memory-file-system', 1, diagram, {
    requirement: "Part 1: make directories, write and read files, and list a directory's contents in sorted order.",
    brief: `Build \`FileSystem\` in \`inmemoryfilesystem.service\`. The three exceptions are given, and the classes behind the methods (paths, directories, files) are yours to design. The tests call:

- \`new FileSystem()\`: an empty tree that holds only the root, \`/\`.
- \`void mkdir(String path)\` creates the directory and any missing parents, like \`mkdir -p\`. A directory that already exists stays as it is, with everything inside it.
- \`List<String> ls(String path)\` returns the names directly inside a directory, sorted with \`String.compareTo\`, so \`B.txt\` comes before \`a.txt\`. For a file, it returns a list that holds just the file's name.
- \`void writeFile(String path, String content)\` creates the file or replaces its whole content. The directory it goes in must already exist.
- \`String readFile(String path)\` returns the file's content.

Paths are [[absolute-path|absolute]]: \`/\` is the root, and \`/docs/notes.txt\` names \`notes.txt\` inside \`docs\`. A path that does not start with \`/\`, has an empty name (\`/docs//old\`, \`/docs/\`) or uses \`.\` or \`..\` throws \`IllegalArgumentException\`, and a null argument throws \`NullPointerException\`, before anything changes.

Throw \`NoSuchPathException\` when a path names nothing, \`NotADirectoryException\` when a path must be a directory or run through one but meets a file (\`mkdir /notes.txt/old\`), and \`NotAFileException\` when \`readFile\` or \`writeFile\` meets a directory. A refused call changes nothing, and two design checks make sure every field is private and that \`FileSystem\` hands out names and text, never your node objects.`,
    hints: [
      'A directory is a map from names to entries, and an entry is either a directory or a file. A common parent type, such as `Node`, lets one map hold both.',
      "Give each directory a `TreeMap` of entries: its `keySet()` comes back in `String.compareTo` order, so `ls` copies names instead of sorting them. Parse each path once into its list of names, and check every name before you walk.",
      'Walk from the root one name at a time: a missing name is `NoSuchPathException`, and a file in the middle of the path is `NotADirectoryException`. `mkdir` does the same walk but creates what is missing, and `writeFile` walks to the parent, then adds the last name or overwrites the file there.',
    ],
    solutionNotes:
      "The tree is a Composite: `Directory` and `File` share the abstract `Node`, and each directory keeps its entries in a `TreeMap`, so `ls` copies names that are already sorted. A node never stores its own name, which lives only as the key in its parent's map. `Path.parse` checks every name before the walk starts, so a bad path can never leave half a tree behind.",
    openFirst: 'inmemoryfilesystem/service/FileSystem.java',
  }),
  problemPart('in-memory-file-system', 2, diagram, {
    requirement: 'Part 2: find files under a directory by name, extension and size, with rules that combine.',
    brief: `\`FileFilter\` (given, in \`inmemoryfilesystem.search\`) is one rule a file must meet: \`boolean matches(FileInfo file)\`. \`FileInfo\` (given) is what a rule may look at, a file's path and size, and it already has \`name()\`. Fill in:

- \`FileInfo.extension()\`: the part of the name after its last dot, so \`archive.tar.gz\` has \`gz\`. A name with no dot (\`README\`), a dotfile (\`.bashrc\`) and a name that ends in a dot (\`notes.\`) all have the extension \`""\`.
- The factories \`FileFilter.named(name)\` for an exact name, and \`hasExtension(extension)\` for an extension given without its dot: \`".txt"\` throws \`IllegalArgumentException\`, and \`""\` finds the files that have no extension.
- \`largerThan(bytes)\` and \`smallerThan(bytes)\`, both strict, so a file of exactly the limit matches neither. A negative limit throws \`IllegalArgumentException\`.
- The combinators \`and(other)\`, \`or(other)\` and \`not()\`, which return new rules.
- \`List<String> find(String start, FileFilter filter)\` on \`FileSystem\`: the paths of the files at any depth under the directory \`start\` that the filter matches.

A file's size is its content's length in UTF-8 bytes. Names and extensions match case-sensitively. \`find\` returns files, never directories, in [[depth-first-search|depth-first]] order: a directory's entries in name order, with each subdirectory's files before its next sibling. Starting at a file throws \`NotADirectoryException\`, and starting at a missing path throws \`NoSuchPathException\`.

A design check makes sure nothing in \`inmemoryfilesystem.model\` uses anything in \`inmemoryfilesystem.search\`, so a new kind of search never edits a node class. The part 1 rules still hold.`,
    hints: [
      'Each factory can return a lambda: `named` is `file -> file.name().equals(name)`. `and` is a default method that returns a rule asking both `this` and `other`.',
      'To walk the tree without teaching `Node` about filters, give `Node` an `accept(Path path, NodeVisitor visitor)` method and write a `NodeVisitor` interface with `visitFile` and `visitDirectory`. The search itself then lives in a visitor class in the `search` package.',
      "A `Directory` visits itself, then calls `accept` on each entry in `TreeMap` order with `path.child(name)`, which gives depth-first, name-ordered results for free. `FindVisitor.visitFile` builds a `FileInfo` and keeps the path when the filter matches. Work the size out in `File.write`, so the walk never encodes content.",
    ],
    solutionNotes:
      'Each rule is an object that answers one question, and `and`, `or` and `not` build bigger rules from smaller ones, which is the Specification pattern. The walk is a Visitor: `Node.accept` sends each node to the visitor method for its kind, and the search lives in `FindVisitor`, so the model never learns about filters. Rules see a `FileInfo` value, never a live `File`, so a rule cannot change the tree.',
    openFirst: 'inmemoryfilesystem/search/FileFilter.java',
  }),
  problemPart('in-memory-file-system', 3, diagram, {
    requirement: 'Part 3: move and rename files and directories, and protect them with read and write permissions.',
    brief: `\`Permission\` (an enum of \`READ\` and \`WRITE\`), \`PathAlreadyExistsException\` and \`PermissionDeniedException\` are given. Add to \`FileSystem\`:

- \`void move(String from, String to)\` moves a file, or a directory with everything inside it, to the full new path, so it can change directory and name in one step. The directory of \`to\` must exist. Throw \`PathAlreadyExistsException\` when \`to\` is taken (the root always is), and \`IllegalArgumentException\` when \`from\` is the root or \`to\` is \`from\` itself or anywhere inside it.
- \`void rename(String path, String newName)\` moves an entry to a new name in the same directory. A new name that is empty, holds a \`/\`, or is \`.\` or \`..\` throws \`IllegalArgumentException\`, and so does renaming the root.
- \`void setPermissions(String path, Set<Permission> permissions)\` replaces what an entry allows. New entries allow both, changing permissions is always allowed, and changing the set you passed in afterwards changes nothing.

\`READ\` on a file lets you read it, and \`WRITE\` lets you change its content. \`READ\` on a directory lets you list it with \`ls\` or \`find\`, and \`WRITE\` lets you add, remove or rename its entries: \`mkdir\`, creating a file, and both ends of a move. Throw \`PermissionDeniedException\` when the permission a call needs is missing.

Reaching an entry by its full path needs no permission on the directories above it, and \`ls\` of a file needs none at all. \`find\` throws \`PermissionDeniedException\` when its start directory cannot be read, and quietly skips any directory below it that cannot be read. Permissions travel with an entry when it moves, and a refused call changes nothing.`,
    hints: [
      'A move is two map operations: remove the name from the source directory, then add the node under the new name in the target directory. Because a node does not store its own name, nothing inside it changes.',
      'Run every check before you change anything: resolve both parent directories, check `WRITE` on each, then check that the target name is free. For "inside itself", compare the paths: `to` starts with all of the names in `from`.',
      'Give `Node` an `EnumSet<Permission>` that starts full, with `allows(permission)` and a `setPermissions(set)` that copies. `rename` is `move(path, parent.child(newName))`, and `FindVisitor.visitDirectory` returns `directory.allows(READ)` to skip what it cannot list.',
    ],
    solutionNotes:
      'A move is two map operations because names live only in the parent directories, so moving a directory that holds a thousand files costs the same as moving one file. Every rule runs before either map changes, and the "inside itself" rule compares the two paths, never the tree. Permissions are an `EnumSet` on each node, and `FindVisitor` skips what it cannot list by returning false from `visitDirectory`.',
    openFirst: 'inmemoryfilesystem/service/FileSystem.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'in-memory-file-system',
  number: 29,
  title: 'In-memory file system',
  tier: 2,
  flagship: true,
  styles: ['DS', 'OOD'],
  minutes: 45,
  prompt: 'Design an in-memory file system. People make directories, write and read files, and list what a directory holds.',
  askTheInterviewer: [
    {
      q: 'How are paths written: absolute from a root, or relative to a current directory?',
      answer: 'Absolute only, Unix style: /docs/notes.txt, with / as the root. There is no current directory, and no . or .. for now.',
      importance: 'mustAsk',
      why: 'It fixes the path rules you parse and check in one place, and it rules out a shell with a current directory. Relative paths with . and .. come back as an extension.',
    },
    {
      q: 'What should ls return, and in what order?',
      answer: 'The names directly inside a directory, sorted. For a file, just its own name.',
      importance: 'mustAsk',
      why: 'Sorted output picks the data structure: a [[tree-map|TreeMap]] of entries keeps names in order, so `ls` never sorts. It also makes every test deterministic.',
    },
    {
      q: 'Does a write replace the content or add to it, and must the directory already exist?',
      answer: 'A write replaces the whole content, and its directory must exist. mkdir creates missing parents, like mkdir -p.',
      importance: 'mustAsk',
      why: 'It settles two methods and their errors: writing into a missing directory fails with `NoSuchPathException` instead of quietly creating it.',
    },
    {
      q: 'What can find search on?',
      answer: 'Name, extension and size, and the rules combine with and, or and not. It returns files only, never directories.',
      importance: 'mustAsk',
      why: 'Rules that combine are the [[specification-pattern|Specification pattern]]: each rule is an object, and and, or and not build bigger ones. Miss this and you write a find method for every field.',
    },
    {
      q: 'Which operations need to be fast?',
      answer: 'Looking up a path and listing a directory. Find may walk the tree.',
      importance: 'useful',
      why: 'It sets the cost targets. The directory tree is a [[trie]] of names, so a lookup is one sorted-map lookup per name along the path, while find visits every entry below its start, which is fine.',
    },
    {
      q: 'How is a file size measured?',
      answer: 'In bytes of its content, encoded as UTF-8.',
      importance: 'useful',
      why: 'It pins down the size rules: "café" is 5 bytes, not 4 characters. Working the size out on each write means find never encodes a file.',
    },
    {
      q: 'Will there be more operations over the whole tree later?',
      answer: 'Probably. The total size of a directory is next on the list.',
      importance: 'useful',
      why: 'New operations over a fixed set of node types are what [[visitor-pattern|Visitor]] serves: each new walk is a new class, and the node classes stay untouched.',
    },
    {
      q: 'What do permissions look like: users and groups, or something simpler?',
      answer: 'Simpler. Each file or directory allows READ, WRITE, both or neither, and there is one user.',
      importance: 'useful',
      why: 'It keeps permissions to an enum and a set on each node. Owners and groups would add a user model and three sets of rights, which is a different round.',
    },
    {
      q: 'Can a directory be moved inside itself?',
      answer: 'No, that should fail.',
      importance: 'useful',
      why: 'It is the one move rule that needs both whole paths: moving /docs into /docs/old would cut the subtree off from the root.',
    },
    {
      q: 'Can two clients use the file system at the same time?',
      answer: 'Not in this round, but be ready to say how you would make it safe.',
      importance: 'useful',
      why: 'It keeps the code single-threaded, but you still owe an answer on what would be shared and how you would lock it.',
    },
    {
      q: 'Should the files survive a restart?',
      answer: 'No. Everything stays in memory.',
      importance: 'useful',
      why: 'No persistence means no disk format and no serializer: the tree of objects is the whole store.',
    },
    {
      q: 'Which file formats should we support?',
      answer: "Content is plain text, and its format is not the file system's concern.",
      importance: 'irrelevant',
      why: 'A file system stores content; what it means is the business of whoever reads it, so nothing in the design changes.',
    },
    {
      q: 'Should ls show directories in a different color?',
      answer: 'That is up to the terminal.',
      importance: 'irrelevant',
      why: 'Presentation sits outside the design: `ls` returns names, and the caller decides how to show them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Create directories, adding any missing parents as mkdir -p does.',
        'Write the whole content of a file and read it back; the directory must already exist.',
        "List a directory's entries in sorted name order; listing a file gives its own name.",
        'Find the files under a directory by name, extension and size, with rules combined by and, or and not.',
        'Move and rename files and directories, never onto a taken name or into themselves.',
        'Allow or deny reading and writing on each file and directory.',
      ],
      nonFunctional: [
        'Fast lookups: resolving a path costs one sorted-map lookup per name along it, and `ls` never sorts.',
        'Extensible: new search rules and new operations over the tree plug in without editing `Node`, `Directory` or `File`.',
        'Deterministic: sorted listings and a fixed walk order, so tests and demos repeat exactly.',
        'In-memory storage only: the tree of objects is the whole store.',
      ],
      outOfScope: [
        'Relative paths, a current directory, and . or .. inside paths (an extension adds them).',
        'Users, groups and owners: permissions belong to the entry, not to a person.',
        'Persistence, links, and several clients at once.',
      ],
    },
    useCases: [
      'A user makes /docs/drafts in one call, and every missing parent appears.',
      'A user writes a shopping list, reads it back, and lists /docs to see it next to drafts.',
      'A user finds every text file over 10 bytes anywhere under /docs.',
      'A user moves a finished plan out of drafts, then renames drafts to archive.',
      'A user makes a file read-only, and a later write to it is refused.',
    ],
    api: [
      {
        signature: 'void mkdir(String path)',
        description: 'Creates the directory and any missing parents. Throws NotADirectoryException when a file is in the way, and PermissionDeniedException when the directory it adds to lacks WRITE.',
      },
      {
        signature: 'List<String> ls(String path)',
        description: "The sorted names inside a directory, or a file's own name. Throws NoSuchPathException, or PermissionDeniedException for a directory without READ.",
      },
      {
        signature: 'void writeFile(String path, String content)',
        description: 'Creates the file or replaces its content. Throws NoSuchPathException when the directory is missing and NotAFileException when the path is a directory.',
      },
      {
        signature: 'String readFile(String path)',
        description: "The file's content. Throws NotAFileException for a directory and PermissionDeniedException for a file without READ.",
      },
      {
        signature: 'List<String> find(String start, FileFilter filter)',
        description: 'The paths of the matching files under start, depth first and in name order. Directories it cannot list are skipped.',
      },
      {
        signature: 'void move(String from, String to)',
        description: 'Moves a file or a whole directory to a new path. Throws PathAlreadyExistsException for a taken name and IllegalArgumentException for a move into itself.',
      },
      {
        signature: 'void setPermissions(String path, Set<Permission> permissions)',
        description: 'Replaces what an entry allows; an empty set allows nothing.',
      },
      {
        signature: 'static FileFilter hasExtension(String extension)',
        description: 'One of the rule factories, with named, largerThan and smallerThan. Rules combine with and, or and not.',
      },
    ],
    entities: [
      { name: 'FileSystem', why: 'The one class callers use. It parses paths, walks the tree and enforces every rule.' },
      { name: 'Path', why: 'A parsed absolute path: its names, checked once, with parent and child helpers.' },
      { name: 'Node', why: "The Composite's component: the sealed parent type a directory holds, carrying the permissions." },
      { name: 'Directory', why: 'The composite: its entries in a TreeMap, so names come out sorted.' },
      { name: 'File', why: 'The leaf: text content and its size in UTF-8 bytes, worked out on each write.' },
      { name: 'NodeVisitor', why: 'One operation over the tree, with a method for each kind of node.' },
      { name: 'FindVisitor', why: 'The search itself: it collects the paths of the files a filter matches.' },
      { name: 'FileFilter', why: 'One search rule; and, or and not combine rules into bigger ones.' },
      { name: 'FileInfo', why: "What a rule may look at: a file's path and size, as an immutable value." },
      { name: 'Permission', why: 'READ and WRITE, kept in an EnumSet on each node.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Composite',
        why: '`Directory` and `File` share the abstract `Node`, and a directory holds nodes, so directories nest to any depth. Code that walks the tree treats both alike, since `accept` works on either, and a `File` is the [[leaf]].',
      },
      {
        pattern: 'Visitor',
        why: "`Node.accept` sends each node to `visitFile` or `visitDirectory` on a `NodeVisitor`, which is [[double-dispatch|double dispatch]]. The node types are fixed at two while operations keep coming (find now, total size next), so each new walk is a new class and the model never changes. Java's own `Files.walkFileTree` walks real directories the same way with a `FileVisitor`, whose `SKIP_SUBTREE` result does what returning false from `visitDirectory` does here.",
      },
      {
        pattern: 'Specification',
        why: 'Each `FileFilter` answers one yes-or-no question about a file, and `and`, `or` and `not` build bigger rules from smaller ones, so "text files over 10 bytes, except the drafts" needs no new code. `FileFilter` is a [[functional-interface|functional interface]], so a one-off rule is a lambda.',
      },
      {
        pattern: 'Value Object',
        why: '`Path` and `FileInfo` are immutable [[record|records]]. A `Path` is checked once when it is parsed, so every method that takes one can trust it, and a rule that sees a `FileInfo` cannot change the tree.',
      },
      {
        pattern: 'Static Factory Method',
        why: '`Path.parse` and the factories `FileFilter.named`, `hasExtension`, `largerThan` and `smallerThan` say what they build and check their input in one place.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Iterator',
        why: 'Find wants every match, so the visitor walking the whole tree is simpler than an [[external-iterator|external iterator]], which needs its own stack of entries still to visit. When a caller must stop at the first match, an iterator earns its place, and the first-match extension adds one.',
      },
      {
        pattern: 'Singleton',
        why: 'Nothing about a file system says there can be only one, and every test builds a fresh tree. A static instance would carry files from one test into the next.',
      },
      {
        pattern: 'Repository',
        why: 'The tree is the store, and entries are found by walking paths, not by id. A repository interface would add a layer without hiding anything.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a change. A watch feature that tells listeners when a directory changes would bring it in.',
      },
    ],
    sequence: findSequence,
    solution,
    solutionNotes: {
      'inmemoryfilesystem/model/Directory.java:11': 'A TreeMap keeps the names sorted, so `ls` copies them in order instead of sorting on every call. Each lookup costs O(log k) for k entries.',
      'inmemoryfilesystem/model/Directory.java:44': "The structure drives the walk: each entry in name order, with its path built from the parent's. That fixed order is why find's results are deterministic.",
      'inmemoryfilesystem/model/Node.java:11': 'A [[sealed-type|sealed]] class: a node is a Directory or a File and nothing else, the fixed set of types that Visitor needs.',
      'inmemoryfilesystem/model/Node.java:12': 'Permissions live on the node, so they travel with it when it moves. An [[enum-set|EnumSet]] stores the allowed values as bits.',
      'inmemoryfilesystem/model/Path.java:26': 'split with a limit of -1 keeps trailing empty strings, so /docs/ yields an empty name and is rejected instead of quietly meaning /docs.',
      'inmemoryfilesystem/model/Path.java:63': 'The "inside itself" rule compares names, not nodes: /docs/archive starts with every name in /docs.',
      'inmemoryfilesystem/model/File.java:21': 'The size is worked out once per write, so find never encodes content while it walks.',
      'inmemoryfilesystem/search/FileFilter.java:13': '`and` returns a new rule that asks both rules: rules compose without a new class, which is the Specification pattern written with lambdas.',
      'inmemoryfilesystem/search/FindVisitor.java:32': 'Returning false skips a directory and everything below it. That is how find respects READ without one permission check in the walk itself.',
      'inmemoryfilesystem/service/FileSystem.java:26': 'The whole path is parsed and checked before any change, so a path with an empty name never leaves half a tree behind.',
      'inmemoryfilesystem/service/FileSystem.java:77': 'One FindVisitor per call: it holds the matches of this search only, so two searches never share state.',
      'inmemoryfilesystem/service/FileSystem.java:86': 'The rules that need no lookup run first, including the move-into-itself rule, which would otherwise cut a subtree off from the root.',
      'inmemoryfilesystem/service/FileSystem.java:90': 'Both directories must allow WRITE before anything changes, so a refused move leaves the entry where it was.',
      'inmemoryfilesystem/service/FileSystem.java:95': 'The move itself: one removal and one insertion. The node and everything below it stay untouched, so moving a big directory costs the same as moving a file.',
      'inmemoryfilesystem/service/FileSystem.java:105': 'A rename is a move inside the same directory, and `child` rejects a new name with a slash or a dot name.',
      'inmemoryfilesystem/service/FileSystem.java:137': 'mkdir checks WRITE only where it adds a directory, so it can make /docs/photos/2026 inside a read-only /docs when photos already exists.',
    },
    demoOutput: demoOutput('in-memory-file-system-p3'),
    concurrency: `**What would be shared.** The whole tree: every directory's map of entries, every file's content and size, and every node's permissions. Two clients would race on [[check-then-act]] steps such as "is the name free? then add it" in \`writeFile\` and \`move\`, and a find could walk a directory while a move changes it underneath.

**One lock for the file system.** The simple answer is one [[read-write-lock|read-write lock]], a \`ReentrantReadWriteLock\`, for the whole tree. \`ls\`, \`readFile\` and \`find\` share the read lock, while \`mkdir\`, \`writeFile\`, \`move\`, \`rename\` and \`setPermissions\` take the write lock, so each check-then-act runs alone. Every change touches a handful of map entries, so writers wait briefly; only a long find holds them back.

**Why not a lock per directory.** Per-directory locks let writers in different directories work at once: a lookup takes locks [[hand-over-hand-locking|hand over hand]] down the path, and \`writeFile\` holds only its parent. Renames break this design. A move must lock two parent directories in a fixed [[lock-ordering|order]] to avoid [[deadlock]], and its "not inside itself" check depends on every directory between them, which other moves can change at the same time.

**The rename problem in one example.** Two moves run at once, \`/a\` to \`/b/a\` and \`/b\` to \`/a/b\`, and each passes the check, since neither target lies inside its own source at that moment. Run both and \`a\` and \`b\` become each other's children: a loop cut off from the root. Linux avoids this with one rename lock per file system for moves between directories, which is the single lock again, kept for the hard case.`,
    edgeCases: [
      'mkdir of a directory that already exists changes nothing, and mkdir of / is fine.',
      'A path that runs through a file, such as /notes.txt/more, throws NotADirectoryException rather than NoSuchPathException.',
      '/docs/, /docs//old, docs and /docs/.. are all rejected before anything is created.',
      'An empty file has size 0, and "café" is 5 bytes, not 4.',
      'find skips directories without READ, but throws PermissionDeniedException when its start directory lacks READ.',
      'Moving /docs to /docs/archive/docs, or onto itself, throws IllegalArgumentException; moving onto / throws PathAlreadyExistsException.',
      'A read-only file can still be renamed, because a rename changes its directory, not the file.',
      'Changing the set passed to setPermissions afterwards changes nothing, because the node copies it.',
    ],
    testsExplained: [
      {
        test: "ls lists a directory's files and directories together, in name order",
        proves: 'A TreeMap per directory gives sorted names with no sort in ls, and files and directories share one map because both are nodes.',
      },
      {
        test: 'a rejected path creates nothing, not even the valid directories before it',
        proves: 'The whole path is checked before the walk begins, so mkdir never leaves part of a bad path behind.',
      },
      {
        test: "find lists every file depth first, with each directory's entries in name order",
        proves: 'The walk order is fixed: entries in TreeMap order, and each subtree before the next sibling.',
      },
      {
        test: 'rules nest: text or markdown files, but not the ones named todo.txt',
        proves: 'and, or and not return rules that accept further rules, so combinations nest to any depth.',
      },
      {
        test: "a file's size is its content's length in UTF-8 bytes",
        proves: 'Sizes count bytes, not characters, so the size rules mean the same for every language.',
      },
      {
        test: 'move takes a directory with everything inside it',
        proves: 'A move rehangs one node, and the whole subtree comes along without being copied.',
      },
      {
        test: 'a directory cannot be moved inside itself',
        proves: 'The path check refuses a move that would cut a subtree off from the root.',
      },
      {
        test: 'moving out of a directory without WRITE is refused, and nothing moves',
        proves: 'Permissions on both ends are checked before either map changes.',
      },
      {
        test: 'find skips directories without READ, and everything inside them',
        proves: "FindVisitor's visitDirectory returns false, so the directory never walks its entries.",
      },
      {
        test: 'the model never depends on the search package, so a new kind of search never edits a node',
        proves: 'An ArchUnit rule keeps searches out of Node, Directory and File, which is what the Visitor promises.',
      },
      {
        test: 'FileSystem hands out names and text, never its nodes',
        proves: "A caller can never hold a node and change the tree behind the file system's back.",
      },
    ],
    extensions: [
      {
        whatIf: 'What if you need the total size of a directory, as du reports it?',
        change:
          'Write one new visitor, `SizeVisitor`, that adds up `file.size()` in `visitFile` and skips unreadable directories in `visitDirectory`, then add a short `totalSize` method to `FileSystem`. `Node`, `Directory` and `File` do not change at all: new operations over a fixed set of node types are exactly what [[visitor-pattern|Visitor]] is for. Because `accept` works on a file too, the size of a single file needs no special case.',
        before: pickFiles(solution, ['inmemoryfilesystem/service/FileSystem.java']),
        after: unitFiles(`${EXT}/ext-disk-usage`, { only: ['SizeVisitor.java', 'FileSystem.java'] }),
      },
      {
        whatIf: 'What if paths may contain . and .., such as /docs/drafts/../notes.txt?',
        change:
          'Only `Path.parse` changes. It walks the names with a [[deque]], dropping each `.` and letting each `..` remove the name before it, which is [[path-normalization]], and a `..` at the root stays at the root, as in Unix. Every `FileSystem` method parses through it, so all of them accept the new paths without an edit: parsing in one place made this a one-file change.',
        before: pickFiles(solution, ['inmemoryfilesystem/model/Path.java']),
        after: unitFiles(`${EXT}/ext-dot-segments`, { only: ['Path.java'] }),
      },
      {
        whatIf: 'What if a search should stop at the first match, such as checking whether any file is over a gigabyte?',
        change:
          'A visitor always walks the whole tree, because the tree drives the walk. `FileWalker` is an [[external-iterator|external iterator]] instead: it keeps a stack of entries still to visit and hands out one file per `next()`, in find\'s order, so `findFirst` returns as soon as a rule matches. This is the [[iterator-pattern|Iterator pattern]], and the reason the main solution skips it: find wants every match.',
        before: pickFiles(solution, ['inmemoryfilesystem/service/FileSystem.java']),
        after: unitFiles(`${EXT}/ext-first-match`, { only: ['FileWalker.java', 'FileSystem.java'] }),
      },
    ],
    complexity: [
      { operation: 'resolve a path of d names (every call starts here)', time: 'O(d log k): one TreeMap lookup per name, k entries per directory', space: 'O(d) for the parsed names' },
      { operation: 'ls of a directory with k entries', time: 'O(d log k + k): the names are already sorted, so ls only copies them', space: 'O(k) for the copy' },
      { operation: 'mkdir, or writeFile of c bytes', time: 'O(d log k), plus O(c) to measure the content', space: 'O(d)' },
      { operation: 'find over n entries, h levels deep', time: "O(n·h): every entry once, each path built from its parent's in O(h)", space: 'O(h) for the walk, plus O(m) for m matches' },
      { operation: 'move or rename', time: 'O(d log k): one removal and one insertion, however big the subtree', space: 'O(d)' },
    ],
    mistakes: [
      "Storing each entry's name, and often its parent, inside the node as well as in the parent's map. The two copies drift apart, and every rename has to update both.",
      'Keeping entries in a HashMap and sorting on every ls. A TreeMap gives sorted names for free, and sorted output is what makes the tests deterministic.',
      'Splitting paths with `split("/")` and no limit, which silently drops trailing empty names, so /docs/ quietly means /docs.',
      'A find method per field: findByName, findBySize, findByNameAndSize and so on. Composable rules replace the whole family.',
      'Putting find, total size and tree printing into Node, Directory and File. Every new operation then edits every node class, which a visitor avoids.',
      'Forgetting the move-into-itself check. The moved subtree is cut off from the root and lost.',
      'Checking permissions after the first change in a move, so a refused move leaves the entry removed from its old directory and never added to the new one.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'mkdir, ls, writeFile and readFile work, with clear errors for missing paths and the wrong kind of entry.',
          'Paths are parsed in one place, and ls returns sorted names.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Uses Composite for the tree and composable rule objects for find, and explains why a TreeMap beats sorting in ls.',
          'A move rehangs one node, runs every check first, and refuses a move into itself.',
        ],
      },
      {
        level: 'senior',
        signals: [
          "Explains why names belong in the parent's map, and how that keeps move and rename proportional to the path's depth.",
          'Weighs Visitor against Iterator, and shows why per-directory locks break on renames with the two crossing moves.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you make the file system safe for several clients at once?',
      a: 'Start with one read-write lock for the whole tree: lookups, ls and find share the read lock, and every change takes the write lock, so each check-then-act runs alone. Per-directory locks look faster, but a move needs two directories plus a check that depends on the path between them, and two crossing moves can each pass it and build a loop. Linux makes the same call and serializes moves between directories with one lock per file system.',
    },
    {
      q: 'How would you add a new kind of search, such as files changed after a date?',
      a: 'Give `File` a modified time, set from an injected `Clock` on each write, add it to `FileInfo`, and add a `modifiedAfter(Instant)` factory to `FileFilter`. `FileSystem` and the walk stay the same, and the new rule combines with the old ones through and, or and not.',
    },
    {
      q: 'How would you support cd and relative paths?',
      a: 'Keep `FileSystem` absolute and add a small `Shell` object that holds the current directory as a `Path`. The shell resolves each relative path against it, normalizing . and .., and passes the absolute result on, so the file system never learns about a current directory.',
    },
    {
      q: 'What changes if you add symbolic links?',
      a: 'A third node type, so every visitor needs a `visitLink` method: that is the price of Visitor, where new operations are cheap and new types are not. Lookups must also follow links and stop on a loop, for example by counting the links one lookup has followed.',
    },
    {
      q: 'Why does find return paths instead of the File objects?',
      a: 'A `File` is part of the live tree, so a caller holding one could change its content behind every check and permission. Paths and `FileInfo` values are safe to hand out, and the caller can read any file through the file system.',
    },
    {
      q: 'How would you add users and groups to the permissions?',
      a: 'Each node gets an owner, a group, and three permission sets for the owner, the group and everyone else, as Unix does. Every check then needs the calling user, so the methods take a user or a session object that carries one.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'mkdir, ls, read, write, find, move, rename and permissions behave as the parts describe, edge cases included.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Composite for the tree, Visitor for walks and Specification for find, each with a reason, and no Singleton.', weight: 15, lessonId: 'composite' },
    { area: 'extensibility', item: 'New search rules and new operations over the tree plug in without editing Node, Directory or File.', weight: 15, lessonId: 'specification-interpreter' },
    { area: 'responsibilities', item: 'FileSystem runs the operations, Path parses, nodes hold the tree, and each search lives in its own visitor or rule.', weight: 15, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad paths fail before any change, each wrong kind of entry has its own exception, and a refused call changes nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Callers get names, text and values, never live nodes, and every field is private.', weight: 10, lessonId: 'encapsulation' },
    { area: 'naming', item: 'Method names mirror the shell (mkdir, ls, find), and a Path type replaces raw strings inside the design.', weight: 5, lessonId: 'naming' },
    { area: 'tests', item: 'Tests cover sorted listings, walk order, nested rules and refused moves, and Main runs every part.', weight: 10, lessonId: 'testing-demoing' },
  ],
};

export default problem;
