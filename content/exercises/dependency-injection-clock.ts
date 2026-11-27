import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('dependency-injection-clock');

export const dependencyInjectionClockExercise: Exercise = {
  id: 'dependency-injection-clock',
  kind: 'refactor',
  title: 'Inject a clock and a repository to make a service testable',
  minutes: 15,
  openFirst: 'dailygrind/loyalty/StampService.java',
  lessonId: 'dependency-injection',
  brief: `Daily Grind's \`StampService\` gives a free drink for five loyalty stamps earned in the last 30 days. It builds its own \`SqlStampRepository\` and calls \`Instant.now()\` itself, so nobody can test the 30-day rule without waiting a month. Make it testable with dependency injection:

- give \`StampService\` one public constructor that takes a \`StampRepository\` and a \`java.time.Clock\`, rejects \`null\` with \`Objects.requireNonNull\`, and keeps both in \`private final\` fields;
- read the time only from the injected clock, for example with \`clock.instant()\`, never with \`Instant.now()\`;
- remove \`new SqlStampRepository(...)\` from the service;
- make \`Main\` the composition root: create the repository and \`Clock.systemUTC()\` there, and pass them in.

Keep \`Stamp\`, \`StampRepository\` and \`SqlStampRepository\` as they are. The tests hand the service a fixed clock and a fake repository, so they can put stamps 31 days in the past.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  unchangedFiles: bundle.meta.unchangedFiles,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.loyalty.Main',
  hints: [
    'Replace the field initializer with a constructor: `public StampService(StampRepository repository, Clock clock)`. Set both fields there, each checked with `Objects.requireNonNull`, and make them `private final`.',
    '`clock.instant()` returns the current moment by that clock. Use it in `addStamp`, and for the cut-off in `liveStamps`: `clock.instant().minus(STAMP_LIFETIME)`.',
    'In `Main`, write `new StampService(new SqlStampRepository("jdbc:mysql://grind-db/loyalty"), Clock.systemUTC())`. Then run the design checks: `StampService` should mention neither `SqlStampRepository` nor anything that reads the system clock.',
  ],
  solutionNotes: `\`StampService\` no longer decides where stamps are stored or what time it is: both arrive through its constructor. The constructor is now an honest list of what the service needs, and the fields are final, so the service is complete the moment it exists.

That is what made the tests possible. They hand in \`Clock.fixed(...)\` to freeze time at a known moment, and a fake repository holding stamps from 31 days ago, so the 30-day rule is checked in milliseconds; one hidden test even moves time forward with \`Clock.offset\`. \`Main\`, the composition root, is now the only place that picks the real database and \`Clock.systemUTC()\`.`,
  testLessons: {
    'dailygrind.loyalty.StampServiceTest': 'dependency-injection',
    'dailygrind.loyalty.StampServiceHiddenTest': 'dependency-injection',
    'dailygrind.loyalty.InjectionDesignTest': 'dependency-injection',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'StampService',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'repository', type: 'StampRepository', isFinal: true },
          { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'StampService', params: 'repository: StampRepository, clock: Clock', returns: '' },
          { visibility: '+', name: 'addStamp', params: 'customer: String', returns: 'void' },
          { visibility: '+', name: 'liveStamps', params: 'customer: String', returns: 'int' },
          { visibility: '+', name: 'freeDrinkDue', params: 'customer: String', returns: 'boolean' },
        ],
      },
      {
        id: 'clock',
        name: 'Clock',
        kind: 'abstract',
        x: 70,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'instant', params: '', returns: 'Instant', isAbstract: true },
          { visibility: '+', name: 'getZone', params: '', returns: 'ZoneId', isAbstract: true },
        ],
      },
      {
        id: 'repository',
        name: 'StampRepository',
        kind: 'interface',
        x: 2,
        y: 30,
        fields: [],
        methods: [
          { visibility: '+', name: 'save', params: 'stamp: Stamp', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'findByCustomer', params: 'customer: String', returns: 'List<Stamp>', isAbstract: true },
        ],
      },
      {
        id: 'sql',
        name: 'SqlStampRepository',
        kind: 'class',
        x: 2,
        y: 48,
        fields: [{ visibility: '-', name: 'url', type: 'String', isFinal: true }],
        methods: [
          { visibility: '+', name: 'save', params: 'stamp: Stamp', returns: 'void' },
          { visibility: '+', name: 'findByCustomer', params: 'customer: String', returns: 'List<Stamp>' },
        ],
      },
      {
        id: 'main',
        name: 'Main',
        kind: 'class',
        x: 70,
        y: 30,
        fields: [],
        methods: [{ visibility: '+', name: 'main', params: 'args: String[]', returns: 'void', isStatic: true }],
      },
    ],
    relations: [
      { id: 'service-repository', from: 'service', to: 'repository', kind: 'association', navigable: true, label: 'repository', toMultiplicity: '1' },
      { id: 'service-clock', from: 'service', to: 'clock', kind: 'association', navigable: true, label: 'clock', toMultiplicity: '1' },
      { id: 'sql-realizes', from: 'sql', to: 'repository', kind: 'realization' },
      { id: 'main-service', from: 'main', to: 'service', kind: 'dependency', label: 'creates' },
      { id: 'main-sql', from: 'main', to: 'sql', kind: 'dependency', label: 'creates' },
    ],
  },
};

export default dependencyInjectionClockExercise;
