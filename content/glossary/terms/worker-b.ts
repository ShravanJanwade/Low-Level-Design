/** Module 1 terms added with lessons 1.3, 1.5, 1.6 and 1.7: copies, views, records, dispatch and interfaces. */
import type { GlossaryTerm } from '../../types';

const RA = 'references-aliasing';
const IR = 'immutability-records';
const IP = 'inheritance-polymorphism';
const AI = 'abstract-vs-interface';

const terms: GlossaryTerm[] = [
  {
    id: 'shallow-copy',
    term: 'shallow copy',
    aliases: ['shallow copies'],
    definition: 'A copy of a collection that shares the same element objects as the original. Changing an element shows up in both.',
    example: 'List<OrderLine> copy = new ArrayList<>(lines);',
    category: 'java',
    lessons: [RA, 'immutability-records'],
  },
  {
    id: 'deep-copy',
    term: 'deep copy',
    aliases: ['deep copies'],
    definition: 'A copy that also copies every mutable object inside it, so nothing is shared with the original.',
    category: 'java',
    lessons: [RA],
  },
  {
    id: 'collection-view',
    term: 'collection view',
    aliases: ['view', 'views'],
    definition: 'A collection that reads through to another one, such as Map.keySet() or List.subList(); changes to one show in the other.',
    example: 'Set<String> names = prices.keySet();',
    category: 'java',
    lessons: [RA],
  },
  {
    id: 'mutable',
    term: 'mutable',
    aliases: ['mutability'],
    definition: 'Able to change after construction, through setters or other methods that modify its fields.',
    example: 'latte.setPriceCents(360);',
    category: 'java',
    lessons: [IR, RA],
  },
  {
    id: 'canonical-constructor',
    term: 'canonical constructor',
    definition: 'The record constructor that takes one parameter per component, in order. Java generates it; a compact constructor customizes it.',
    example: 'new MenuItem("Latte", 450)',
    category: 'java',
    lessons: [IR],
  },
  {
    id: 'with-method',
    term: 'with method',
    aliases: ['wither', 'withers', 'with methods'],
    definition: 'A method on an immutable object that returns a copy with one value changed, such as withPriceCents(360).',
    example: 'MenuItem cheaper = latte.withPriceCents(360);',
    category: 'java',
    lessons: [IR],
  },
  {
    id: 'fragile-base-class',
    term: 'fragile base class problem',
    aliases: ['fragile base class'],
    definition: 'When a harmless-looking change inside a parent class breaks subclasses that depend on how it works internally.',
    category: 'ood',
    lessons: [IP, 'composition-over-inheritance'],
  },
  {
    id: 'method-hiding',
    term: 'method hiding',
    definition: 'A static method in a subclass with the same signature as one in its parent. The static type decides which one runs.',
    category: 'java',
    lessons: [IP],
  },
  {
    id: 'skeletal-implementation',
    term: 'skeletal implementation',
    definition: 'An abstract class that implements most of an interface, such as AbstractList for List, so new implementations write only the rest.',
    category: 'ood',
    lessons: [AI],
  },
  {
    id: 'diamond-problem',
    term: 'diamond problem',
    definition: 'The clash when a class inherits two versions of the same method. Java makes you resolve clashing default methods by overriding.',
    category: 'java',
    lessons: [AI],
  },
];

export default terms;
