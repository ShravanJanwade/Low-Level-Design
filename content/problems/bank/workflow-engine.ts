import type { Problem, SequenceSpec, StateSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'workflow-engine';
const EXT = `problems/${ID}`;

/** The engine's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'definition',
      name: 'WorkflowDefinition',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [{ visibility: '-', name: 'initialState', type: 'String', isFinal: true }],
      methods: [
        { visibility: '+', name: 'start', params: 'id: String', returns: 'Workflow' },
        { visibility: '+', name: 'start', params: 'id, variables', returns: 'Workflow', since: 1 },
        { visibility: '+', name: 'replay', params: 'id, variables, events', returns: 'Workflow', since: 2 },
      ],
    },
    {
      id: 'workflow',
      name: 'Workflow',
      kind: 'class',
      x: 62,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'definition', type: 'WorkflowDefinition', isFinal: true },
        { visibility: '-', name: 'state', type: 'String' },
        { visibility: '-', name: 'variables', type: 'Map<String, String>', isFinal: true, since: 1 },
        { visibility: '-', name: 'history', type: 'List<HistoryEntry>', isFinal: true, since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'fire', params: 'event: String', returns: 'void' },
        { visibility: '+', name: 'fire', params: 'event, payload', returns: 'void', since: 1 },
        { visibility: '+', name: 'state', params: '', returns: 'String' },
        { visibility: '+', name: 'allowedEvents', params: '', returns: 'SortedSet<String>' },
        { visibility: '+', name: 'isFinished', params: '', returns: 'boolean' },
        { visibility: '+', name: 'variables', params: '', returns: 'Map<String, String>', since: 1 },
        { visibility: '+', name: 'history', params: '', returns: 'List<HistoryEntry>', since: 2 },
      ],
    },
    {
      id: 'transition',
      name: 'Transition',
      kind: 'record',
      x: 2,
      y: 30,
      fields: [
        { visibility: '-', name: 'from', type: 'String', isFinal: true },
        { visibility: '-', name: 'event', type: 'String', isFinal: true },
        { visibility: '-', name: 'to', type: 'String', isFinal: true },
        { visibility: '-', name: 'guard', type: 'Guard', isFinal: true, since: 1 },
        { visibility: '-', name: 'action', type: 'Action', isFinal: true, since: 1 },
      ],
      methods: [{ visibility: '+', name: 'isGuarded', params: '', returns: 'boolean', since: 1 }],
    },
    {
      id: 'guard',
      name: 'Guard',
      kind: 'interface',
      x: 42,
      y: 44,
      fields: [{ visibility: '+', name: 'ALWAYS', type: 'Guard', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'allows', params: 'event, variables', returns: 'boolean', isAbstract: true }],
    },
    {
      id: 'action',
      name: 'Action',
      kind: 'interface',
      x: 2,
      y: 66,
      fields: [{ visibility: '+', name: 'NONE', type: 'Action', isStatic: true, isFinal: true }],
      methods: [{ visibility: '+', name: 'updates', params: 'event, variables', returns: 'Map<String, String>', isAbstract: true }],
    },
    {
      id: 'event',
      name: 'Event',
      kind: 'record',
      x: 74,
      y: 94,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'payload', type: 'Map<String, String>', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'of', params: 'name, payload', returns: 'Event', isStatic: true }],
    },
    {
      id: 'entry',
      name: 'HistoryEntry',
      kind: 'record',
      x: 84,
      y: 62,
      fields: [
        { visibility: '-', name: 'sequence', type: 'int', isFinal: true },
        { visibility: '-', name: 'event', type: 'Event', isFinal: true },
        { visibility: '-', name: 'from', type: 'String', isFinal: true },
        { visibility: '-', name: 'to', type: 'String', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-definition', from: 'workflow', to: 'definition', kind: 'association', navigable: true, label: 'definition', toMultiplicity: '1', field: 'definition' },
    { id: 'r-table', from: 'definition', to: 'transition', kind: 'composition', label: 'table', toMultiplicity: '1..*', field: 'table' },
    { id: 'r-guard', from: 'transition', to: 'guard', kind: 'association', navigable: true, label: 'guard', toMultiplicity: '1', field: 'guard' },
    { id: 'r-action', from: 'transition', to: 'action', kind: 'association', navigable: true, label: 'action', toMultiplicity: '1', field: 'action' },
    { id: 'r-guard-event', from: 'guard', to: 'event', kind: 'dependency' },
    { id: 'r-action-event', from: 'action', to: 'event', kind: 'dependency' },
    { id: 'r-history', from: 'workflow', to: 'entry', kind: 'composition', label: 'history', toMultiplicity: '0..*', field: 'history' },
    { id: 'r-entry-event', from: 'entry', to: 'event', kind: 'association', navigable: true, label: 'event', toMultiplicity: '1', field: 'event' },
  ],
  stages: [
    {
      caption: 'Part 1: the process is data. WorkflowDefinition keeps the rows, indexed by state and event, and each Workflow keeps only its id and its current state.',
      add: ['definition', 'workflow', 'transition', 'r-definition', 'r-table'],
      focus: ['definition', 'workflow'],
    },
    {
      caption: 'Part 2: a row can carry a Guard and an Action. Both read the Event and a read-only copy of the variables, and the action returns the updates to make.',
      add: ['guard', 'action', 'event', 'r-guard', 'r-action', 'r-guard-event', 'r-action-event'],
      focus: ['guard', 'action'],
    },
    {
      caption: 'Part 3: every accepted event lands in the history as a HistoryEntry, and replay fires those events again to rebuild a workflow.',
      add: ['entry', 'r-history', 'r-entry-event'],
      focus: ['entry'],
    },
  ],
};

/** An approve on purchase order PO-2, as the final solution runs it. */
const approveSequence: SequenceSpec = {
  participants: [
    { id: 'caller', label: 'caller', kind: 'actor' },
    { id: 'order', label: 'PO-2: Workflow' },
    { id: 'definition', label: 'purchaseOrder: WorkflowDefinition' },
    { id: 'within', label: 'withinLimit: Guard' },
    { id: 'over', label: 'overLimit: Guard' },
    { id: 'action', label: 'NONE: Action' },
  ],
  messages: [
    {
      from: 'caller',
      to: 'order',
      label: 'fire("approve", {approver=dina, limitCents=100000})',
      kind: 'sync',
      caption: 'PO-2 is SUBMITTED with amountCents 250000. The workflow wraps the name and the payload in an Event.',
    },
    {
      from: 'order',
      to: 'definition',
      label: 'rows("SUBMITTED", "approve")',
      kind: 'sync',
      caption: 'The table has two rows for approve in SUBMITTED, in the order they were written.',
    },
    {
      from: 'definition',
      to: 'order',
      label: '[to APPROVED, to ESCALATED]',
      kind: 'return',
      caption: 'An empty list would mean the event makes no sense here at all, and fire would throw InvalidTransitionException.',
    },
    {
      from: 'order',
      to: 'within',
      label: 'allows(event, before)',
      kind: 'sync',
      caption: "Each guard gets the event and an immutable copy of the variables, taken before anything changes. 250000 is over dina's limit, so the first guard says false.",
    },
    {
      from: 'order',
      to: 'over',
      label: 'allows(event, before)',
      kind: 'sync',
      caption: "The second row's guard says true, so that row wins. Had every guard said false, fire would throw GuardRefusedException and change nothing.",
    },
    {
      from: 'order',
      to: 'action',
      label: 'updates(event, before)',
      kind: 'sync',
      caption: "The chosen row's action returns the variables to set. Escalating records nothing, so it returns an empty map.",
    },
    {
      from: 'order',
      to: 'caller',
      label: 'void',
      kind: 'return',
      caption: 'Only now does the workflow apply the updates, append history entry 2, approve from SUBMITTED to ESCALATED, and move to ESCALATED.',
    },
  ],
};

/** The purchase order workflow from the parts, drawn from its transition table. */
const purchaseOrderStates: StateSpec = {
  states: [
    { id: 'DRAFT', label: 'DRAFT', x: 6, y: 16, description: 'Being written. Submitting needs an amount above zero.' },
    { id: 'SUBMITTED', label: 'SUBMITTED', x: 42, y: 16, description: "Waiting for a manager. The approver's limit decides between APPROVED and ESCALATED." },
    { id: 'REJECTED', label: 'REJECTED', x: 42, y: 2, description: 'Sent back with a reason. Revising returns it to DRAFT.' },
    { id: 'ESCALATED', label: 'ESCALATED', x: 42, y: 30, description: "Over the manager's limit, so only a director can approve it." },
    { id: 'APPROVED', label: 'APPROVED', x: 98, y: 16, description: 'Approved, with approvedBy recorded. Ready to order.' },
    { id: 'ORDERED', label: 'ORDERED', x: 98, y: 2, description: 'Ordered from the supplier. No row leaves this state, so the workflow is finished.' },
  ],
  initial: 'DRAFT',
  initialAt: { x: 2, y: 18.5 },
  transitions: [
    { id: 'submit', from: 'DRAFT', to: 'SUBMITTED', event: 'submit', guard: 'amount > 0' },
    { id: 'approve', from: 'SUBMITTED', to: 'APPROVED', event: 'approve', guard: 'within limit', action: 'record approver' },
    { id: 'escalate', from: 'SUBMITTED', to: 'ESCALATED', event: 'approve', guard: 'over limit' },
    { id: 'director', from: 'ESCALATED', to: 'APPROVED', event: 'approve', guard: 'director', action: 'record approver', fromSide: 'right', toSide: 'bottom' },
    { id: 'reject', from: 'SUBMITTED', to: 'REJECTED', event: 'reject', action: 'record reason' },
    { id: 'revise', from: 'REJECTED', to: 'DRAFT', event: 'revise', fromSide: 'left', toSide: 'top' },
    { id: 'order', from: 'APPROVED', to: 'ORDERED', event: 'order', action: 'record supplier' },
  ],
  events: ['submit', 'approve', 'reject', 'revise', 'order'],
  rejections: {
    'ESCALATED:reject': 'The table has no reject row for ESCALATED: only a director can act on it now, so fire throws InvalidTransitionException.',
    'ORDERED:submit': 'ORDERED has no rows at all, so the workflow is finished and every event is refused.',
    'ORDERED:approve': 'ORDERED has no rows at all, so the workflow is finished and every event is refused.',
    'ORDERED:reject': 'ORDERED has no rows at all, so the workflow is finished and every event is refused.',
    'ORDERED:revise': 'ORDERED has no rows at all, so the workflow is finished and every event is refused.',
    'ORDERED:order': 'This order has already been placed, and ORDERED has no rows at all.',
    '*:submit': 'Only a DRAFT can be submitted. There is no row for submit in this state, so fire throws InvalidTransitionException and nothing changes.',
    '*:approve': 'Only a SUBMITTED or ESCALATED order can be approved, so fire throws InvalidTransitionException.',
    '*:reject': 'Only a SUBMITTED order can be rejected, so fire throws InvalidTransitionException.',
    '*:revise': 'Only a REJECTED order can be revised, so fire throws InvalidTransitionException.',
    '*:order': 'Only an APPROVED order can be ordered, so fire throws InvalidTransitionException.',
  },
  description:
    'Guards are in brackets and actions follow a slash. Two rows share approve in SUBMITTED, and the runner asks which guard holds, just as the engine tries the guards in table order.',
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: define a workflow as a table of transitions and run workflows from it, refusing any event the current state does not allow.',
    brief: `Build \`WorkflowDefinition\` and \`Workflow\` in \`workflow.engine\`. The record \`Transition(from, event, to)\` is one row of the table, and \`InvalidTransitionException\` is given. The tests call:

- \`new WorkflowDefinition(String initialState, List<Transition> transitions)\`. Throw \`IllegalArgumentException\` for an empty table, for an initial state that appears nowhere in it, and for two rows with the same state and event.
- \`Workflow start(String id)\` creates a workflow in the initial state, and a blank id throws \`IllegalArgumentException\`. Workflows started from one definition move independently.
- \`void fire(String event)\` follows the row for the current state and event. With no such row, throw \`InvalidTransitionException\` and leave the state as it was.
- \`String id()\`, \`String state()\`, \`SortedSet<String> allowedEvents()\`, which lists the events the current state has rows for in alphabetical order, and \`boolean isFinished()\`, true in a state with no rows.

The definition is data, so keep your own copy of the table: changing the caller's list later must change nothing. A design check makes sure both classes keep every field private.`,
    hints: [
      'Index the rows by state, then by event. A `Map<String, Map<String, Transition>>` turns `fire` into two lookups, and the inner map\'s keys are exactly the allowed events.',
      'Check the whole table in the constructor, before any workflow exists. A definition that was built is then a valid one, and `fire` never has to doubt the table.',
      '`fire` looks the row up first and assigns the new state only once it is found. Pass the allowed events to `InvalidTransitionException`, so the message tells the caller what would have worked.',
    ],
    solutionNotes:
      '`WorkflowDefinition` turns the list of rows into a map from state to a map from event to row, checking the table once in its constructor. A `Workflow` holds only its id, its current state and the shared definition, so one definition serves any number of orders. `fire` is a lookup followed by one assignment, and a state with no rows is finished because nothing can leave it.',
    openFirst: 'workflow/engine/WorkflowDefinition.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: rows can now have guards, which decide whether a row fires, and actions, which record data in the workflow\'s variables.',
    brief: `\`Event\`, a name and a payload map, is given, with the one-method interfaces \`Guard\` and \`Action\` and \`GuardRefusedException\`. \`Transition\` gains a guard and an action, and its three-argument constructor fills in \`Guard.ALWAYS\` and \`Action.NONE\`. Add:

- \`Workflow start(String id, Map<String, String> variables)\`, which starts a workflow with its own copy of the variables. \`start(id)\` starts with none.
- \`void fire(String event, Map<String, String> payload)\`. Of the rows for this state and event, in table order, take the first whose guard allows the event, add the updates its action returns to the variables, then move. \`fire(event)\` sends an empty payload.
- With no rows at all, throw \`InvalidTransitionException\` as before; when every guard refuses, throw \`GuardRefusedException\`. Either way, and when an action throws, nothing changes.
- \`Map<String, String> variables()\`, which callers can read but not change.

Guards and actions see the event and the variables as they were before the event, read-only: an action changes the variables only through the map it returns. Several rows may now share a state and event, but a row after one with no guard could never fire, so the constructor refuses it.`,
    hints: [
      'Keep a list of rows for each state and event, in the order the table gives them. The first row whose guard says yes wins, which is how a table says "otherwise".',
      'Take one immutable copy of the variables before running any guard, and pass that copy to every guard and to the action. An action that tries to `put` into it then fails, and every guard sees the same values.',
      'Apply nothing until the action has returned: choose the row, compute the updates, and only then `putAll` them and set the new state. An exception anywhere before that leaves the workflow as it was.',
    ],
    solutionNotes:
      "Each state and event now maps to a list of rows, and `fire` streams it in table order to the first guard that allows the event. The guards and the action share one immutable copy of the variables, so none of them can change the workflow behind the engine's back, and the updates and the new state are applied only after everything has succeeded. A refusal is therefore all or nothing, and the definition refuses rows that an unguarded row above them would hide.",
    openFirst: 'workflow/engine/Workflow.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: record every accepted event, and rebuild a workflow by replaying its events.',
    brief: `The record \`HistoryEntry(sequence, event, from, to)\` and \`ReplayException\` are given. Add:

- \`List<HistoryEntry> history()\` to \`Workflow\`: one entry for each accepted event, oldest first and numbered from 1, holding the event as fired and the states it moved between. Refused or failed events leave no entry, and callers cannot change the history.
- \`Workflow replay(String id, Map<String, String> variables, List<Event> events)\` to \`WorkflowDefinition\`: start a workflow with those variables and fire each event in order, running the guards and actions again. The rebuilt workflow's state, variables and history match the original's.
- If any event fails during replay, refused or otherwise, throw \`ReplayException\` with its position, counting from 1, and the failure as its cause.

Replaying only the first few events gives the workflow as it was at that point. Replay is safe because guards and actions are [[pure-function|pure functions]] of the event and the variables: they send no emails and read no clock.`,
    hints: [
      'Record the entry in `fire` right where the state changes, after the action has succeeded, so the history can never mention an event that did not happen.',
      'Replay is `start` followed by a loop over `fire`. Count the position as you go, and wrap whatever an event throws in a `ReplayException`.',
      'The history holds everything a replay needs: `history().stream().map(HistoryEntry::event).toList()`, with the starting variables, rebuilds the order anywhere, such as in a new process after a restart.',
    ],
    solutionNotes:
      '`fire` appends a `HistoryEntry` in the same step that moves the state, so the history holds exactly the accepted events, each with its payload. `replay` starts a fresh workflow and fires the stored events through the same code, which rebuilds the state, the variables and the history itself. Because guards and actions depend only on the event and the variables, the same events always take the same path, and when they no longer fit, such as against a changed table, `ReplayException` names the first event that failed.',
    openFirst: 'workflow/engine/WorkflowDefinition.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 43,
  title: 'Workflow engine',
  tier: 3,
  flagship: false,
  styles: ['CD'],
  minutes: 60,
  prompt:
    'Build a small workflow engine. A business process, such as approving a purchase order, is described as data: its states and the events that move it from one to the next. The engine runs any number of orders through that description.',
  askTheInterviewer: [
    {
      q: 'Is each workflow written in code, or described as data that can change?',
      answer: 'As data. A new process should not need new classes.',
      importance: 'mustAsk',
      why: 'It rules out a class per state and points to a [[transition-table|transition table]] that one engine reads.',
    },
    {
      q: 'What happens when an event does not fit the current state?',
      answer: 'Refuse it with a clear error, and leave the order exactly as it was.',
      importance: 'mustAsk',
      why: 'Refusals are part of the contract: the engine must check before it changes anything, and can say which events the state does allow.',
    },
    {
      q: 'Can the same event lead to different states?',
      answer: "Yes. Approving goes to APPROVED within the approver's limit, and to a director above it.",
      importance: 'mustAsk',
      why: 'That needs [[guard|guards]]: conditions on rows, tried in table order, and a rule for when none of them holds.',
    },
    {
      q: 'Besides changing the state, should a transition do anything?',
      answer: 'It records facts, such as who approved the order and which supplier was chosen.',
      importance: 'mustAsk',
      why: 'Those are actions. Whether an action may also call other systems decides whether replaying a history is safe.',
    },
    {
      q: 'Do we need to know how an order reached its state?',
      answer: 'Yes. Auditors want every step, and support wants to rebuild an order from its history.',
      importance: 'mustAsk',
      why: 'It asks for an [[audit-trail|audit trail]] of accepted events, and for replay, the idea behind [[event-sourcing|event sourcing]].',
    },
    {
      q: 'Where do guards and actions get their data?',
      answer: "From the event's payload, such as the approver's limit, and from the order's own variables, such as its amount.",
      importance: 'useful',
      why: 'Giving them only the event and the variables keeps them [[deterministic]], so a replay always takes the same path.',
    },
    {
      q: 'Is a state with no way out an error, or the end of the process?',
      answer: 'The end. ORDERED is where a purchase order finishes.',
      importance: 'useful',
      why: 'A state with no rows is a [[final-state|final state]], and every event there is refused.',
    },
    {
      q: 'How many workflows run at once, and for how long?',
      answer: 'Thousands of orders, each living for days or weeks.',
      importance: 'useful',
      why: 'One immutable definition can serve them all, while each order keeps only its id, state, variables and history.',
    },
    {
      q: 'Can a definition change while orders are running in it?',
      answer: 'Not in this round, but it will happen one day.',
      importance: 'useful',
      why: 'Old histories may not replay against a new table, so replay must report the first event that no longer fits.',
    },
    {
      q: 'Must the engine save workflows somewhere?',
      answer: 'Keep them in memory for now; storage comes later.',
      importance: 'useful',
      why: 'The history is exactly what a store would save, so storage can come later without changing the engine.',
    },
    {
      q: 'Can two callers fire events at the same order at once?',
      answer: 'Assume one caller per order for now.',
      importance: 'useful',
      why: 'It keeps the parts on one thread. The concurrency section covers what changes when two approvals race.',
    },
    {
      q: 'What color should each state have on the dashboard?',
      answer: 'Whatever the designers like.',
      importance: 'irrelevant',
      why: 'Drawing the workflow is a view of the table and never touches the engine.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Define a workflow as data: an initial state and a table of rows, each a state, an event and the next state.',
        'Run any number of workflows from one definition, refusing events the current state does not allow.',
        "Let guards choose between rows for the same event, and actions record data in the workflow's variables.",
        'Record every accepted event, and rebuild a workflow by replaying its events.',
      ],
      nonFunctional: [
        'A refused or failing event changes nothing: not the state, the variables or the history.',
        'Firing an event costs two map lookups plus one guard call for each row tried.',
        'Guards and actions are deterministic, so replaying the same events always gives the same workflow.',
      ],
      outOfScope: [
        'Saving workflows and their histories in a database.',
        'Timers, such as escalating an order nobody has approved for three days.',
        'Parallel branches that run at the same time and join later.',
      ],
    },
    useCases: [
      'A buyer submits a purchase order, a manager approves it within their limit, and purchasing orders it from a supplier.',
      "An order above the manager's limit is escalated, and only a director can approve it.",
      'Support rebuilds an order from its stored events to see the state it was in last Tuesday.',
    ],
    api: [
      {
        signature: 'WorkflowDefinition(String initialState, List<Transition> transitions)',
        description: 'Checks the table once and keeps its own copy. Throws IllegalArgumentException for an empty table, an unknown initial state or a row that could never fire.',
      },
      {
        signature: 'Workflow start(String id, Map<String, String> variables)',
        description: 'WorkflowDefinition: a new workflow in the initial state, with its own copy of the variables.',
      },
      {
        signature: 'void fire(String event, Map<String, String> payload)',
        description: 'Workflow: takes the first row whose guard allows the event, applies its action and moves. Throws InvalidTransitionException or GuardRefusedException and changes nothing.',
      },
      {
        signature: 'List<HistoryEntry> history()',
        description: 'Workflow: the accepted events, oldest first, numbered from 1.',
      },
      {
        signature: 'Workflow replay(String id, Map<String, String> variables, List<Event> events)',
        description: 'WorkflowDefinition: rebuilds a workflow by firing the events again. Throws ReplayException with the position of the first event that fails.',
      },
      {
        signature: 'boolean allows(Event event, Map<String, String> variables)',
        description: 'Guard: whether a row may fire. Action.updates(event, variables) returns the variables a row sets.',
      },
    ],
    entities: [
      { name: 'WorkflowDefinition', why: 'The process as data: the initial state and the rows, indexed by state and event. It never changes, so every order shares one.' },
      { name: 'Workflow', why: 'One running order: its id, current state, variables and history. The only object that changes.' },
      { name: 'Transition', why: 'One row of the table: from, event, to, and a guard and an action.' },
      { name: 'Guard', why: "A yes-or-no question about the event and the variables, such as whether the amount is within the approver's limit." },
      { name: 'Action', why: 'What a row records when it fires, returned as updates rather than written in place.' },
      { name: 'Event', why: 'What happened: a name and a payload, kept in the history exactly as fired.' },
      { name: 'HistoryEntry', why: 'One accepted event, with its number and the states it moved between.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: '`Guard` and `Action` are one-method interfaces that each row plugs in, so the engine runs any rule without knowing what it checks or records. A new rule is a new lambda in the table, and `Workflow` does not change.',
      },
      {
        pattern: 'Domain Events',
        why: 'Every accepted change is an `Event` with its payload, kept in order in the history. The events are the record of what happened, and replaying them rebuilds the state, which is [[event-sourcing|event sourcing]] in miniature.',
      },
      {
        pattern: 'Value Object',
        why: '`Transition`, `Event` and `HistoryEntry` are immutable records compared by value, so one table is safely shared by every workflow and a history entry can never be edited after the fact.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'State',
        why: 'The State pattern gives each state its own class, with a method per event. Here processes must change without new code, so states are strings in a [[transition-table|transition table]] that one engine reads. State classes suit a fixed lifecycle with rich behavior in each state, such as a vending machine.',
      },
      {
        pattern: 'Memento',
        why: 'A memento saves a [[snapshot]] of an object to go back to. Replay rebuilds any earlier point from the events instead, and keeps the reason for every change; the snapshot extension uses one only as a shortcut for long histories.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the parts reacts to a transition. The listener extension adds observers that hear accepted events, and keeps them silent during replay.',
      },
    ],
    sequence: approveSequence,
    states: purchaseOrderStates,
    solution,
    solutionNotes: {
      'workflow/engine/WorkflowDefinition.java:29': 'Rows are indexed by state, then event, and kept in table order, which is the order their guards are tried in.',
      'workflow/engine/WorkflowDefinition.java:31': 'A row after an unguarded one could never fire, so the table is refused when it is built rather than misbehaving later.',
      'workflow/engine/WorkflowDefinition.java:64': 'Replay goes through the same fire as live events, so there is one code path to trust.',
      'workflow/engine/WorkflowDefinition.java:66': 'The position tells support which stored event no longer fits, such as after the table changed.',
      'workflow/engine/Workflow.java:47': 'No row at all is a different failure from a refusing guard: the first means the event makes no sense here, the second that its conditions do not hold.',
      'workflow/engine/Workflow.java:50': "Guards and the action share one immutable copy of the variables, so they cannot change the workflow behind the engine's back.",
      'workflow/engine/Workflow.java:52': 'The first row whose guard allows the event wins.',
      'workflow/engine/Workflow.java:57': 'Nothing has changed until here: the updates, the history entry and the new state are applied together, after the guard and the action have both succeeded.',
      'workflow/engine/Workflow.java:64': 'A copy, so callers can read the history but never rewrite it.',
      'workflow/model/Transition.java:25': 'Guard.ALWAYS is one shared object, so comparing references tells a guarded row from a plain one.',
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What would be shared.** Nothing in these parts, since one caller fires events at one order. In a service, two managers could approve PO-2 at the same moment, and each \`Workflow\` is [[shared-mutable-state|shared mutable state]] whose state, variables and history change together in \`fire\`. Two threads interleaving there could both pass the guard for SUBMITTED, leaving two history entries for one approval, or the variables of one run with the state of the other.

**How to guard it.** Make \`fire\` atomic for each workflow, with a \`synchronized\` \`fire\` and synchronized readers or a lock per order id, so the second approval sees ESCALATED or APPROVED and is refused. The definition needs no lock at all, since it is immutable and safely shared by every thread.

**Across processes.** When orders live in a database, a lock in memory is not enough. Store the history and append each entry only if its sequence number is still free, so the second writer's append fails and it retries against the new state; that is [[optimistic-locking|optimistic locking]] on the stream of events.`,
    edgeCases: [
      'An event the current state has no row for: InvalidTransitionException, whose message lists the allowed events, and nothing changes.',
      'Rows exist but every guard refuses: GuardRefusedException, and nothing changes.',
      'An action that throws, or tries to change the variables it was shown: the exception reaches the caller, and the state, variables and history stay as they were.',
      'A guarded row written after an unguarded row for the same state and event: refused when the definition is built, because it could never fire.',
      'A state with no rows, such as ORDERED: the workflow is finished, and every event is refused.',
      'Replaying against a changed table or different starting variables: ReplayException with the position of the first event that no longer fits.',
      'Replaying no events: a fresh workflow in the initial state, with the starting variables and an empty history.',
    ],
    testsExplained: [
      {
        test: 'a guard that refuses throws GuardRefusedException and changes nothing',
        proves: 'A refusal is all or nothing: the state and the variables are checked after the exception.',
      },
      {
        test: 'of several rows for one event, the first whose guard allows it wins',
        proves: 'Guards are tried in table order, which is how two rows for approve route small and large orders.',
      },
      {
        test: 'an action that throws leaves the state and the variables as they were',
        proves: 'The updates and the new state are applied only after the action has succeeded.',
      },
      {
        test: 'an action cannot change the variables it is shown, only return updates',
        proves: 'Guards and actions get a read-only copy, so the map they return is the only way to change a workflow.',
      },
      {
        test: "replaying the history's events rebuilds the same state and variables",
        proves: 'The history holds everything needed to rebuild an order, payloads included.',
      },
      {
        test: 'replay runs the guards again, so different starting variables can refuse an event',
        proves: 'Replay reruns the rules rather than copying states, so it notices an order that could not have happened.',
      },
      {
        test: 'replaying against a changed table reports the first event the new table refuses',
        proves: 'A table that changed under running orders is caught at the exact event, by its position.',
      },
      {
        test: 'Workflow has no public setter: its state and variables change only through fire',
        proves: 'A reflection check that nothing can move a workflow without going through the table.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if approving an order should email the buyer?',
        change:
          'Keep the email out of actions, because replay runs actions again. Add `TransitionListener`, an [[observer-pattern|observer]] given to the definition: `fire` tells each listener about the new history entry after the state has changed, and replay applies events with the listeners silent, so rebuilding an order never sends the email twice. A real system would put these notices on a queue, so a slow mail server never holds up an approval.',
        before: pickFiles(solution, ['Workflow.java', 'WorkflowDefinition.java']),
        after: unitFiles(`${EXT}/ext-listeners`, { only: ['TransitionListener.java', 'Workflow.java', 'WorkflowDefinition.java'] }),
      },
      {
        whatIf: 'What if an order has thousands of events, and replaying from the start gets slow?',
        change:
          'Save a `Snapshot` now and then: the state, the variables and how many events led there. `restore(id, snapshot, laterEvents)` starts from the snapshot and replays only the events after it, numbering new history entries from where the snapshot left off. The events stay the source of truth, and a snapshot is only a cache that can always be rebuilt from them.',
        before: pickFiles(solution, ['Workflow.java', 'WorkflowDefinition.java']),
        after: unitFiles(`${EXT}/ext-snapshots`, { only: ['Snapshot.java', 'Workflow.java', 'WorkflowDefinition.java'] }),
      },
    ],
    complexity: [
      { operation: 'fire an event', time: 'O(1) to find the rows, plus one guard call for each row tried and one action call', space: 'O(v) for the copy of v variables, plus one history entry' },
      { operation: 'build a definition of r rows', time: 'O(r), times the few rows that share a state and event', space: 'O(r)' },
      { operation: 'replay n events', time: 'O(n) fires: the same work as the first time', space: 'O(n) history entries' },
      { operation: 'allowedEvents in a state with k events', time: 'O(k log k) to sort them', space: 'O(k)' },
    ],
    mistakes: [
      'A class per state with an if-else per event, so a new process or a new row means new code instead of a new table.',
      'Changing the state before running the action, so an action that throws leaves the order moved but its data missing.',
      'Letting actions call email or payment services directly, so replaying a history sends every email again.',
      'Guards that read the clock or a database, so a replay can take a different path from the original run.',
      'Recording refused events in the history, which then no longer replays.',
      'Handing out the live variables map, so callers can change an order without any row allowing it.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'A table of rows drives the workflow, and events the state does not allow are refused.',
          'Guards and actions work for the example purchase order.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Refusals and failures change nothing, because the updates and the new state are applied together at the end.',
          'History and replay go through the same fire, and a failed replay reports its position.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains why guards and actions must be deterministic and free of side effects, and where side effects go instead.',
          'Discusses changing a table under running orders, snapshots for long histories, and optimistic appends when orders live in a database.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Why a transition table instead of the State pattern?',
      a: 'The State pattern needs a class per state, so every new process is new code. A table is data: someone can add a row, and one engine runs every process. State classes still win when each state has rich behavior of its own rather than a list of ways out.',
    },
    {
      q: 'Two managers press approve on the same order at the same moment. What happens?',
      a: 'Without a lock, both could pass the check for SUBMITTED and record two approvals. Make fire atomic for each workflow with a lock per order, or, in a database, append the next history entry only if its sequence number is still free, and let the loser retry.',
    },
    {
      q: 'How do you change a workflow while thousands of orders are running in it?',
      a: 'Version the definition and keep each order on the version it started with, since old histories may not replay against a new table. Move an order to the new version only when its current state exists there too, and test the move by replaying real histories.',
    },
    {
      q: 'An approval should time out after three days. How would you add that?',
      a: 'Treat time as one more event. A scheduler fires a timeout event when the deadline passes, and a row such as SUBMITTED on timeout to ESCALATED handles it, so the history records the timeout and replay stays deterministic.',
    },
    {
      q: 'Where would you store workflows so they survive a restart?',
      a: 'Store the events, not the state: append each history entry under the order id and its sequence number. Loading an order is a replay, or a snapshot plus the later events, and the stored events double as the audit trail.',
    },
    {
      q: 'How would people define workflows without writing Java?',
      a: 'Load the table from a file or a database, with guards and actions named rather than written inline. The engine looks the names up in a registry of guards and actions that developers write and test once.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Tables run, guards route, actions record, and history and replay rebuild orders as the parts describe.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'extensibility', item: 'Processes are data: a new workflow or rule is a new table or lambda, with no change to the engine.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Chooses a transition table over a class per state, with guards and actions as strategies, and can say why.', weight: 10, lessonId: 'state' },
    { area: 'responsibilities', item: "The definition holds the table, the workflow holds one order's state, and guards and actions hold the rules.", weight: 10, lessonId: 'responsibilities' },
    { area: 'encapsulation', item: 'Fields are private, the variables and the history are handed out read-only, and the records are immutable.', weight: 10, lessonId: 'immutability-records' },
    { area: 'validation', item: 'Bad tables fail when built, and refused or failing events change nothing.', weight: 15, lessonId: 'error-handling' },
    { area: 'tests', item: 'Tests cover refusals, rollbacks and replay, including replay against a changed table.', weight: 10, lessonId: 'testing-design' },
    { area: 'time', item: 'The plain table works first, then guards and actions, then history, each part building on the last.', weight: 5, lessonId: 'time-pressure' },
  ],
};

export default problem;
