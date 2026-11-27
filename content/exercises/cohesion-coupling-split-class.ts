import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('cohesion-coupling-split-class');

export const cohesionCouplingSplitClassExercise: Exercise = {
  id: 'cohesion-coupling-split-class',
  kind: 'refactor',
  title: 'Split a low-cohesion class into two focused ones',
  minutes: 15,
  openFirst: 'dailygrind/backoffice/CafeManager.java',
  lessonId: 'cohesion-coupling',
  brief: `Daily Grind's \`CafeManager\` does two jobs that share no data: it counts stock, and it minds the tip jar. Split it:

- move the stock field and its three methods into \`Inventory\`;
- move the tips field and its methods into \`TipJar\`, where \`tipsCents()\` becomes \`totalCents()\` and \`splitTips(staff)\` becomes \`split(staff)\`;
- update \`Main\` to use the two new classes, then delete \`CafeManager.java\`.

Both new classes are waiting for you, with their methods already declared. Keep the behavior exactly as it was: the same checks, the same exceptions and the same rounding when tips are split.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.backoffice.Main',
  hints: [
    "Sort `CafeManager`'s methods by the field each one uses. `restock`, `use` and `stockOf` touch only `stock`; the tip methods touch only `tipsCents`. That line is your seam.",
    'Move the `stock` map into `Inventory` as a private final field, then paste the three stock methods in. Do the same with the tips field and methods in `TipJar`, renaming as the brief says.',
    'In `Main`, create one `Inventory` and one `TipJar` instead of the `CafeManager`, and call the renamed methods. Then delete `CafeManager.java` and run the design checks.',
  ],
  solutionNotes: `The split follows the data. Every stock method used only the \`stock\` map and every tip method used only the tips total, so the two groups were two classes all along. Now each class has one reason to change: a new stock rule never reopens the tip jar, and a new way of sharing tips never touches inventory.

The design checks confirm the seam: \`CafeManager\` is gone, \`Inventory\` and \`TipJar\` do not depend on each other, and neither keeps the other's data. \`Main\` is now the only class that knows both, which is exactly what the dependency graph should show.`,
  testLessons: {
    'dailygrind.backoffice.BackOfficeTest': 'cohesion-coupling',
    'dailygrind.backoffice.BackOfficeHiddenTest': 'cohesion-coupling',
    'dailygrind.backoffice.SplitDesignTest': 'cohesion-coupling',
  },
  diagram: {
    classes: [
      {
        id: 'inventory',
        name: 'Inventory',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'stock', type: 'Map<String, Integer>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'restock', params: 'item: String, units: int', returns: 'void' },
          { visibility: '+', name: 'use', params: 'item: String, units: int', returns: 'void' },
          { visibility: '+', name: 'stockOf', params: 'item: String', returns: 'int' },
        ],
      },
      {
        id: 'tips',
        name: 'TipJar',
        kind: 'class',
        x: 46,
        y: 2,
        fields: [{ visibility: '-', name: 'totalCents', type: 'long' }],
        methods: [
          { visibility: '+', name: 'addTip', params: 'cents: long', returns: 'void' },
          { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
          { visibility: '+', name: 'split', params: 'staff: int', returns: 'List<Long>' },
        ],
      },
    ],
    relations: [],
  },
};

export default cohesionCouplingSplitClassExercise;
