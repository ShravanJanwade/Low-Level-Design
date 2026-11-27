/** Terms introduced in lessons 0.1 to 0.3, 1.1 and 1.2. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  { id: 'concurrency', term: 'concurrency', aliases: ['concurrent'], definition: 'Several threads making progress at the same time and sharing data, which needs care so that they do not corrupt it.', category: 'concurrency', lessons: ['what-is-lld', 'why-concurrency'] },
  { id: 'thread', term: 'thread', aliases: ['threads'], definition: 'An independent path of execution inside a program. Several threads can run the same code, and touch the same objects, at once.', example: 'new Thread(() -> System.out.println("brewing")).start();', category: 'concurrency', lessons: ['what-is-lld', 'why-concurrency'] },
  { id: 'trade-off', term: 'trade-off', aliases: ['trade-offs', 'tradeoff'], definition: 'A choice where gaining one quality costs another, such as simplicity for flexibility. Strong candidates name both sides.', category: 'interviews', lessons: ['what-is-lld', 'level-expectations'] },
  { id: 'hidden-test', term: 'hidden test', aliases: ['hidden tests'], definition: 'A test you cannot see that runs only when you press Submit, checking edge cases the visible tests leave out.', category: 'testing', lessons: ['how-to-use', 'java-workspace'] },
  { id: 'mock-interview', term: 'mock interview', aliases: ['mock interviews', 'mock round', 'mock rounds'], definition: 'A timed practice round that follows the interview framework, with new requirements and follow-up questions arriving mid-round.', category: 'interviews', lessons: ['how-to-use'] },
  { id: 'code-runner', term: 'code runner', aliases: ['runner'], definition: 'The small Java service that compiles your code, runs it and its tests in a sandbox, and sends back the results.', category: 'testing', lessons: ['how-to-use', 'java-workspace'] },
  { id: 'bytecode', term: 'bytecode', aliases: ['class file', 'class files'], definition: 'The compact instructions javac writes into .class files, which the Java Virtual Machine runs on any operating system.', category: 'java', lessons: ['java-workspace'] },
  { id: 'default-constructor', term: 'default constructor', definition: 'The no-argument constructor Java adds to a class that declares none. Declare any constructor yourself and Java adds nothing.', category: 'java', lessons: ['classes-objects'] },
  { id: 'behavior-method', term: 'behavior method', aliases: ['behavior methods'], definition: "A method named after a real action, such as spend or topUp, that changes an object's state only after checking its rules.", example: 'card.spend(450);', category: 'ood', lessons: ['encapsulation'] },
  { id: 'main-method', term: 'main method', definition: 'The entry point public static void main(String[] args), which runs first when a Java program starts.', example: 'public static void main(String[] args) { ... }', category: 'java', lessons: ['java-workspace', 'classes-objects'] },
];

export default terms;
