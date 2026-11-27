import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/task-manager';

/** The task manager's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'specs',
      name: 'TaskSpecs',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'anyTask', params: '', returns: 'TaskSpec', isStatic: true },
        { visibility: '+', name: 'hasTag', params: 'tag', returns: 'TaskSpec', isStatic: true },
        { visibility: '+', name: 'priorityAtLeast', params: 'priority', returns: 'TaskSpec', isStatic: true },
        { visibility: '+', name: 'overdueOn', params: 'today', returns: 'TaskSpec', isStatic: true },
      ],
    },
    {
      id: 'spec',
      name: 'TaskSpec',
      kind: 'interface',
      x: 2,
      y: 26,
      fields: [],
      methods: [
        { visibility: '+', name: 'isSatisfiedBy', params: 'task: Task', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'and', params: 'other: TaskSpec', returns: 'TaskSpec' },
        { visibility: '+', name: 'or', params: 'other: TaskSpec', returns: 'TaskSpec' },
        { visibility: '+', name: 'not', params: '', returns: 'TaskSpec' },
      ],
    },
    {
      id: 'order',
      name: 'TaskOrder',
      kind: 'class',
      x: 2,
      y: 50,
      fields: [],
      methods: [
        { visibility: '+', name: 'byDueDate', params: '', returns: 'Comparator<Task>', isStatic: true },
        { visibility: '+', name: 'byPriority', params: '', returns: 'Comparator<Task>', isStatic: true },
        { visibility: '+', name: 'byTitle', params: '', returns: 'Comparator<Task>', isStatic: true },
      ],
    },
    {
      id: 'task',
      name: 'Task',
      kind: 'record',
      x: 2,
      y: 76,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'details', type: 'TaskDetails', isFinal: true },
        { visibility: '-', name: 'tags', type: 'Set<String>', isFinal: true },
        { visibility: '-', name: 'status', type: 'TaskStatus', isFinal: true },
        { visibility: '-', name: 'createdAt', type: 'Instant', isFinal: true },
        { visibility: '-', name: 'updatedAt', type: 'Instant', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'details',
      name: 'TaskDetails',
      kind: 'record',
      x: 2,
      y: 108,
      fields: [
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'priority', type: 'Priority', isFinal: true },
        { visibility: '-', name: 'due', type: 'LocalDate', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'priority',
      name: 'Priority',
      kind: 'enum',
      x: 56,
      y: 108,
      constants: ['LOW', 'MEDIUM', 'HIGH'],
      fields: [],
      methods: [],
    },
    {
      id: 'manager',
      name: 'TaskManager',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [
        { visibility: '-', name: 'store', type: 'TaskStore', isFinal: true },
        { visibility: '-', name: 'history', type: 'CommandHistory', isFinal: true, since: 2 },
        { visibility: '-', name: 'log', type: 'List<ActivityEntry>', isFinal: true, since: 2 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'nextNumber', type: 'int' },
      ],
      methods: [
        { visibility: '+', name: 'create', params: 'details: TaskDetails', returns: 'Task' },
        { visibility: '+', name: 'update', params: 'id, details', returns: 'Task' },
        { visibility: '+', name: 'tag', params: 'id, tag', returns: 'Task' },
        { visibility: '+', name: 'complete', params: 'id: String', returns: 'Task' },
        { visibility: '+', name: 'find', params: 'id: String', returns: 'Optional<Task>' },
        { visibility: '+', name: 'search', params: 'filter, order', returns: 'List<Task>', since: 1 },
        { visibility: '+', name: 'undo', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'redo', params: '', returns: 'void', since: 2 },
        { visibility: '+', name: 'activityLog', params: '', returns: 'List<ActivityEntry>', since: 2 },
      ],
    },
    {
      id: 'store',
      name: 'TaskStore',
      kind: 'class',
      x: 62,
      y: 56,
      fields: [{ visibility: '-', name: 'byId', type: 'Map<String, Task>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'put', params: 'task: Task', returns: 'void' },
        { visibility: '+', name: 'remove', params: 'id: String', returns: 'void' },
        { visibility: '+', name: 'find', params: 'id: String', returns: 'Optional<Task>' },
        { visibility: '+', name: 'all', params: '', returns: 'List<Task>' },
      ],
    },
    {
      id: 'history',
      name: 'CommandHistory',
      kind: 'class',
      x: 124,
      y: 2,
      fields: [
        { visibility: '-', name: 'undoStack', type: 'Deque<TaskCommand>', isFinal: true },
        { visibility: '-', name: 'redoStack', type: 'Deque<TaskCommand>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'run', params: 'command: TaskCommand', returns: 'void' },
        { visibility: '+', name: 'undo', params: '', returns: 'TaskCommand' },
        { visibility: '+', name: 'redo', params: '', returns: 'TaskCommand' },
      ],
    },
    {
      id: 'command',
      name: 'TaskCommand',
      kind: 'interface',
      x: 124,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'undo', params: '', returns: 'void', isAbstract: true },
        { visibility: '+', name: 'description', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'edit',
      name: 'EditTaskCommand',
      kind: 'class',
      x: 124,
      y: 56,
      fields: [
        { visibility: '-', name: 'store', type: 'TaskStore', isFinal: true },
        { visibility: '-', name: 'before', type: 'Task', isFinal: true },
        { visibility: '-', name: 'after', type: 'Task', isFinal: true },
        { visibility: '-', name: 'description', type: 'String', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'execute', params: '', returns: 'void' },
        { visibility: '+', name: 'undo', params: '', returns: 'void' },
      ],
    },
  ],
  relations: [
    { id: 'r-store', from: 'manager', to: 'store', kind: 'association', navigable: true, label: 'store', toMultiplicity: '1', field: 'store' },
    { id: 'r-tasks', from: 'store', to: 'task', kind: 'association', navigable: true, label: 'byId', toMultiplicity: '0..*', field: 'byId' },
    { id: 'r-details', from: 'task', to: 'details', kind: 'association', navigable: true, toMultiplicity: '1', field: 'details' },
    { id: 'r-priority', from: 'details', to: 'priority', kind: 'association', navigable: true, toMultiplicity: '1', field: 'priority' },
    { id: 'r-filters', from: 'manager', to: 'spec', kind: 'dependency', label: 'filters with' },
    { id: 'r-creates', from: 'specs', to: 'spec', kind: 'dependency', label: 'creates' },
    { id: 'r-compares', from: 'order', to: 'task', kind: 'dependency', label: 'compares' },
    { id: 'r-history', from: 'manager', to: 'history', kind: 'association', navigable: true, label: 'history', toMultiplicity: '1', field: 'history' },
    { id: 'r-stack', from: 'history', to: 'command', kind: 'association', navigable: true, label: 'undoStack', toMultiplicity: '0..*', field: 'undoStack' },
    { id: 'r-edit', from: 'edit', to: 'command', kind: 'realization' },
    { id: 'r-receiver', from: 'edit', to: 'store', kind: 'association', navigable: true, label: 'store', toMultiplicity: '1', field: 'store' },
    { id: 'r-runs', from: 'manager', to: 'command', kind: 'dependency', label: 'runs' },
  ],
  stages: [
    {
      caption: 'Part 1: TaskManager keeps the current version of each task in a TaskStore, and every task is an immutable record.',
      add: ['manager', 'store', 'task', 'details', 'priority', 'r-store', 'r-tasks', 'r-details', 'r-priority'],
      focus: ['manager'],
    },
    {
      caption: 'Part 2: filters become TaskSpec rules that combine, and orders become comparators that TaskOrder names.',
      add: ['spec', 'specs', 'order', 'r-filters', 'r-creates', 'r-compares'],
      focus: ['spec', 'order'],
    },
    {
      caption: 'Part 3: every change becomes a TaskCommand, run by a CommandHistory that keeps the undo and redo stacks. CreateTaskCommand, not drawn, has the same shape as EditTaskCommand.',
      add: ['history', 'command', 'edit', 'r-history', 'r-stack', 'r-edit', 'r-receiver', 'r-runs'],
      focus: ['history', 'command'],
    },
  ],
};

/** Tagging a task, as the final solution runs it. */
const tagSequence: SequenceSpec = {
  participants: [
    { id: 'driver', label: 'driver', kind: 'actor' },
    { id: 'manager', label: 'tasks: TaskManager' },
    { id: 'command', label: 'command: EditTaskCommand' },
    { id: 'history', label: 'history: CommandHistory' },
    { id: 'store', label: 'store: TaskStore' },
  ],
  messages: [
    {
      from: 'driver',
      to: 'manager',
      label: 'tag("T1", "Errand")',
      kind: 'sync',
      caption: 'The driver asks for a change. TaskManager trims and lower-cases the tag, finds T1, and checks that it is not tagged errand already.',
    },
    {
      from: 'manager',
      to: 'command',
      label: 'new EditTaskCommand(store, before, after, "tagged T1 #errand")',
      kind: 'create',
      caption: 'It builds the next version of T1 with the clock\'s time. The command holds both versions and the line for the log; nothing has changed yet.',
    },
    { from: 'manager', to: 'history', label: 'run(command)', kind: 'sync', caption: 'TaskManager never changes the store directly. It hands the command to the history.' },
    { from: 'history', to: 'command', label: 'execute()', kind: 'sync', caption: 'The history runs the command...' },
    { from: 'command', to: 'store', label: 'put(after)', kind: 'sync', caption: '...which puts the new version of T1 in the store, in the same place in the list.' },
    { from: 'history', to: 'manager', label: '', kind: 'return', caption: 'The command goes on the undo stack, and the redo stack is cleared.' },
    {
      from: 'manager',
      to: 'driver',
      label: 'T1 #errand',
      kind: 'return',
      caption: 'TaskManager logs "tagged T1 #errand" with the clock\'s time and returns the new version. A later undo pops this same command and puts the old version back.',
    },
  ],
};

const parts = [
  problemPart('task-manager', 1, diagram, {
    requirement: 'Part 1: people create tasks with a title, priority and due date, edit them, tag them and mark them done.',
    brief: `Build \`TaskManager\` in \`taskmanager.service\`. \`Task\`, \`TaskDetails\`, \`Priority\`, \`TaskStatus\`, \`TaskNotFoundException\` and \`ManualClock\` are given, and \`Task\` is an immutable record with \`withDetails\`, \`withTags\` and \`withStatus\` helpers. The tests call:

- \`new TaskManager(Clock clock)\`.
- \`Task create(TaskDetails details)\` makes an \`OPEN\` task with no tags. Ids are \`"T1"\`, \`"T2"\` and so on, never reused, and \`createdAt\` and \`updatedAt\` both come from the clock.
- \`Task update(String id, TaskDetails details)\` stores a new version with the new details and \`updatedAt\` set to now. Details equal to the current ones change nothing.
- \`Task tag(String id, String tag)\` and \`Task untag(String id, String tag)\` add and remove a tag, trimmed and in lower case, so \`"  Errand "\` is stored as \`"errand"\`. Adding a tag the task has, or removing one it lacks, changes nothing. A blank tag throws \`IllegalArgumentException\`.
- \`Task complete(String id)\` marks an open task \`DONE\`. Completing a done task throws \`IllegalStateException\`.
- \`Optional<Task> find(String id)\`, and \`List<Task> all()\` in the order the tasks were created.

Every change method throws \`TaskNotFoundException\` for an unknown id, and a refused call changes nothing. "Changes nothing" means the method returns the current version and \`updatedAt\` stays as it was.`,
    hints: [
      'Keep the current version of each task in a map from id to task. A `LinkedHashMap` also remembers the order the tasks were created, which is exactly what `all()` needs.',
      'Tasks are immutable, so an edit is "build the next version, then put it in the map", with helpers such as `current.withTags(newTags, clock.instant())`.',
      'Check before you change: normalize the tag, look up the task (throwing `TaskNotFoundException`), test for "nothing to do", and only then store. A counter makes the ids: `"T" + nextNumber++`.',
    ],
    solutionNotes:
      'Every task lives in a small `TaskStore`, a `LinkedHashMap` from id to the current version, so `all()` comes back in creation order for free. Because `Task` is immutable, each edit builds the next version with the clock\'s time and puts it in the store. Each method checks everything first and treats "nothing to do" as a real answer, which part 3 relies on: a change that changes nothing must never become something to undo.',
    openFirst: 'taskmanager/service/TaskManager.java',
  }),
  problemPart('task-manager', 2, diagram, {
    requirement: 'Part 2: people want to filter their tasks, such as open errands or anything overdue, and sort them by due date, priority or title.',
    brief: `Two kinds of rules will keep growing, so each gets a home. A filter is a \`TaskSpec\`, whose one method is \`isSatisfiedBy(Task task)\`, and an order is a plain \`Comparator<Task>\`. The stubs to fill in:

- In \`TaskSpec\`, the default methods \`and(other)\`, \`or(other)\` and \`not()\`, each returning a new \`TaskSpec\`.
- In \`TaskSpecs\`, the basic rules: \`anyTask()\`, \`hasTag(tag)\` (trimmed, in any case), \`hasStatus(status)\`, \`priorityAtLeast(priority)\` (that priority or higher), \`dueBefore(date)\` (strictly before), \`overdueOn(today)\` (open and due before today) and \`titleContains(text)\` (ignoring case).
- In \`TaskOrder\`, the orders: \`byDueDate()\` (earliest first), \`byPriority()\` (\`HIGH\` first), \`byTitle()\` (A to Z, ignoring case) and \`byLastUpdated()\` (newest change first).
- In \`TaskManager\`, \`List<Task> search(TaskSpec filter)\` in creation order, and \`List<Task> search(TaskSpec filter, Comparator<Task> order)\`, where tasks the order ranks equal keep their creation order.

Both searches return a list the caller cannot change. For example, \`search(TaskSpecs.hasTag("errand").and(TaskSpecs.hasStatus(TaskStatus.OPEN)), TaskOrder.byPriority())\` lists the open errands, most urgent first. The part 1 rules still hold.`,
    hints: [
      'A `TaskSpec` has one abstract method, so each rule can be a lambda: `hasStatus` is `task -> task.status() == status`. The default `and` returns a lambda that asks both rules.',
      '`Priority` lists its values from `LOW` to `HIGH`, so "at least" is `task.priority().compareTo(priority) >= 0`, and "`HIGH` first" is a comparator on priority, reversed.',
      'A search is a stream: `filter(filter::isSatisfiedBy)`, then `sorted(order)`, then `toList()`. Sorting a stream that keeps creation order is stable, so ties stay in creation order with no tie-breaker.',
    ],
    solutionNotes:
      'Filters became the [[specification-pattern|Specification pattern]]: small `TaskSpec` rules that combine with `and`, `or` and `not`, so "overdue errands" is two rules joined rather than a new method on `TaskManager`. Orders are plain comparators, a [[strategy-pattern|strategy]] the caller passes in. `search` never changes when a new rule or order arrives, and a [[stable-sort|stable sort]] keeps ties in creation order.',
    openFirst: 'taskmanager/spec/TaskSpec.java',
  }),
  problemPart('task-manager', 3, diagram, {
    requirement: 'Part 3: people want to undo and redo their changes, and to read an activity log of everything that happened.',
    brief: `Every change from part 1 must now be undoable. \`TaskCommand\` (\`execute\`, \`undo\` and \`description\`) and \`ActivityEntry\` (a time and a line of text) are given, and \`TaskManager\` gets five new methods:

- \`void undo()\` reverses the latest change that has not been undone, and \`void redo()\` makes the latest undone change again. Each throws \`IllegalStateException\` when there is nothing to undo or redo.
- \`boolean canUndo()\` and \`boolean canRedo()\` say whether those calls would work.
- \`List<ActivityEntry> activityLog()\` lists every change, undo and redo, oldest first, each with the clock's time when it happened. The caller cannot change the list.

The log lines are exact: \`created T1 "Buy oat milk"\`, \`updated T1\`, \`tagged T1 #errand\`, \`untagged T1 #errand\` and \`completed T1\`, and undoing or redoing one of them logs \`undid: completed T1\` or \`redid: completed T1\`. Undo puts a task back exactly as it was, \`updatedAt\` included, and undoing a create removes the task. A new change clears everything that could be redone. Changes that change nothing, and refused changes, are neither logged nor undoable, and ids are never reused.

A design check makes sure \`TaskManager\` works through \`TaskCommand\` objects. The part 1 and part 2 rules still hold.`,
    hints: [
      'Make every change an object: a command that knows how to execute and undo itself. Two stacks of commands, one for undo and one for redo, do the rest.',
      'Tasks are immutable, so one edit command can hold the version before and the version after: execute puts "after" in the store, and undo puts "before" back. Creating a task needs its own command, whose undo removes it.',
      'Send every change through one private method that runs the command, pushes it on the undo stack, clears the redo stack and adds a log entry. `undo()` pops a command, calls its `undo()`, pushes it onto redo and logs `"undid: "` plus its description.',
    ],
    solutionNotes:
      'Each change is now a [[command-pattern|command]] object, run by a `CommandHistory` that keeps the [[undo-stack|undo and redo stacks]]. Because tasks are immutable, one `EditTaskCommand` covers updates, tags and completion: it remembers the version before and after, and undo simply puts the old one back. `TaskManager` sends every change through one private `run` method, so logging, undo and redo can never drift apart.',
    openFirst: 'taskmanager/service/TaskManager.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'task-manager',
  number: 9,
  title: 'Task manager',
  tier: 1,
  flagship: false,
  styles: ['OOD', 'MC'],
  minutes: 90,
  prompt: 'Design a task manager. People create tasks, edit them, tag them and mark them done.',
  askTheInterviewer: [
    {
      q: 'What does a task hold?',
      answer: 'A title, a priority (low, medium or high), a due date, any number of tags, and whether it is open or done.',
      importance: 'mustAsk',
      why: 'It fixes the [[value-object|value objects]] and the [[enum|enums]]: `TaskDetails`, `Priority` and `TaskStatus`. Every later rule, from filters to sorting, reads these fields.',
    },
    {
      q: 'Can a task be edited after it is created, or reopened once it is done?',
      answer: 'Title, priority, due date and tags can change at any time, even on a done task. Reopening only happens through undo.',
      importance: 'mustAsk',
      why: 'It decides which changes exist, and so which commands part 3 will need. It also tells you that completing a done task is an error, not a toggle.',
    },
    {
      q: 'How will people find their tasks?',
      answer: 'By combining filters such as tag, status, priority and overdue, and sorting by due date, priority or title. New filters will keep coming.',
      importance: 'mustAsk',
      why: '"New filters will keep coming" marks filtering as a [[variation-point|variation point]]. One method per filter would grow forever, while composable [[specification-pattern|specifications]] do not.',
    },
    {
      q: 'Should changes be undoable?',
      answer: 'Yes: any number of steps back and forward, and a log of what happened.',
      importance: 'mustAsk',
      why: 'Undo shapes the whole design. If every change is an object from the start, undo, redo and the log all come from one place.',
    },
    {
      q: 'What should happen with a change that changes nothing, such as adding a tag twice?',
      answer: 'Nothing at all: no error and no log entry.',
      importance: 'useful',
      why: 'It keeps no-op changes out of the undo history, so an undo never seems to do nothing.',
    },
    {
      q: 'Are tags case-sensitive?',
      answer: 'No. "Errand" and "errand" are the same tag.',
      importance: 'useful',
      why: 'Normalizing in one place means filters and edits agree, and a duplicate tag cannot sneak in.',
    },
    {
      q: 'What time zone decides whether a task is overdue?',
      answer: 'Use UTC for this round, and take the time from a clock you are given.',
      importance: 'useful',
      why: "It calls for an injected [[clock|Clock]], so tests can fix today's date and the log's timestamps.",
    },
    {
      q: 'Do several people share one list at the same time?',
      answer: 'Each person has their own list, and only one session edits it at a time.',
      importance: 'useful',
      why: 'It keeps locks out of the parts, but you should still say what would be shared if two sessions arrived together.',
    },
    {
      q: 'Do tasks need to survive a restart?',
      answer: 'No. Keep everything in memory.',
      importance: 'useful',
      why: 'An in-memory store keeps the round on the design, and a [[repository]] could replace it later.',
    },
    {
      q: 'How far back should undo go?',
      answer: 'As far as you like for now. We may cap it later.',
      importance: 'useful',
      why: 'A plain stack is fine today, and a cap is a likely follow-up that should touch one class.',
    },
    {
      q: 'What color should high-priority tasks be?',
      answer: 'That is for the screen designers.',
      importance: 'irrelevant',
      why: 'Presentation never changes the classes or the rules.',
    },
    {
      q: 'Which database should hold the tasks?',
      answer: 'None. This round is in memory.',
      importance: 'irrelevant',
      why: 'Storage was already ruled out, and no class here depends on a database.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Create a task with a title, priority and due date, and get back its id.',
        "Edit a task's details and tags, and mark it done.",
        'Search tasks with filters that combine, sorted by due date, priority, title or last change.',
        'Undo and redo any number of changes, and list every change, undo and redo with its time.',
      ],
      nonFunctional: [
        'Extensible: a new filter or sort order is a new rule, not a change to `TaskManager`.',
        'Predictable: time comes from an injected `Clock`, and ties in a sort keep creation order.',
        'In-memory storage only, with immutable tasks that are safe to hand to any caller.',
      ],
      outOfScope: [
        'Sharing one list between people, and several sessions editing at once.',
        'Reminders, recurring tasks and notifications.',
        'Keeping tasks across restarts.',
      ],
    },
    useCases: [
      'A person adds "Buy oat milk", high priority, due tomorrow, and tags it errand.',
      'They ask for their open errands, most urgent first.',
      'They mark a task done by mistake and undo it.',
      'They read the activity log to see what changed this morning.',
    ],
    api: [
      { signature: 'Task create(TaskDetails details)', description: "Creates an open task with the next id and the clock's time." },
      { signature: 'Task update(String id, TaskDetails details)', description: 'Stores a new version with new details. Throws TaskNotFoundException for an unknown id.' },
      { signature: 'Task tag(String id, String tag)', description: 'Adds a tag in lower case; untag removes one. A blank tag throws IllegalArgumentException.' },
      { signature: 'Task complete(String id)', description: 'Marks an open task done. Throws IllegalStateException if it is already done.' },
      { signature: 'List<Task> search(TaskSpec filter, Comparator<Task> order)', description: 'The matching tasks, sorted, with ties in creation order, in a list the caller cannot change.' },
      { signature: 'void undo()', description: 'Reverses the latest change, and redo makes it again. Both throw IllegalStateException when there is nothing to do.' },
      { signature: 'List<ActivityEntry> activityLog()', description: 'Every change, undo and redo, oldest first, with the time each one happened.' },
    ],
    entities: [
      { name: 'TaskManager', why: 'The service the driver calls. It checks the rules, builds each new version and runs it as a command.' },
      { name: 'TaskStore', why: 'The current version of every task, in creation order; shared by the manager and the commands.' },
      { name: 'Task', why: 'An immutable record. Every change makes a new version, which is what keeps undo simple.' },
      { name: 'TaskDetails', why: 'What a person types: a title, a priority and a due date, validated in one place.' },
      { name: 'Priority', why: 'An enum listed from LOW to HIGH, so "at least" and "highest first" are one comparison.' },
      { name: 'TaskSpec', why: 'A filter rule that combines with and, or and not.' },
      { name: 'TaskSpecs', why: 'Static factory methods for the basic rules, such as hasTag and overdueOn.' },
      { name: 'TaskOrder', why: 'Named comparators for the common sort orders.' },
      { name: 'CommandHistory', why: 'The undo and redo stacks; the only class that knows the order of changes.' },
      { name: 'TaskCommand', why: 'One change as an object, with execute, undo and a line for the log.' },
      { name: 'EditTaskCommand', why: 'Swaps one version of a task for the next, and back again on undo.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Command',
        why: 'Every change is a `TaskCommand` with `execute`, `undo` and a description, run by `CommandHistory`. Undo, redo and the activity log all work on the same objects, so a new kind of change means one new command, not edits to three features.',
      },
      {
        pattern: 'Specification',
        why: '`TaskSpec` rules combine with `and`, `or` and `not`, so "overdue errands" is two small rules joined, and `search` never changes when a new filter arrives.',
      },
      {
        pattern: 'Strategy',
        why: 'Each sort order is a `Comparator<Task>` that the caller chooses. `TaskOrder` names the common ones, and they combine with `thenComparing`.',
      },
      {
        pattern: 'Value Object',
        why: '`Task`, `TaskDetails` and `ActivityEntry` are immutable [[record|records]]. An edit builds a new version, which is what makes undo as simple as putting the old version back.',
      },
      {
        pattern: 'Repository',
        why: '`TaskStore` keeps the current version of every task in creation order. The manager and the commands share it, and a database version could replace it behind the same methods.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Memento',
        why: "Undo needs the state from before each change, which is what a memento holds. Here the immutable task versions already are that state, so `EditTaskCommand` keeps the old version itself instead of asking the task for a separate snapshot object.",
      },
      {
        pattern: 'Composite',
        why: 'No change in the three parts spans several tasks. The bulk-complete extension adds a `MacroCommand`, a command made of commands, so a whole batch undoes as one step.',
      },
      {
        pattern: 'Interpreter',
        why: 'Filters are built in code. If people typed queries such as `tag:errand priority>=high`, an interpreter would parse the text into the same `TaskSpec` objects.',
      },
      {
        pattern: 'Singleton',
        why: 'Each person has their own list, and each test needs a fresh one with its own clock. Create a `TaskManager` where it is needed and pass it on.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing reacts to a change yet. Reminders or a live screen would subscribe to changes, and the single `run` method is where they would be told.',
      },
    ],
    sequence: tagSequence,
    solution,
    solutionNotes: {
      'taskmanager/service/TaskManager.java:41': 'Ids come from a counter that undo never winds back, so a task created after an undone create gets a fresh id.',
      'taskmanager/service/TaskManager.java:50': '"Nothing to do" is checked before any command exists, so a no-op never reaches the history or the log.',
      'taskmanager/service/TaskManager.java:107': 'Sorting a stream in creation order is stable, so tasks the comparator ranks equal keep that order with no extra tie-breaker.',
      'taskmanager/service/TaskManager.java:112': 'The history undoes the command and hands it back, so the log line reuses its description.',
      'taskmanager/service/TaskManager.java:141': 'Every change passes through this one method: run the command, then log it. Undo and redo use the same history, so the three can never disagree.',
      'taskmanager/command/CommandHistory.java:17': 'A new change clears the redo stack, as in every editor. Redoing a change made before an unrelated edit would rewrite history.',
      'taskmanager/command/EditTaskCommand.java:34': 'Undo puts the old version back whole, updatedAt included. Commands are undone newest first, so the store always holds this command\'s "after" version when undo runs.',
      'taskmanager/command/CreateTaskCommand.java:24': 'Undoing a create removes the task; redo puts the same object back, with the same id and creation time.',
      'taskmanager/spec/TaskSpec.java:14': 'Combinators return new rules, so specifications build up like sentences: overdueOn(today).and(hasTag("errand")).',
      'taskmanager/sort/TaskOrder.java:17': 'Priority lists LOW to HIGH, so reversing the natural order puts HIGH first.',
      'taskmanager/store/TaskStore.java:12': 'A LinkedHashMap keeps insertion order, and replacing a key keeps its place, so edits never reorder the list.',
      'taskmanager/model/Task.java:18': "A sorted, unmodifiable copy: callers cannot change a task's tags, and they always print in the same order.",
    },
    demoOutput: demoOutput('task-manager-p3'),
    concurrency: `**What would be shared.** In this round each list has one session, so nothing is shared. If two sessions edited one list, they would share the store, the id counter, both command stacks and the log, and every change is a [[check-then-act]]: read the current version, build the next one, put it in the store.

**How to guard it.** One lock in \`TaskManager\` around each public method, held from reading the current version to writing the log entry, so two edits of one task cannot both build on the same old version. Undo and redo take the same lock, because each pops one stack and pushes the other.

**Why one lock.** Edits take microseconds and come from people typing, so one lock per list costs nothing. A lock per task would not be enough on its own, because the undo order spans every task and the history needs a single owner anyway.

**The harder question.** With two people on one list, whose change does undo reverse? Per-person histories need each command to check that the task still looks as it left it, and to refuse otherwise, which is [[optimistic-locking|optimistic locking]] under another name.`,
    edgeCases: [
      'Tagging with a tag the task already has, in any case: nothing changes and nothing is logged.',
      'Completing a task that is already done: IllegalStateException, and the task stays as it was.',
      'An unknown id on any change: TaskNotFoundException, while find returns an empty Optional.',
      'Undo or redo with nothing to undo or redo: IllegalStateException.',
      'A new change after an undo: everything that could be redone is cleared.',
      'Undoing a create, then creating again: the new task gets the next id, never the undone one.',
      'Two tasks the sort ranks equal: they keep their creation order.',
      'A done task due yesterday: it is never overdue.',
    ],
    testsExplained: [
      { test: 'undo after an update puts the previous version back exactly', proves: 'Undo restores the whole old version, updatedAt included, not just the field that changed.' },
      { test: 'a new change after an undo clears what could be redone', proves: 'The history behaves like every editor: redo only follows an undo directly.' },
      { test: 'a change that changes nothing is not logged and cannot be undone', proves: 'No-op changes never become commands, so one undo always undoes something real.' },
      { test: 'ids are never reused, even after a create is undone', proves: 'The id counter lives outside the history, so undo cannot hand an old id to a new task.' },
      { test: 'redo of an undone create brings the same task back, in its place', proves: 'Redo runs the same command object again, so the task returns with its id, creation time and position.' },
      {
        test: 'sorting by priority puts HIGH first, and equal priorities keep creation order',
        proves: 'The comparators carry no tie-breaker: a stable sort over a list in creation order keeps ties in order.',
      },
      { test: 'overdue means open and due before today, so a done task never is', proves: 'overdueOn is two specifications joined with and, not a special case inside TaskManager.' },
      { test: 'the log records undo and redo too, at the time they happen', proves: "Each log entry takes the clock's time when it happens, so the log reads as a timeline." },
      {
        test: 'TaskManager makes its changes through TaskCommand objects',
        proves: 'An ArchUnit rule checks that TaskManager depends on the command classes, so undo is built on commands rather than on copies kept inside the manager.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if undo should reach back only 50 changes, to bound memory?',
        change:
          'Give `CommandHistory` a limit, and drop the oldest command from the bottom of the undo stack when a push goes past it. Only `CommandHistory` changes: `TaskManager` still calls `run`, `undo` and `redo`, and every test passes with the default limit of 50.',
        before: pickFiles(solution, ['taskmanager/command/CommandHistory.java']),
        after: unitFiles(`${EXT}/ext-bounded-history`, { only: ['CommandHistory.java'] }),
      },
      {
        whatIf: 'What if people want to complete every overdue errand at once, and undo it in one step?',
        change:
          'Add a [[macro-command|macro command]]: `MacroCommand` holds a list of commands, executes them in order and undoes them in reverse, which is the [[composite-pattern|Composite pattern]] applied to commands. `TaskManager.completeAll(filter)` builds one `EditTaskCommand` per open match and runs them as a single `MacroCommand`. The history, the log and undo need no change at all.',
        before: pickFiles(solution, ['taskmanager/service/TaskManager.java']),
        after: unitFiles(`${EXT}/ext-complete-all`, { only: ['MacroCommand.java', 'TaskManager.java'] }),
      },
    ],
    complexity: [
      { operation: 'create, update, tag, complete and find', time: 'O(1) on average: one hash map lookup and one put', space: 'O(1) per change, plus the command kept for undo' },
      { operation: 'search, with N tasks and M matches', time: 'O(N) to filter, plus O(M log M) to sort', space: 'O(M) for the result' },
      { operation: 'undo and redo', time: 'O(1): pop one stack, push the other, one put', space: 'O(1)' },
    ],
    mistakes: [
      'A `search` method with a parameter per filter, such as `search(tag, status, priority)`, that grows with every new filter. Composable specifications keep `search` fixed.',
      'Undo that restores only the field that changed, and forgets `updatedAt` or a tag. Putting back the whole previous version cannot miss a field.',
      'Recording no-op changes as commands, so an undo seems to do nothing, the user presses it again, and a real change disappears by surprise.',
      'Reusing ids after an undone create, so an old link or log line now points at a different task.',
      "Handing out mutable tasks, which callers then change without a command, behind the history's back.",
      'Comparators with hand-made tie-breakers on id strings, where "T10" sorts before "T2". A stable sort over creation order needs none.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Create, edit, tag and complete work, with clear names, enums for priority and status, and named exceptions for bad ids.',
          'Searches return the right tasks in the right order, and the code compiles and runs throughout.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Filters are composable specifications and orders are comparators, so `search` never changes for a new rule.',
          'Every change is a command with undo, and no-op and refused changes stay out of the history.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Uses immutable versions so one edit command covers every change, and explains why that beats undo field by field.',
          'Discusses redo rules, a bounded history, macro commands for bulk edits and what undo means when two people share a list.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How would you undo a change that touched many tasks at once?',
      a: 'Wrap the commands for each task in a macro command that executes them in order and undoes them in reverse. The history sees one command, so one undo reverses the whole batch, and the log shows one line.',
    },
    {
      q: 'Why not save a copy of every task for undo?',
      a: 'Copying the whole list on every change costs memory and time that grow with the list. A command keeps only what its change touched, here the one version it replaced, so undo costs the same however many tasks exist.',
    },
    {
      q: 'What if two people edit the same list at once?',
      a: 'Guard each public method with one lock, so two edits cannot build on the same old version. Then decide whose change undo reverses: per-person histories need each command to check that the task still looks as it left it, and to refuse otherwise.',
    },
    {
      q: 'How would you add a filter for tasks due this week?',
      a: 'Write one more static factory in `TaskSpecs`, such as `dueWithin(today, days)`, that returns a `TaskSpec`. Nothing else changes, because `search` only knows the interface.',
    },
    {
      q: 'How would you cap the history?',
      a: 'Give `CommandHistory` a limit and drop the oldest command when a push goes past it. Only that class changes, and the limit is a constructor argument so tests can use a small one.',
    },
    {
      q: 'Would you let people type queries such as "tag:errand priority>=high"?',
      a: 'Parse the text into the same `TaskSpec` objects, which is the [[interpreter-pattern|Interpreter pattern]]. The search code stays as it is, and each piece of the query maps to one existing rule.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Create, edit, tag, complete, search, undo and redo behave as the parts describe, including no-op and refused changes.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Command for every change, with undo, redo and the log built on the same objects, and Specification for filters.', weight: 20, lessonId: 'command' },
    { area: 'extensibility', item: 'A new filter or sort order is a new rule passed to `search`, never a new parameter or method on `TaskManager`.', weight: 15, lessonId: 'specification-interpreter' },
    { area: 'responsibilities', item: '`TaskManager` checks rules and builds versions, commands apply and undo them, `CommandHistory` owns the stacks and `TaskStore` owns storage.', weight: 10, lessonId: 'responsibilities' },
    { area: 'encapsulation', item: 'Immutable tasks and read-only lists, so no caller can change a task without a command.', weight: 10, lessonId: 'immutability-records' },
    { area: 'validation', item: 'Unknown ids, blank tags and completing a done task fail fast with named exceptions, and change nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'naming', item: 'Methods read like the use cases, and the log lines say exactly what happened.', weight: 5, lessonId: 'naming' },
    { area: 'tests', item: 'A manual clock fixes the timestamps, and tests cover undo order, redo clearing and no-op changes.', weight: 10, lessonId: 'testing-design' },
  ],
};

export default problem;
