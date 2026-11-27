/**
 * The full curriculum outline from the spec: eleven modules and 106 lessons. A lesson is "built"
 * when its full content file exists in content/lessons; the rest of the outline still drives
 * navigation, prerequisites and the study plan.
 */
import type { ModuleId } from './types';

export type OutlineLesson = { id: string; number: string; title: string };

export type CurriculumModule = {
  id: ModuleId;
  number: number;
  title: string;
  summary: string;
  /** The build phase in which this module's lessons are written (spec section 17). */
  phase: number;
  lessons: OutlineLesson[];
};

const l = (number: string, id: string, title: string): OutlineLesson => ({ id, number, title });

export const curriculum: CurriculumModule[] = [
  {
    id: 'm0',
    number: 0,
    title: 'Start here',
    summary: 'What low-level design is, how this app works, and how code runs in your workspace.',
    phase: 2,
    lessons: [
      l('0.1', 'what-is-lld', 'What low-level design is'),
      l('0.2', 'how-to-use', 'How to use Blueprint LLD'),
      l('0.3', 'java-workspace', 'Your Java workspace'),
    ],
  },
  {
    id: 'm1',
    number: 1,
    title: "Java you'll lean on",
    summary: 'The Java features that matter most for design, seen through how designs use them.',
    phase: 2,
    lessons: [
      l('1.1', 'classes-objects', 'Classes, objects and constructors'),
      l('1.2', 'encapsulation', 'Encapsulation and access modifiers'),
      l('1.3', 'references-aliasing', 'References, aliasing, == vs. equals'),
      l('1.4', 'equals-hashcode', 'equals, hashCode and toString'),
      l('1.5', 'immutability-records', 'Immutability and records'),
      l('1.6', 'inheritance-polymorphism', 'Inheritance and polymorphism'),
      l('1.7', 'abstract-vs-interface', 'Abstract classes vs. interfaces'),
      l('1.8', 'enums-with-behavior', 'Enums with behavior'),
      l('1.9', 'generics', 'Generics for reusable designs'),
      l('1.10', 'collections', 'Choosing the right collection'),
      l('1.11', 'exceptions', 'Exceptions and error handling'),
      l('1.12', 'lambdas-streams', 'Lambdas, functional interfaces, streams'),
      l('1.13', 'sealed-pattern-matching', 'Sealed types and pattern matching'),
      l('1.14', 'packages', 'Packages and project structure'),
    ],
  },
  {
    id: 'm2',
    number: 2,
    title: 'Thinking in objects',
    summary: 'From a vague paragraph to classes, responsibilities, relationships and diagrams.',
    phase: 2,
    lessons: [
      l('2.1', 'requirements-to-objects', 'From requirements to objects'),
      l('2.2', 'responsibilities', 'Assigning responsibilities'),
      l('2.3', 'relationships', 'Relationships between classes'),
      l('2.4', 'multiplicity', 'Multiplicity and navigability'),
      l('2.5', 'uml-class-diagrams', 'Reading and drawing UML class diagrams'),
      l('2.6', 'sequence-diagrams', 'Sequence diagrams'),
      l('2.7', 'state-diagrams', 'State diagrams'),
      l('2.8', 'cohesion-coupling', 'Cohesion and coupling'),
      l('2.9', 'entities-value-objects', 'Entities, value objects and services'),
      l('2.10', 'tell-dont-ask', "Tell, don't ask; the Law of Demeter"),
      l('2.11', 'public-api', "Designing a class's public API"),
    ],
  },
  {
    id: 'm3',
    number: 3,
    title: 'Design principles',
    summary: 'SOLID and the principles behind every pattern, each measured by what a change costs.',
    phase: 3,
    lessons: [
      l('3.1', 'srp', 'Single Responsibility Principle'),
      l('3.2', 'ocp', 'Open/Closed Principle'),
      l('3.3', 'lsp', 'Liskov Substitution Principle'),
      l('3.4', 'isp', 'Interface Segregation Principle'),
      l('3.5', 'dip', 'Dependency Inversion Principle'),
      l('3.6', 'dependency-injection', 'Dependency injection by hand'),
      l('3.7', 'composition-over-inheritance', 'Composition over inheritance'),
      l('3.8', 'program-to-interface', 'Program to an interface'),
      l('3.9', 'encapsulate-what-varies', 'Encapsulate what varies'),
      l('3.10', 'dry-kiss-yagni', 'DRY, KISS and YAGNI'),
      l('3.11', 'design-by-contract', 'Design by contract, failing fast'),
      l('3.12', 'minimizing-mutability', 'Minimizing mutability'),
    ],
  },
  {
    id: 'm4',
    number: 4,
    title: 'Clean code and refactoring',
    summary: 'Names, small methods, smells, and changing code safely with tests.',
    phase: 3,
    lessons: [
      l('4.1', 'naming', 'Names that explain'),
      l('4.2', 'small-methods', 'Small methods and guard clauses'),
      l('4.3', 'code-smells', 'Code smells to recognize'),
      l('4.4', 'replace-conditionals', 'Replacing conditionals with polymorphism'),
      l('4.5', 'refactoring-safely', 'Refactoring safely'),
      l('4.6', 'testing-design', 'Testing your design'),
    ],
  },
  {
    id: 'm5',
    number: 5,
    title: 'Creational patterns',
    summary: 'Separating how objects are made from how they are used.',
    phase: 4,
    lessons: [
      l('5.1', 'design-patterns-intro', 'What design patterns are'),
      l('5.2', 'singleton', 'Singleton'),
      l('5.3', 'factory-method', 'Factory Method and simple factories'),
      l('5.4', 'abstract-factory', 'Abstract Factory'),
      l('5.5', 'builder', 'Builder'),
      l('5.6', 'prototype', 'Prototype'),
      l('5.7', 'object-pool', 'Object Pool'),
    ],
  },
  {
    id: 'm6',
    number: 6,
    title: 'Structural patterns',
    summary: 'Wrapping, adapting and composing objects into larger structures.',
    phase: 4,
    lessons: [
      l('6.1', 'adapter', 'Adapter'),
      l('6.2', 'decorator', 'Decorator'),
      l('6.3', 'facade', 'Facade'),
      l('6.4', 'proxy', 'Proxy'),
      l('6.5', 'composite', 'Composite'),
      l('6.6', 'bridge', 'Bridge'),
      l('6.7', 'flyweight', 'Flyweight'),
    ],
  },
  {
    id: 'm7',
    number: 7,
    title: 'Behavioral patterns',
    summary: 'Swappable algorithms, notifications, undo, and objects that change behavior with state.',
    phase: 4,
    lessons: [
      l('7.1', 'strategy', 'Strategy'),
      l('7.2', 'observer', 'Observer'),
      l('7.3', 'command', 'Command'),
      l('7.4', 'state', 'State'),
      l('7.5', 'template-method', 'Template Method'),
      l('7.6', 'chain-of-responsibility', 'Chain of Responsibility'),
      l('7.7', 'iterator', 'Iterator'),
      l('7.8', 'mediator', 'Mediator'),
      l('7.9', 'memento', 'Memento'),
      l('7.10', 'visitor', 'Visitor'),
      l('7.11', 'specification-interpreter', 'Specification and Interpreter'),
      l('7.12', 'null-object-optional', 'Null Object and Optional'),
      l('7.13', 'choosing-patterns', 'Choosing the right pattern'),
    ],
  },
  {
    id: 'm8',
    number: 8,
    title: 'Structuring real code',
    summary: 'Layers, repositories, services, errors and events: the shape of interview-ready code.',
    phase: 5,
    lessons: [
      l('8.1', 'layers', 'Layers for interview code'),
      l('8.2', 'repositories', 'Repositories with in-memory storage'),
      l('8.3', 'service-layer', 'The service layer'),
      l('8.4', 'error-handling', 'Error handling strategy'),
      l('8.5', 'domain-events', 'Events inside one application'),
      l('8.6', 'extension-points', 'Extension points'),
      l('8.7', 'testing-demoing', 'Testing and demoing in machine coding'),
    ],
  },
  {
    id: 'm9',
    number: 9,
    title: 'Concurrency for LLD',
    summary: 'Shared state, locks, atomics and concurrent collections, and how to justify each choice.',
    phase: 5,
    lessons: [
      l('9.1', 'why-concurrency', 'Why concurrency shows up in LLD'),
      l('9.2', 'threads-executors', 'Threads and executors'),
      l('9.3', 'race-conditions', 'Race conditions'),
      l('9.4', 'synchronized', 'synchronized and intrinsic locks'),
      l('9.5', 'visibility-volatile', 'Visibility, volatile, happens-before'),
      l('9.6', 'explicit-locks', 'Explicit locks'),
      l('9.7', 'atomics-cas', 'Atomics and compare-and-set'),
      l('9.8', 'concurrent-collections', 'Concurrent collections'),
      l('9.9', 'producer-consumer', 'Producer–consumer'),
      l('9.10', 'deadlock', 'Deadlock, livelock, starvation'),
      l('9.11', 'coordination-tools', 'Coordination tools'),
      l('9.12', 'thread-safe-classes', 'Designing thread-safe classes'),
      l('9.13', 'optimistic-pessimistic', 'Optimistic vs. pessimistic locking'),
      l('9.14', 'completable-future', 'Async workflows with CompletableFuture'),
      l('9.15', 'testing-concurrency', 'Testing concurrent code'),
    ],
  },
  {
    id: 'm10',
    number: 10,
    title: 'The LLD interview playbook',
    summary: 'Round styles, the framework, clarifying, time budgets and what each level must show.',
    phase: 6,
    lessons: [
      l('10.1', 'round-styles', 'The five round styles'),
      l('10.2', 'framework', 'The framework'),
      l('10.3', 'clarifying', 'Clarifying requirements'),
      l('10.4', 'entities-live', 'Finding entities and relationships live'),
      l('10.5', 'designing-api', 'Designing the public API'),
      l('10.6', 'time-pressure', 'Coding under time pressure'),
      l('10.7', 'new-requirements', 'Handling new requirements'),
      l('10.8', 'concurrency-questions', 'Concurrency questions in LLD'),
      l('10.9', 'explaining-choices', 'Explaining your choices'),
      l('10.10', 'level-expectations', 'What each level is expected to show'),
      l('10.11', 'sinking-mistakes', 'Mistakes that sink candidates'),
    ],
  },
];

export const outlineById = new Map(curriculum.flatMap((m) => m.lessons.map((lesson) => [lesson.id, { ...lesson, module: m.id }] as const)));

export function moduleById(id: string): CurriculumModule | undefined {
  return curriculum.find((m) => m.id === id);
}

export const TOTAL_LESSONS = curriculum.reduce((n, m) => n + m.lessons.length, 0);
