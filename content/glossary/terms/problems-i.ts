/** Terms from the problem bank: the meeting room scheduler, pub-sub, wallet, Q&A site, auction and payment flow. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'half-open-interval',
    term: 'half-open interval',
    aliases: ['half-open', 'half-open intervals', 'half-open range'],
    definition: 'A range that includes its start but not its end, written [start, end), so back-to-back ranges touch without overlapping.',
    example: 'start.isBefore(other.end) && other.start.isBefore(end) // overlaps',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'topic-partition',
    term: 'topic partition',
    aliases: ['partition', 'partitions', 'partitioned topic'],
    definition: 'One ordered, append-only log inside a topic. Messages with the same key go to the same partition, so their order is kept.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'message-offset',
    term: 'message offset',
    aliases: ['offset', 'offsets'],
    definition: "A message's position in its partition, counting from 0. A reader's offset is the next position it will read.",
    example: 'consumer.seek(2, 1); // the next poll starts at offset 1 of partition 2',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'consumer-group',
    term: 'consumer group',
    aliases: ['consumer groups', 'group of consumers'],
    definition: 'Readers that share one subscription: each partition goes to exactly one member, so the group reads every message once.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'rebalance',
    term: 'rebalance',
    aliases: ['rebalancing', 'rebalances'],
    definition: "Dealing a group's partitions out again when a member joins or leaves, so every partition still has exactly one reader.",
    category: 'concurrency',
    lessons: [],
  },
  {
    id: 'at-least-once-delivery',
    term: 'at-least-once delivery',
    aliases: ['at-least-once', 'at least once'],
    definition: 'A delivery promise where a message may arrive more than once after a failure but is never lost, so readers must handle repeats.',
    category: 'ood',
    lessons: [],
  },
];

export default terms;
