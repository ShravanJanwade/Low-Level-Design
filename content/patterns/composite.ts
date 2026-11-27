import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { compositeDiagram } from '../lessons/composite';

export const compositePattern: PatternEntry = {
  id: 'composite',
  name: 'Composite',
  family: 'structural',
  intent: 'Give single objects and groups of them one interface, so code can treat a whole tree like one object while each group answers by asking its children.',
  analogy: 'A folder can hold files and other folders, and asking a folder for its size gives one number, however deep it goes.',
  lessonId: 'composite',
  diagram: compositeDiagram,
  skeleton: unitFiles('lessons/lesson-6-5-composite/example', { only: ['CateringItem.java', 'Product.java', 'Box.java', 'Main.java'] }),
  useWhen: [
    'The data is a tree of groups that hold items and other groups, to any depth.',
    'Callers should ask a single item and a whole group the same questions.',
    'New kinds of items or deeper nesting keep arriving, and the walking code should not change.',
  ],
  avoidWhen: [
    'The structure is flat and will stay flat; a list and a loop are clearer.',
    'Leaves and groups need very different operations, so a shared interface would be mostly refusals.',
    'The data is a general graph with shared parts or cycles.',
  ],
  inTheJdk: [
    { api: '`java.awt.Container`', explanation: 'A `Component` that holds other components, so layout and painting work through the whole tree.' },
    { api: '`org.w3c.dom.Node`', explanation: 'Documents, elements and text are all nodes, with `getChildNodes()` on the shared interface.' },
  ],
  lookAlikes: [
    { pattern: 'Decorator', difference: 'A decorator wraps exactly one object and adds to its answer; a composite holds many children and combines their answers.' },
    { pattern: 'Visitor', difference: 'Visitor adds new operations over a tree of fixed node types; Composite is the tree itself, with each operation a method on its nodes.' },
    { pattern: 'Iterator', difference: 'An iterator walks a collection one element at a time from outside; a composite answers questions about itself by recursing inside.' },
    { pattern: 'Interpreter', difference: 'An interpreter is a composite of grammar rules whose operation is evaluating an expression; Composite is the general tree shape it builds on.' },
  ],
  problems: ['In-memory file system', 'Rule engine', 'Shopping cart and discounts', 'Spreadsheet with formulas'],
};

export default compositePattern;
