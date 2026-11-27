/** Terms from the problem bank: the digital wallet, the Q&A site, the online auction and the payment flow. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'idempotency-key',
    term: 'idempotency key',
    aliases: ['idempotency keys', 'request key'],
    definition: 'A unique id a client sends with a request and its retries, so the server returns the first result instead of repeating the work.',
    example: 'wallet.transfer("pay-1", "A2", "A1", 500); // a retry with "pay-1" moves nothing',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'inverted-index',
    term: 'inverted index',
    aliases: ['inverted indexes', 'tag index'],
    definition: 'A map from each word or tag to the items that carry it, so a search reads only matching items.',
    example: 'Map<String, Set<Question>> byTag; // "java" -> every question tagged java',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'reserve-price',
    term: 'reserve price',
    aliases: ['reserve', 'reserve prices'],
    definition: 'The lowest price a seller will accept. If no bid reaches it by the end, the item goes unsold.',
    example: 'house.createAuction("sam", "Camera", 5_000, 8_000, Duration.ofHours(1)); // reserve 80.00',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'soft-close',
    term: 'soft close',
    aliases: ['anti-sniping', 'bid sniping', 'sniping'],
    definition: 'An auction rule that moves the end time back when a bid arrives near the end, so a last-second bid can still be answered.',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'running-balance',
    term: 'running balance',
    aliases: ['balance after', 'running total'],
    definition: 'The balance right after each line of a statement, found by adding and subtracting every earlier line in order.',
    category: 'ood',
    lessons: [],
  },
];

export default terms;
