import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('error-handling-booking-exceptions');

export const errorHandlingBookingExceptionsExercise: Exercise = {
  id: 'error-handling-booking-exceptions',
  kind: 'refactor',
  title: 'Design the exceptions for the booking flow',
  minutes: 15,
  openFirst: 'dailygrind/bookings/BookingService.java',
  lessonId: 'error-handling',
  brief: `Daily Grind's \`BookingService\` reports its failures three different ways: a bare \`RuntimeException("Invalid booking")\` for any bad request, \`null\` when the evening is full, and \`IllegalStateException("cancel failed")\` for an unknown booking. \`BookingDesk\`, the host's screen, hides all of it behind "Sorry, something went wrong". Press Run to see three requests fail with the same line.

Give the booking flow an exception family, all in \`dailygrind.bookings\` (use **Add class** in the file tree):

- \`BookingException\`: abstract, extends \`RuntimeException\`, with a constructor that takes a message;
- \`InvalidBookingException\`, for validation errors, with these messages: "A booking needs a customer name", "Party size must be 1 to 8, got 12", and "A booking must start in the future, got 2030-03-01T11:00";
- \`FullyBookedException(int partySize, LocalDate date)\`, thrown instead of returning \`null\`, with the message "No table for 5 on 2030-03-01" and accessors \`partySize()\` and \`date()\`;
- \`BookingNotFoundException(String bookingId)\`, thrown by \`cancel\`, with the message "No booking B-9" and an accessor \`bookingId()\`.

Make the three kinds \`final\` and keep their data in private final fields. Then let \`BookingDesk\` catch exactly these, and nothing broader: an invalid request reads "Please check: " plus the message, a full evening reads "Sorry, we are full for 5 on 2030-03-01. Try another evening?", and an unknown booking reads "No booking B-9 to cancel". A bug, such as a \`NullPointerException\`, must reach the caller instead of hiding behind a polite line.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.bookings.Main',
  hints: [
    'Start with the base: `public abstract class BookingException extends RuntimeException { protected BookingException(String message) { super(message); } }`. Each kind is then a short `public final class ... extends BookingException`.',
    'In `BookingService`, split the one big `if` into three checks, one per message, each throwing `InvalidBookingException`. Replace `return null` with `floorPlan.bestTableFor(partySize, taken).orElseThrow(() -> new FullyBookedException(partySize, start.toLocalDate()))`, and throw `BookingNotFoundException` when `delete` returns false.',
    'In `BookingDesk`, replace `catch (RuntimeException e)` with one catch block per kind, such as `catch (FullyBookedException e)`, which reads `e.partySize()` and `e.date()`. Delete the `null` check: `book` never returns null now.',
  ],
  solutionNotes: `The service now says exactly what went wrong, in a type and in words. Validation errors, the ones you can spot by reading the request alone, all share \`InvalidBookingException\`, because the desk treats them the same way and only the message differs. The two domain errors get classes of their own, because the desk treats them differently, and each carries its data in fields, so the desk words its own line without parsing any text.

\`BookingException\` is abstract and unchecked: nobody throws the base class, and the layers between the service and the desk need not declare anything. The desk catches the three kinds it can explain and nothing else, so a \`NullPointerException\` from a broken repository travels up to whoever can see it, instead of turning into "Sorry, something went wrong". And \`book\` never returns \`null\`, so no caller can forget to check.`,
  testLessons: {
    'dailygrind.bookings.BookingErrorsTest': 'error-handling',
    'dailygrind.bookings.BookingErrorsHiddenTest': 'error-handling',
    'dailygrind.bookings.ExceptionDesignTest': 'error-handling',
  },
  diagram: {
    classes: [
      { id: 'runtime', name: 'RuntimeException', kind: 'class', x: 40, y: 2, fields: [], methods: [] },
      { id: 'base', name: 'BookingException', kind: 'abstract', x: 38, y: 12, fields: [], methods: [] },
      { id: 'invalid', name: 'InvalidBookingException', kind: 'class', x: 2, y: 24, fields: [], methods: [] },
      {
        id: 'full',
        name: 'FullyBookedException',
        kind: 'class',
        x: 34,
        y: 24,
        fields: [
          { visibility: '-', name: 'partySize', type: 'int', isFinal: true },
          { visibility: '-', name: 'date', type: 'LocalDate', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'partySize', params: '', returns: 'int' },
          { visibility: '+', name: 'date', params: '', returns: 'LocalDate' },
        ],
      },
      {
        id: 'notfound',
        name: 'BookingNotFoundException',
        kind: 'class',
        x: 66,
        y: 24,
        fields: [{ visibility: '-', name: 'bookingId', type: 'String', isFinal: true }],
        methods: [{ visibility: '+', name: 'bookingId', params: '', returns: 'String' }],
      },
    ],
    relations: [
      { id: 'base-runtime', from: 'base', to: 'runtime', kind: 'inheritance' },
      { id: 'invalid-base', from: 'invalid', to: 'base', kind: 'inheritance' },
      { id: 'full-base', from: 'full', to: 'base', kind: 'inheritance' },
      { id: 'notfound-base', from: 'notfound', to: 'base', kind: 'inheritance' },
    ],
  },
};

export default errorHandlingBookingExceptionsExercise;
