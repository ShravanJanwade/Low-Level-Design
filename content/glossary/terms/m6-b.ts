/** Module 6 and 7 terms from lessons 6.6, 6.7, 7.2 and 7.3: Bridge, Flyweight, Observer and Command. */
import type { GlossaryTerm } from '../../types';

const BR = 'bridge';
const FW = 'flyweight';
const OB = 'observer';
const CM = 'command';

const terms: GlossaryTerm[] = [
  {
    id: 'bridge-pattern',
    term: 'Bridge pattern',
    aliases: ['Bridge', 'bridge'],
    definition: 'Splitting a class that varies in two independent ways into two hierarchies joined by one field, so each side grows without multiplying classes.',
    example: 'new SalesReport(new CsvFormat(), sales)',
    category: 'patterns',
    lessons: [BR],
  },
  {
    id: 'implementor',
    term: 'implementor',
    aliases: ['implementors', 'concrete implementor', 'implementor side'],
    definition: 'In the Bridge pattern, the side an abstraction delegates to, such as a report format, behind an interface of small operations.',
    example: 'format().row(sale.item(), sale.count())',
    category: 'patterns',
    lessons: [BR],
  },
  {
    id: 'flyweight-pattern',
    term: 'Flyweight pattern',
    aliases: ['Flyweight', 'flyweight', 'flyweights'],
    definition: 'Keeping the state many objects share in a few immutable objects from a factory, so each object stores only its own state.',
    example: 'new Cup(types.of("Latte"), "Ana")',
    category: 'patterns',
    lessons: [FW],
  },
  {
    id: 'intrinsic-state',
    term: 'intrinsic state',
    definition: 'In the Flyweight pattern, state that is the same for every object of a kind, such as a drink’s icon, so it can be shared.',
    category: 'patterns',
    lessons: [FW],
  },
  {
    id: 'extrinsic-state',
    term: 'extrinsic state',
    definition: 'In the Flyweight pattern, state that differs per object or per use, such as a cup’s customer, kept by the context or passed in.',
    example: 'type.label(customer)',
    category: 'patterns',
    lessons: [FW],
  },
  {
    id: 'observer-pattern',
    term: 'Observer pattern',
    aliases: ['Observer', 'observer', 'observers', 'listener', 'listeners'],
    definition: 'A subject keeps a list of observers behind one interface and notifies each one when it changes, without knowing what any of them does.',
    example: 'room.subscribe(board);',
    category: 'patterns',
    lessons: [OB],
  },
  {
    id: 'subject',
    term: 'subject',
    aliases: ['subjects', 'observable'],
    definition: 'In the Observer pattern, the object whose changes others want to hear about. It keeps the list of observers and notifies them.',
    category: 'patterns',
    lessons: [OB],
  },
  {
    id: 'push-model',
    term: 'push model',
    aliases: ['push-style notification'],
    definition: 'An Observer style where each notification carries the changed data, such as the ingredient and the units left.',
    example: 'listener.stockChanged(ingredient, left);',
    category: 'patterns',
    lessons: [OB],
  },
  {
    id: 'pull-model',
    term: 'pull model',
    aliases: ['pull-style notification'],
    definition: 'An Observer style where the subject only signals a change, and each observer asks the subject for the data it needs.',
    example: 'int left = room.unitsOf("Oat milk");',
    category: 'patterns',
    lessons: [OB],
  },
  {
    id: 'lapsed-listener',
    term: 'lapsed listener',
    aliases: ['lapsed listeners', 'lapsed listener problem', 'listener leak'],
    definition: 'A listener nobody unsubscribed. The subject still refers to it, so it keeps receiving events and can never be garbage collected.',
    category: 'patterns',
    lessons: [OB],
  },
  {
    id: 'invoker',
    term: 'invoker',
    aliases: ['invokers'],
    definition: 'In the Command pattern, the object that runs commands and keeps their history, without knowing what any command does.',
    example: 'editor.run(new SetPrice(board, "Latte", 500));',
    category: 'patterns',
    lessons: [CM],
  },
  {
    id: 'receiver',
    term: 'receiver',
    aliases: ['receivers'],
    definition: 'In the Command pattern, the object that does the real work a command asks for, such as the board whose prices change.',
    category: 'patterns',
    lessons: [CM],
  },
  {
    id: 'undo-stack',
    term: 'undo stack',
    aliases: ['undo stacks', 'redo stack', 'undo and redo stacks'],
    definition: 'A stack of commands that have run, newest on top. Undo pops one and reverses it; a redo stack holds what was undone.',
    example: 'undoStack.push(command);',
    category: 'patterns',
    lessons: [CM],
  },
  {
    id: 'macro-command',
    term: 'macro command',
    aliases: ['macro commands', 'composite command'],
    definition: 'A command made of other commands. It runs them in order and undoes them in reverse, so a batch is one undoable step.',
    example: 'new MacroCommand("happy hour", steps)',
    category: 'patterns',
    lessons: [CM],
  },
];

export default terms;
