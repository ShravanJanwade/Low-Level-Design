import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('program-to-interface-announcer');

export const programToInterfaceAnnouncerExercise: Exercise = {
  id: 'program-to-interface-announcer',
  kind: 'extend',
  title: 'Declare by role and plug in a second announcer',
  minutes: 15,
  openFirst: 'dailygrind/pickup/PickupCounter.java',
  lessonId: 'program-to-interface',
  brief: `Daily Grind's \`PickupCounter\` tells customers their drink is ready over a \`Loudspeaker\`, and its declarations name concrete classes: the field, the constructor parameter, and the \`ArrayList\` that \`history()\` returns. The new quiet room needs a screen instead of a speaker. Program to an interface:

- create an interface \`Announcer\` with \`void announce(String message)\`, and make \`Loudspeaker\` implement it;
- declare \`PickupCounter\`'s field and constructor parameter as \`Announcer\`, so the counter never mentions \`Loudspeaker\`, and reject \`null\`;
- declare the history field as a \`List<String>\`, and make \`history()\` return a \`List<String>\` that callers cannot change, such as \`List.copyOf(history)\`;
- add \`DisplayBoard\`, which implements \`Announcer\` and has a public no-argument constructor; its \`List<String> showing()\` returns the three most recent messages, oldest first;
- in \`Main\`, give the main room a \`Loudspeaker\` and the quiet room a \`DisplayBoard\`.

Use **Add interface** and **Add class** in the file tree to create the files.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.pickup.Main',
  hints: [
    'Write `public interface Announcer { void announce(String message); }`, then add `implements Announcer` to `Loudspeaker`. Its `announce` method already has the right signature, so add `@Override` and you are done there.',
    'In `PickupCounter`, change `Loudspeaker` to `Announcer` in the field and the constructor, checked with `Objects.requireNonNull`. Declare `history` as `List<String>`, keeping `new ArrayList<>()` on the right, and return `List.copyOf(history)` from a method declared to return `List<String>`.',
    'For `DisplayBoard`, keep the lines in a `Deque<String>` backed by an `ArrayDeque`: `addLast` each message, and `removeFirst` when there are more than three. `showing()` returns `List.copyOf(lines)`, which keeps the oldest first.',
  ],
  solutionNotes: `\`PickupCounter\` now asks for the role it needs, an \`Announcer\`, and knows nothing about speakers or screens. The concrete classes are named in one place, \`Main\`, where each room's object is created, so the quiet room's screen plugged in as a new class without touching the counter. The hidden tests went further and plugged in an announcer that exists only at run time, built from your interface.

The same habit applies to collections. \`history()\` now promises a \`List\`, so it can hand back a read-only copy, and \`DisplayBoard\` keeps its lines in a \`Deque\` without any caller knowing that it is an \`ArrayDeque\`.`,
  testLessons: {
    'dailygrind.pickup.PickupCounterTest': 'program-to-interface',
    'dailygrind.pickup.PickupCounterHiddenTest': 'program-to-interface',
    'dailygrind.pickup.RoleDesignTest': 'program-to-interface',
  },
  diagram: {
    classes: [
      {
        id: 'counter',
        name: 'PickupCounter',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'announcer', type: 'Announcer', isFinal: true },
          { visibility: '-', name: 'history', type: 'List<String>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'orderReady', params: 'customer: String, drink: String', returns: 'void' },
          { visibility: '+', name: 'history', params: '', returns: 'List<String>' },
        ],
      },
      {
        id: 'role',
        name: 'Announcer',
        kind: 'interface',
        x: 60,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'announce', params: 'message: String', returns: 'void', isAbstract: true }],
      },
      {
        id: 'speaker',
        name: 'Loudspeaker',
        kind: 'class',
        x: 34,
        y: 24,
        fields: [],
        methods: [
          { visibility: '+', name: 'announce', params: 'message: String', returns: 'void' },
          { visibility: '+', name: 'played', params: '', returns: 'List<String>' },
        ],
      },
      {
        id: 'board',
        name: 'DisplayBoard',
        kind: 'class',
        x: 74,
        y: 24,
        fields: [{ visibility: '-', name: 'lines', type: 'Deque<String>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'announce', params: 'message: String', returns: 'void' },
          { visibility: '+', name: 'showing', params: '', returns: 'List<String>' },
        ],
      },
    ],
    relations: [
      { id: 'counter-role', from: 'counter', to: 'role', kind: 'association', navigable: true, label: 'announcer', toMultiplicity: '1' },
      { id: 'speaker-role', from: 'speaker', to: 'role', kind: 'realization' },
      { id: 'board-role', from: 'board', to: 'role', kind: 'realization' },
    ],
  },
};

export default programToInterfaceAnnouncerExercise;
