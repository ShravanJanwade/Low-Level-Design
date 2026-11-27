import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { interpreterDiagram } from '../lessons/specification-interpreter';

export const interpreterPattern: PatternEntry = {
  id: 'interpreter',
  name: 'Interpreter',
  family: 'behavioral',
  intent: 'Represent each rule of a small language as a class, so a sentence in that language becomes a tree of objects that can evaluate itself.',
  analogy: 'Typed shop filters such as price < 100 AND brand = "Northside" are read once into a tree of filter objects, and the tree decides for every product.',
  lessonId: 'specification-interpreter',
  diagram: interpreterDiagram,
  skeleton: unitFiles('lessons/lesson-7-11-specification-interpreter/example', { only: ['Specification.java', 'And.java', 'PriceBelow.java', 'RuleParser.java'] }),
  useWhen: [
    'Rules or expressions arrive as text or data at run time.',
    'The language is small and stable: a handful of grammar rules.',
    'Each expression should be evaluated many times after being read once.',
  ],
  avoidWhen: [
    'The language is large or keeps growing; use a parser generator or an existing expression language.',
    'Rules only ever live in code; plain specifications are enough.',
    'Speed matters more than flexibility; a tree of objects is slower than compiled code.',
  ],
  inTheJdk: [
    { api: '`java.util.regex.Pattern` and `Matcher`', explanation: '`compile` parses a regular expression into node objects, and a matcher interprets them against the input.' },
    { api: '`java.nio.file.FileSystem.getPathMatcher`', explanation: 'Reads a glob such as `glob:*.java` into a matcher that decides for each path.' },
  ],
  lookAlikes: [
    { pattern: 'Composite', difference: 'An interpreter’s syntax tree is a Composite; Interpreter adds a grammar and an evaluate operation that gives the tree meaning.' },
    { pattern: 'Visitor', difference: 'A visitor adds new operations, such as printing or checking, over the same syntax tree without a new method on every node class.' },
    { pattern: 'Specification', difference: 'Specification is the tree of rule objects; Interpreter is how text becomes that tree and how the tree evaluates a sentence.' },
  ],
  problems: ['Spreadsheet with formulas', 'Rule engine'],
};

export default interpreterPattern;
