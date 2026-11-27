import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('state-coffee-machine');

export const stateCoffeeMachineExercise: Exercise = {
  id: 'state-coffee-machine',
  kind: 'refactor',
  title: 'Refactor a coffee machine to the State pattern',
  minutes: 15,
  openFirst: 'dailygrind/machine/CoffeeMachine.java',
  lessonId: 'state',
  brief: `Daily Grind's self-serve coffee machine has three modes: idle, brewing and out of water. \`CoffeeMachine\` handles every button with a \`switch\` on a private \`Status\` enum, and every behavior test passes today. Refactor it to the State pattern:

- create \`Idle\`, \`Brewing\` and \`OutOfWater\` in \`dailygrind.machine\`, each implementing the \`MachineState\` interface you are given, and override only the buttons that mode accepts;
- give \`CoffeeMachine\` a \`MachineState\` field that starts as a new \`Idle\`, and make each button one line that hands the request to the current mode and keeps the mode it returns;
- let the modes choose the next mode: \`Brewing\` decides between \`Idle\` and \`OutOfWater\`, so \`CoffeeMachine\` never names either;
- delete the \`Status\` enum and the switches;
- leave \`MachineState.java\` and \`WaterTank.java\` as they are. A check compares them with the originals.

Use **Add class** in the file tree for each new mode, and keep every behavior test green as you go.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.machine.Main',
  hints: [
    'Start with `Idle`, which accepts two buttons: `pressBrew` draws a cup from the tank and returns a new `Brewing`, and `refill` fills the tank and returns `this`. Any button a mode does not override is rejected by the defaults in `MachineState`.',
    '`Brewing` overrides only `finishBrew`: return a new `Idle` when `tank.hasWaterForCup()`, otherwise a new `OutOfWater`. `OutOfWater` overrides only `refill`, which fills the tank and returns a new `Idle`. Each `name()` returns the word the display shows: "idle", "brewing" or "out of water".',
    'In `CoffeeMachine`, replace the `status` field with `private MachineState state = new Idle();`, make each button one line such as `state = state.pressBrew(tank);`, and return `state.name()` from `status()`. Then delete the `Status` enum and the `rejected` helper, and run the design checks.',
  ],
  solutionNotes: `Each mode is now a small class that overrides only the buttons it accepts; every other button falls through to the defaults in \`MachineState\`, which reject it with a clear message. The transitions live with the mode that owns them: only \`Brewing\` knows that a finished cup can leave the machine out of water, so \`CoffeeMachine\` names no mode except the \`Idle\` it starts in.

\`CoffeeMachine\` shrank to one line per button: hand the request to the current mode and keep the mode it returns. The water level stays in \`WaterTank\`, which every mode shares, so the modes keep no fields at all. A new mode, say descaling, is one new class plus an edit in the modes that lead into it, and the design checks confirm that the switch and the enum are gone.`,
  testLessons: {
    'dailygrind.machine.CoffeeMachineTest': 'state',
    'dailygrind.machine.CoffeeMachineHiddenTest': 'state',
    'dailygrind.machine.MachineStateDesignTest': 'state',
  },
  diagram: {
    classes: [
      {
        id: 'machine',
        name: 'CoffeeMachine',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'tank', type: 'WaterTank', isFinal: true },
          { visibility: '-', name: 'state', type: 'MachineState' },
        ],
        methods: [
          { visibility: '+', name: 'pressBrew', params: '', returns: 'void' },
          { visibility: '+', name: 'finishBrew', params: '', returns: 'void' },
          { visibility: '+', name: 'refill', params: '', returns: 'void' },
          { visibility: '+', name: 'status', params: '', returns: 'String' },
        ],
      },
      {
        id: 'state',
        name: 'MachineState',
        kind: 'interface',
        x: 40,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
          { visibility: '+', name: 'pressBrew', params: 'tank: WaterTank', returns: 'MachineState' },
          { visibility: '+', name: 'finishBrew', params: 'tank: WaterTank', returns: 'MachineState' },
          { visibility: '+', name: 'refill', params: 'tank: WaterTank', returns: 'MachineState' },
        ],
      },
      { id: 'idle', name: 'Idle', kind: 'class', x: 40, y: 28, fields: [], methods: [] },
      { id: 'brewing', name: 'Brewing', kind: 'class', x: 54, y: 28, fields: [], methods: [] },
      { id: 'out', name: 'OutOfWater', kind: 'class', x: 70, y: 28, fields: [], methods: [] },
      {
        id: 'tank',
        name: 'WaterTank',
        kind: 'class',
        x: 2,
        y: 26,
        fields: [{ visibility: '-', name: 'levelMl', type: 'int' }],
        methods: [
          { visibility: '+', name: 'hasWaterForCup', params: '', returns: 'boolean' },
          { visibility: '+', name: 'drawCup', params: '', returns: 'void' },
          { visibility: '+', name: 'fill', params: '', returns: 'void' },
        ],
      },
    ],
    relations: [
      { id: 'holds', from: 'machine', to: 'state', kind: 'association', navigable: true, label: 'state', toMultiplicity: '1' },
      { id: 'uses-tank', from: 'machine', to: 'tank', kind: 'association', navigable: true, label: 'tank', toMultiplicity: '1', fromSide: 'left', toSide: 'left' },
      { id: 'r-idle', from: 'idle', to: 'state', kind: 'realization' },
      { id: 'r-brewing', from: 'brewing', to: 'state', kind: 'realization' },
      { id: 'r-out', from: 'out', to: 'state', kind: 'realization' },
    ],
  },
};

export default stateCoffeeMachineExercise;
