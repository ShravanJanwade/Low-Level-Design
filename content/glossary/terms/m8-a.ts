/** Module 8 terms from lessons 8.1 to 8.4: layers, repositories, the service layer and error handling. */
import type { GlossaryTerm } from '../../types';

const LA = 'layers';
const RE = 'repositories';
const SL = 'service-layer';
const EH = 'error-handling';

const terms: GlossaryTerm[] = [
  {
    id: 'layered-architecture',
    term: 'layered architecture',
    aliases: ['layered design', 'layering'],
    definition: 'Organizing code into stacked layers, such as driver, service, repository and model, where each layer uses only the layers below it.',
    example: 'Main → BookingService → BookingRepository → Booking',
    category: 'ood',
    lessons: [LA, SL],
  },
  {
    id: 'architecture-test',
    term: 'architecture test',
    aliases: ['architecture tests', 'architecture check', 'architecture checks'],
    definition: 'An automated test of the code’s structure, such as which packages may depend on which, that fails when a dependency breaks a rule.',
    example: 'layeredArchitecture().whereLayer("Model").mayOnlyAccessLayers("Exception")',
    category: 'testing',
    lessons: [LA],
  },
  {
    id: 'in-memory-repository',
    term: 'in-memory repository',
    aliases: ['in-memory repositories'],
    definition: 'A repository that keeps its objects in a map in memory: quick to write and fast in tests, but empty again after a restart.',
    example: 'BookingRepository bookings = new InMemoryBookingRepository();',
    category: 'ood',
    lessons: [RE, SL],
  },
  {
    id: 'id-generator',
    term: 'ID generator',
    aliases: ['ID generators', 'ID generation', 'identifier generator'],
    definition: 'Whatever hands out identifiers, such as a counter or a database sequence, so that no two objects ever get the same one.',
    example: 'return "B-" + lastId.incrementAndGet();',
    category: 'ood',
    lessons: [RE],
  },
  {
    id: 'orchestration',
    term: 'orchestration',
    aliases: ['orchestrate', 'orchestrates', 'orchestrating'],
    definition: 'Running a use case by calling other objects in the right order, such as find, check, save and notify, while they make the decisions.',
    example: 'Booking b = bookings.findById(id).orElseThrow(); long refund = b.refundCents(now);',
    category: 'ood',
    lessons: [SL],
  },
  {
    id: 'validation-error',
    term: 'validation error',
    aliases: ['validation errors', 'validation failure'],
    definition: 'A failure because the request itself is wrong, such as a blank name or a party of zero, found without looking at the system’s state.',
    example: 'throw new InvalidBookingException("Party size must be 1 to 8, got 12");',
    category: 'java',
    lessons: [EH],
  },
  {
    id: 'domain-error',
    term: 'domain error',
    aliases: ['domain errors', 'business error', 'business errors'],
    definition: 'A failure where the request is valid but the business says no right now, such as a sold-out drink or a fully booked evening.',
    example: 'throw new FullyBookedException(partySize, date);',
    category: 'ood',
    lessons: [EH],
  },
  {
    id: 'exception-hierarchy',
    term: 'exception hierarchy',
    aliases: ['exception hierarchies', 'exception family'],
    definition: 'A family of exceptions under one base class, so callers can catch every failure of a feature at once, or each kind on its own.',
    example: 'class FullyBookedException extends BookingException',
    category: 'java',
    lessons: [EH],
  },
  {
    id: 'exception-translation',
    term: 'exception translation',
    aliases: ['translating exceptions', 'translate the exception', 'exception wrapping'],
    definition: 'Catching a low-level exception at a layer boundary and throwing one that fits the layer above, keeping the original as its cause.',
    example: 'catch (IOException e) { throw new OrderSystemDownException("Pre-orders are unavailable", e); }',
    category: 'java',
    lessons: [EH],
  },
];

export default terms;
