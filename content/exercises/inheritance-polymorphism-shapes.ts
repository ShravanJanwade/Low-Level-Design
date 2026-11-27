import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('inheritance-polymorphism-shapes');

export const inheritancePolymorphismShapesExercise: Exercise = {
  id: 'inheritance-polymorphism-shapes',
  kind: 'refactor',
  title: 'Give every shape its own area()',
  minutes: 15,
  openFirst: 'dailygrind/layout/FloorPlanner.java',
  lessonId: 'inheritance-polymorphism',
  brief: `This is the second half of the lesson's exercise; the predict-the-output set is in the lesson's quiz.

Daily Grind is adding a patio, and \`FloorPlanner\` adds up the floor space its tables take. Right now it checks each table with \`instanceof\` and knows the formula for every shape, so a new kind of table means editing the planner. And calling \`area()\` on any shape throws, because no shape has written one yet.

Make \`area()\` polymorphic:

- override \`area()\` in \`Circle\` (pi times the radius squared) and in \`Rectangle\` (width times depth);
- change \`FloorPlanner.totalArea\` so it simply asks each \`Shape\` for its \`area()\`, with no \`instanceof\` and no mention of \`Circle\` or \`Rectangle\`;
- keep \`Shape\` a class that others can extend: the hidden tests add a shape the planner has never seen.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.layout.Main',
  hints: [
    'Each shape already knows its own measurements. Which class should know how to turn a radius into an area?',
    'Add `@Override public double area() { return Math.PI * radius * radius; }` to `Circle`, and the width-times-depth version to `Rectangle`.',
    'In `FloorPlanner`, replace the whole `if`/`else if` chain with `total += table.area();`. Dynamic dispatch runs the right override for each table.',
  ],
  solutionNotes: `Each shape now computes its own area, and \`FloorPlanner\` adds up \`table.area()\` without knowing which classes exist. The hidden tests prove it with a \`Booth\` shape, declared only in the test file, that the planner had never heard of.

The starter's \`instanceof\` chain was the switch-on-type smell in another form, and its quiet failure was the worst part: an unknown shape simply added nothing. In lesson 1.7 you will make \`area()\` abstract, so the compiler forces every new shape to write one instead of inheriting a method that throws.`,
  testLessons: {
    'dailygrind.layout.ShapeTest': 'inheritance-polymorphism',
    'dailygrind.layout.ShapeHiddenTest': 'inheritance-polymorphism',
    'dailygrind.layout.ShapeDesignTest': 'inheritance-polymorphism',
  },
  diagram: {
    classes: [
      {
        id: 'planner',
        name: 'FloorPlanner',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'totalArea', params: 'tables: List<Shape>', returns: 'double' }],
      },
      {
        id: 'shape',
        name: 'Shape',
        kind: 'class',
        x: 44,
        y: 2,
        fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
        methods: [
          { visibility: '+', name: 'name', params: '', returns: 'String' },
          { visibility: '+', name: 'area', params: '', returns: 'double' },
        ],
      },
      {
        id: 'circle',
        name: 'Circle',
        kind: 'class',
        x: 28,
        y: 22,
        fields: [{ visibility: '-', name: 'radius', type: 'double', isFinal: true }],
        methods: [{ visibility: '+', name: 'area', params: '', returns: 'double' }],
      },
      {
        id: 'rectangle',
        name: 'Rectangle',
        kind: 'class',
        x: 54,
        y: 22,
        fields: [
          { visibility: '-', name: 'width', type: 'double', isFinal: true },
          { visibility: '-', name: 'depth', type: 'double', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'area', params: '', returns: 'double' }],
      },
    ],
    relations: [
      { id: 'uses', from: 'planner', to: 'shape', kind: 'dependency', label: 'tables' },
      { id: 'circle-extends', from: 'circle', to: 'shape', kind: 'inheritance' },
      { id: 'rectangle-extends', from: 'rectangle', to: 'shape', kind: 'inheritance' },
    ],
  },
};

export default inheritancePolymorphismShapesExercise;
