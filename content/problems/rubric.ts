/**
 * The shared self-review rubric (spec section 9). Exercises, problems and mock interviews score the
 * same ten areas, and each area links to the lesson that teaches it. A problem's rubric gives each
 * area it uses a problem-specific item and a weight (the weights sum to 100).
 */
import type { RubricArea } from '../types';

export type RubricAreaInfo = { id: RubricArea; name: string; description: string; lessonId: string };

export const RUBRIC_AREAS: RubricAreaInfo[] = [
  { id: 'correctness', name: 'Correctness', description: 'The code does what each part asks, edge cases included.', lessonId: 'testing-demoing' },
  { id: 'responsibilities', name: 'Clear responsibilities', description: 'Each class has one job, and the service methods read like the use cases.', lessonId: 'responsibilities' },
  { id: 'extensibility', name: 'Extensibility at the right variation points', description: 'What the requirements say will vary sits behind an interface, and nothing else does.', lessonId: 'encapsulate-what-varies' },
  { id: 'naming', name: 'Naming and readability', description: 'Names say what things are and do, and methods stay short.', lessonId: 'naming' },
  { id: 'patterns', name: 'Patterns used for a reason', description: 'Each pattern solves a problem the requirements create, and none is there for show.', lessonId: 'choosing-patterns' },
  { id: 'encapsulation', name: 'Encapsulation', description: 'No public mutable state: each object guards its own rules.', lessonId: 'encapsulation' },
  { id: 'validation', name: 'Validation and error handling', description: 'Bad input fails fast with a clear message, and rule violations have their own exceptions.', lessonId: 'error-handling' },
  { id: 'threadSafety', name: 'Thread safety when required', description: 'Shared state has a named guard, and one lock covers each check-then-act.', lessonId: 'thread-safe-classes' },
  { id: 'tests', name: 'Tests and a demo', description: 'Tests prove the main flows and the edge cases, and a driver shows the system running.', lessonId: 'testing-demoing' },
  { id: 'time', name: 'Time management', description: 'A working core early, then the extras, with the code compiling throughout.', lessonId: 'time-pressure' },
];

export const rubricArea = (id: RubricArea): RubricAreaInfo => RUBRIC_AREAS.find((a) => a.id === id) ?? RUBRIC_AREAS[0]!;

/**
 * Names a walkthrough may list under "patterns used" or "not used" besides the catalog's patterns
 * (content/pattern-catalog.ts), each with the lesson that teaches it.
 */
export const DESIGN_TECHNIQUES: Record<string, string> = {
  Repository: 'repositories',
  'Service Layer': 'service-layer',
  'Dependency Injection': 'dependency-injection',
  'Value Object': 'entities-value-objects',
  'Domain Events': 'domain-events',
  'Producer–Consumer': 'producer-consumer',
  'Optimistic Locking': 'optimistic-pessimistic',
  'Pessimistic Locking': 'optimistic-pessimistic',
  'Simple Factory': 'factory-method',
  'Static Factory Method': 'factory-method',
};
