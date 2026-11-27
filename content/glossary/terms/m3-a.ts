/** Module 3 terms from lessons 3.1 to 3.4: SOLID's first four principles and the ideas around them. */
import type { GlossaryTerm } from '../../types';

const SRP = 'srp';

const terms: GlossaryTerm[] = [
  { id: 'solid', term: 'SOLID', aliases: ['SOLID principles'], definition: 'Five class design principles: Single Responsibility, Open/Closed, Liskov Substitution, Interface Segregation and Dependency Inversion.', category: 'ood', lessons: [SRP, 'ocp', 'lsp', 'isp', 'dip'] },
  { id: 'single-responsibility-principle', term: 'Single Responsibility Principle (SRP)', aliases: ['Single Responsibility Principle', 'SRP', 'single responsibility'], definition: 'A class should have one reason to change: it answers to one group of people, so one kind of request changes it.', category: 'ood', lessons: [SRP] },
  { id: 'reason-to-change', term: 'reason to change', aliases: ['reasons to change'], definition: "A source of change requests for a class, such as the accountant's tax rules or the manager's receipt layout.", category: 'ood', lessons: [SRP] },
  { id: 'divergent-change', term: 'divergent change', definition: 'A smell where one class keeps changing for unrelated reasons, such as tax rules one week and receipt layout the next.', category: 'ood', lessons: [SRP, 'code-smells'] },
  { id: 'protected-variations', term: 'Protected Variations', definition: 'Find the points where change is expected and wrap each in a stable interface, so the change cannot ripple outward.', category: 'ood', lessons: ['ocp'] },
  { id: 'expression-problem', term: 'expression problem', definition: 'The trade-off between adding types, which interfaces make cheap, and adding operations, which switches make cheap. No plain design makes both free.', category: 'ood', lessons: ['ocp'] },
  { id: 'liskov-substitution-principle', term: 'Liskov Substitution Principle (LSP)', aliases: ['Liskov Substitution Principle', 'LSP', 'Liskov substitution'], definition: 'Objects of a subtype must work anywhere the parent type is expected, keeping every promise the parent makes.', category: 'ood', lessons: ['lsp'] },
  { id: 'subtype', term: 'subtype', aliases: ['subtypes'], definition: 'A type that can stand in for another: a subclass of a class, or a class that implements an interface.', category: 'java', lessons: ['lsp'] },
  { id: 'refused-bequest', term: 'refused bequest', definition: 'A smell where a subclass does not want part of what it inherits, so it overrides methods to throw or do nothing.', category: 'ood', lessons: ['lsp', 'code-smells'] },
  { id: 'unsupported-operation-exception', term: 'UnsupportedOperationException', definition: "Java's unchecked exception for an operation an object refuses to perform, such as add on an unmodifiable list.", example: 'List.of("latte").add("mocha"); // throws UnsupportedOperationException', category: 'java', lessons: ['lsp', 'isp'] },
  { id: 'interface-segregation-principle', term: 'Interface Segregation Principle (ISP)', aliases: ['Interface Segregation Principle', 'ISP', 'interface segregation'], definition: 'No client should depend on methods it does not use: prefer several small, role-based interfaces to one large one.', category: 'ood', lessons: ['isp'] },
  { id: 'role-interface', term: 'role interface', aliases: ['role interfaces', 'role-based interface'], definition: 'A small interface named after one job a client needs, such as PickupQueue, rather than after the class that does it.', example: 'interface PickupQueue { List<String> waiting(); }', category: 'ood', lessons: ['isp'] },
  { id: 'fat-interface', term: 'fat interface', aliases: ['fat interfaces', 'interface pollution'], definition: 'An interface wider than any one client needs, so clients depend on methods they never call and implementers fake ones they cannot do.', category: 'ood', lessons: ['isp'] },
];

export default terms;
