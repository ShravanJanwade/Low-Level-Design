/** Module 3 terms from lessons 3.9 to 3.12: encapsulating what varies, DRY/KISS/YAGNI, contracts, mutability. */
import type { GlossaryTerm } from '../../types';

const EWV = 'encapsulate-what-varies';
const DKY = 'dry-kiss-yagni';
const DBC = 'design-by-contract';
const MM = 'minimizing-mutability';

const terms: GlossaryTerm[] = [
  {
    id: 'encapsulate-what-varies',
    term: 'encapsulate what varies',
    aliases: ['encapsulating what varies', 'separate what varies'],
    definition: 'Find the parts of a design that change, separate them from what stays the same, and hide each behind a stable interface.',
    example: 'long fee = order.channel().feeCents(order.drinks());',
    category: 'ood',
    lessons: [EWV],
  },
  {
    id: 'dry',
    term: "don't repeat yourself (DRY)",
    aliases: ['DRY', "don't repeat yourself"],
    definition: 'Every piece of knowledge should have one authoritative home in the code, so a change to it is made in one place.',
    example: 'if (HappyHour.isOn(time)) { ... } // not a copy of 15:00 to 17:00',
    category: 'ood',
    lessons: [DKY],
  },
  {
    id: 'kiss',
    term: 'keep it simple (KISS)',
    aliases: ['KISS', 'keep it simple', 'keep it simple, stupid'],
    definition: "Prefer the simplest design that meets today's needs. Simple code is quicker to read, test and change than clever code.",
    category: 'ood',
    lessons: [DKY],
  },
  {
    id: 'yagni',
    term: "you aren't gonna need it (YAGNI)",
    aliases: ['YAGNI', "you aren't gonna need it", "you ain't gonna need it"],
    definition: 'Build no feature or flexibility until a real requirement needs it. Guessed needs cost code now and are often wrong.',
    category: 'ood',
    lessons: [DKY],
  },
  {
    id: 'rule-of-three',
    term: 'rule of three',
    aliases: ['three strikes and you refactor'],
    definition: 'Write it once; copy it the second time and note it; extract a shared version the third time, once the real pattern shows.',
    category: 'ood',
    lessons: [DKY],
  },
  {
    id: 'speculative-generality',
    term: 'speculative generality',
    definition: 'A smell: hooks, interfaces, parameters or options added for needs nobody has asked for, which cost code and hide bugs.',
    example: 'interface RewardRule { int stampsFor(int drinks); } // one implementation, ever',
    category: 'ood',
    lessons: [DKY, 'code-smells'],
  },
  {
    id: 'design-by-contract',
    term: 'design by contract',
    aliases: ['DbC', 'programming by contract'],
    definition: 'Treating each method as a deal: the caller meets its preconditions, the method guarantees its postconditions, and the class keeps its invariants.',
    category: 'ood',
    lessons: [DBC],
  },
  {
    id: 'precondition',
    term: 'precondition',
    aliases: ['preconditions'],
    definition: 'What must be true before a method is called, such as at least one cup. The caller must meet it; the method checks it.',
    example: 'if (cups < 1) throw new IllegalArgumentException("cups must be at least 1");',
    category: 'ood',
    lessons: [DBC],
  },
  {
    id: 'postcondition',
    term: 'postcondition',
    aliases: ['postconditions'],
    definition: 'What a method promises is true after a valid call, such as the order being paid and the change never negative.',
    category: 'ood',
    lessons: [DBC],
  },
  {
    id: 'illegal-argument-exception',
    term: 'IllegalArgumentException',
    definition: "Java's unchecked exception for a bad argument, such as -2 cups. Throw it when a value breaks a method's precondition.",
    example: 'throw new IllegalArgumentException("cups must be at least 1, was " + cups);',
    category: 'java',
    lessons: [DBC],
  },
  {
    id: 'assert-statement',
    term: 'assert statement',
    aliases: ['assert', 'assert statements'],
    definition: "Java's assert checks an internal assumption, but only when assertions are enabled with -ea, so never use it to validate input.",
    example: 'assert change >= 0 : "change must never be negative";',
    category: 'java',
    lessons: [DBC],
  },
  {
    id: 'copy-on-write',
    term: 'copy-on-write',
    aliases: ['copy on write'],
    definition: 'Changing something by building a new copy with the change, leaving the original untouched for anyone still reading it.',
    example: 'lines.set(i, lines.get(i).withQuantity(3));',
    category: 'java',
    lessons: [MM, 'concurrent-collections'],
  },
];

export default terms;
