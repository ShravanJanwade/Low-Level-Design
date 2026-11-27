import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/in-memory-pub-sub';

/** The broker's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'broker',
      name: 'Broker',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'offsets', type: 'OffsetStore', isFinal: true, since: 1 },
        { visibility: '-', name: 'assignor', type: 'PartitionAssignor', isFinal: true, since: 1 },
        { visibility: '-', name: 'topics', type: 'Map<String, Topic>', isFinal: true },
        { visibility: '-', name: 'groups', type: 'Map<GroupKey, ConsumerGroup>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'createTopic', params: 'name, partitions', returns: 'void' },
        { visibility: '+', name: 'publish', params: 'topic, key, value', returns: 'Message' },
        { visibility: '+', name: 'subscribe', params: 'subscriber, topic', returns: 'Consumer' },
        { visibility: '+', name: 'join', params: 'group, member, topic', returns: 'Consumer', since: 1 },
        { visibility: '+', name: 'endOffset', params: 'topic, partition', returns: 'long' },
      ],
    },
    {
      id: 'consumer',
      name: 'Consumer',
      kind: 'class',
      x: 66,
      y: 2,
      fields: [
        { visibility: '-', name: 'group', type: 'ConsumerGroup', isFinal: true },
        { visibility: '-', name: 'member', type: 'String', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'poll', params: 'maxMessages: int', returns: 'List<Message>' },
        { visibility: '+', name: 'position', params: 'partition: int', returns: 'long' },
        { visibility: '+', name: 'assignment', params: '', returns: 'List<Integer>', since: 1 },
        { visibility: '+', name: 'leave', params: '', returns: 'void', since: 1 },
        { visibility: '+', name: 'seek', params: 'partition: int, offset: long', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'group',
      name: 'ConsumerGroup',
      kind: 'class',
      x: 66,
      y: 30,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'topic', type: 'Topic', isFinal: true },
        { visibility: '-', name: 'members', type: 'SortedSet<String>', isFinal: true, since: 1 },
        { visibility: '-', name: 'assignment', type: 'Map<String, List<Integer>>', since: 1 },
        { visibility: '-', name: 'offsets', type: 'OffsetStore', isFinal: true, since: 1 },
        { visibility: '-', name: 'assignor', type: 'PartitionAssignor', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '~', name: 'position', params: 'partition: int', returns: 'long' },
        { visibility: '~', name: 'join', params: 'member: String', returns: 'void', since: 1 },
        { visibility: '~', name: 'leave', params: 'member: String', returns: 'void', since: 1 },
        { visibility: '~', name: 'poll', params: 'member: String, max: int', returns: 'List<Message>', since: 1 },
        { visibility: '~', name: 'seek', params: 'member, partition, offset', returns: 'void', since: 2 },
      ],
    },
    {
      id: 'store',
      name: 'OffsetStore',
      kind: 'interface',
      x: 136,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'position', params: 'group, topic, partition', returns: 'long', isAbstract: true },
        { visibility: '+', name: 'save', params: 'group, topic, partition, offset', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'memstore',
      name: 'InMemoryOffsetStore',
      kind: 'class',
      x: 196,
      y: 30,
      fields: [{ visibility: '-', name: 'positions', type: 'Map<String, Long>', isFinal: true }],
      methods: [
        { visibility: '+', name: 'position', params: 'group, topic, partition', returns: 'long' },
        { visibility: '+', name: 'save', params: 'group, topic, partition, offset', returns: 'void' },
      ],
    },
    {
      id: 'assignor',
      name: 'PartitionAssignor',
      kind: 'interface',
      x: 136,
      y: 52,
      fields: [],
      methods: [{ visibility: '+', name: 'assign', params: 'members, partitions', returns: 'Map<String, List<Integer>>', isAbstract: true }],
    },
    {
      id: 'roundrobin',
      name: 'RoundRobinAssignor',
      kind: 'class',
      x: 196,
      y: 52,
      fields: [],
      methods: [{ visibility: '+', name: 'assign', params: 'members, partitions', returns: 'Map<String, List<Integer>>' }],
    },
    {
      id: 'topic',
      name: 'Topic',
      kind: 'class',
      x: 2,
      y: 74,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'partitions', type: 'List<PartitionLog>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'partition', params: 'index: int', returns: 'PartitionLog' },
        { visibility: '~', name: 'partitionFor', params: 'key: String', returns: 'int' },
      ],
    },
    {
      id: 'log',
      name: 'PartitionLog',
      kind: 'class',
      x: 66,
      y: 74,
      fields: [{ visibility: '-', name: 'messages', type: 'List<Message>', isFinal: true }],
      methods: [
        { visibility: '~', name: 'endOffset', params: '', returns: 'long' },
        { visibility: '~', name: 'read', params: 'from: long, max: int', returns: 'List<Message>' },
        { visibility: '~', name: 'append', params: 'topic, partition, key, value, clock', returns: 'Message', since: 2 },
      ],
    },
    {
      id: 'message',
      name: 'Message',
      kind: 'record',
      x: 66,
      y: 98,
      fields: [
        { visibility: '-', name: 'topic', type: 'String', isFinal: true },
        { visibility: '-', name: 'partition', type: 'int', isFinal: true },
        { visibility: '-', name: 'offset', type: 'long', isFinal: true },
        { visibility: '-', name: 'key', type: 'String', isFinal: true },
        { visibility: '-', name: 'value', type: 'String', isFinal: true },
        { visibility: '-', name: 'timestamp', type: 'Instant', isFinal: true },
      ],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-topics', from: 'broker', to: 'topic', kind: 'composition', label: 'topics', toMultiplicity: '0..*', field: 'topics' },
    { id: 'r-partitions', from: 'topic', to: 'log', kind: 'composition', label: 'partitions', toMultiplicity: '1..*', field: 'partitions' },
    { id: 'r-messages', from: 'log', to: 'message', kind: 'association', navigable: true, label: 'messages', toMultiplicity: '0..*', field: 'messages' },
    { id: 'r-groups', from: 'broker', to: 'group', kind: 'composition', label: 'groups', toMultiplicity: '0..*', field: 'groups' },
    { id: 'r-creates', from: 'broker', to: 'consumer', kind: 'dependency', label: 'creates' },
    { id: 'r-handle', from: 'consumer', to: 'group', kind: 'association', navigable: true, field: 'group' },
    { id: 'r-reads', from: 'group', to: 'topic', kind: 'association', navigable: true, toMultiplicity: '1', field: 'topic', fromSide: 'bottom', toSide: 'top' },
    { id: 'r-offsets', from: 'group', to: 'store', kind: 'association', navigable: true, label: 'offsets', toMultiplicity: '1', field: 'offsets' },
    { id: 'r-assignor', from: 'group', to: 'assignor', kind: 'association', navigable: true, label: 'assignor', toMultiplicity: '1', field: 'assignor' },
    { id: 'r-memstore', from: 'memstore', to: 'store', kind: 'realization' },
    { id: 'r-roundrobin', from: 'roundrobin', to: 'assignor', kind: 'realization' },
  ],
  stages: [
    {
      caption: 'Part 1: topics of partition logs, and a subscriber that is a group of one keeping an offset per partition.',
      add: ['broker', 'consumer', 'group', 'topic', 'log', 'message', 'r-topics', 'r-partitions', 'r-messages', 'r-groups', 'r-creates', 'r-handle', 'r-reads'],
      focus: ['log', 'group'],
    },
    {
      caption: 'Part 2: groups gain members, an assignor deals their partitions, and positions move into an offset store.',
      add: ['store', 'memstore', 'assignor', 'roundrobin', 'r-offsets', 'r-assignor', 'r-memstore', 'r-roundrobin'],
      focus: ['group', 'store', 'assignor'],
    },
    {
      caption: 'Part 3: no new classes. Each partition log and each group guards itself with its own lock, and seek replays.',
      add: [],
      focus: ['log', 'group'],
    },
  ],
};

/** Publishing one message and a group member polling it, as the final solution runs them. */
const publishAndPoll: SequenceSpec = {
  participants: [
    { id: 'producer', label: 'orders service', kind: 'actor' },
    { id: 'broker', label: 'broker: Broker' },
    { id: 'log', label: 'orders-2: PartitionLog' },
    { id: 'group', label: 'billing: ConsumerGroup' },
    { id: 'store', label: 'offsets: OffsetStore' },
  ],
  messages: [
    {
      from: 'producer',
      to: 'broker',
      label: 'publish("orders", "eve", "paid")',
      kind: 'sync',
      caption: "A producer publishes a message keyed by customer. The broker maps the key to partition 2 with the key's hash code.",
    },
    {
      from: 'broker',
      to: 'log',
      label: 'append(orders, 2, eve, paid, clock)',
      kind: 'sync',
      caption: "The broker takes no lock of its own. The partition's log takes its lock, then the next offset, 2, and the clock's time, and appends.",
    },
    { from: 'log', to: 'broker', label: 'orders-2@2', kind: 'return', caption: 'A second producer to this partition waited for the lock, so it gets offset 3, never 2.' },
    {
      from: 'group',
      to: 'store',
      label: 'position(billing, orders, 2)',
      kind: 'sync',
      caption: "On another thread, worker-2's poll takes the billing group's lock and asks where the group has got to in partition 2.",
    },
    { from: 'store', to: 'group', label: '2', kind: 'return', caption: 'The position belongs to the group, so it is the same whichever member reads the partition.' },
    {
      from: 'group',
      to: 'log',
      label: 'read(2, 10)',
      kind: 'sync',
      caption: "The group reads from offset 2. The log's lock makes the read see every append that finished.",
    },
    { from: 'log', to: 'group', label: '[orders-2@2]', kind: 'return', caption: 'One message is waiting.' },
    {
      from: 'group',
      to: 'store',
      label: 'save(billing, orders, 2, 3)',
      kind: 'sync',
      caption: 'The group saves position 3 before it releases its lock, so no other member or thread can read the same message.',
    },
  ],
};

const parts = [
  problemPart('in-memory-pub-sub', 1, diagram, {
    requirement: 'Part 1: producers publish keyed messages to topics with partitions, and subscribers poll them in order, each keeping its own offsets.',
    brief: `Build \`Broker\` and \`Consumer\` in \`inmemorypubsub.service\`. \`Message\` (a record of topic, partition, offset, key, value and timestamp), \`TopicNotFoundException\` and \`ManualClock\` are given. The tests call:

- \`new Broker(Clock clock)\` and \`void createTopic(String name, int partitions)\`. Throw \`IllegalArgumentException\` for a blank name, fewer than one partition, or a name already in use.
- \`Message publish(String topic, String key, String value)\`. The [[topic-partition|partition]] is \`Math.floorMod(key.hashCode(), partitionCount)\`, the [[message-offset|offset]] is the next one in that partition (counting from 0), and the timestamp comes from the clock. A blank key throws \`IllegalArgumentException\`, a missing key or value \`NullPointerException\`, and an unknown topic \`TopicNotFoundException\`.
- \`Consumer subscribe(String subscriber, String topic)\` returns a reader of every partition, starting at offset 0. A name that already reads that topic throws \`IllegalArgumentException\`.
- \`List<Message> Consumer.poll(int maxMessages)\` returns up to that many unread messages: partition 0's in offset order, then partition 1's, and so on, and moves the consumer past them. \`long Consumer.position(int partition)\` is the next offset it will read. A maximum below one, or a partition the topic does not have, throws \`IllegalArgumentException\`.
- \`long endOffset(String topic, int partition)\` says how many messages the partition holds.

Subscribers are independent: each one reads every message at its own pace.`,
    hints: [
      "A partition is just a list: a message's offset is its index. Give each topic a list of partition logs, and each subscriber a position per partition.",
      "Publishing reads the partition's size as the new offset, builds the `Message` with the clock's time, then appends it. Reading is a `subList` from the position, clipped to the end.",
      'Poll walks the partitions in order, reads up to what is left of `maxMessages` from each, and moves that partition\'s position by the number read. Keep subscribers in a map keyed by name and topic to refuse a second subscription.',
    ],
    solutionNotes:
      "Each partition is a `PartitionLog`, a list in which a message's offset is its index, so publishing is an append and reading is a sublist. A subscriber is a `ConsumerGroup` of one that keeps a position per partition, and `Consumer` is only its handle. Naming it a group costs nothing now, and part 2 grows it instead of replacing it.",
    openFirst: 'inmemorypubsub/service/Broker.java',
  }),
  problemPart('in-memory-pub-sub', 2, diagram, {
    requirement: 'Part 2: several instances of one service form a consumer group that shares a topic, and each partition is read by exactly one member.',
    brief: `\`OffsetStore\` and \`InMemoryOffsetStore\` (where groups keep their positions), \`PartitionAssignor\` (which member reads which partition) and a \`RoundRobinAssignor\` stub are given.

- Replace the constructor with \`Broker(Clock clock, OffsetStore offsets, PartitionAssignor assignor)\`.
- \`Consumer join(String group, String member, String topic)\` adds a member to the [[consumer-group|group]]'s subscription to the topic and deals the partitions again: pass the assignor the member ids in sorted order, and let each member read only its own partitions. A blank group or member name throws \`IllegalArgumentException\`, and so does joining twice; an unknown topic throws \`TopicNotFoundException\`. The same group name on another topic is a separate subscription.
- \`RoundRobinAssignor\` gives partition p to the member at index p modulo the member count, and gives every member an entry, even an empty one. With members a, b and c and four partitions, a reads 0 and 3, b reads 1, and c reads 2.
- Positions belong to the group and live in the \`OffsetStore\`: a poll reads each partition from the group's position and saves the new one, so a partition that moves to another member continues where the group stopped.
- \`List<Integer> Consumer.assignment()\` lists the member's partitions in ascending order, and \`void Consumer.leave()\` removes the member and deals again. After leaving, \`poll\`, \`assignment\` and \`leave\` throw \`IllegalStateException\`.
- \`subscribe\` becomes a group of one named after the subscriber.

If the assignor gives a partition to two members or to nobody, throw \`IllegalStateException\` and change nothing. A design check makes sure the service classes name only the two interfaces, never \`InMemoryOffsetStore\` or \`RoundRobinAssignor\`.`,
    hints: [
      'Keep groups in a map keyed by group name and topic. A group knows its topic, its members in a sorted set, and the current assignment: a map from member to partitions.',
      'To deal, copy the members, add or remove one, ask the assignor, and check that the answer covers every partition exactly once. Store the assignment and change the members only after that check, so a bad answer changes nothing.',
      'Poll each of the member\'s partitions in order: `from = offsets.position(group, topic, p)`, read up to what is left, then `offsets.save(group, topic, p, from + read.size())`. `RoundRobinAssignor` is one loop: `dealt.get(members.get(p % members.size())).add(p)`.',
    ],
    solutionNotes:
      '`ConsumerGroup` grew members, an assignment and the two injected collaborators, and its positions moved into the `OffsetStore`, so they belong to the group rather than to whichever member reads. Dealing builds the next member set, asks the assignor and checks the answer before anything changes. `Consumer` stays a thin handle that adds the member\'s name to each call.',
    openFirst: 'inmemorypubsub/service/Broker.java',
  }),
  problemPart('in-memory-pub-sub', 3, diagram, {
    requirement: 'Part 3: many producers and consumers now run at once, members join and leave while others poll, and a consumer can replay from any offset.',
    brief: `Make every public method of \`Broker\` and \`Consumer\` safe to call from many threads at once:

- Producers publishing to the same partition at once get unique offsets with no gaps, no message is lost, and each producer's messages to one partition keep the order it sent them in.
- Each group still receives every message exactly once, even while members poll from several threads, join or leave.
- Add \`void Consumer.seek(int partition, long offset)\`. It moves the group's position in one of the member's partitions, so the next poll replays from that offset. An offset below 0 or past the end offset throws \`IllegalArgumentException\`; a partition the member does not read, or a member that has left, throws \`IllegalStateException\`.

The racing tests hold a producer inside \`Clock.instant()\`, a reader inside \`OffsetStore.position()\` and a joining member inside \`PartitionAssignor.assign()\`, until the other threads have arrived there too or are waiting for a lock. Without a guard, two producers take the same offset and two readers start from the same position. The part 2 tests still apply.`,
    hints: [
      'Find the [[check-then-act|check-then-acts]]: publishing reads the end offset and then appends; polling reads a position and then saves a new one; joining reads the members and then stores a new assignment. Each one must become a single atomic step.',
      "Give each partition log its own lock and make \"take the next offset, stamp the time, append\" one synchronized method. Give each group its own lock and hold it in every group method, the offset store calls included.",
      "Keep one lock order: a group's lock, then at most one partition log's lock, never the reverse. Use `ConcurrentHashMap` with `putIfAbsent` and `computeIfAbsent` for the broker's maps of topics and groups.",
    ],
    solutionNotes:
      'Each `PartitionLog` guards itself, and taking the next offset, stamping the time and appending happen in one synchronized method, so producers to different partitions never wait for each other. Each `ConsumerGroup` guards its members, assignment and positions with its own lock, held across the offset store calls, so different groups never wait for each other. The broker\'s registries are concurrent maps, and the only nesting is group, then log.',
    openFirst: 'inmemorypubsub/service/ConsumerGroup.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'in-memory-pub-sub',
  number: 27,
  title: 'In-memory pub-sub',
  tier: 2,
  flagship: false,
  styles: ['MC', 'CD'],
  minutes: 90,
  prompt: 'Design an in-memory publish-subscribe system. Producers publish messages to topics, and consumers read them at their own pace.',
  askTheInterviewer: [
    {
      q: 'Do consumers get messages pushed to them, or do they ask for them?',
      answer: 'They poll. Each consumer reads at its own pace and remembers how far it got.',
      importance: 'mustAsk',
      why: 'Polling with [[message-offset|offsets]] shapes the whole design: messages stay in a log, and each reader keeps a position instead of the broker calling it back.',
    },
    {
      q: 'Do messages need to stay in order?',
      answer: 'Yes, for one key. Two orders from the same customer must be read in the order they were sent. Across customers, order does not matter.',
      importance: 'mustAsk',
      why: 'It explains [[topic-partition|partitions]] and why a key always maps to the same one: order is promised inside a partition, not across the whole topic.',
    },
    {
      q: 'When several instances of one service read a topic, should each get every message?',
      answer: 'No. Instances of one service share the work, so each message goes to one of them. Different services each get every message.',
      importance: 'mustAsk',
      why: 'That is a [[consumer-group|consumer group]]: each partition is read by one member, and different groups read independently.',
    },
    {
      q: 'Can a consumer read old messages again?',
      answer: 'Yes. A consumer can go back to an earlier offset and replay from there.',
      importance: 'mustAsk',
      why: 'Messages must stay in the log after they are read, so reading moves a position instead of deleting anything.',
    },
    {
      q: 'Will producers and consumers run on many threads at once?',
      answer: 'Yes, later on. Many producers publish while consumers poll and members come and go.',
      importance: 'useful',
      why: "Each partition's next offset and each group's positions become [[shared-mutable-state|shared mutable state]], and each needs its own guard.",
    },
    {
      q: 'How is a message assigned to a partition?',
      answer: "By its key: the key's hash code modulo the number of partitions.",
      importance: 'useful',
      why: 'A fixed rule keeps the tests deterministic, and it is what puts one key\'s messages in one partition.',
    },
    {
      q: 'How should a group split its partitions among its members?',
      answer: 'Deal them out like cards, in order of member id. We may want other rules later.',
      importance: 'useful',
      why: 'A fixed rule makes the tests repeatable, and "other rules later" makes it a [[variation-point|variation point]] behind an interface.',
    },
    {
      q: 'Do messages ever expire or get deleted?',
      answer: 'Not for now. Keep everything.',
      importance: 'useful',
      why: 'Without deletion an offset is simply a list index. Dropping old messages needs a first-offset marker, which is one of the extensions.',
    },
    {
      q: 'Should positions survive a restart?',
      answer: 'Not now, but they might live in a database one day.',
      importance: 'useful',
      why: 'Keeping positions behind an `OffsetStore` interface lets them move later without touching the broker.',
    },
    {
      q: 'How many messages a second should it handle?',
      answer: 'Thousands at most, all inside one process.',
      importance: 'useful',
      why: 'A lock per partition and a lock per group are plenty at that rate. Nothing here needs lock-free structures.',
    },
    {
      q: 'Should messages be encoded as text or in a binary format?',
      answer: 'Messages are plain strings here.',
      importance: 'irrelevant',
      why: 'Encoding happens at the edges of the system. No log, offset or group depends on it.',
    },
    {
      q: 'What should the admin dashboard look like?',
      answer: 'That is out of scope.',
      importance: 'irrelevant',
      why: 'A dashboard would call the same public methods, and nothing in the design depends on it.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Create topics with a fixed number of partitions, and publish keyed messages that take the next offset in their key\'s partition.',
        'Let subscribers poll messages in offset order at their own pace, each with its own positions.',
        'Let a consumer group share a topic: each partition read by exactly one member, dealt by a fixed rule and dealt again when members join or leave.',
        'Keep each group\'s positions so a moved partition continues where the group stopped, and let a member seek back to replay.',
        'Accept producers, consumers, joins and leaves from many threads at once without losing, repeating or reordering messages.',
      ],
      nonFunctional: [
        'Thread-safe: unique offsets in every partition, and every message delivered once to each group.',
        'Extensible: where positions are kept and how partitions are dealt plug in without editing the broker.',
        'In-memory, with time from an injected `Clock`, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'Networking, persistence and running several broker processes.',
        'Deleting old messages, message formats and schemas.',
        'Acknowledgements and redelivery after a consumer crashes.',
      ],
    },
    useCases: [
      "The orders service publishes an order keyed by customer, and it lands after that customer's earlier orders.",
      'The audit service subscribes and reads every order at its own pace.',
      'Two billing workers join one group and split the partitions; when one leaves, the other carries on where the group stopped.',
      'A worker replays a partition from an earlier offset after a bug fix.',
    ],
    api: [
      {
        signature: 'void createTopic(String name, int partitions)',
        description: 'Creates a topic. Throws IllegalArgumentException for a blank name, no partitions or a name already in use.',
      },
      {
        signature: 'Message publish(String topic, String key, String value)',
        description: "Appends the message to the key's partition at the next offset and returns it. Safe from any thread.",
      },
      {
        signature: 'Consumer join(String group, String member, String topic)',
        description: 'Adds a member to the group and deals the partitions again. `subscribe(subscriber, topic)` is a group of one.',
      },
      {
        signature: 'List<Message> poll(int maxMessages)',
        description: "Consumer: up to that many unread messages from the member's partitions, lowest partition first. It moves the group's positions.",
      },
      {
        signature: 'void seek(int partition, long offset)',
        description: "Consumer: moves the group's position in one of the member's partitions, so the next poll replays from there.",
      },
      {
        signature: 'Map<String, List<Integer>> assign(List<String> members, int partitionCount)',
        description: "PartitionAssignor's one method: which member reads which partition.",
      },
    ],
    entities: [
      { name: 'Broker', why: 'The entry point. It owns the topics and the groups and hands out consumers.' },
      { name: 'Topic', why: 'A name and a fixed list of partition logs; it maps each key to a partition.' },
      { name: 'PartitionLog', why: 'One partition\'s messages. An offset is an index, and the log\'s own lock hands out offsets.' },
      { name: 'Message', why: 'An immutable record of where a message sits, its key and value, and when it arrived.' },
      { name: 'ConsumerGroup', why: 'One group\'s members, who reads which partition, and the lock that guards them.' },
      { name: 'Consumer', why: "A member's handle, so callers never touch the group's internals." },
      { name: 'OffsetStore', why: "Where a group's positions live, so they outlive members and could move to a database." },
      { name: 'PartitionAssignor', why: 'The variation point for dealing partitions; RoundRobinAssignor is the rule today.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Iterator',
        why: "Each group keeps its own [[cursor]], an offset per partition, over logs it does not own, so many readers walk the same messages at their own pace. Replay is just moving the cursor back with `seek`; nothing is copied or deleted.",
      },
      {
        pattern: 'Strategy',
        why: '`PartitionAssignor` is the rule for dealing partitions, injected into each group. `RoundRobinAssignor` is the rule today, and a range or sticky rule would be one new class.',
      },
      {
        pattern: 'Repository',
        why: '`OffsetStore` keeps group positions behind an interface, with `InMemoryOffsetStore` as the in-memory version, so positions could move to a database without touching the broker.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The broker receives its clock, offset store and assignor through its constructor, and `Main` chooses them. The racing tests pass a gated clock, store and assignor the same way.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Observer',
        why: 'Pushing each message to subscriber callbacks is Observer, and it is the obvious first idea. Here consumers pull instead: each reads at its own pace, replays by moving an offset, and a slow consumer can never stall a producer. The push extension adds Observer on top of polling, with listeners called outside every lock.',
      },
      {
        pattern: 'Producer–Consumer',
        why: 'A blocking queue hands each item to one consumer and then forgets it. A log keeps every message, so groups read independently and can replay, and an empty poll returns at once instead of blocking.',
      },
      {
        pattern: 'Singleton',
        why: 'One broker per process is usual, but a static instance would share topics and positions between tests. `Main` creates the broker and passes it on.',
      },
    ],
    sequence: publishAndPoll,
    solution,
    solutionNotes: {
      'inmemorypubsub/service/PartitionLog.java:13': 'Guarded by the log itself: every method is synchronized, so a read always sees whole appends.',
      'inmemorypubsub/service/PartitionLog.java:22': 'Taking the next offset, reading the clock and appending happen under one lock, so two producers can never take the same offset.',
      'inmemorypubsub/service/Topic.java:36': "The key picks the partition, so one key's messages stay in order. floorMod keeps a negative hash code in range.",
      'inmemorypubsub/service/ConsumerGroup.java:40': 'The new assignment is computed and checked before members changes, so an assignor that breaks the rules changes nothing.',
      'inmemorypubsub/service/ConsumerGroup.java:58': 'The whole poll holds the group\'s lock, so a member that joins mid-poll waits, and two threads polling one member never read the same offset.',
      'inmemorypubsub/service/ConsumerGroup.java:68': 'The position belongs to the group, not the member, so a partition handed to another member continues where the group stopped.',
      'inmemorypubsub/service/ConsumerGroup.java:70': 'Reading and saving a position is a check-then-act. The store is safe call by call, but only the group\'s lock makes the pair atomic.',
      'inmemorypubsub/service/ConsumerGroup.java:92': 'Replay is just a new position: nothing is copied or deleted, and other groups are untouched.',
      'inmemorypubsub/service/Broker.java:21': 'Concurrent maps for the registries: computeIfAbsent creates each group exactly once, even when two members join it at the same moment.',
      'inmemorypubsub/service/Broker.java:46': 'Publishing holds no broker-wide lock, so producers to different partitions never wait for each other.',
      'inmemorypubsub/Main.java:103': 'Check whether the producers are done before polling: if they were done and the poll came back empty, nothing more can arrive.',
    },
    demoOutput: demoOutput('in-memory-pub-sub-p3'),
    concurrency: `**What is shared.** Each partition's log and its next offset, written by every producer to that partition; each group's members, assignment and positions, touched by every member's poll, join, leave and seek; and the broker's maps of topics and groups. Publishing is a [[check-then-act]] (read the end offset, then append), and so is polling (read the position, read the messages, save the new position).

**What guards it.** Each \`PartitionLog\` is its own lock, and one synchronized method takes the next offset, reads the clock and appends. Each \`ConsumerGroup\` is its own lock, held by every group method from the first read to the last write, the offset store calls included. The broker's maps are \`ConcurrentHashMap\`s, so creating a topic or a group is atomic without a broker-wide lock.

**Why this granularity.** One broker-wide lock would also be correct, but every producer and consumer of every topic would queue behind it. A lock per partition and a lock per group keep unrelated work apart, so producers to different partitions, and different groups, never wait for each other. The only nesting is a group's lock and then one log's lock, always in that order, so these locks cannot [[deadlock]].

**What the racing tests force.** A gated clock holds a producer between taking an offset and appending, a gated store holds a reader between reading and saving a position, and a gated assignor holds a joining member before its assignment is stored. The gates open once the other threads have arrived or are blocked, and without the locks every racing test fails on all 50 runs.`,
    edgeCases: [
      'Two producers publish to the same partition at the same moment: offsets 0 and 1, never 0 twice.',
      'A key whose hash code is negative: floorMod still gives a partition in range.',
      'More members than partitions: the extra members get an empty assignment and empty polls.',
      'A member joins while another is polling: it waits for the poll to finish, then reads on from the saved position.',
      'The assignor gives a partition to two members or to nobody: IllegalStateException, and the group is unchanged.',
      "Seeking past the end offset or below zero: IllegalArgumentException; seeking a partition the member does not read: IllegalStateException.",
      'A member that has left tries to poll again: IllegalStateException.',
      'The same group name on two topics: two separate subscriptions with separate positions.',
    ],
    testsExplained: [
      {
        test: "four producers publish to one partition at once: offsets run 0 to 99 with no gaps or repeats, and each producer's order is kept",
        proves: 'Taking the next offset and appending is one atomic step. The test holds every producer between the two, so only a lock around both passes.',
      },
      {
        test: 'a member that joins while another is polling never receives the same messages',
        proves: 'A join waits for a poll in progress, and the poll saves its position before letting go, so the new owner reads on from there.',
      },
      {
        test: 'two threads polling the same member at once never get the same message',
        proves: 'Reading a position and saving the new one happen under the group\'s lock, not merely in a thread-safe store.',
      },
      {
        test: 'two members joining at once both get partitions, and every partition keeps exactly one reader',
        proves: 'Dealing reads the member set and stores the assignment under one lock, so neither join overwrites the other.',
      },
      {
        test: 'producers and two groups run at once, and each group receives every message exactly once, in partition order',
        proves: 'Producers and consumers together: nothing lost, nothing repeated, and every partition read in offset order.',
      },
      {
        test: "when a member leaves, its partitions move to the others and continue from the group's position",
        proves: 'Positions belong to the group, so a handover neither replays nor skips messages.',
      },
      {
        test: 'RoundRobinAssignor deals partitions to members in order of their ids',
        proves: 'The assignment rule is deterministic, so tests and operators can predict who reads what.',
      },
      {
        test: 'seeking back to an earlier offset replays the messages from there in order',
        proves: 'Replay is a matter of moving the group\'s position; the log still holds every message.',
      },
      {
        test: 'Classes in service depend only on the OffsetStore and PartitionAssignor interfaces, never on a concrete class',
        proves: 'An ArchUnit rule shows that a new store or dealing rule plugs in without editing the broker or the groups.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if some subscribers want a callback instead of polling?',
        change:
          'Add a `MessageListener` interface and a `PushDispatcher` that polls one consumer and hands each message to every registered listener: the [[observer-pattern|Observer pattern]] on top of polling. Listeners run after `poll` returns, outside every lock, so a slow one never holds up a producer. In production a background thread would call `deliverAvailable` in a loop, and the broker itself does not change.',
        before: pickFiles(solution, ['inmemorypubsub/Main.java']),
        after: unitFiles(`${EXT}/ext-push-delivery`, { only: ['MessageListener.java', 'PushDispatcher.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if each partition may keep only its most recent messages?',
        change:
          "Give `PartitionLog` a first offset: offsets stay absolute while old messages drop off the front, in one batch once twice the retention is stored, so an append stays O(1) on average. A read below the first offset starts at the first kept message, so the group now saves the offset after the last message it actually got, not `from + count`. `Broker` gains `createTopic(name, partitions, retention)`, and `Topic` passes the limit to each log.",
        before: pickFiles(solution, ['PartitionLog.java', 'ConsumerGroup.java', 'Topic.java', 'inmemorypubsub/service/Broker.java']),
        after: unitFiles(`${EXT}/ext-retention`, { only: ['PartitionLog.java', 'ConsumerGroup.java', 'Topic.java', 'Broker.java'] }),
      },
    ],
    complexity: [
      { operation: 'publish', time: "O(1) amortized: one append under the partition's lock", space: 'O(1) for each message' },
      { operation: 'poll(max) by a member that reads k partitions', time: 'O(k + max) to read and copy the batch', space: 'O(max) for the batch' },
      { operation: 'join or leave, with m members and P partitions', time: 'O(m log m + P) to sort the members, deal and check', space: 'O(m + P) for the new assignment' },
      { operation: 'seek', time: "O(k) to check that the member reads the partition", space: 'O(1)' },
    ],
    mistakes: [
      'Deleting a message as soon as one consumer reads it, as a queue would. Every other group then misses it, and replay is impossible.',
      'Keeping positions in the member instead of the group. When a partition moves to another member, it starts again from 0 or skips ahead.',
      'Locking only the append, or only the offset lookup. Two producers still take the same offset in between.',
      'Swapping in concurrent collections and calling the broker thread-safe. The offset store is safe call by call, but reading a position and then saving one is still two calls.',
      "Dealing partitions in a HashMap's iteration order, so the assignment can change between runs and tests cannot pin it down.",
      "Calling subscriber callbacks while holding the broker's lock, so one slow subscriber stalls every producer.",
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Publishes keyed messages with an offset per partition, and lets subscribers poll in order.',
          'Uses a fixed partition rule and explains why one key stays in one partition.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Adds consumer groups whose positions belong to the group, with a pluggable assignor and a rebalance on every join and leave.',
          'Spots the check-then-acts in publish and poll and guards each with the right lock.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Chooses a lock per partition and per group over one broker lock, with a fixed lock order, and explains the trade.',
          'Weighs at-least-once against at-most-once delivery, retention, and why pulling suits slow consumers better than pushing.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two producers publish to the same partition at the same moment. What happens?',
      a: "Both call `append` on the same `PartitionLog`, and only one can hold its lock. The first takes offset 41, stamps the time and appends, and the second then takes 42. Without the lock both would read 41, and one message would be lost or repeated, which is exactly what the racing test forces.",
    },
    {
      q: 'What happens to messages a member had polled but not finished handling when it crashed?',
      a: 'Here the position is saved as soon as `poll` returns, so those messages are lost: at-most-once delivery. Saving the position only after handling, with an explicit commit, gives [[at-least-once-delivery|at-least-once delivery]] instead, and the consumer must then handle repeats [[idempotent|idempotently]].',
    },
    {
      q: 'Why poll instead of pushing messages to subscriber callbacks?',
      a: 'Polling lets each consumer go at its own pace and replay by moving an offset, and a slow consumer can never block a producer. Pushing is easy to add on top, as the push extension shows, with listeners called outside every lock.',
    },
    {
      q: 'How would you stop one busy partition from starving the others in a poll?',
      a: 'Poll walks the partitions from the lowest, so a busy partition 0 could fill every batch. Start each poll at the partition after the one the last poll ended on, or take a fair share from each partition per poll.',
    },
    {
      q: 'How would you add a sticky rule that moves as few partitions as possible on a rebalance?',
      a: 'Write a `StickyAssignor` that implements `PartitionAssignor` and keeps each member\'s previous partitions where it can, so it needs the previous assignment as an input. The group changes only to pass that in, and `Main` chooses the rule.',
    },
    {
      q: 'How would positions survive a restart?',
      a: 'Implement `OffsetStore` over a database table keyed by group, topic and partition, and inject it in `Main`. The broker never names `InMemoryOffsetStore`, so nothing else changes, and the group\'s lock still makes read-then-save atomic inside one process.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Offsets, keyed partitions, group assignment, rebalances, positions and replay behave as the parts describe.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'threadSafety', item: "Taking an offset and appending is atomic per partition; each group's poll, join, leave and seek hold the group's lock across the store calls; and the lock order is fixed.", weight: 25, lessonId: 'thread-safe-classes' },
    { area: 'extensibility', item: 'Where positions live and how partitions are dealt sit behind `OffsetStore` and `PartitionAssignor`, injected, and the service classes name neither concrete class.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'responsibilities', item: 'Logs hand out offsets, groups own membership and positions, and the broker only routes.', weight: 10, lessonId: 'responsibilities' },
    { area: 'patterns', item: 'Cursors in the Iterator style and Strategy for dealing, with pulling chosen over Observer for a stated reason.', weight: 10, lessonId: 'choosing-patterns' },
    { area: 'validation', item: 'Bad names, unknown topics, bad offsets and broken assignments fail fast with the right exception and change nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Racing tests hold threads at a gated clock, store and assignor and pass 50 of 50 runs, and `Main` shows every part running.', weight: 10, lessonId: 'testing-concurrency' },
  ],
};

export default problem;
