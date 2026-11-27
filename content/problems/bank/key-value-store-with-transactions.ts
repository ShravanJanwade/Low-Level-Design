import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const ID = 'key-value-store-with-transactions';
const EXT = `problems/${ID}`;

/** The store's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'store',
      name: 'KeyValueStore',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'lock', type: 'ReentrantLock', isFinal: true, since: 2 },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true, since: 2 },
        { visibility: '-', name: 'entries', type: 'Map<String, Entry>', isFinal: true },
        { visibility: '-', name: 'transactions', type: 'Deque<Transaction>', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'set', params: 'key: String, value: String', returns: 'void' },
        { visibility: '+', name: 'set', params: 'key: String, value: String, timeToLive: Duration', returns: 'void', since: 2 },
        { visibility: '+', name: 'get', params: 'key: String', returns: 'Optional<String>' },
        { visibility: '+', name: 'delete', params: 'key: String', returns: 'boolean' },
        { visibility: '+', name: 'begin', params: '', returns: 'void', since: 1 },
        { visibility: '+', name: 'commit', params: '', returns: 'void', since: 1 },
        { visibility: '+', name: 'rollback', params: '', returns: 'void', since: 1 },
        { visibility: '+', name: 'depth', params: '', returns: 'int', since: 1 },
      ],
    },
    {
      id: 'entry',
      name: 'Entry',
      kind: 'record',
      x: 88,
      y: 2,
      fields: [
        { visibility: '-', name: 'value', type: 'String', isFinal: true },
        { visibility: '-', name: 'expiresAt', type: 'Instant', isFinal: true, since: 2 },
      ],
      methods: [{ visibility: '~', name: 'isLiveAt', params: 'now: Instant', returns: 'boolean', since: 2 }],
    },
    {
      id: 'tx',
      name: 'Transaction',
      kind: 'class',
      x: 70,
      y: 48,
      fields: [
        { visibility: '-', name: 'replaced', type: 'Map<String, Entry>', isFinal: true },
        { visibility: '-', name: 'created', type: 'Set<String>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'rememberReplaced', params: 'key: String, before: Entry', returns: 'void' },
        { visibility: '~', name: 'rememberCreated', params: 'key: String', returns: 'void' },
        { visibility: '~', name: 'undo', params: 'entries: Map<String, Entry>', returns: 'void' },
        { visibility: '~', name: 'mergeInto', params: 'parent: Transaction', returns: 'void' },
      ],
    },
    {
      id: 'clock',
      name: 'Clock',
      kind: 'abstract',
      x: 2,
      y: 48,
      fields: [],
      methods: [{ visibility: '+', name: 'instant', params: '', returns: 'Instant', isAbstract: true }],
    },
  ],
  relations: [
    { id: 'r-entries', from: 'store', to: 'entry', kind: 'association', navigable: true, label: 'entries', toMultiplicity: '0..*', field: 'entries' },
    { id: 'r-transactions', from: 'store', to: 'tx', kind: 'composition', label: 'transactions', toMultiplicity: '0..*', field: 'transactions' },
    { id: 'r-replaced', from: 'tx', to: 'entry', kind: 'association', navigable: true, label: 'replaced', toMultiplicity: '0..*', field: 'replaced' },
    { id: 'r-clock', from: 'store', to: 'clock', kind: 'association', navigable: true, label: 'clock', field: 'clock' },
  ],
  stages: [
    { caption: 'Part 1: a HashMap of immutable entries.', add: ['store', 'entry', 'r-entries'], focus: ['store', 'entry'] },
    {
      caption: 'Part 2: a stack of open transactions, each an undo log of the entries it replaced and the keys it created.',
      add: ['tx', 'r-transactions', 'r-replaced'],
      focus: ['tx'],
    },
    { caption: 'Part 3: entries carry an expiry time from an injected Clock, and one lock guards the store.', add: ['clock', 'r-clock'], focus: ['store', 'entry'] },
  ],
};

/** A transaction that changes one key and rolls back: save the old entry once, then put it back. */
const rollbackSequence: SequenceSpec = {
  participants: [
    { id: 'main', label: 'main: Main' },
    { id: 'store', label: 'store: KeyValueStore' },
    { id: 'tx', label: 'tx: Transaction' },
    { id: 'entries', label: 'entries: HashMap' },
  ],
  messages: [
    { from: 'main', to: 'store', label: 'begin()', kind: 'sync', caption: 'The caller opens a transaction. The store takes its lock and keeps it until this transaction ends.' },
    { from: 'store', to: 'tx', label: 'new Transaction()', kind: 'create', caption: 'An empty undo log goes on top of the stack of open transactions.' },
    { from: 'main', to: 'store', label: 'set("ana", "2")', kind: 'sync', caption: 'Inside the transaction, ana changes from 1 to 2.' },
    {
      from: 'store',
      to: 'tx',
      label: 'rememberReplaced("ana", Entry(1))',
      kind: 'sync',
      caption: "Before ana's first change in this transaction, the store hands over ana's old entry: a memento of that one key.",
    },
    { from: 'store', to: 'entries', label: 'put("ana", Entry(2))', kind: 'sync', caption: 'Then it writes the new entry, so the transaction reads 2 at once.' },
    { from: 'store', to: 'main', label: '', kind: 'return', caption: 'set returns, and the store still holds the lock for the open transaction.' },
    { from: 'main', to: 'store', label: 'rollback()', kind: 'sync', caption: 'The caller changes its mind.' },
    {
      from: 'store',
      to: 'tx',
      label: 'undo(entries)',
      kind: 'sync',
      caption: 'The transaction puts back every key it saved, which costs only as much as the keys it changed.',
    },
    { from: 'tx', to: 'entries', label: 'put("ana", Entry(1))', kind: 'sync', caption: "Ana's old entry, value and expiry time together, goes back into the map." },
    { from: 'store', to: 'main', label: '', kind: 'return', caption: 'rollback pops the transaction and gives back the lock, so other threads can go on.' },
  ],
  description: 'A transaction that changes one key and rolls back: save the old entry once, then put it back.',
};

const parts = [
  problemPart(ID, 1, diagram, {
    requirement: 'Part 1: build an in-memory store of string keys and values with get, set and delete, each in O(1) time.',
    brief: `Build \`KeyValueStore\` in the \`kvstore\` package. The tests call:

- \`new KeyValueStore()\` creates an empty store.
- \`void set(String key, String value)\` stores the value, replacing any value the key had.
- \`Optional<String> get(String key)\` returns the key's value, or \`Optional.empty()\` if it has none.
- \`boolean delete(String key)\` removes the key and returns \`true\`, or returns \`false\` if the key had no value.

Null keys and null values throw \`NullPointerException\`, and an empty string is a value like any other. All three operations must run in O(1) time.

For example, \`set("ana", "1")\`, \`set("ana", "5")\` and \`get("ana")\` give \`Optional[5]\`, and deleting \`ana\` twice returns \`true\`, then \`false\`.`,
    hints: [
      'A `HashMap` from key to value does all three operations in O(1) on average.',
      '`Map.remove` returns the old value, or null if there was none, which tells `delete` what to return in one step.',
      'Wrap values in a small immutable record, `Entry`, from the start. It costs nothing now, and later a transaction can keep an old entry to put back, and an entry can carry its expiry time.',
    ],
    solutionNotes:
      'A `HashMap` of key to `Entry` gives O(1) operations. `Entry` is an immutable record, which pays off in the next part: a transaction can keep an old entry to put back without copying it, because nothing can change it.',
    openFirst: 'kvstore/KeyValueStore.java',
  }),
  problemPart(ID, 2, diagram, {
    requirement: 'Part 2: support transactions that nest: begin, commit and rollback, where a rollback undoes everything since the matching begin.',
    brief: `Add [[transaction|transactions]] that nest. \`NoTransactionException\` is given; leave it as it is.

- \`void begin()\` opens a transaction, nested inside any transaction already open.
- \`void rollback()\` ends the innermost transaction and undoes every change made in it, including changes from inner transactions that committed into it.
- \`void commit()\` ends the innermost transaction and keeps its changes. An inner commit hands them to the outer transaction, which can still roll them back; the outermost commit makes them permanent.
- \`int depth()\` returns how many transactions are open.
- \`commit()\` and \`rollback()\` throw \`NoTransactionException\` when no transaction is open.

Inside a transaction, \`get\` sees the transaction's own changes at once. For example, \`set("a", "10")\`, \`begin()\`, \`set("a", "20")\`, \`begin()\`, \`set("a", "30")\` and \`rollback()\` leave 20, and a \`commit()\` then keeps 20 with depth 0.

Keep it fast: \`begin\` must not copy the store, and a rollback should cost only as much as the keys the transaction changed. A design check fails any class that copies a whole map, such as with \`new HashMap<>(entries)\` or \`Map.copyOf\`.`,
    hints: [
      'Instead of copying the store, let each transaction keep an [[undo log]]: for every key it changes, what that key held before. A stack of these logs matches the nesting.',
      'Save a key only on its first change in a transaction, and note keys that did not exist at all separately, since rolling those back means deleting them.',
      "On an inner commit, merge its log into the parent's, but keep anything the parent already saved: the parent must roll back to its own starting point.",
    ],
    solutionNotes:
      "Each open `Transaction` is an undo log: the entry each key held before its first change, and a set of keys that did not exist. A rollback puts those entries back and deletes the created keys, which costs only as much as the transaction changed. An inner commit merges its log into its parent's, keeping the parent's own earlier saves, so the parent can still roll everything back.",
    openFirst: 'kvstore/KeyValueStore.java',
  }),
  problemPart(ID, 3, diagram, {
    requirement: 'Part 3: keys can now expire after a time to live, and several threads share one store, so transactions must be kept apart.',
    brief: `Two additions, with no change to the methods you have.

- \`new KeyValueStore(Clock clock)\` reads the time only from \`clock\`, and \`new KeyValueStore()\` uses \`Clock.systemUTC()\`. A null clock throws \`NullPointerException\`.
- \`void set(String key, String value, Duration timeToLive)\` stores a value that expires \`timeToLive\` after the call. A zero or negative time to live throws \`IllegalArgumentException\`, and a null one throws \`NullPointerException\`. The two-argument \`set\` stores a value that never expires.
- An expired key reads as absent: \`get\` returns empty and \`delete\` returns false. A rollback puts back a key's old value and its old expiry time, even if that time has passed meanwhile.

Now make the store thread-safe. Other threads must never see a transaction's uncommitted writes, a rollback must never undo another thread's work, and one thread's transaction must never nest inside another's. The simplest way is one \`ReentrantLock\` for the whole store: every method takes it, and \`begin\` keeps it until the commit or rollback that ends the transaction. A \`synchronized\` block cannot do that, because it cannot stay held between method calls.

The racing tests keep one thread's transaction open while another thread reads or writes, then check what that thread saw and what survived the rollback. They run 50 times.`,
    hints: [
      'Give `Entry` an `expiresAt` instant, with `Instant.MAX` for keys that never expire. Since the undo log saves whole entries, a rollback brings back old expiry times for free.',
      'Lock and unlock inside every method in a try/finally block, so single calls are safe. `begin` is the exception: it calls `lock()` with no matching `unlock()`.',
      '`commit` and `rollback` take the lock as usual and, after popping the transaction, call `unlock()` once more to give back the hold that `begin` took. A `ReentrantLock` counts its holds, so nested transactions work too.',
    ],
    solutionNotes:
      'Expiry lives in `Entry`, so the undo log saves and restores it with the value, and reads treat an expired entry as absent. One `ReentrantLock` guards the store, and the hold `begin` takes is given back by the commit or rollback that ends the transaction, so other threads wait for the whole transaction. That is the strictest, simplest form of [[two-phase locking]]: no dirty reads and no lost updates, at the cost of one transaction at a time.',
    openFirst: 'kvstore/KeyValueStore.java',
  }),
];
const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: ID,
  number: 30,
  title: 'Key-value store with transactions',
  tier: 2,
  flagship: true,
  styles: ['CD', 'PM', 'DS'],
  minutes: 60,
  prompt: 'Design an in-memory key-value store that supports transactions. Callers set, get and delete keys, and can group changes so they are committed together or rolled back together.',
  askTheInterviewer: [
    {
      q: 'What do keys and values look like?',
      answer: 'Strings for both. A value is never null.',
      importance: 'mustAsk',
      why: 'It fixes the types and rules out null as a value, so absent and present are easy to tell apart.',
    },
    {
      q: 'Can transactions nest, and what does an inner commit mean?',
      answer: 'Yes. An inner commit hands its changes to the outer transaction, which can still roll them back.',
      importance: 'mustAsk',
      why: 'This decides the core data structure: a stack of transactions, and how a commit merges into its parent.',
    },
    {
      q: 'What happens on a commit or rollback with no transaction open?',
      answer: 'Throw an exception.',
      importance: 'mustAsk',
      why: "Silently ignoring it would hide bugs in the caller's code. A named exception makes the rule clear.",
    },
    {
      q: 'How fast must get, set and rollback be?',
      answer: 'Get and set in O(1). A rollback should not depend on how big the store is.',
      importance: 'mustAsk',
      why: 'It rules out copying the whole store on begin and points to an undo log of only what changed.',
    },
    {
      q: 'Should a transaction see its own uncommitted writes?',
      answer: 'Yes.',
      importance: 'useful',
      why: 'Reads inside a transaction must return the latest write. Writing straight to the map, with an undo log, gives that for free.',
    },
    {
      q: 'Will several threads share the store?',
      answer: 'Later, yes.',
      importance: 'useful',
      why: 'A transaction spans many calls, so thread safety means keeping transactions apart, not just guarding each call. Part 3 adds it.',
    },
    {
      q: 'Do keys expire?',
      answer: 'Later on, keys may get a time to live.',
      importance: 'useful',
      why: 'An expiry must survive a rollback correctly, which suggests keeping it inside each stored entry. Part 3 adds it.',
    },
    {
      q: 'Does the store need to survive a restart?',
      answer: 'No. In memory only.',
      importance: 'useful',
      why: 'Surviving a crash would need a log written to disk before each commit, which is a different problem.',
    },
    {
      q: 'Can keys be looked up by value, or by a range of keys?',
      answer: 'No. Lookups by key only.',
      importance: 'useful',
      why: 'A hash map is enough. Ranges would need a sorted map, and lookups by value a second index.',
    },
    {
      q: 'What should the network protocol look like?',
      answer: 'There is no network. Callers use the class directly.',
      importance: 'irrelevant',
      why: 'Protocols and servers belong to a different round. The design here is the class and its data structures.',
    },
    {
      q: 'Which hash function should the map use?',
      answer: "Whatever Java's HashMap does.",
      importance: 'irrelevant',
      why: 'Nothing in the design depends on it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        '`set`, `get` and `delete` work on string keys and values.',
        '`begin`, `commit` and `rollback` nest: a rollback undoes the innermost transaction, and an inner commit hands its changes to the outer one.',
        'A key may carry a time to live. Once it passes, the key reads as absent, and a rollback restores old expiry times along with old values.',
        '`commit` and `rollback` with no open transaction throw `NoTransactionException`.',
      ],
      nonFunctional: [
        'Get, set and delete run in O(1) time, begin in O(1), and a rollback in O(keys the transaction changed), never a copy of the whole store.',
        "Thread-safe and isolated: other threads never see a transaction's uncommitted writes, and a rollback never undoes their work.",
        'Deterministic tests, with time from an injected `Clock`.',
        'In memory, in one process.',
      ],
      outOfScope: [
        'Saving to disk and recovering after a crash.',
        'Transactions that run side by side; one transaction at a time is enough here.',
        'Freeing the memory of expired keys in the background, which an extension adds.',
        'Lookups by value or by a range of keys.',
      ],
    },
    useCases: [
      "A caller stores a user's settings under a key and reads them back.",
      'A checkout opens a transaction, updates the stock and the order, and rolls everything back when the payment fails.',
      'A step inside the checkout opens its own transaction and commits it, and the outer rollback still undoes it.',
      'A login stores a session with a 30-minute time to live, and a lookup after that finds nothing.',
      'Many threads each add 1 to a counter inside a transaction, and no addition is lost.',
    ],
    api: [
      {
        signature: 'void set(String key, String value)',
        description: 'Stores the value with no time to live, replacing any value the key had. Throws `NullPointerException` for a null key or value.',
      },
      {
        signature: 'void set(String key, String value, Duration timeToLive)',
        description: 'Stores the value until `timeToLive` has passed. Throws `IllegalArgumentException` for a duration that is not positive.',
      },
      { signature: 'Optional<String> get(String key)', description: 'The live value of the key, or empty if it has none or it has expired.' },
      { signature: 'boolean delete(String key)', description: 'Removes the key; false if it had no live value.' },
      { signature: 'void begin()', description: "Opens a transaction, nested inside any open one, and keeps the store's lock until the transaction ends." },
      {
        signature: 'void commit()',
        description: 'Ends the innermost transaction and keeps its changes, in its parent if it has one. Throws `NoTransactionException` if none is open.',
      },
      {
        signature: 'void rollback()',
        description: 'Ends the innermost transaction and puts back every key it changed. Throws `NoTransactionException` if none is open.',
      },
    ],
    entities: [
      { name: 'KeyValueStore', why: 'The public class: the map of entries, the stack of open transactions and the lock.' },
      { name: 'Entry', why: 'An immutable record of a value and its expiry time, so a transaction can keep an old one safely.' },
      { name: 'Transaction', why: "One open transaction's undo log: what each key it changed held before." },
      { name: 'Clock', why: 'Where expiry times come from. Tests pass a clock they move by hand.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Memento',
        why: 'Each open transaction is a [[caretaker]] of [[Memento pattern|mementos]]: before a key\'s first change, the store, the [[originator]], hands it the key\'s old `Entry`, and a rollback puts those entries back. Saving only the changed keys keeps begin O(1) and rollback O(changes), and because `Entry` is immutable, a saved copy can never change underneath the transaction.',
      },
      {
        pattern: 'Value Object',
        why: '`Entry` is an immutable record of a value and its expiry time, so the map and any number of undo logs can share it without copying.',
      },
      {
        pattern: 'Pessimistic Locking',
        why: "A transaction takes the store's lock at begin and holds it until it ends, so conflicts are prevented rather than detected. It is the simplest way to keep transactions apart.",
      },
      {
        pattern: 'Dependency Injection',
        why: 'The `Clock` arrives through the constructor, so the time-to-live tests move time by hand instead of sleeping.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Command',
        why: 'An undo log of commands, each knowing how to reverse itself, would also work, and many editors build undo that way. Here every change is a set or a delete of one key, so saving the old entry is simpler than a command class for each kind of change.',
      },
      {
        pattern: 'Optimistic Locking',
        why: 'Versions per key, checked at commit, would let transactions run side by side and fail only on a real conflict. It is the next step if one lock becomes the bottleneck, but it is far more code to get right in a round.',
      },
      {
        pattern: 'Singleton',
        why: 'A static store would share entries and open transactions between tests and between callers. Create a store where it is needed and inject it.',
      },
    ],
    sequence: rollbackSequence,
    solution,
    solutionNotes: {
      'kvstore/KeyValueStore.java:19': 'A [[ReentrantLock]], because a transaction must keep holding it between calls and a nested begin must be able to take it again. A synchronized block can do neither.',
      'kvstore/KeyValueStore.java:22': 'The stack of open transactions, innermost on top. Only the thread holding the lock can have transactions open.',
      'kvstore/KeyValueStore.java:46': 'The expiry is an absolute instant, so a rollback that puts back an old entry also puts back its old deadline.',
      'kvstore/KeyValueStore.java:81': 'begin takes the lock and does not give it back. The commit or rollback that ends this transaction does, so other threads wait for the whole transaction.',
      'kvstore/KeyValueStore.java:92': "An inner commit is not final: its saved entries move to the parent, so the parent's rollback still undoes them.",
      'kvstore/KeyValueStore.java:103': 'A rollback walks only the keys this transaction saved: O(changes), never O(store).',
      'kvstore/KeyValueStore.java:136': "Here the transaction gives back the hold its begin took. The method's own hold is released in its finally block.",
      'kvstore/KeyValueStore.java:141': 'Expired entries stay in the map until they are overwritten or deleted, but every read treats them as absent. Reads never write, so they put nothing in the undo log.',
      'kvstore/KeyValueStore.java:150': 'Only the first change to a key in a transaction is saved. Later changes keep that first save, so a rollback goes back to the value before the transaction.',
      'kvstore/Transaction.java:14': 'Keys that did not exist are kept in a set of their own, so the undo log never stores null.',
      'kvstore/Transaction.java:38': "Merging keeps anything the parent saved first: the parent must roll back to its own starting point, not the child's.",
      'kvstore/Entry.java:12': 'Instant.MAX stands for an entry with no time to live, so there is no null to check.',
      'kvstore/Main.java:97': 'The read, the add and the write happen inside one transaction that holds the lock throughout, so 1,000 additions give exactly 1,000.',
    },
    demoOutput: demoOutput(`${ID}-p3`),
    concurrency: `**What is shared.** The map of entries and the stack of open transactions. A transaction spans many calls: between \`begin\` and \`commit\`, its writes sit in the map where any other thread could read them, and its undo log would happily undo another thread's write on rollback. So thread safety here is about keeping transactions apart, not just about each call on its own.

**What guards it.** One [[ReentrantLock]] guards everything, and every method takes it, reads included. \`begin\` takes it and keeps it; the hold is given back only by the commit or rollback that ends the transaction, so other threads wait for the whole transaction. That is [[two-phase locking]] in its strictest, coarsest form, and it is why the lock must be a \`ReentrantLock\`: a \`synchronized\` block cannot stay held between method calls, and a nested \`begin\` must be able to take the lock again.

**What it costs.** One open transaction makes every other thread wait, readers included, and a thread that forgets to commit locks everyone out, which the first extension fixes with an [[execute around|execute-around]] method. The racing tests check the outcomes: no [[dirty read]], no [[lost update]], and no transaction folded into another thread's.

**Finer options.** Locks per key, taken as a transaction touches keys, allow more work in parallel but can [[deadlock]] unless keys are always locked in the same order. Versions per key checked at commit, which is [[optimistic-locking|optimistic locking]], or a snapshot per transaction let readers go on without waiting, at the cost of much more code.`,
    edgeCases: [
      'A commit or rollback with no open transaction throws `NoTransactionException` and changes nothing.',
      'A key created and then deleted inside a transaction is absent after a rollback, as it was before.',
      'A key changed several times in one transaction rolls back to its value before the transaction.',
      "An inner commit's changes are undone by the outer rollback, and the outer transaction keeps its own saved values.",
      'A rollback restores an old time to live even if it passed in the meantime, so the key reads as absent.',
      'Deleting an expired key returns false, and setting it again stores a fresh entry.',
      'A thread that begins a transaction and never ends it keeps the lock, so every other thread waits.',
    ],
    testsExplained: [
      { test: 'a rollback undoes the changes made since begin', proves: 'The undo log puts back the value each key had before the transaction.' },
      {
        test: 'an inner commit hands its changes to the outer transaction, which can undo them',
        proves: 'An inner commit is not final: its saved state moves into the parent, so the outer rollback removes the key it created.',
      },
      {
        test: 'the outer transaction keeps its own saved value when an inner one commits',
        proves: "Merging keeps the parent's earlier save, so a rollback goes back to 10, not to the 20 the inner transaction started from.",
      },
      {
        test: "a rollback restores a key's old value and its old time to live",
        proves: 'Expiry lives in the saved entry, so a rollback brings back the old deadline along with the old value.',
      },
      {
        test: "a reader never sees another thread's uncommitted write",
        proves: 'With a transaction held open, another thread reads only committed data: the test rolls back and checks the reader saw 1, not 2.',
      },
      {
        test: "a rollback never undoes another thread's write",
        proves: "Another thread's write lands after the open transaction ends, so the rollback cannot erase it.",
      },
      {
        test: "one thread's rollback never undoes another thread's committed transaction",
        proves: "Transactions belong to the thread that began them: another thread's begin waits instead of nesting inside the open transaction.",
      },
      {
        test: 'No class in kvstore copies a whole map: a transaction saves only what it changes',
        proves: 'The design check behind the performance promise: no snapshot of the whole store on begin.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if a caller forgets to commit, or an exception skips the rollback?',
        change:
          'Then the transaction keeps the lock and every other thread waits forever. Add `inTransaction(work)`, an [[execute around|execute-around]] method that begins, runs the caller\'s code, and commits, or rolls back and rethrows if the code throws, so the lock always comes back. `Main` now passes its read, add and write as a lambda instead of pairing begin and commit by hand.',
        before: pickFiles(solution, ['kvstore/KeyValueStore.java', 'kvstore/Main.java']),
        after: unitFiles(`${EXT}/ext-in-transaction`, { only: ['KeyValueStore.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if expired keys pile up and use memory?',
        change:
          'Add `purgeExpired()`, which removes every expired key and returns how many it removed. It walks every key, so it is O(n): run it from a scheduled job, not on each request. Each removal goes through the undo log like any other change, so a purge inside a transaction can be rolled back.',
        before: pickFiles(solution, ['kvstore/KeyValueStore.java']),
        after: unitFiles(`${EXT}/ext-purge-expired`, { only: ['KeyValueStore.java'] }),
      },
    ],
    complexity: [
      { operation: 'get, set or delete', time: 'O(1) on average', space: 'O(1) per key' },
      { operation: 'begin', time: 'O(1)', space: 'O(1) for an empty undo log' },
      { operation: 'set or delete inside a transaction', time: 'O(1) more, to save the old entry once', space: 'O(1) per key changed' },
      { operation: 'rollback', time: 'O(k) for the k keys the transaction changed', space: 'none' },
      { operation: 'commit of an inner transaction', time: 'O(k), to merge its undo log into the parent', space: 'O(k) at most in the parent' },
      { operation: 'commit of the outermost transaction', time: 'O(1): its undo log is dropped', space: 'frees O(k)' },
    ],
    mistakes: [
      'Copying the whole map on begin. It works, but every transaction then costs O(n), even one that changes a single key.',
      'Saving a key on every change instead of only the first, so a rollback goes back to the last change instead of to the start of the transaction.',
      'Forgetting keys that did not exist before the transaction: a rollback must delete them, not leave them behind.',
      'Making an inner commit final. The outer transaction can still roll back, so the inner changes must move into its undo log.',
      "Locking each call but not the whole transaction, so other threads read uncommitted writes and a rollback undoes their work.",
      'Reaching for `synchronized` to guard a transaction. The lock must stay held between calls, which only an explicit lock such as `ReentrantLock` allows.',
      'Restoring an old value on rollback but not its old expiry time.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: ['Gets set, get and delete working, plus a single transaction that can be rolled back.', 'Throws a clear exception for a commit or rollback with nothing open.'],
      },
      {
        level: 'mid',
        signals: [
          'Saves only what each transaction changes, first change only, with created keys kept apart, so a rollback is O(changes).',
          'Handles nesting: an inner commit merges into its parent, and the parent keeps its own saved values.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains isolation: why locks per call are not enough, why the lock is a ReentrantLock held for the whole transaction, and what that costs.',
          'Discusses versions or snapshots so readers need not wait, and an execute-around method so no caller can leave the lock held.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two threads use the store at once, and one has a transaction open. What can the other one see?',
      a: "Nothing of the open transaction's work. The transaction holds the store's lock from begin until it ends, so the other thread's get, set or begin waits; it then sees all of the changes if they were committed, or none if they were rolled back. Without that, it could read an uncommitted value, or have its own write undone by the rollback.",
    },
    {
      q: 'Why not copy the whole map when a transaction begins?',
      a: 'It is simple and correct, and it is the textbook Memento: one full snapshot. But every begin then costs O(n) time and memory, even for a transaction that changes one key. Saving only the old entry of each changed key makes begin O(1) and a rollback O(changes).',
    },
    {
      q: 'What happens if a caller forgets to commit?',
      a: 'The transaction keeps the lock, so every other thread waits forever. Wrap the pattern in an execute-around method, `inTransaction(work)`, that always commits or rolls back, as the first extension does. A timeout on the lock, or transactions tied to a session object that can be closed, are the next steps.',
    },
    {
      q: 'How would you let readers go on while a long transaction runs?',
      a: 'Keep versions: each committed write gets a version number, and a reader sees the latest versions committed before it started. A writer then checks at commit that nobody changed the keys it read, which is optimistic locking. Readers never wait, at the cost of much more code.',
    },
    {
      q: 'How would you make the store survive a crash?',
      a: 'Append every committed change to a log file before the commit returns, and replay the log at startup. Take a snapshot of the whole map now and then, so a restart replays only the log written since that snapshot.',
    },
    {
      q: 'How would you count how many keys hold a given value, in O(1)?',
      a: 'Keep a second map from value to count, updated by every set, delete and rollback. Expired keys complicate it, because they stop counting without any write, so purge them on a schedule or recount lazily when asked.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Nested begin, commit and rollback behave as described, including inner commits that the outer rollback undoes.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: 'One ReentrantLock guards the store, and a transaction holds it from begin to its end, so there are no dirty reads or lost updates.', weight: 20, lessonId: 'thread-safe-classes' },
    { area: 'patterns', item: 'Each transaction saves mementos of only the keys it changes, never a snapshot of the whole store.', weight: 10, lessonId: 'memento' },
    { area: 'validation', item: 'A commit or rollback with nothing open, nulls and a time to live that is not positive fail fast with clear exceptions.', weight: 10, lessonId: 'error-handling' },
    { area: 'responsibilities', item: 'The undo log lives in Transaction, and the store reads like the operations it offers.', weight: 10, lessonId: 'responsibilities' },
    { area: 'encapsulation', item: 'Entries are immutable records, and the map, the stack and the lock stay private.', weight: 10, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests move a manual clock, and the racing tests hold a transaction open on purpose instead of hoping for a race.', weight: 10, lessonId: 'testing-concurrency' },
    { area: 'time', item: 'A working store early, transactions next, then expiry and threads, with the code compiling throughout.', weight: 10, lessonId: 'time-pressure' },
  ],
};

export default problem;
