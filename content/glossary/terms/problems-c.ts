/** Terms from the problem bank: Splitwise (problem 14) and movie ticket booking (problem 15). */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'net-balance',
    term: 'net balance',
    aliases: ['net balances'],
    definition: 'What a member is owed minus what they owe across a whole group: positive means they get money back, negative means they owe.',
    example: 'long net = trip.netBalance("bob"); // -5734: bob owes $57.34 in all',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'debt-simplification',
    term: 'debt simplification',
    aliases: ['simplify debts', 'simplifying debts', 'simplified debts', 'simplifies debts'],
    definition: "Replacing a group's web of debts with fewer payments that leave every member's net balance unchanged.",
    example: 'List<Debt> payments = trip.simplifiedDebts(); // 6 debts become 3 payments',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'greedy-algorithm',
    term: 'greedy algorithm',
    aliases: ['greedy algorithms', 'greedy rule', 'greedy'],
    definition: 'An algorithm that takes the best-looking step each time and never revisits it: usually fast and simple, but not always optimal.',
    example: 'Amount debtor = owing.poll(); // always the biggest debtor next',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'aggregate',
    term: 'aggregate',
    aliases: ['aggregates', 'aggregate root'],
    definition: 'A cluster of objects that change together and are reached only through one root object, which keeps their shared rules true.',
    example: 'trip.addExpense(...); // the expense log and the balance sheet change only through Group',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'seat-hold',
    term: 'seat hold',
    aliases: ['seat holds', 'hold', 'holds'],
    definition: 'A temporary claim on seats that blocks other buyers until it is confirmed, cancelled or its time runs out.',
    example: 'Booking hold = cinema.hold("S1", List.of("C1", "C2"), "bob"); // HELD until 17:14',
    category: 'ood',
    lessons: [],
  },
  {
    id: 'double-booking',
    term: 'double booking',
    aliases: ['double-booking', 'double bookings', 'double-booked', 'double booked'],
    definition: 'Selling one seat, room or slot to two customers, usually because both requests saw it free before either claimed it.',
    example: 'synchronized (inventory) { inventory.requireFree(seats, now); inventory.add(booking); }',
    category: 'concurrency',
    lessons: [],
  },
];

export default terms;
