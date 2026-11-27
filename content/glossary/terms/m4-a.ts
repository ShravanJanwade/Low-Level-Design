/** Module 4 terms from lessons 4.1 to 4.3: naming, small methods and guard clauses, code smells. */
import type { GlossaryTerm } from '../../types';

const NM = 'naming';
const SM = 'small-methods';
const CS = 'code-smells';

const terms: GlossaryTerm[] = [
  {
    id: 'intention-revealing-name',
    term: 'intention-revealing name',
    aliases: ['intention-revealing names', 'revealing name', 'revealing names'],
    definition: 'A name that says what a thing holds, does or answers, so readers never have to open its code to find out.',
    example: 'card.stampDrinks(3); // not d.proc(3)',
    category: 'ood',
    lessons: [NM],
  },
  {
    id: 'magic-number',
    term: 'magic number',
    aliases: ['magic numbers', 'magic value', 'magic values'],
    definition: 'A bare literal, such as 10 or 450, whose meaning lives only in the author’s head. Replace it with a named constant.',
    example: 'static final int STAMPS_PER_FREE_DRINK = 10;',
    category: 'ood',
    lessons: [NM, 'code-smells'],
  },
  {
    id: 'noise-word',
    term: 'noise word',
    aliases: ['noise words'],
    definition: 'A word such as Manager, Data, Info or Helper that makes a name longer without saying anything more about it.',
    category: 'ood',
    lessons: [NM],
  },
  {
    id: 'ubiquitous-language',
    term: 'ubiquitous language',
    aliases: ['consistent vocabulary', 'domain vocabulary'],
    definition: 'One shared set of domain words, used the same way by the business and in the code: one word per idea, everywhere.',
    category: 'ood',
    lessons: [NM],
  },
  {
    id: 'guard-clause',
    term: 'guard clause',
    aliases: ['guard clauses', 'early return', 'early returns'],
    definition: 'A check at the top of a method that returns or throws at once when the method cannot continue, keeping the main path flat.',
    example: 'if (!shop.isOpen()) return Optional.of("the shop is closed");',
    category: 'ood',
    lessons: [SM],
  },
  {
    id: 'extract-method',
    term: 'Extract Method',
    aliases: ['extracting a method', 'extract a method', 'extracted method'],
    definition: 'A refactoring that moves a block of code into a new method named for what the block does, and calls it.',
    example: 'Optional<String> problem = problemWith(order);',
    category: 'ood',
    lessons: [SM],
  },
  {
    id: 'arrow-code',
    term: 'arrow code',
    aliases: ['arrow anti-pattern', 'pyramid of doom', 'if pyramid', 'nested if pyramid'],
    definition: 'Code whose nested ifs push the main logic far to the right, so the indentation forms an arrow. Guard clauses flatten it.',
    category: 'ood',
    lessons: [SM],
  },
  {
    id: 'javap',
    term: 'javap',
    definition: 'The JDK tool that disassembles a compiled class: it lists its members and, with -c, the bytecode of each method.',
    example: 'javap -c -p RefundDesk.class',
    category: 'java',
    lessons: [SM],
  },
  {
    id: 'long-method',
    term: 'long method',
    aliases: ['long methods'],
    definition: 'A smell: a method that does so much you must scroll to read it. Split it into well-named steps with Extract Method.',
    category: 'ood',
    lessons: [CS, SM],
  },
  {
    id: 'large-class',
    term: 'large class',
    aliases: ['large classes'],
    definition: 'A smell: a class with too many fields and methods, usually doing several jobs. Its extreme form is a god class.',
    category: 'ood',
    lessons: [CS],
  },
  {
    id: 'data-clump',
    term: 'data clump',
    aliases: ['data clumps'],
    definition: 'A smell: values such as street, city and postcode that always travel together as separate fields or parameters instead of one object.',
    category: 'ood',
    lessons: [CS],
  },
  {
    id: 'parameter-object',
    term: 'parameter object',
    aliases: ['parameter objects', 'Introduce Parameter Object'],
    definition: 'A small class or record that replaces a group of parameters that always travel together, such as an Address for street, city and postcode.',
    example: 'record Address(String street, String city, String postcode) {}',
    category: 'ood',
    lessons: [CS],
  },
  {
    id: 'move-method',
    term: 'Move Method',
    aliases: ['moving a method', 'move the method'],
    definition: 'A refactoring that moves a method to the class whose data it uses most: the usual cure for feature envy.',
    category: 'ood',
    lessons: [CS],
  },
];

export default terms;
