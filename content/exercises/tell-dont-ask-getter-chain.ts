import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('tell-dont-ask-getter-chain');

export const tellDontAskGetterChainExercise: Exercise = {
  id: 'tell-dont-ask-getter-chain',
  kind: 'refactor',
  title: 'Replace a getter chain with one well-named method',
  minutes: 15,
  openFirst: 'dailygrind/bar/Barista.java',
  lessonId: 'tell-dont-ask',
  brief: `Daily Grind's \`Barista\` pulls an espresso shot by reaching through the machine: \`machine.getGrinder().getHopper()\` to check and lower the beans, and \`machine.getCounter()\` to count the shot. Refactor it so the barista tells the machine what to do:

- implement \`EspressoMachine.pullShot()\`: use 18 grams of beans and count one shot, or throw \`IllegalStateException\` and change nothing when there are fewer than 18 grams;
- make the machine tell its own parts what to do, for example \`grinder.grind(grams)\`, \`hopper.use(grams)\` and \`counter.count()\`, instead of setting their numbers from outside;
- make \`Barista\` call \`machine.pullShot()\` and nothing else on the machine;
- remove \`getGrinder()\`, \`getCounter()\`, \`getHopper()\` and the parts' setters once nothing uses them.

Keep \`beanGramsLeft()\` and \`shotsPulled()\` on the machine: asking for numbers to show on a screen is fine.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.bar.Main',
  hints: [
    "Start by moving `Barista`'s private `pullShot` body into `EspressoMachine.pullShot()`, along with the `GRAMS_PER_SHOT` constant. Inside the machine, `grinder` and `counter` are fields, so the machine may talk to them.",
    'Now push each step down to the part that owns the data: `BeanHopper.use(int grams)` checks and lowers the grams, `Grinder.grind(int grams)` calls `hopper.use(grams)`, and `ShotCounter.count()` adds one.',
    'Make the barista call `machine.pullShot()` once for an espresso and twice for a doppio. Then delete the getters that hand out parts and the setters, give the parts read-only queries such as `grams()` and `shots()`, and run the design checks.',
  ],
  solutionNotes: `The barista now sends one message, \`machine.pullShot()\`, and the machine passes the work down to the part that owns each piece of data: the hopper checks and lowers its own grams, and the counter counts. Every rule sits next to the data it protects, so no caller can skip the bean check or set the counter to any number it likes.

The design checks confirm the result: \`Barista\` depends only on \`EspressoMachine\`, the machine no longer hands out its parts, and the parts have no setters. \`beanGramsLeft()\` and \`shotsPulled()\` stay, because asking for a number to display is not the smell; deciding for the owner is.`,
  testLessons: {
    'dailygrind.bar.EspressoTest': 'tell-dont-ask',
    'dailygrind.bar.EspressoHiddenTest': 'tell-dont-ask',
    'dailygrind.bar.TellDontAskDesignTest': 'tell-dont-ask',
  },
  diagram: {
    classes: [
      {
        id: 'barista',
        name: 'Barista',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'makeEspresso', params: 'machine: EspressoMachine', returns: 'void' },
          { visibility: '+', name: 'makeDoppio', params: 'machine: EspressoMachine', returns: 'void' },
        ],
      },
      {
        id: 'machine',
        name: 'EspressoMachine',
        kind: 'class',
        x: 2,
        y: 18,
        fields: [
          { visibility: '-', name: 'grinder', type: 'Grinder', isFinal: true },
          { visibility: '-', name: 'counter', type: 'ShotCounter', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'pullShot', params: '', returns: 'void' },
          { visibility: '+', name: 'beanGramsLeft', params: '', returns: 'int' },
          { visibility: '+', name: 'shotsPulled', params: '', returns: 'int' },
        ],
      },
      {
        id: 'grinder',
        name: 'Grinder',
        kind: 'class',
        x: 48,
        y: 12,
        fields: [{ visibility: '-', name: 'hopper', type: 'BeanHopper', isFinal: true }],
        methods: [{ visibility: '+', name: 'grind', params: 'grams: int', returns: 'void' }],
      },
      {
        id: 'hopper',
        name: 'BeanHopper',
        kind: 'class',
        x: 48,
        y: 30,
        fields: [{ visibility: '-', name: 'grams', type: 'int' }],
        methods: [{ visibility: '+', name: 'use', params: 'grams: int', returns: 'void' }],
      },
      {
        id: 'counter',
        name: 'ShotCounter',
        kind: 'class',
        x: 2,
        y: 42,
        fields: [{ visibility: '-', name: 'shots', type: 'int' }],
        methods: [{ visibility: '+', name: 'count', params: '', returns: 'void' }],
      },
    ],
    relations: [
      { id: 'r-machine', from: 'barista', to: 'machine', kind: 'dependency', label: 'pullShot()' },
      { id: 'r-grinder', from: 'machine', to: 'grinder', kind: 'composition', toMultiplicity: '1' },
      { id: 'r-counter', from: 'machine', to: 'counter', kind: 'composition', toMultiplicity: '1' },
      { id: 'r-hopper', from: 'grinder', to: 'hopper', kind: 'composition', toMultiplicity: '1' },
    ],
  },
};

export default tellDontAskGetterChainExercise;
