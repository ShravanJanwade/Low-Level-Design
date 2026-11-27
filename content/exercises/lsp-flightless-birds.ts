import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('lsp-flightless-birds');

export const lspFlightlessBirdsExercise: Exercise = {
  id: 'lsp-flightless-birds',
  kind: 'refactor',
  title: 'Fix a bird hierarchy where penguins throw',
  minutes: 15,
  openFirst: 'dailygrind/aviary/Bird.java',
  lessonId: 'lsp',
  brief: `The garden café's aviary models every bird as a \`Bird\` with \`fly()\`. \`Penguin\` can't keep that promise, so its \`fly()\` throws \`UnsupportedOperationException\`, and the keeper's morning round crashes as soon as it reaches a penguin. Run \`Main\` to see it.

Fix the hierarchy so every subtype keeps its parent's promises:

- remove \`fly()\` from \`Bird\`, and give \`Bird\` an \`exercise()\` method that every bird can keep;
- create an interface \`Flyer\` with \`String fly()\`, implemented by \`Sparrow\` and \`Parrot\` but not by \`Penguin\`;
- make each bird's \`exercise()\` do what it really does: flyers fly a lap, penguins swim one;
- make \`Keeper.morningExercise\` call \`exercise()\` on every bird, and make \`AirShow.perform\` take a \`List<Flyer>\`, so a penguin cannot even be entered.

Keep the text the birds return exactly as it is today, such as "Pip flies a lap" and "Pingu swims a lap". The design checks confirm that \`Bird\` no longer promises flight, that no bird throws \`UnsupportedOperationException\`, and that \`Keeper\` and \`AirShow\` never use \`instanceof\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.aviary.Main',
  hints: [
    'Ask what is true of every bird, penguins included: each one has a name and gets some exercise. Make `exercise()` an abstract method of `Bird`, and make `Bird` abstract.',
    'Create `public interface Flyer { String fly(); }`. `Sparrow` and `Parrot` become `extends Bird implements Flyer`, each with a `fly()` that returns `name() + " flies a lap"` and an `exercise()` that returns `fly()`.',
    'Delete `Penguin.fly()` and make its `exercise()` return `swim()`. Then `Keeper` calls `bird.exercise()`, and `AirShow.perform(List<Flyer> flyers)` calls `flyer.fly()`.',
  ],
  solutionNotes: `\`Bird\` now promises only what every bird can do: it has a name and gets its exercise. Flying moved to the \`Flyer\` interface, which only real flyers implement, so no class refuses an inherited method and nothing throws a surprise exception.

Each caller asks for exactly what it needs. \`Keeper\` works with any \`Bird\` and calls \`exercise()\`, so a new flightless bird, say an ostrich, needs no change there. \`AirShow\` takes \`List<Flyer>\`, so the compiler, not a runtime check, keeps penguins out of the sky. That is substitution done right: the types promise only what every subtype can keep.`,
  testLessons: {
    'dailygrind.aviary.AviaryTest': 'lsp',
    'dailygrind.aviary.AviaryHiddenTest': 'lsp',
    'dailygrind.aviary.AviaryDesignTest': 'lsp',
  },
  diagram: {
    classes: [
      {
        id: 'bird',
        name: 'Bird',
        kind: 'abstract',
        x: 27,
        y: 2,
        fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
        methods: [
          { visibility: '+', name: 'name', params: '', returns: 'String' },
          { visibility: '+', name: 'exercise', params: '', returns: 'String', isAbstract: true },
        ],
      },
      {
        id: 'flyer',
        name: 'Flyer',
        kind: 'interface',
        x: 10,
        y: 46,
        minWidth: 40,
        fields: [],
        methods: [{ visibility: '+', name: 'fly', params: '', returns: 'String', isAbstract: true }],
      },
      {
        id: 'sparrow',
        name: 'Sparrow',
        kind: 'class',
        x: 2,
        y: 28,
        fields: [],
        methods: [
          { visibility: '+', name: 'fly', params: '', returns: 'String' },
          { visibility: '+', name: 'exercise', params: '', returns: 'String' },
        ],
      },
      {
        id: 'parrot',
        name: 'Parrot',
        kind: 'class',
        x: 32,
        y: 28,
        fields: [],
        methods: [
          { visibility: '+', name: 'fly', params: '', returns: 'String' },
          { visibility: '+', name: 'exercise', params: '', returns: 'String' },
        ],
      },
      {
        id: 'penguin',
        name: 'Penguin',
        kind: 'class',
        x: 62,
        y: 28,
        fields: [],
        methods: [
          { visibility: '+', name: 'swim', params: '', returns: 'String' },
          { visibility: '+', name: 'exercise', params: '', returns: 'String' },
        ],
      },
    ],
    relations: [
      { id: 'r-sparrow', from: 'sparrow', to: 'bird', kind: 'inheritance' },
      { id: 'r-parrot', from: 'parrot', to: 'bird', kind: 'inheritance' },
      { id: 'r-penguin', from: 'penguin', to: 'bird', kind: 'inheritance' },
      { id: 'r-sparrow-flies', from: 'sparrow', to: 'flyer', kind: 'realization' },
      { id: 'r-parrot-flies', from: 'parrot', to: 'flyer', kind: 'realization' },
    ],
  },
};

export default lspFlightlessBirdsExercise;
