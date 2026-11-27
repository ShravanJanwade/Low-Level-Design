import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('composition-over-inheritance-cars');

export const compositionOverInheritanceCarsExercise: Exercise = {
  id: 'composition-over-inheritance-cars',
  kind: 'refactor',
  title: 'Replace a car hierarchy with composition',
  minutes: 20,
  openFirst: 'dailygrind/fleet/Car.java',
  lessonId: 'composition-over-inheritance',
  brief: `Daily Grind's delivery fleet app has a subclass for every engine and tuning: \`ElectricCar\`, \`PetrolCar\`, \`ElectricSportsCar\` and \`PetrolSportsCar\`, with the sports rules copied into both sports classes. Now the café is buying a hybrid, which would need two more subclasses. Replace the hierarchy with composition:

- create an interface \`Engine\` with \`int rangeKm()\` and \`String label()\`, and three classes that implement it, each with a public no-argument constructor: \`ElectricEngine\` (400 km, \`"electric"\`), \`PetrolEngine\` (700 km, \`"petrol"\`) and \`HybridEngine\` (900 km, \`"hybrid"\`);
- create an enum \`Tuning\` with \`STANDARD\` (top speed 180 km/h, range unchanged, label \`"standard"\`) and \`SPORTS\` (250 km/h, 80% of the engine's range, label \`"sports"\`), and the methods \`int topSpeedKmh()\`, \`int adjustRange(int rangeKm)\` and \`String label()\`;
- make \`Car\` a final class with a public constructor \`Car(Engine engine, Tuning tuning)\` that keeps both in \`private final\` fields and delegates to them; \`describe()\` returns, for example, \`"sports hybrid car"\`;
- delete the four subclasses, and build the fleet in \`Main\` from parts, including a sports hybrid.

Use **Add interface** and **Add class** in the file tree to create the files; for \`Tuning\`, change \`class\` to \`enum\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.fleet.Main',
  hints: [
    'Start with the parts. `Engine` is an interface with two methods, and each engine class just returns its own numbers, such as `return 400;` and `return "electric";`.',
    'Give each `Tuning` constant its numbers, as in `SPORTS("sports", 250, 80)`, where 80 is the percentage of the range it keeps; `adjustRange` returns `rangeKm * rangePercent / 100`. An enum cannot declare its own `name()`, which is why the method is called `label()`.',
    'Rewrite `Car` with two fields and three one-line methods: `rangeKm()` returns `tuning.adjustRange(engine.rangeKm())`, `topSpeedKmh()` returns `tuning.topSpeedKmh()`, and `describe()` joins `tuning.label()`, `engine.label()` and `"car"` with spaces. Then delete the four subclasses and rebuild the fleet in `Main`.',
  ],
  solutionNotes: `Two small families replace the hierarchy: engines, an open set behind an interface, and tunings, a closed set in an enum. \`Car\` holds one of each and delegates every question to them, so the sports rules live in exactly one place, \`Tuning.SPORTS\`, instead of being copied into every sports subclass.

The payoff shows in the counts: 3 engines and 2 tunings make 6 kinds of car from 5 small types, where inheritance needed one subclass per combination. The hybrid was one new class, and the hidden tests plug in an engine the code has never seen, built at run time from the interface. The design checks confirm that nothing extends \`Car\` any more.`,
  testLessons: {
    'dailygrind.fleet.CarTest': 'composition-over-inheritance',
    'dailygrind.fleet.CarHiddenTest': 'composition-over-inheritance',
    'dailygrind.fleet.CompositionDesignTest': 'composition-over-inheritance',
  },
  diagram: {
    classes: [
      {
        id: 'car',
        name: 'Car',
        kind: 'class',
        x: 2,
        y: 0,
        fields: [
          { visibility: '-', name: 'engine', type: 'Engine', isFinal: true },
          { visibility: '-', name: 'tuning', type: 'Tuning', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'Car', params: 'engine: Engine, tuning: Tuning', returns: '' },
          { visibility: '+', name: 'rangeKm', params: '', returns: 'int' },
          { visibility: '+', name: 'topSpeedKmh', params: '', returns: 'int' },
          { visibility: '+', name: 'describe', params: '', returns: 'String' },
        ],
      },
      {
        id: 'tuning',
        name: 'Tuning',
        kind: 'enum',
        x: 60,
        y: 2,
        constants: ['STANDARD', 'SPORTS'],
        fields: [],
        methods: [
          { visibility: '+', name: 'topSpeedKmh', params: '', returns: 'int' },
          { visibility: '+', name: 'adjustRange', params: 'rangeKm: int', returns: 'int' },
          { visibility: '+', name: 'label', params: '', returns: 'String' },
        ],
      },
      {
        id: 'engine',
        name: 'Engine',
        kind: 'interface',
        x: 2,
        y: 27,
        fields: [],
        methods: [
          { visibility: '+', name: 'rangeKm', params: '', returns: 'int', isAbstract: true },
          { visibility: '+', name: 'label', params: '', returns: 'String', isAbstract: true },
        ],
      },
      { id: 'electric', name: 'ElectricEngine', kind: 'class', x: 2, y: 46, fields: [], methods: [] },
      { id: 'petrol', name: 'PetrolEngine', kind: 'class', x: 30, y: 46, fields: [], methods: [] },
      { id: 'hybrid', name: 'HybridEngine', kind: 'class', x: 58, y: 46, fields: [], methods: [] },
    ],
    relations: [
      { id: 'car-engine', from: 'car', to: 'engine', kind: 'association', navigable: true, label: 'engine', toMultiplicity: '1' },
      { id: 'car-tuning', from: 'car', to: 'tuning', kind: 'association', navigable: true, label: 'tuning', toMultiplicity: '1' },
      { id: 'electric-engine', from: 'electric', to: 'engine', kind: 'realization' },
      { id: 'petrol-engine', from: 'petrol', to: 'engine', kind: 'realization' },
      { id: 'hybrid-engine', from: 'hybrid', to: 'engine', kind: 'realization' },
    ],
  },
};

export default compositionOverInheritanceCarsExercise;
