/** Module 4 terms from lessons 4.4 to 4.6: replacing conditionals, refactoring safely, testing your design. */
import type { GlossaryTerm } from '../../types';

const RC = 'replace-conditionals';
const RS = 'refactoring-safely';
const TD = 'testing-design';

const terms: GlossaryTerm[] = [
  {
    id: 'type-code',
    term: 'type code',
    aliases: ['type codes'],
    definition: 'A field, often a string or enum, whose value says what kind of thing an object is, so other code branches on it.',
    example: 'new Order(4, 450, "CURBSIDE")',
    category: 'ood',
    lessons: [RC],
  },
  {
    id: 'replace-conditional-with-polymorphism',
    term: 'Replace Conditional with Polymorphism',
    aliases: ['replace conditionals with polymorphism'],
    definition: 'A refactoring that moves each case of a type switch into an override on the matching class, so dynamic dispatch picks the behavior.',
    category: 'ood',
    lessons: [RC],
  },
  {
    id: 'characterization-test',
    term: 'characterization test',
    aliases: ['characterization tests', 'golden master'],
    definition: 'A test that records what code does today, odd results included, so a refactoring cannot change that behavior unnoticed.',
    example: 'assertEquals(324, till.total(List.of("CHAI"), false));',
    category: 'testing',
    lessons: [RS],
  },
  {
    id: 'legacy-code',
    term: 'legacy code',
    definition: 'Code you must change but are afraid to touch. Michael Feathers defines it simply as code without tests.',
    category: 'testing',
    lessons: [RS],
  },
  {
    id: 'automated-refactoring',
    term: 'automated refactoring',
    aliases: ['automated refactorings', 'IDE refactoring', 'IDE refactorings'],
    definition: 'A refactoring your editor performs for you, such as Rename or Extract Method, updating every use at once without typos.',
    category: 'ood',
    lessons: [RS],
  },
  {
    id: 'regression',
    term: 'regression',
    aliases: ['regressions'],
    definition: 'A bug where something that used to work stops working after a change. A good test suite catches regressions before users do.',
    category: 'testing',
    lessons: [RS, TD],
  },
  {
    id: 'seam',
    term: 'seam',
    aliases: ['seams'],
    definition: 'A place where you can change what code does without editing it there, such as an interface a test fills with a fake.',
    category: 'testing',
    lessons: [RS, TD],
  },
  {
    id: 'stub',
    term: 'stub',
    aliases: ['stubs'],
    definition: 'A test double that returns canned answers, such as a fixed payment reference, so the code under test can run.',
    category: 'testing',
    lessons: [TD],
  },
  {
    id: 'mock',
    term: 'mock',
    aliases: ['mocks', 'mock object', 'mock objects'],
    definition: 'A test double programmed with the calls it expects. The test fails if those calls do not happen as described.',
    example: 'verify(gateway).charge(450);',
    category: 'testing',
    lessons: [TD],
  },
  {
    id: 'mockito',
    term: 'Mockito',
    definition: 'The most widely used Java library for creating mocks and stubs in tests, with calls such as mock, when and verify.',
    example: 'when(gateway.charge(450)).thenReturn("M-1");',
    category: 'testing',
    lessons: [TD],
  },
  {
    id: 'mutation-testing',
    term: 'mutation testing',
    aliases: ['mutant', 'mutants', 'mutation test'],
    definition: 'Checking tests by planting small bugs, called mutants, in the code. Good tests fail for every mutant; a surviving mutant shows a gap.',
    category: 'testing',
    lessons: [TD],
  },
  {
    id: 'boundary-value',
    term: 'boundary value',
    aliases: ['boundary values', 'boundary case', 'boundary cases', 'edge case', 'edge cases'],
    definition: 'An input right at the edge of a rule, such as exactly 60 minutes of free parking. Bugs gather at boundaries, so test both sides.',
    category: 'testing',
    lessons: [TD],
  },
];

export default terms;
