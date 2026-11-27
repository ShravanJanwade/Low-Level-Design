/** Module 2 terms added with lessons 2.3–2.6: relationships, multiplicity, class and sequence diagrams. */
import type { GlossaryTerm } from '../../types';

const terms: GlossaryTerm[] = [
  {
    id: 'is-a-has-a',
    term: 'is-a and has-a',
    aliases: ['is-a', 'has-a', 'is-a test'],
    definition: 'A quick relationship test: inherit only when the child is a kind of the parent; otherwise the class should hold or use the other.',
    category: 'ood',
    lessons: ['relationships', 'composition-over-inheritance'],
  },
  {
    id: 'garbage-collection',
    term: 'garbage collection',
    aliases: ['garbage collector'],
    definition: 'The Java runtime reclaiming objects that no running code can reach any more. Java has no destructors; unreachable objects simply get collected.',
    category: 'java',
    lessons: ['relationships'],
  },
  {
    id: 'unidirectional-association',
    term: 'unidirectional association',
    aliases: ['one-way association', 'one-way link', 'one-way links'],
    definition: 'Only one side holds a reference to the other, drawn with an arrowhead toward the side that is known. The usual default.',
    category: 'uml',
    lessons: ['multiplicity'],
  },
  {
    id: 'owning-side',
    term: 'owning side',
    definition: 'In a two-way link, the one class whose methods update both ends, so the two references can never disagree.',
    category: 'ood',
    lessons: ['multiplicity'],
  },
  {
    id: 'test-double',
    term: 'test double',
    aliases: ['test doubles', 'fake', 'fakes', 'recording fake'],
    definition: 'A stand-in for a real collaborator in a test, such as a fake that records every call so the test can check them.',
    category: 'testing',
    lessons: ['sequence-diagrams', 'testing-design'],
  },
  {
    id: 'combined-fragment',
    term: 'combined fragment',
    aliases: ['combined fragments', 'alt fragment', 'loop fragment'],
    definition: 'A labeled box in a sequence diagram, such as alt, opt or loop, that groups messages into alternatives, optional steps or repetition.',
    category: 'uml',
    lessons: ['sequence-diagrams'],
  },
];

export default terms;
