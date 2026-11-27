import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('factory-method-vehicle-factory');

export const factoryMethodVehicleFactoryExercise: Exercise = {
  id: 'factory-method-vehicle-factory',
  kind: 'refactor',
  title: 'Build a VehicleFactory for the parking lot',
  minutes: 15,
  openFirst: 'dailygrind/parking/EntryGate.java',
  lessonId: 'factory-method',
  brief: `Daily Grind's drive-through has a small parking lot. Vehicles arrive as a type code and a plate, and two classes turn that into a \`Vehicle\`: \`EntryGate\` with a switch, and \`ReservationDesk\` with an if/else chain that has already drifted from it. Move creation into one place:

- create a class \`VehicleFactory\` in the \`dailygrind.parking\` package, with \`public static Vehicle create(String type, String plate)\` and a private constructor, since nobody needs a factory object;
- \`MOTORCYCLE\`, \`CAR\` and \`VAN\` make a \`Motorcycle\`, \`Car\` or \`Van\`, and the type may arrive in any case, so \`car\` works too;
- throw \`IllegalArgumentException\` for an unknown type, naming the type in the message, and for a blank plate;
- make \`EntryGate\` and \`ReservationDesk\` call the factory, so neither one names a concrete vehicle class.

Use **Add class** in the file tree to create the file, then run the tests.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.parking.Main',
  hints: [
    'Start with the class: `public final class VehicleFactory` with `private VehicleFactory() {}` and `public static Vehicle create(String type, String plate)`. Copy the switch from `EntryGate` into it as a starting point.',
    'Switch on `type.toUpperCase(Locale.ROOT)` so any case works, and check `plate.isBlank()` before the switch. The `default` branch throws `new IllegalArgumentException("Unknown vehicle type: " + type)`.',
    'In `EntryGate.admit`, replace the whole switch with `return lot.park(VehicleFactory.create(type, plate));`. In `ReservationDesk.reserve`, replace the if/else chain with `Vehicle vehicle = VehicleFactory.create(type, plate);`. Then run the design checks.',
  ],
  solutionNotes: `\`VehicleFactory\` is a simple factory: one static method that reads the type code, checks the plate and builds the right record. Every rule about making a vehicle now lives there, so accepting \`car\` as well as \`CAR\`, or rejecting a blank plate, is one edit that both gates get for free. Before, the two copies had already drifted apart: one was a switch, the other an if/else chain.

\`EntryGate\` and \`ReservationDesk\` now depend only on the \`Vehicle\` interface and the factory, which the design check confirms. A new vehicle type, say an electric cargo bike, is one new record and one new case in the factory, and neither client changes.

The private constructor documents that the class is a holder for its static method, not something to instantiate. If you ever needed to swap the factory in tests, you would turn it into an interface with an instance method and inject it; the lesson's Go deeper panel shows that version with a lambda.`,
  testLessons: {
    'dailygrind.parking.VehicleFactoryTest': 'factory-method',
    'dailygrind.parking.VehicleFactoryHiddenTest': 'factory-method',
    'dailygrind.parking.VehicleFactoryDesignTest': 'factory-method',
  },
  diagram: {
    classes: [
      {
        id: 'factory',
        name: 'VehicleFactory',
        kind: 'class',
        x: 2,
        y: 14,
        fields: [],
        methods: [
          { visibility: '-', name: 'VehicleFactory', params: '', returns: '' },
          { visibility: '+', name: 'create', params: 'type: String, plate: String', returns: 'Vehicle', isStatic: true },
        ],
      },
      {
        id: 'vehicle',
        name: 'Vehicle',
        kind: 'interface',
        x: 60,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'plate', params: '', returns: 'String', isAbstract: true },
          { visibility: '+', name: 'spotSize', params: '', returns: 'SpotSize', isAbstract: true },
        ],
      },
      { id: 'motorcycle', name: 'Motorcycle', kind: 'record', x: 50, y: 24, fields: [], methods: [] },
      { id: 'car', name: 'Car', kind: 'record', x: 68, y: 24, fields: [], methods: [] },
      { id: 'van', name: 'Van', kind: 'record', x: 82, y: 24, fields: [], methods: [] },
      {
        id: 'gate',
        name: 'EntryGate',
        kind: 'class',
        x: 2,
        y: 1,
        fields: [],
        methods: [{ visibility: '+', name: 'admit', params: 'type: String, plate: String', returns: 'String' }],
      },
    ],
    relations: [
      { id: 'r-motorcycle', from: 'motorcycle', to: 'vehicle', kind: 'realization' },
      { id: 'r-car', from: 'car', to: 'vehicle', kind: 'realization' },
      { id: 'r-van', from: 'van', to: 'vehicle', kind: 'realization' },
      { id: 'gate-factory', from: 'gate', to: 'factory', kind: 'dependency', label: 'create()' },
      { id: 'factory-vehicle', from: 'factory', to: 'vehicle', kind: 'dependency', label: 'builds' },
    ],
  },
};

export default factoryMethodVehicleFactoryExercise;
