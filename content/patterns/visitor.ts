import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { visitorDiagram } from '../lessons/visitor';

export const visitorPattern: PatternEntry = {
  id: 'visitor',
  name: 'Visitor',
  family: 'behavioral',
  intent: 'Move each operation over a fixed set of element types into its own class, with one visit method per type, so adding an operation never edits the elements.',
  analogy: 'A tax inspector visits a bakery, a garage and a bookshop and applies the rules for each kind of business; new rules mean retraining inspectors, not changing the shops.',
  lessonId: 'visitor',
  diagram: visitorDiagram,
  skeleton: unitFiles('lessons/lesson-7-10-visitor/example', { only: ['MenuComponent.java', 'MenuItem.java', 'MenuSection.java', 'MenuVisitor.java', 'ItemCounter.java'] }),
  useWhen: [
    'The element types are stable and new operations keep arriving.',
    'Each operation needs different code per element type.',
    'You want each operation in one class instead of spread across the elements.',
  ],
  avoidWhen: [
    'New element types arrive often; each one edits every visitor.',
    'There are only one or two operations; plain methods are clearer.',
    'You use Java 21 and own the types; a sealed interface with a switch is lighter.',
  ],
  inTheJdk: [
    { api: '`java.nio.file.FileVisitor` with `Files.walkFileTree`', explanation: 'The walker calls `visitFile` for files and the directory methods for folders.' },
    { api: '`javax.lang.model.element.ElementVisitor`', explanation: 'Each `Element` accepts the visitor and calls back the method for its kind.' },
  ],
  lookAlikes: [
    { pattern: 'Composite', difference: 'Composite builds the tree and gives every node the same operations; Visitor adds new operations over that tree from outside.' },
    { pattern: 'Iterator', difference: 'An iterator hands you elements one at a time and leaves the work to you; a visitor carries one method per element type and is chosen by double dispatch.' },
    { pattern: 'Strategy', difference: 'A strategy is one swappable rule behind one method; a visitor is one operation with a separate method for every element type.' },
  ],
  problems: ['In-memory file system', 'Spreadsheet with formulas'],
};

export default visitorPattern;
