import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('equals-hashcode-point');

export const equalsHashCodePointExercise: Exercise = {
  id: 'equals-hashcode-point',
  kind: 'bugHunt',
  title: 'Make Point work as a map key',
  minutes: 15,
  openFirst: 'dailygrind/floor/Point.java',
  lessonId: 'equals-hashcode',
  brief: `Daily Grind's floor plan maps grid cells to table numbers with a \`HashMap<Point, Integer>\`. A manager types in coordinates to find a table, and the lookup comes back empty even though the table is there.

Fix \`Point\` so that:

- two points with the same coordinates are equal through \`equals(Object)\`;
- equal points have equal hash codes;
- \`toString()\` returns text such as \`Point(2, 0)\`.

Keep the fields private and final. You may turn \`Point\` into a record, as long as \`toString()\` keeps the \`Point(2, 0)\` format.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.floor.Main',
  hints: [
    'Look closely at the signature of equals. What parameter type does HashMap pass when it compares two keys?',
    '`equals(Point other)` is an overload. Replace it with `@Override public boolean equals(Object other)` that checks the type with instanceof before comparing x and y.',
    'Add `@Override public int hashCode() { return Objects.hash(x, y); }` (import java.util.Objects), and return `"Point(" + x + ", " + y + ")"` from toString.',
  ],
  solutionNotes: `The starter's \`equals(Point)\` compiles, and it even works when you call it directly with a \`Point\`, which is what makes the bug sneaky. \`HashMap\` calls \`equals(Object)\`, which \`Point\` inherited from \`Object\`, so every lookup compared references.

The fix overrides \`equals(Object)\`, adds a \`hashCode\` built from the same two fields, and gives \`toString\` a readable format. A shorter alternative is \`record Point(int x, int y)\` with a \`toString\` override.`,
  testLessons: {
    'dailygrind.floor.PointTest': 'equals-hashcode',
    'dailygrind.floor.PointHiddenTest': 'equals-hashcode',
    'dailygrind.floor.PointDesignTest': 'equals-hashcode',
  },
  diagram: {
    classes: [
      {
        id: 'plan',
        name: 'FloorPlan',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'tables', type: 'Map<Point, Integer>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'placeTable', params: 'cell: Point, tableNumber: int', returns: 'void' },
          { visibility: '+', name: 'tableAt', params: 'cell: Point', returns: 'Optional<Integer>' },
          { visibility: '+', name: 'tableCount', params: '', returns: 'int' },
        ],
      },
      {
        id: 'point',
        name: 'Point',
        kind: 'class',
        x: 2,
        y: 26,
        fields: [
          { visibility: '-', name: 'x', type: 'int', isFinal: true },
          { visibility: '-', name: 'y', type: 'int', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'equals', params: 'other: Object', returns: 'boolean' },
          { visibility: '+', name: 'hashCode', params: '', returns: 'int' },
          { visibility: '+', name: 'toString', params: '', returns: 'String' },
        ],
      },
    ],
    relations: [{ id: 'keys', from: 'plan', to: 'point', kind: 'association', navigable: true, toMultiplicity: '*', label: 'keys' }],
  },
};

export default equalsHashCodePointExercise;
