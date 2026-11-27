import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('thread-safe-classes-show-locks');

export const threadSafeClassesShowLocksExercise: Exercise = {
  id: 'thread-safe-classes-show-locks',
  kind: 'concurrency',
  title: 'Give every show its own lock',
  minutes: 15,
  openFirst: 'dailygrind/tickets/TicketService.java',
  lessonId: 'thread-safe-classes',
  brief: `Daily Grind's festival weekend sells seats for several shows at once. \`TicketService\` is correct, but every method is \`synchronized\`, so one lock covers every show. It also prints each ticket while it holds that lock, because one show's tickets must come out in the order its seats sold. So while a jazz ticket prints, nobody can buy a poetry seat.

Rebuild \`TicketService\` around one lock per show:

- a booking for one show goes through while another show's ticket is printing;
- two bookings for the same show still take turns, and \`print\` runs while that show's lock is held, so one show's tickets print in sale order;
- no seat is ever sold twice, and \`seatsLeft\` stays exact;
- an unknown show, a seat outside the show and a show with no seats are rejected with \`IllegalArgumentException\`, and a missing customer with \`NullPointerException\`.

Keep every field of \`TicketService\` private and final, and don't make \`book\` a \`synchronized\` method. The tests tagged \`concurrency\` hold a ticket inside the printer and run 50 times, so a design that waits even once fails.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.tickets.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'The set of shows is known when the service is built, so create one small object per show in the constructor: its capacity, its own map of sold seats, and its own lock. Keep them in `Map.copyOf(...)`, an unmodifiable map that never changes and needs no lock to read.',
    'Give that per-show class `synchronized` methods, such as `sell(seat, customer, printer)` and `left()`. A `synchronized` method locks the object it runs on, so each show locks only itself, and a sale for another show takes a different lock.',
    'Inside `sell`, check the seat range, claim the seat with `holders.putIfAbsent(seat, customer)` (it returns `null` only when the seat was free), and print the ticket before returning, all within the same method. `TicketService.book` then just finds the show and calls `sell`, holding no lock of its own.',
  ],
  solutionNotes: `The solution builds one \`ShowSeats\` object per show in the constructor and keeps them in an unmodifiable map. That map never changes after construction and sits in a final field, so every thread can read it without a lock. Each \`ShowSeats\` guards its own seat map with its own monitor: \`sell\` is \`synchronized\`, so it checks the seat, claims it with \`putIfAbsent\` and prints the ticket as one step under that show's lock.

A jazz sale and a poetry sale lock different objects, so the poetry sale goes through while a jazz ticket is still printing. Two sales for the same show take the same lock, so they take turns, a seat can never be sold twice, and that show's tickets print in sale order. \`TicketService\` itself holds no lock at all, which is why \`book\` no longer needs to be \`synchronized\`.`,
  testLessons: {
    'dailygrind.tickets.TicketServiceTest': 'thread-safe-classes',
    'dailygrind.tickets.TicketServiceHiddenTest': 'thread-safe-classes',
    'dailygrind.tickets.TicketDesignTest': 'thread-safe-classes',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'TicketService',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'shows', type: 'Map<String, ShowSeats>', isFinal: true },
          { visibility: '-', name: 'printer', type: 'TicketPrinter', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'book', params: 'show, seat, customer', returns: 'boolean' },
          { visibility: '+', name: 'seatsLeft', params: 'show: String', returns: 'int' },
        ],
      },
      {
        id: 'seats',
        name: 'ShowSeats',
        kind: 'class',
        x: 56,
        y: 2,
        fields: [
          { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
          { visibility: '-', name: 'holders', type: 'Map<Integer, String>', isFinal: true },
        ],
        methods: [
          { visibility: '~', name: 'sell', params: 'seat, customer, printer', returns: 'boolean' },
          { visibility: '~', name: 'left', params: '', returns: 'int' },
        ],
      },
      {
        id: 'printer',
        name: 'TicketPrinter',
        kind: 'interface',
        x: 2,
        y: 24,
        fields: [],
        methods: [{ visibility: '+', name: 'print', params: 'ticket: Ticket', returns: 'void', isAbstract: true }],
      },
    ],
    relations: [
      { id: 'r-shows', from: 'service', to: 'seats', kind: 'composition', label: 'one per show', toMultiplicity: '*' },
      { id: 'r-printer', from: 'service', to: 'printer', kind: 'association', navigable: true, toMultiplicity: '1' },
    ],
  },
};

export default threadSafeClassesShowLocksExercise;
