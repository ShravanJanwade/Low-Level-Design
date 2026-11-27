import { whichCollectionTree } from '../decisions/which-collection';
import type { ReferenceSheet } from '../types';

/** Reference → Java collections and their costs: lesson 1.10's table, flowchart and pitfalls on one page. */
const sheet: ReferenceSheet = {
  id: 'java-collections',
  title: 'Java collections and their costs',
  summary: 'The common Java Development Kit (JDK) collections: what each main operation costs, the order each keeps, which allow null, and when to pick each.',
  kind: 'cheatSheet',
  lessons: ['collections', 'equals-hashcode', 'enums-with-behavior'],
  sections: [
    {
      title: 'Costs, order and nulls',
      blocks: [
        {
          kind: 'prose',
          md: 'Costs use [[big-o|Big-O notation]]: O(1) stays flat as the collection grows, O(log n) grows slowly, and O(n) grows with every element. Only the read-only collections in the last row are [[thread-safe]].',
        },
        {
          kind: 'table',
          caption: 'Hash costs assume good hash codes. "No" null means adding a null throws `NullPointerException`.',
          columns: ['Collection', 'Main operations', 'Order', 'Null', 'Pick it when'],
          rows: [
            ['`ArrayList`', '`get(i)` O(1); `add` at the end [[amortized]] O(1); insert, remove or `contains` O(n)', 'By index', 'Allowed', 'The default list: keep order, read by position'],
            ['`LinkedList`', 'Add or remove at either end O(1); `get(i)` and `contains` O(n)', 'By index', 'Allowed', 'Rarely: `ArrayList` or `ArrayDeque` is faster for almost every job'],
            ['`HashSet`', '`add`, `remove`, `contains` O(1) on average', 'Not guaranteed', 'Allowed', '"Is it here?" checks, with no duplicates'],
            ['`LinkedHashSet`', 'The same as `HashSet`', 'Insertion order', 'Allowed', 'No duplicates, in a predictable order'],
            ['`TreeSet`', '`add`, `remove`, `contains`, `first`, `floor`, `ceiling` O(log n)', 'Sorted', 'No, with natural order', 'Sorted unique items; the nearest item at or above a value'],
            ['`HashMap`', '`get`, `put`, `remove`, `containsKey` O(1) on average', 'Not guaranteed', 'One null key; null values', 'Find by key: the default map'],
            [
              '`LinkedHashMap`',
              'The same as `HashMap`',
              'Insertion order, or access order',
              'One null key; null values',
              'A predictable key order; a cache that drops the least recently used (LRU) entry',
            ],
            ['`TreeMap`', '`get`, `put`, `remove`, `firstKey`, `floorKey` O(log n); `headMap` for ranges', 'Sorted by key', 'No null keys with natural order; null values', 'Range questions: the price at or below a time, the next free slot'],
            ['`EnumMap`, `EnumSet`', 'Every main operation O(1), backed by an array or bits', 'The enum’s declaration order', 'No null keys or elements', 'The keys or elements are one enum’s constants'],
            [
              '`ArrayDeque`',
              '`offer`, `poll`, `push`, `pop`, `peek` at either end O(1), amortized for adds; `contains` O(n)',
              'Head to tail',
              'No',
              'A queue, first in, first out (FIFO), or a stack, last in, first out (LIFO)',
            ],
            ['`PriorityQueue`', '`offer`, `poll` O(log n); `peek` O(1); `contains`, `remove(Object)` O(n)', 'Only `poll` and `peek` follow priority', 'No', 'Most urgent first, by a `Comparator` with a tie-breaker'],
            [
              '`List.of`, `Set.of`, `Map.of`, `List.copyOf`',
              'Read only: any change throws `UnsupportedOperationException`',
              '`List.of` as given; `Set.of` and `Map.of` not guaranteed',
              'No',
              'Constants, and safe copies to hand to callers',
            ],
          ],
        },
      ],
    },
    {
      title: 'Pick by what your code asks most',
      blocks: [
        {
          kind: 'decision',
          tree: whichCollectionTree,
          title: 'Which collection?',
          caption: 'Start from the question your code asks most often. Each answer ends in a collection and its cost.',
        },
        {
          kind: 'prose',
          md: 'Declare the interface and choose the implementation in one place: `List<Ticket> tickets = new ArrayList<>()`. Keep the collection private, and expose methods named for what callers need, such as `next()`.',
        },
      ],
    },
    {
      title: 'Swap these out',
      blocks: [
        {
          kind: 'table',
          columns: ['Instead of', 'Use', 'Why'],
          rows: [
            ['`Stack`', '`ArrayDeque`, with `push` and `pop`', 'Faster: `Stack` is an old class that locks on every call'],
            ['`Vector`, `Hashtable`', '`ArrayList`, `HashMap`', 'The same old locking, which still leaves check-then-act sequences unsafe'],
            ['`LinkedList` as a queue', '`ArrayDeque`', 'Faster, with less memory per element'],
            ['`remove(0)` on an `ArrayList` queue', '`ArrayDeque.poll()`', 'O(1) instead of O(n): nothing shifts'],
            ['`list.contains(x)` inside a loop over another big list', 'A `HashSet` built once', 'O(n) instead of O(n²)'],
            ['A `TreeMap` nobody reads in order', '`HashMap`', 'O(1) instead of O(log n)'],
            ['A `HashMap` that threads share', '`ConcurrentHashMap`', 'Plain `HashMap` can lose updates under concurrent writes'],
          ],
        },
      ],
    },
    {
      title: 'One-liners that save a loop',
      blocks: [
        {
          kind: 'table',
          columns: ['Job', 'One line'],
          rows: [
            ['Count', '`stamps.merge(customer, 1, Integer::sum)`'],
            ['Read with a default', '`stamps.getOrDefault(customer, 0)`'],
            ['Group into lists', '`rewards.computeIfAbsent(memberId, id -> new ArrayList<>()).add(reward)`'],
            ['Claim a key once', '`holders.putIfAbsent(seat, customer) == null`, true only for the first caller'],
            ['Order by two keys', '`Comparator.comparing(Ticket::rush).reversed().thenComparingInt(Ticket::number)`'],
            ['Remove while looping', '`waiting.removeIf(ticket -> ticket.number() == number)`'],
          ],
        },
      ],
    },
    {
      title: 'Traps to remember',
      blocks: [
        {
          kind: 'prose',
          md: [
            '- Hash keys need `equals` and `hashCode` that agree, built from fields that never change. Change a key after `put`, and `get` misses it.',
            '- `TreeMap` and `TreeSet` use `compareTo` or the `Comparator` to decide equality: two items that compare as 0 count as one.',
            '- Give a `PriorityQueue` comparator a [[tie-breaker]], such as the ticket number, or equal items leave in any order.',
            '- Removing inside a for-each loop over the same collection breaks its iterator, usually with [[concurrent-modification|ConcurrentModificationException]]. Use `removeIf` or `Iterator.remove`.',
            '- Printing or iterating a `PriorityQueue` follows its heap, not priority order.',
            '- `HashMap.get` is O(1) only on average. Since Java 8 a crowded bucket becomes a tree, so the worst case for comparable keys is O(log n).',
            '- Return `List.copyOf(items)`, not the field. `Collections.unmodifiableList` is a view that still shows later changes.',
            '- Shared between threads? See [the concurrency toolkit](/reference/concurrency-toolkit).',
          ].join('\n'),
        },
        {
          kind: 'callout',
          tone: 'javaNote',
          md: 'Java 21 only: `getFirst()`, `getLast()` and `reversed()` on a `List`. On Java 17, write `list.get(0)` and `list.get(list.size() - 1)`.',
        },
      ],
    },
  ],
};

export default sheet;
