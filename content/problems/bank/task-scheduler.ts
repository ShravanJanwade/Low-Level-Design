import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/task-scheduler';

/** The scheduler's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'executor',
      name: 'Executor',
      kind: 'interface',
      x: 2,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'execute', params: 'command: Runnable', returns: 'void', isAbstract: true }],
    },
    {
      id: 'scheduler',
      name: 'TaskScheduler',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [
        { visibility: '-', name: 'lock', type: 'Object', isFinal: true, since: 2 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'executor', type: 'Executor', isFinal: true, since: 2 },
        { visibility: '-', name: 'retries', type: 'RetryPolicy', isFinal: true, since: 2 },
        { visibility: '-', name: 'waiting', type: 'PriorityQueue<ScheduledTask>', isFinal: true },
        { visibility: '-', name: 'byId', type: 'Map<String, ScheduledTask>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'schedule', params: 'name, task, priority, delay', returns: 'String' },
        { visibility: '+', name: 'scheduleRecurring', params: '…, firstDelay, period', returns: 'String', since: 1 },
        { visibility: '+', name: 'runDue', params: '', returns: 'int' },
        { visibility: '+', name: 'cancel', params: 'id: String', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'status', params: 'id: String', returns: 'TaskStatus' },
        { visibility: '+', name: 'attempts', params: 'id: String', returns: 'int', since: 2 },
        { visibility: '+', name: 'nextDueTime', params: '', returns: 'Optional<Instant>' },
      ],
    },
    {
      id: 'scheduled',
      name: 'ScheduledTask',
      kind: 'class',
      x: 76,
      y: 22,
      fields: [
        { visibility: '-', name: 'task', type: 'Task', isFinal: true },
        { visibility: '-', name: 'priority', type: 'Priority', isFinal: true },
        { visibility: '-', name: 'trigger', type: 'Trigger', isFinal: true, since: 1 },
        { visibility: '-', name: 'dueAt', type: 'Instant' },
        { visibility: '-', name: 'status', type: 'TaskStatus' },
        { visibility: '-', name: 'attempts', type: 'int', since: 2 },
        { visibility: '-', name: 'runner', type: 'Thread', since: 2 },
      ],
      methods: [
        { visibility: '+', name: 'id', params: '', returns: 'String' },
        { visibility: '+', name: 'start', params: 'thread: Thread', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'endAttempt', params: '', returns: 'boolean', since: 2 },
        { visibility: '+', name: 'scheduleRetry', params: 'retryAt: Instant', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'task',
      name: 'Task',
      kind: 'interface',
      x: 130,
      y: 22,
      fields: [],
      methods: [{ visibility: '+', name: 'run', params: '', returns: 'void', isAbstract: true }],
    },
    {
      id: 'priority',
      name: 'Priority',
      kind: 'enum',
      x: 130,
      y: 40,
      constants: ['LOW', 'NORMAL', 'HIGH'],
      fields: [],
      methods: [],
    },
    {
      id: 'trigger',
      name: 'Trigger',
      kind: 'interface',
      x: 76,
      y: 66,
      fields: [],
      methods: [
        { visibility: '+', name: 'nextRunAfter', params: 'now: Instant', returns: 'Optional<Instant>', isAbstract: true },
        { visibility: '+', name: 'once', params: '', returns: 'Trigger', isStatic: true },
      ],
    },
    {
      id: 'fixed',
      name: 'FixedRateTrigger',
      kind: 'record',
      x: 76,
      y: 86,
      fields: [
        { visibility: '-', name: 'firstRun', type: 'Instant', isFinal: true },
        { visibility: '-', name: 'period', type: 'Duration', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'nextRunAfter', params: 'now: Instant', returns: 'Optional<Instant>' }],
    },
    {
      id: 'retries',
      name: 'RetryPolicy',
      kind: 'interface',
      x: 2,
      y: 70,
      fields: [],
      methods: [
        { visibility: '+', name: 'delayBeforeRetry', params: 'failures, failure', returns: 'Optional<Duration>', isAbstract: true },
        { visibility: '+', name: 'never', params: '', returns: 'RetryPolicy', isStatic: true },
      ],
    },
    {
      id: 'backoff',
      name: 'ExponentialBackoff',
      kind: 'class',
      x: 2,
      y: 90,
      fields: [
        { visibility: '-', name: 'maxAttempts', type: 'int', isFinal: true },
        { visibility: '-', name: 'firstDelay', type: 'Duration', isFinal: true },
        { visibility: '-', name: 'maxDelay', type: 'Duration', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'delayBeforeRetry', params: 'failures, failure', returns: 'Optional<Duration>' }],
    },
  ],
  relations: [
    { id: 'r-waiting', from: 'scheduler', to: 'scheduled', kind: 'association', navigable: true, label: 'waiting', toMultiplicity: '0..*', field: 'waiting' },
    { id: 'r-task', from: 'scheduled', to: 'task', kind: 'association', navigable: true, label: 'task', toMultiplicity: '1', field: 'task' },
    { id: 'r-priority', from: 'scheduled', to: 'priority', kind: 'association', navigable: true, toMultiplicity: '1', field: 'priority' },
    { id: 'r-trigger', from: 'scheduled', to: 'trigger', kind: 'association', navigable: true, label: 'trigger', toMultiplicity: '1', field: 'trigger' },
    { id: 'r-fixed', from: 'fixed', to: 'trigger', kind: 'realization' },
    { id: 'r-executor', from: 'scheduler', to: 'executor', kind: 'association', navigable: true, label: 'executor', toMultiplicity: '1', field: 'executor' },
    { id: 'r-retries', from: 'scheduler', to: 'retries', kind: 'association', navigable: true, label: 'retries', toMultiplicity: '1', field: 'retries' },
    { id: 'r-backoff', from: 'backoff', to: 'retries', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: one-off tasks. TaskScheduler keeps a delay queue of ScheduledTasks, and each wraps a Task, the code to run, with its Priority.',
      add: ['scheduler', 'scheduled', 'task', 'priority', 'r-waiting', 'r-task', 'r-priority'],
      focus: ['scheduler', 'scheduled'],
    },
    {
      caption: 'Part 2: recurring tasks. A Trigger decides when a task runs again, and FixedRateTrigger keeps it on a fixed grid of start times.',
      add: ['trigger', 'fixed', 'r-trigger', 'r-fixed'],
      focus: ['trigger', 'fixed'],
    },
    {
      caption: 'Part 3: an injected Executor picks the thread, a RetryPolicy decides on retries, and one private lock in TaskScheduler guards it all.',
      add: ['executor', 'retries', 'backoff', 'r-executor', 'r-retries', 'r-backoff'],
      focus: ['executor', 'retries'],
    },
  ],
};

/** One failed attempt on a worker, as the final solution runs it. */
const retrySequence: SequenceSpec = {
  participants: [
    { id: 'caller', label: 'caller', kind: 'actor' },
    { id: 'scheduler', label: 'scheduler: TaskScheduler' },
    { id: 'pool', label: 'pool: Executor' },
    { id: 'task', label: 'sync: Task' },
    { id: 'policy', label: 'retries: ExponentialBackoff' },
    { id: 'queue', label: 'waiting: PriorityQueue' },
  ],
  messages: [
    {
      from: 'caller',
      to: 'scheduler',
      label: 'runDue()',
      kind: 'sync',
      caption: 'The caller, a test or a timer thread in production, asks the scheduler to start whatever is due. Under the lock, runDue takes the due tasks off the delay queue, most urgent first.',
    },
    {
      from: 'scheduler',
      to: 'pool',
      label: 'execute(attempt of T2)',
      kind: 'async',
      caption: 'Outside the lock, it hands one attempt per task to the executor. The executor decides which worker thread runs it.',
    },
    { from: 'scheduler', to: 'caller', label: '1', kind: 'return', caption: 'runDue returns how many tasks it handed over. The task may not have started yet.' },
    {
      from: 'pool',
      to: 'scheduler',
      label: 'runAttempt(T2)',
      kind: 'sync',
      caption: 'A worker thread picks the attempt up. Under the lock, the scheduler checks that nobody cancelled T2 while it waited, marks it RUNNING and records the thread.',
    },
    {
      from: 'scheduler',
      to: 'task',
      label: 'run()',
      kind: 'sync',
      caption: 'The task body runs outside the lock, so a slow task never holds up scheduling, cancelling or other workers.',
    },
    { from: 'task', to: 'scheduler', label: 'throws: till offline', kind: 'return', caption: 'The order sync fails because the till is offline.' },
    {
      from: 'scheduler',
      to: 'policy',
      label: 'delayBeforeRetry(1, failure)',
      kind: 'sync',
      caption: 'The scheduler counts one failure in a row, then asks the retry policy without holding the lock, so a slow policy blocks nobody.',
    },
    { from: 'policy', to: 'scheduler', label: '1 minute', kind: 'return', caption: 'ExponentialBackoff answers one minute after a first failure; it would say two after a second.' },
    {
      from: 'scheduler',
      to: 'queue',
      label: 'add(T2, due 09:01)',
      kind: 'sync',
      caption: 'Back under the lock, it checks again that nobody cancelled T2 meanwhile, then queues the retry one minute from now.',
    },
  ],
};

const parts = [
  problemPart('task-scheduler', 1, diagram, {
    requirement: 'Part 1: run one-off tasks after a delay, the most urgent first when several are due together.',
    brief: `Build \`TaskScheduler\` in \`taskscheduler.service\`. \`Task\` (a functional interface whose \`run()\` may throw), \`Priority\` (\`LOW\`, \`NORMAL\`, \`HIGH\`), \`TaskStatus\`, \`TaskNotFoundException\` and \`ManualClock\` are given. Nothing runs on its own: a test or the demo moves the clock and calls \`runDue()\`. The tests call:

- \`new TaskScheduler(Clock clock)\`.
- \`String schedule(String name, Task task, Priority priority, Duration delay)\` queues a task due at the clock's time plus the delay, and returns its id: \`"T1"\`, \`"T2"\` and so on, in scheduling order.
- \`int runDue()\` runs every task due by now (a task due exactly now counts) and returns how many ran. The order is the highest priority first, then the earliest due, then the first scheduled. A task scheduled while \`runDue\` runs waits for the next call, even with no delay.
- \`TaskStatus status(String id)\`: \`SCHEDULED\` until the task runs, \`RUNNING\` while it runs, then \`SUCCEEDED\`, or \`FAILED\` if it threw. A failure never stops the tasks after it.
- \`Optional<Instant> nextDueTime()\`: when the earliest waiting task is due, or empty when none waits.

Throw \`IllegalArgumentException\` for a negative delay or a blank name, \`NullPointerException\` for a null argument, and \`TaskNotFoundException\` for an unknown id. A rejected task uses up no id. Design checks make sure every field is private and that the time comes only from the injected \`Clock\`.`,
    hints: [
      'Two questions need two orders. "Is anything due?" wants the earliest due time first, and "which due task runs first?" wants the highest priority first.',
      'A `PriorityQueue` ordered by due time, then a sequence number, is the [[delay-queue|delay queue]]: peek for the next due time, and poll while the head is due. Sort that batch by priority, then due time, then sequence, before running it.',
      'Keep a small class per task with its sequence, name, task, priority, due time and status, and a `HashMap` from id to task for `status`. Catch `Exception` around `task.run()` so one failure cannot stop the batch, and take the whole due batch off the queue before running any of it.',
    ],
    solutionNotes:
      "The scheduler keeps one `PriorityQueue` ordered by due time, the delay queue, so `nextDueTime` is a peek and each `schedule` costs O(log n). `runDue` drains everything due into a batch and sorts the batch by priority, which is the 'most urgent first' rule. Draining before running is also what makes a task scheduled mid-run wait for the next call.",
    openFirst: 'taskscheduler/service/TaskScheduler.java',
  }),
  problemPart('task-scheduler', 2, diagram, {
    requirement: 'Part 2: add recurring tasks that run every period on a fixed grid of start times.',
    brief: `Add \`String scheduleRecurring(String name, Task task, Priority priority, Duration firstDelay, Duration period)\`. The task is first due after \`firstDelay\`, then on a [[fixed-rate|fixed-rate]] grid: the first due time plus a whole number of periods.

- \`runDue\` runs a recurring task at most once per call. When it is late, it still runs once and the grid times it missed are skipped: its next run is the first grid time strictly after the moment the run ends. With a 10-minute period from 09:00, a run at 09:13 makes the next one 09:20.
- Between runs its status is \`SCHEDULED\`, never \`SUCCEEDED\`, and \`nextDueTime\` includes its next run.
- A run that throws ends the recurrence: the task becomes \`FAILED\` and never runs again.
- Recurring and one-off tasks share the \`T1\`, \`T2\` numbering and the same priority order.

Throw \`IllegalArgumentException\` for a zero or negative period or a negative first delay, and \`NullPointerException\` for a null one. The part 1 rules still hold.`,
    hints: [
      'A recurring task is just a task that goes back into the delay queue after it runs, with a new due time.',
      'Keep the first due time and the period. The next run is the first due time plus `period × (periodsPassed + 1)`, where `periodsPassed` counts the whole periods from the first run to now.',
      'Put that rule in its own type, such as a `Trigger` with `Optional<Instant> nextRunAfter(Instant now)`: a one-off task answers empty, and a `FixedRateTrigger` answers the next grid time. After each successful run, `runDue` asks the trigger and either re-queues the task or marks it `SUCCEEDED`.',
    ],
    solutionNotes:
      'When a task runs again is a separate decision from how the scheduler queues it, so it sits behind a `Trigger`: `Trigger.once()` for one-off tasks and a `FixedRateTrigger` record for the grid. The grid is computed from the first run, never from the last one, so a late run cannot shift it. After a successful run the scheduler asks the trigger and either re-queues the same task or marks it `SUCCEEDED`.',
    openFirst: 'taskscheduler/service/TaskScheduler.java',
  }),
  problemPart('task-scheduler', 3, diagram, {
    requirement: 'Part 3: run tasks on a pool of worker threads, retry failures with backoff, and let callers cancel any task.',
    brief: `\`RetryPolicy\` (given, with \`RetryPolicy.never()\`) decides whether a failed task runs again and after what wait, and \`TaskStatus\` gains \`CANCELLED\`. Add:

- \`TaskScheduler(Clock clock, Executor executor, RetryPolicy retries)\`. \`runDue()\` now hands each due task to the executor, in the same order as before, and returns how many it handed over; the executor picks the thread. \`TaskScheduler(clock)\` stays, using \`Runnable::run\` (each task runs inside \`runDue\`) and \`RetryPolicy.never()\`.
- \`ExponentialBackoff(int maxAttempts, Duration firstDelay, Duration maxDelay)\`: after \`n\` failures in a row it waits \`firstDelay × 2^(n-1)\`, never more than \`maxDelay\`, and gives up once \`n\` reaches \`maxAttempts\`. Throw \`IllegalArgumentException\` for fewer than one attempt, a first delay that is not positive, or a cap below it.
- A failed attempt asks the policy with the failures in a row and the exception. A wait makes the task \`SCHEDULED\` again, due that long after the failure; giving up makes it \`FAILED\`. A recurring task's count starts again after each successful run, and retries never move its grid.
- \`boolean cancel(String id)\`: a waiting task never runs, and a running task's thread is interrupted; either way it is never retried and never runs again. Both become \`CANCELLED\` and return true, and a finished task returns false.
- \`int attempts(String id)\`: how many times the task has started, retries and repeat runs included.

Every public method must be safe to call from any thread while tasks finish on worker threads. A recurring task never runs twice at once: queue its next run when the current run ends, not when it starts. The racing tests hold workers in place with gated tasks and a gated retry policy, so they show each race every time, and a design check keeps \`ExponentialBackoff\` out of \`TaskScheduler\`.`,
    hints: [
      'Workers, the test thread and `cancel` all touch the queue and each task\'s status. Guard every read and write of that state with one private lock, and keep `task.run()` outside it.',
      'Three moments need a check under the lock: when a worker starts a task (skip it if it was cancelled while queued), when a run ends (no retry and no next run if it was cancelled meanwhile), and after asking the retry policy, which you call without holding the lock.',
      'Record the running thread when an attempt starts, so `cancel` can call `interrupt()` on it. A cancelled task ends as `CANCELLED` whatever it threw; clear the interrupt it was sent with `Thread.interrupted()` before the worker moves on.',
    ],
    solutionNotes:
      'One private lock guards the delay queue, every task\'s state and the id counter, while task bodies and the retry policy run outside it. Each attempt checks under the lock that the task was not cancelled when it starts, when it ends, and again after the policy answers, so no retry or next run can undo a cancel. Queuing a recurring task\'s next run only when its run ends is what keeps two runs from overlapping.',
    openFirst: 'taskscheduler/service/TaskScheduler.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'task-scheduler',
  number: 33,
  title: 'Task scheduler',
  tier: 3,
  flagship: true,
  styles: ['MC', 'CD'],
  minutes: 90,
  prompt: 'Design a task scheduler. Code hands it jobs to run later, once or on a schedule, and the scheduler runs each one at the right time.',
  askTheInterviewer: [
    {
      q: 'What does a task look like, and what does the scheduler need to know about it?',
      answer: 'A piece of code with a name and a priority. It runs once after a delay, or again and again.',
      importance: 'mustAsk',
      why: 'It points to the [[command-pattern|Command pattern]]: a task is an object that wraps code, so it can wait in a queue and run later, maybe more than once.',
    },
    {
      q: 'When several tasks are due at the same moment, which runs first?',
      answer: 'The higher priority. Within one priority, the one that was due earlier, then the one scheduled first.',
      importance: 'mustAsk',
      why: 'This is the ordering rule, and it needs two orders: due time to know when a task is ready, and priority to choose among the ready ones.',
    },
    {
      q: 'How should a recurring task behave when a run is late or slow?',
      answer: 'Keep a fixed rhythm. If runs were missed, run once and skip the rest, and never run one task twice at the same time.',
      importance: 'mustAsk',
      why: 'It picks [[fixed-rate|fixed-rate]] timing with skipping, and once there are workers it forbids overlapping runs, a rule the part 3 tests force.',
    },
    {
      q: 'What happens when a task fails?',
      answer: 'Retry it with a growing wait, a few times, then give up and mark it failed. Teams may want different retry rules.',
      importance: 'mustAsk',
      why: 'A rule that differs per team is a [[variation-point|variation point]]: a `RetryPolicy` interface, with [[exponential-backoff|exponential backoff]] as the first rule.',
    },
    {
      q: 'Can a task be cancelled, even while it runs?',
      answer: 'Yes. A waiting task must never start, and a running one should be asked to stop.',
      importance: 'mustAsk',
      why: 'Asking a running thread to stop means [[thread-interruption|interruption]], which works only when tasks respond to it. Cancelling also races with starting and retrying.',
    },
    {
      q: 'Do tasks run on the caller\'s thread or on worker threads?',
      answer: 'On a pool of workers in production. Tests may run them on the calling thread.',
      importance: 'useful',
      why: 'It suggests injecting an `Executor`: the scheduler decides what runs when, and the executor decides which thread runs it.',
    },
    {
      q: 'How do tests control time?',
      answer: 'Inject a clock, and let the test call a method that runs whatever is due now.',
      importance: 'useful',
      why: 'With an injected [[clock]] and an explicit `runDue()`, tests never sleep and never flake.',
    },
    {
      q: 'How many tasks will be waiting at once?',
      answer: 'Thousands at most, in one process.',
      importance: 'useful',
      why: 'A [[priority-queue|priority queue]] gives O(log n) scheduling and a constant-time look at the next due task, which is plenty at that size.',
    },
    {
      q: 'Should we report what happened to each task?',
      answer: 'Yes: a status for each task and how many attempts it took.',
      importance: 'useful',
      why: 'It gives each task a life cycle (scheduled, running, succeeded, failed, cancelled) and a status method that tests and dashboards can read.',
    },
    {
      q: 'Must tasks survive a restart?',
      answer: 'No. Everything stays in memory.',
      importance: 'useful',
      why: 'Without persistence the round stays on data structures and concurrency. A durable scheduler would keep tasks in a database and claim them with leases.',
    },
    {
      q: 'Can we just use ScheduledExecutorService?',
      answer: 'In production, maybe. Today, build the scheduling yourself and tell me what it would and would not give us.',
      importance: 'useful',
      why: 'Naming the standard tool shows judgment, and knowing its gaps (no priorities, no retries, no injectable clock) shows why the round builds its own.',
    },
    {
      q: 'What color should failed tasks be on the dashboard?',
      answer: 'Not our concern today.',
      importance: 'irrelevant',
      why: 'Presentation sits outside the scheduler, which only reports statuses.',
    },
    {
      q: 'What will the tasks do inside?',
      answer: 'Anything: send reports, sync orders, clean up files.',
      importance: 'irrelevant',
      why: 'Tasks hide behind one interface, so nothing in the design depends on what they do.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Schedule a one-off task to run after a delay, and a recurring task to run every period on a fixed grid.',
        'When several tasks are due, run the highest priority first, then the earliest due, then the first scheduled.',
        'Retry a failed task with exponential backoff, and mark it failed when the retries run out.',
        'Cancel any task: a waiting one never runs, and a running one is interrupted and never retried.',
        "Report each task's status and attempts, and when the next task is due.",
      ],
      nonFunctional: [
        'Thread-safe: tasks run on a pool of workers while callers schedule, cancel and read statuses.',
        'Deterministic in tests: time comes from an injected Clock, and nothing runs until runDue is called.',
        'Extensible: new retry rules and new kinds of schedule plug in without editing TaskScheduler.',
        'In-memory storage only, inside one process.',
      ],
      outOfScope: [
        'Keeping tasks across restarts, and sharing one schedule among several machines.',
        'Timeouts for tasks that run too long, and limits beyond the size of the pool.',
        'Cron expressions and calendars, though the weekday trigger extension shows where they plug in.',
      ],
    },
    useCases: [
      'The café schedules croissant baking at high priority and a sales report at low priority, both for 09:15, and the baking runs first.',
      'A fridge check runs every 20 minutes, and a late run never makes it run twice to catch up.',
      'An order sync that fails while the till is offline is retried after 1 minute, then 2, and succeeds.',
      'Someone cancels a year-end report while it runs, and its worker thread is interrupted.',
    ],
    api: [
      {
        signature: 'TaskScheduler(Clock clock, Executor executor, RetryPolicy retries)',
        description: "Builds a scheduler that runs tasks on the executor's threads and retries by the policy. TaskScheduler(clock) runs tasks inside runDue and never retries.",
      },
      {
        signature: 'String schedule(String name, Task task, Priority priority, Duration delay)',
        description: 'Queues a one-off task due after the delay and returns its id. Throws IllegalArgumentException for a negative delay or a blank name.',
      },
      {
        signature: 'String scheduleRecurring(String name, Task task, Priority priority, Duration firstDelay, Duration period)',
        description: 'Queues a task on a fixed grid: first after firstDelay, then every period, skipping grid times a late run missed.',
      },
      {
        signature: 'int runDue()',
        description: 'Hands every due task to the executor, most urgent first, and returns how many it handed over.',
      },
      {
        signature: 'boolean cancel(String id)',
        description: 'Stops a task for good, interrupting it if it runs. Returns false for a finished task, and throws TaskNotFoundException for an unknown id.',
      },
      {
        signature: 'Optional<Duration> delayBeforeRetry(int failedAttempts, Exception failure)',
        description: "RetryPolicy's one method: the wait before the next attempt, or empty to give up.",
      },
    ],
    entities: [
      { name: 'TaskScheduler', why: 'The service callers use. It owns the delay queue and the lock, and moves each task through its states.' },
      { name: 'ScheduledTask', why: "One task's record: what to run, its priority, trigger, next due time, status, attempts and running thread." },
      { name: 'Task', why: 'The Command: code wrapped as an object, so it can wait in a queue and run later.' },
      { name: 'Priority', why: 'LOW, NORMAL or HIGH; it orders the tasks that are due together.' },
      { name: 'Trigger', why: 'When a task runs again: never for a one-off task, or on a schedule.' },
      { name: 'FixedRateTrigger', why: 'A grid of start times counted from the first run, so late runs never shift it.' },
      { name: 'RetryPolicy', why: "The variation point for retries; ExponentialBackoff is today's rule." },
      { name: 'ExponentialBackoff', why: 'Waits 1, 2, 4 and so on up to a cap, for a set number of attempts.' },
      { name: 'Executor', why: 'Decides which thread runs a task: a pool in production, the caller in early tests.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Command',
        why: 'A `Task` wraps code as an object, so the scheduler can queue it, run it later on any thread, run it again, retry it and cancel it. The scheduler never knows what a task does; it only calls `run()`.',
      },
      {
        pattern: 'Strategy',
        why: '`RetryPolicy` and `Trigger` are the two rules that vary, each behind a one-method interface: whether to retry, and when to run again. `Main` picks `ExponentialBackoff`, and the scheduler never names it, which the design check enforces.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The clock, the executor and the retry policy arrive through the constructor. Tests pass a `ManualClock`, a direct executor or a small pool, and gated policies that hold a worker in place.',
      },
      {
        pattern: 'Value Object',
        why: '`FixedRateTrigger` is an immutable [[record]] of a first run and a period, so worker threads can share it without a lock.',
      },
      {
        pattern: 'Static Factory Method',
        why: '`Trigger.once()` and `RetryPolicy.never()` name the two "do nothing more" rules, so no caller writes the lambdas by hand.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'State',
        why: 'A task has five statuses, but its behavior barely changes between them: the scheduler checks the status at three points under one lock. State classes would spread those checks over five classes without removing any.',
      },
      {
        pattern: 'Producer–Consumer',
        why: 'The handoff from `runDue` to the workers is a producer–consumer queue, but the executor already provides it, so the scheduler does not build one.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a task finishing. A listener for failed tasks, such as an alert, would be the natural next step.',
      },
      {
        pattern: 'Singleton',
        why: 'There is no reason for one scheduler per process, and every test needs a fresh one with its own clock and pool.',
      },
    ],
    sequence: retrySequence,
    solution,
    solutionNotes: {
      'taskscheduler/service/TaskScheduler.java:34': 'One private lock guards the queue, every task\'s state and the id counter. Nothing outside the scheduler can take it.',
      'taskscheduler/service/TaskScheduler.java:38': 'The delay queue is a [[binary-heap|binary heap]] ordered by due time: the next due task is a peek away, and each insert costs O(log n).',
      'taskscheduler/service/TaskScheduler.java:44': "The part 1 constructor survives with a direct executor: each task runs inside runDue on the caller's thread, which keeps the early tests deterministic.",
      'taskscheduler/service/TaskScheduler.java:68': 'Tasks are handed off outside the lock. With a direct executor the task runs right here, and the lock is free for it.',
      'taskscheduler/service/TaskScheduler.java:84': 'Cancel interrupts the thread running the task. Interruption is a request: the task stops because blocking calls such as await throw InterruptedException.',
      'taskscheduler/service/TaskScheduler.java:134': 'Every due task leaves the queue before any of them runs, which is why a task scheduled mid-run waits for the next call.',
      'taskscheduler/service/TaskScheduler.java:145': 'The first of three checks under the lock: a task cancelled while it waited in the executor\'s queue never starts.',
      'taskscheduler/service/TaskScheduler.java:150': 'The task body runs outside the lock, so a slow task never holds up scheduling, cancelling or other workers.',
      'taskscheduler/service/TaskScheduler.java:164': 'The next run is queued only now, after this run has ended, so a slow run can never overlap the next one.',
      'taskscheduler/service/TaskScheduler.java:184': 'The retry policy is outside code, called without the lock: an [[open-call|open call]], so a slow policy never blocks anyone.',
      'taskscheduler/service/TaskScheduler.java:186': 'The check after the policy answers: a cancel that arrived meanwhile wins, and the planned retry is dropped.',
      'taskscheduler/service/TaskScheduler.java:203': 'Clears the interrupt that cancel sent, so it cannot leak into the next task this worker runs.',
      'taskscheduler/model/ScheduledTask.java:21': 'Set only while the task runs, so cancel knows which thread to interrupt and never interrupts a worker that has moved on.',
      'taskscheduler/strategy/FixedRateTrigger.java:24': 'The grid is counted from the first run, never from the last one, so late runs and retries never shift it.',
      'taskscheduler/strategy/ExponentialBackoff.java:40': 'Doubling stops at the cap, so a long run of failures never overflows the wait.',
      'taskscheduler/Main.java:98': 'The demo prints only after the pool has stopped, so its output never depends on timing.',
    },
    demoOutput: demoOutput('task-scheduler-p3'),
    concurrency: `**What is shared.** The delay queue, every task's record (status, attempts, failures in a row and running thread) and the id counter. Callers schedule and cancel from their own threads while workers start and finish attempts, and several steps are [[check-then-act]]: "is it still scheduled? then start it", "did anyone cancel it? then retry it". The part 3 tests force each of those [[race-condition|races]] with gated tasks and a gated retry policy.

**What guards it.** One private lock object inside \`TaskScheduler\`, taken for every read and write of that state. Task bodies and the retry policy run outside it, so the checks happen at three points under the lock: when an attempt starts, when it ends, and again after the policy answers. A cancel that lands between those points is never undone, because the next check sees \`CANCELLED\`.

**Why one lock.** Every locked step is a heap or map operation that takes well under a microsecond, while tasks run for milliseconds or more outside the lock, so workers rarely wait. A lock per task would still need the shared queue's lock, and two locks taken in different orders invite [[deadlock]]. Split it only when measurements show the scheduler itself is the bottleneck.

**When ScheduledExecutorService is the answer.** In production, [[scheduled-executor-service|ScheduledExecutorService]] is the standard way to run work later inside one process: \`schedule\`, \`scheduleAtFixedRate\` and \`scheduleWithFixedDelay\`, with cancellation through \`ScheduledFuture.cancel(true)\`, and a periodic task never overlaps itself. It has no priorities and no retry policy, it stops a periodic task after its first exception, and it reads time from the system, so its tests would sleep. The round builds the scheduling by hand because those gaps are the requirements, and because the interviewer wants to see the queue, the ordering and the races. Its \`ScheduledThreadPoolExecutor\` even uses [[lazy-deletion|lazy deletion]] by default, leaving a cancelled task in its queue until its delay ends unless you call \`setRemoveOnCancelPolicy(true)\`.`,
    edgeCases: [
      'A task due exactly now runs; a task scheduled while runDue runs waits for the next call, even with no delay.',
      'A late recurring task runs once and skips the grid times it missed; a run exactly on a later grid time still runs only once.',
      'A task that keeps failing is FAILED after its last allowed attempt, and a recurring task stops for good.',
      'A task cancelled while it waits in the executor never starts and has made no attempts.',
      'A task cancelled while its retry is being planned is never retried, even though the policy said to wait a minute.',
      'A cancelled task that ignores the interrupt and finishes normally still ends CANCELLED and never runs again.',
      'cancel returns false for a finished task and throws TaskNotFoundException for an unknown id.',
    ],
    testsExplained: [
      {
        test: 'a recurring task never runs twice at once, even when its next run falls due mid-run',
        proves: 'The next run is queued when the current run ends. A scheduler that queues it at hand-off returns 1 from the second runDue, on every run of the test.',
      },
      {
        test: 'cancelling a task while its retry is being planned stops the retry for good',
        proves: 'A gated retry policy holds the worker between asking and rescheduling. Only a scheduler that checks again under the lock drops the retry.',
      },
      {
        test: 'cancelling a running task interrupts it, and it is never retried',
        proves: 'cancel interrupts the running thread, and an attempt that ends cancelled never asks for a retry.',
      },
      {
        test: 'a task cancelled while it waits for a free worker never runs',
        proves: 'A worker checks under the lock that the task is still scheduled before it starts it.',
      },
      {
        test: 'two workers run two due tasks at the same moment',
        proves: 'Tasks really run on the pool: two tasks that wait for each other finish only when both run at once.',
      },
      {
        test: 'tasks that are due together run highest priority first',
        proves: 'Due tasks are sorted by priority before they run or go to the pool.',
      },
      {
        test: 'runDue runs a recurring task at most once, skipping the runs it missed',
        proves: 'A late task runs once, and the grid times it missed are skipped, not repeated.',
      },
      {
        test: "a recurring task's failed run is retried, and the task stays on its grid",
        proves: 'Retries change when the next attempt starts, not the grid: the next run is still the next grid time.',
      },
      {
        test: 'TaskScheduler depends on the RetryPolicy interface, never on ExponentialBackoff',
        proves: 'An ArchUnit rule shows the retry rule is injected, so a new rule never edits the scheduler.',
      },
      {
        test: 'the scheduler reads the time only from its injected Clock',
        proves: 'No Instant.now() or System.nanoTime() anywhere in the scheduler, so every test controls time.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a thousand failed tasks all retry at the same moment?',
        change:
          'Wrap the policy instead of changing it: `JitteredBackoff` is a [[decorator-pattern|Decorator]] that asks the wrapped `RetryPolicy` for a wait and returns a random time between half and all of it, from an injected, seeded `Random`. Tasks that failed together now retry spread out, which is called [[jitter]]. `TaskScheduler` does not change, because it only knows `RetryPolicy`, and `Main` builds the new rule around the old one.',
        before: pickFiles(solution, ['taskscheduler/Main.java']),
        after: unitFiles(`${EXT}/ext-jitter`, { only: ['JitteredBackoff.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a task must run at 08:00 on weekdays only?',
        change:
          'Write a new `Trigger`: `DailyTrigger` finds the next chosen day at that time in a given time zone, moving a day at a time across the weekend. `TaskScheduler` gains one short method, `scheduleWith`, that accepts any trigger, and the queue, the retries and cancelling work unchanged. Cron expressions would be one more trigger.',
        before: pickFiles(solution, ['taskscheduler/service/TaskScheduler.java']),
        after: unitFiles(`${EXT}/ext-weekday-trigger`, { only: ['DailyTrigger.java', 'TaskScheduler.java'] }),
      },
    ],
    complexity: [
      { operation: 'schedule, with n tasks waiting', time: 'O(log n): one insert into the heap', space: 'O(1) per task' },
      { operation: 'runDue with m tasks due', time: 'O(m log n + m log m): m polls, then sorting the batch by priority', space: 'O(m) for the batch' },
      { operation: 'nextDueTime', time: 'O(1): a peek at the head of the heap', space: 'O(1)' },
      { operation: 'cancel', time: 'O(n): PriorityQueue.remove scans the heap; lazy deletion would make it O(1)', space: 'O(1)' },
      { operation: 'status or attempts', time: 'O(1) on average: one hash map lookup', space: 'O(1)' },
    ],
    mistakes: [
      'Sleeping inside the scheduler until the next task is due. Tests then wait in real time and flake; inject a Clock and drive time with runDue.',
      'Queuing a recurring task\'s next run when the run starts. On a pool, a slow run then overlaps the next one, which ScheduledExecutorService never allows.',
      "Running the task body while holding the scheduler's lock, so one slow task blocks scheduling, cancelling and every other worker.",
      'Treating the InterruptedException that cancel causes as an ordinary failure, so the cancelled task gets retried.',
      'Rescheduling a retry without checking again for a cancel that arrived while the policy was deciding.',
      'One PriorityQueue ordered by priority alone: a high-priority task due tomorrow then blocks everything that is due now.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'One-off tasks run in the right order from a delay queue, with statuses and clear errors.',
          'Time comes from an injected clock, so the tests never sleep.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Recurring tasks keep a fixed grid, and retries sit behind a RetryPolicy with exponential backoff.',
          "Guards the scheduler's state with one lock and keeps task bodies outside it.",
        ],
      },
      {
        level: 'senior',
        signals: [
          'Finds the three cancel races (while queued, while running, while a retry is planned) and closes each with a check under the lock.',
          'Explains when ScheduledExecutorService is the production answer and what it lacks: priorities, retries and an injectable clock.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'A user cancels a task at the exact moment a worker starts it. What happens?',
      a: "Both go through the scheduler's one lock, so one of them is first. If cancel wins, the worker's start check sees CANCELLED and skips the task; if the worker wins, the task is RUNNING and cancel interrupts its thread. Either way the task ends CANCELLED and is never retried.",
    },
    {
      q: 'Why not just use ScheduledExecutorService?',
      a: 'In production you often should: it handles delays, fixed-rate and fixed-delay repeats, and cancellation with interruption, and it never overlaps a periodic task. It has no priorities and no retries, a periodic task stops after its first exception, and it reads time from the system, so tests have to sleep. The round builds the scheduling by hand to show the queue, the ordering and the races.',
    },
    {
      q: 'How would you make retries safe for a task that charges a card?',
      a: 'Retries are safe only for [[idempotent]] work, so give each task an idempotency key and have the payment service ignore a key it has already seen. The task can also check what the last attempt did before acting again.',
    },
    {
      q: 'How would this work across several machines?',
      a: 'Keep the tasks in a shared database with their due times, and let each machine claim due tasks with a conditional update that sets an owner and a lease only where no owner is set. A machine that dies stops renewing its lease, and another machine picks the task up.',
    },
    {
      q: 'How would you add task timeouts?',
      a: 'When an attempt starts, schedule an internal task for its deadline that interrupts the attempt if it is still running. Unlike a user\'s cancel, a timeout should count as a failure, so the retry policy can decide what happens next.',
    },
    {
      q: 'How would you stop low-priority tasks from waiting forever?',
      a: 'Age them: raise a task\'s effective priority the longer it has been due, or keep some workers for each priority. Strict priority alone lets a steady stream of urgent work cause [[starvation]].',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'One-off, recurring, retried and cancelled tasks behave as the parts describe, including the fixed grid and skipped runs.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One lock guards the queue and every task\'s state, task bodies and the retry policy run outside it, and a cancel wins every race.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'Retry rules and schedules sit behind RetryPolicy and Trigger, injected, and the scheduler never names a concrete rule.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Command for tasks and Strategy for retries and triggers, each with a reason; no Singleton.', weight: 10, lessonId: 'command' },
    { area: 'responsibilities', item: 'The scheduler decides what runs when, the executor decides which thread, and each task record tracks its own state.', weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Bad delays, periods and policies fail fast, and unknown ids throw TaskNotFoundException.', weight: 5, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'No public mutable state, and task records never leave the scheduler.', weight: 5, lessonId: 'encapsulation' },
    { area: 'tests', item: 'Tests control time with a manual clock, force each race with gates, and shut down every pool.', weight: 15, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
