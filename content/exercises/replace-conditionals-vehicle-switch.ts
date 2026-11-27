import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('replace-conditionals-vehicle-switch');

export const replaceConditionalsVehicleSwitchExercise: Exercise = {
  id: 'replace-conditionals-vehicle-switch',
  kind: 'refactor',
  title: 'Refactor a switch on the vehicle type',
  minutes: 15,
  openFirst: 'dailygrind/fleet/Dispatcher.java',
  lessonId: 'replace-conditionals',
  brief: `Daily Grind's delivery fleet has bikes, scooters and vans. Each \`Vehicle\` carries a type code, and \`Dispatcher\` and \`CostReport\` run a \`switch (vehicleType)\` to work out how many cups it carries, how long a run takes and what the run costs. Every test of that behavior passes today. Refactor so each kind of vehicle answers for itself:

- make \`Vehicle\` abstract, with one abstract method for each switch, such as \`capacityCups()\`, \`minutesFor(int km)\` and \`costCents(int km)\`;
- create \`Bike\`, \`Scooter\` and \`Van\` in \`dailygrind.fleet\`, each extending \`Vehicle\` and holding its own constants; only \`Van\` has racks (20 cups each);
- make \`Dispatcher\` and \`CostReport\` ask the vehicle, with no switch, \`instanceof\` or cast;
- make \`Vehicles\` build the new classes, and give \`fromCode\` the one switch that remains: it throws \`IllegalArgumentException\` for an unknown code;
- delete \`vehicleType()\` and \`racks()\` from \`Vehicle\` once nothing uses them.

Keep every behavior test green as you go, and run them after each switch you move.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.fleet.Main',
  hints: [
    'Start with the types. Make `Vehicle` an abstract class with `capacityCups()`, `minutesFor(int km)` and `costCents(int km)` as abstract methods, then create `Bike`, `Scooter` and `Van` that extend it. `Van` takes its racks in its constructor; the others need no fields.',
    "Move one switch at a time. Copy each case's body, with its constant, into the matching subclass, then replace the whole switch with one call, such as `return cups <= vehicle.capacityCups();` in `Dispatcher.canCarry`. Run the tests before moving the next switch.",
    'Make `bike()`, `scooter()` and `van(racks)` return the new classes, and turn `fromCode` into a `switch` on the code that calls them, with `default -> throw new IllegalArgumentException(...)`. Then delete `vehicleType()`, `racks()` and both fields from `Vehicle`, and run the design checks.',
  ],
  solutionNotes: `Each switch case became the body of one method on the class it described: \`Bike\` knows it carries 4 cups and costs nothing to run, and only \`Van\` knows about racks. \`Dispatcher\` and \`CostReport\` now make one call each and never ask what kind of vehicle they hold, so a new kind, say an electric cargo bike, is one new class plus one line in the factory.

The only switch left is in \`Vehicles.fromCode\`, where the fleet list's text becomes an object. That is the right place for it: it is the one piece of code that reads the code, and it rejects an unknown code before any planning starts, instead of letting a silent default answer later. The design checks confirm the shape: \`Vehicle\` is abstract and has no type code, the planners depend only on \`Vehicle\`, and they no longer compare strings.`,
  testLessons: {
    'dailygrind.fleet.FleetTest': 'replace-conditionals',
    'dailygrind.fleet.FleetHiddenTest': 'replace-conditionals',
    'dailygrind.fleet.PolymorphismDesignTest': 'replace-conditionals',
  },
  diagram: {
    classes: [
      {
        id: 'vehicle',
        name: 'Vehicle',
        kind: 'abstract',
        x: 64,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'capacityCups', params: '', returns: 'int', isAbstract: true },
          { visibility: '+', name: 'minutesFor', params: 'km: int', returns: 'int', isAbstract: true },
          { visibility: '+', name: 'costCents', params: 'km: int', returns: 'long', isAbstract: true },
        ],
      },
      { id: 'bike', name: 'Bike', kind: 'class', x: 52, y: 24, fields: [], methods: [] },
      { id: 'scooter', name: 'Scooter', kind: 'class', x: 68, y: 24, fields: [], methods: [] },
      {
        id: 'van',
        name: 'Van',
        kind: 'class',
        x: 84,
        y: 24,
        fields: [{ visibility: '-', name: 'racks', type: 'int', isFinal: true }],
        methods: [],
      },
      {
        id: 'dispatcher',
        name: 'Dispatcher',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'canCarry', params: 'vehicle: Vehicle, cups: int', returns: 'boolean' },
          { visibility: '+', name: 'minutesFor', params: 'vehicle: Vehicle, km: int', returns: 'int' },
        ],
      },
      {
        id: 'vehicles',
        name: 'Vehicles',
        kind: 'class',
        x: 2,
        y: 24,
        fields: [],
        methods: [{ visibility: '+', name: 'fromCode', params: 'code: String, racks: int', returns: 'Vehicle', isStatic: true }],
      },
    ],
    relations: [
      { id: 'r-bike', from: 'bike', to: 'vehicle', kind: 'inheritance' },
      { id: 'r-scooter', from: 'scooter', to: 'vehicle', kind: 'inheritance' },
      { id: 'r-van', from: 'van', to: 'vehicle', kind: 'inheritance' },
      { id: 'r-dispatcher', from: 'dispatcher', to: 'vehicle', kind: 'dependency', label: 'asks' },
      { id: 'r-vehicles', from: 'vehicles', to: 'vehicle', kind: 'dependency', label: 'builds', fromSide: 'top', toSide: 'bottom' },
    ],
  },
};

export default replaceConditionalsVehicleSwitchExercise;
