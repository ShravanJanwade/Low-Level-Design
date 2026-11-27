/** Module 7 terms from lessons 7.9 to 7.13: Memento, Visitor, Specification and Interpreter, Null Object. */
import type { GlossaryTerm } from '../../types';

const MM = 'memento';
const VI = 'visitor';
const SI = 'specification-interpreter';
const NO = 'null-object-optional';
const CP = 'choosing-patterns';

const terms: GlossaryTerm[] = [
  {
    id: 'memento-pattern',
    term: 'Memento pattern',
    aliases: ['memento', 'mementos', 'Memento'],
    definition: 'A pattern where an object saves its state in a snapshot only it can read, which other code keeps and hands back for undo.',
    example: 'Cart.Snapshot saved = cart.save(); cart.restore(saved);',
    category: 'patterns',
    lessons: [MM, CP],
  },
  {
    id: 'originator',
    term: 'originator',
    aliases: ['originators'],
    definition: 'In the Memento pattern, the object whose state is saved. It creates snapshots of itself and is the only one that can restore from them.',
    category: 'patterns',
    lessons: [MM],
  },
  {
    id: 'caretaker',
    term: 'caretaker',
    aliases: ['caretakers'],
    definition: 'In the Memento pattern, the object that decides when to save and restore, and keeps snapshots without ever reading what is inside them.',
    category: 'patterns',
    lessons: [MM],
  },
  {
    id: 'visitor-pattern',
    term: 'Visitor pattern',
    aliases: ['visitor', 'visitors', 'Visitor'],
    definition: 'A pattern that moves an operation over a fixed set of element classes into its own class, with one visit method per element type.',
    example: 'int items = menu.accept(new ItemCounter());',
    category: 'patterns',
    lessons: [VI, CP],
  },
  {
    id: 'double-dispatch',
    term: 'double dispatch',
    aliases: ['double-dispatch'],
    definition: 'Picking the code to run by the runtime types of two objects. In Visitor, accept picks the element type and visit picks the operation.',
    example: 'public <R> R accept(MenuVisitor<R> visitor) { return visitor.visit(this); }',
    category: 'patterns',
    lessons: [VI],
  },
  {
    id: 'specification-pattern',
    term: 'Specification pattern',
    aliases: ['specification', 'specifications', 'Specification'],
    definition: 'A pattern that turns a business rule into an object with one yes-or-no method, so rules combine with and, or and not.',
    example: 'Specification<Bean> shelf = new InStock().and(new PriceBelow(2_000));',
    category: 'patterns',
    lessons: [SI],
  },
  {
    id: 'interpreter-pattern',
    term: 'Interpreter pattern',
    aliases: ['interpreter', 'Interpreter'],
    definition: 'A pattern that represents each rule of a small language as a class, so a sentence becomes a tree of objects that can evaluate itself.',
    category: 'patterns',
    lessons: [SI],
  },
  {
    id: 'abstract-syntax-tree',
    term: 'abstract syntax tree',
    aliases: ['abstract syntax trees', 'syntax tree', 'AST'],
    definition: 'A tree of objects that represents the structure of an expression, such as an And node whose two children are the rules it joins.',
    category: 'patterns',
    lessons: [SI, VI],
  },
  {
    id: 'null-object-pattern',
    term: 'Null Object pattern',
    aliases: ['null object', 'null objects', 'Null Object'],
    definition: 'A pattern that replaces a missing collaborator with an object of the same interface that does nothing, so callers need no null checks.',
    example: 'Discount discount = promoCodes.find(code).orElseGet(NoDiscount::new);',
    category: 'patterns',
    lessons: [NO],
  },
];

export default terms;
