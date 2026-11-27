import type { Exercise, UmlDiagram } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('multiplicity-which-side');

/** The public methods the learner must keep. The fields, and so the arrows, are the learner's decision. */
const stationsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'order',
      name: 'Order',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'Order', params: 'drink: Drink', returns: '' },
        { visibility: '+', name: 'Order', params: 'drink: Drink, table: Table', returns: '' },
        { visibility: '+', name: 'table', params: '', returns: 'Optional<Table>' },
        { visibility: '+', name: 'ticket', params: '', returns: 'String' },
      ],
    },
    {
      id: 'drink',
      name: 'Drink',
      kind: 'record',
      x: 56,
      y: 2,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'name', params: '', returns: 'String' }],
    },
    {
      id: 'table',
      name: 'Table',
      kind: 'class',
      x: 56,
      y: 20,
      fields: [{ visibility: '-', name: 'number', type: 'int', isFinal: true }],
      methods: [{ visibility: '+', name: 'number', params: '', returns: 'int' }],
    },
    {
      id: 'station',
      name: 'Station',
      kind: 'class',
      x: 2,
      y: 32,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [
        { visibility: '+', name: 'assign', params: 'barista: Barista', returns: 'void' },
        { visibility: '+', name: 'release', params: '', returns: 'void' },
        { visibility: '+', name: 'barista', params: '', returns: 'Optional<Barista>' },
      ],
    },
    {
      id: 'barista',
      name: 'Barista',
      kind: 'class',
      x: 56,
      y: 40,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'station', params: '', returns: 'Optional<Station>' }],
    },
  ],
  relations: [],
};

export const multiplicityWhichSideExercise: Exercise = {
  id: 'multiplicity-which-side',
  kind: 'kata',
  title: 'Decide which side holds each reference',
  minutes: 15,
  openFirst: 'dailygrind/stations/Order.java',
  lessonId: 'multiplicity',
  brief: `Four screens at Daily Grind each travel from one object to another:

- The kitchen screen shows the drink for each \`Order\`. Nobody asks a drink for its orders.
- The ticket printer shows the table of a dine-in order; takeaway orders have none. Nobody asks a table for its orders.
- The rota shows which \`Barista\` works at each \`Station\`.
- The barista app shows each barista's station.

Decide which class holds each reference, add those fields, and implement the methods that throw. The UML panel shows the public methods to keep; the fields are your decision.

A barista works at zero or one station, and a station has zero or one barista. Moving a barista must free their old station, and giving a station a new barista must free the previous one. Keep that two-way link consistent with one owning side. Tickets read \`Latte for table 4\` or \`Latte to take away\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.stations.Main',
  hints: [
    'List the directions the screens travel: order to drink, order to table, station to barista, and barista to station. Only the last pair goes both ways.',
    '`Order` gets a `Drink` field and a `Table` field that is null for takeaway; `table()` returns `Optional.ofNullable(table)`. `Drink` and `Table` get nothing. `Station` and `Barista` each get a field for the other.',
    'Let `Station` own the link. In `assign`, release this station, release the barista\'s old station, then set both ends through a package-private `Barista.linkTo(Station)` that only `Station` calls. `release` clears both ends.',
  ],
  solutionNotes: `The screens decided the directions. An order travels to its drink and its table, so only \`Order\` holds references, and the table field may be null because takeaway is normal; the getter turns that into an \`Optional\`. \`Drink\` and \`Table\` stay free of orders, so nothing has to be updated when an order is created or thrown away.

\`Station\` and \`Barista\` travel both ways, so both hold a field, and \`Station\` is the owning side: \`assign\` and \`release\` are the only code that changes either end. \`Barista.linkTo\` is package-private, which is what the last design check looks for: no outside code can set one end without the other.`,
  testLessons: {
    'dailygrind.stations.StationsTest': 'multiplicity',
    'dailygrind.stations.StationsHiddenTest': 'multiplicity',
    'dailygrind.stations.StationsDesignTest': 'multiplicity',
  },
  diagram: stationsDiagram,
};

export default multiplicityWhichSideExercise;
