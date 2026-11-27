import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('layers-sort-waitlist');

export const layersSortWaitlistExercise: Exercise = {
  id: 'layers-sort-waitlist',
  kind: 'refactor',
  title: 'Sort the waitlist into layers',
  minutes: 15,
  openFirst: 'dailygrind/waitlist/WaitlistService.java',
  lessonId: 'layers',
  brief: `When the café is full, guests join a waitlist, and a table that comes free calls the first party in line that fits. The code works and the behavior tests pass, but all nine classes sit in one package, \`dailygrind.waitlist\`. Sort them into layers:

- \`model\`: \`WaitingParty\`
- \`repository\`: \`WaitlistRepository\` and \`InMemoryWaitlistRepository\`
- \`strategy\`: \`CallOrder\` and \`FirstFitCallOrder\`
- \`service\`: \`WaitlistService\`
- \`exception\`: \`NobodyFitsException\`
- \`Main\` and \`WaitlistApp\` stay in \`dailygrind.waitlist\`: together they are the driver.

Use **Rename** in the file tree to move a file into its package, for example \`dailygrind.waitlist.model\`. It rewrites that file's \`package\` line; the compiler then lists the other files that need an \`import\`. Every class and method is already public, so imports are all you add.

One class reaches up into a layer above it. Once the classes are sorted, an architecture check names it: fix it by moving the rule it borrows down into the model. Don't change what the code does. The behavior tests pass now and must keep passing.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.waitlist.Main',
  hints: [
    'Move `WaitingParty` first, since it depends on nothing, then `NobodyFitsException`, then the repository and strategy files, and `WaitlistService` last. Run the tests after each move: the compiler errors name every file that needs an import.',
    'After the move, the check "strategies and repositories never reach up into the service" fails on `FirstFitCallOrder`: it calls `WaitlistService.fits(...)`. Whether a party fits a table is a fact about the party, so it belongs in the model.',
    'Add `public boolean fits(int freeSeats) { return size <= freeSeats; }` to `WaitingParty`, call `party.fits(freeSeats)` in `FirstFitCallOrder`, and delete the static `fits` method from `WaitlistService`.',
  ],
  solutionNotes: `The behavior never changed: the same nine classes, the same methods, the same tests passing. What changed is where each class lives, and that every dependency now points toward the model. \`WaitingParty\` imports nothing from the app; the repository and the strategy import only the model; the service imports the model, the repository, the strategy and the exception; and only \`Main\` and \`WaitlistApp\` know the concrete classes.

The one arrow that pointed the wrong way was \`FirstFitCallOrder\` calling the static helper \`WaitlistService.fits\`. A strategy that calls the service makes the two layers depend on each other, so neither can change or be tested alone. Moving \`fits\` onto \`WaitingParty\` puts the rule next to the data it reads, and the strategy now asks the party. The ArchUnit checks read the compiled classes and would name the exact call if any class reached up again.`,
  testLessons: {
    'dailygrind.waitlist.WaitlistTest': 'layers',
    'dailygrind.waitlist.WaitlistHiddenTest': 'layers',
    'dailygrind.waitlist.LayerDesignTest': 'layers',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'WaitlistService',
        kind: 'class',
        x: 28,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'join', params: 'name: String, size: int', returns: 'WaitingParty' },
          { visibility: '+', name: 'callNext', params: 'freeSeats: int', returns: 'WaitingParty' },
          { visibility: '+', name: 'waiting', params: '', returns: 'int' },
        ],
      },
      {
        id: 'repo',
        name: 'WaitlistRepository',
        kind: 'interface',
        x: 2,
        y: 22,
        fields: [],
        methods: [
          { visibility: '+', name: 'nextTicket', params: '', returns: 'int', isAbstract: true },
          { visibility: '+', name: 'add', params: 'party: WaitingParty', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'inLine', params: '', returns: 'List<WaitingParty>', isAbstract: true },
          { visibility: '+', name: 'remove', params: 'ticket: int', returns: 'void', isAbstract: true },
        ],
      },
      {
        id: 'order',
        name: 'CallOrder',
        kind: 'interface',
        x: 60,
        y: 22,
        fields: [],
        methods: [{ visibility: '+', name: 'pick', params: 'line, freeSeats', returns: 'Optional<WaitingParty>', isAbstract: true }],
      },
      {
        id: 'party',
        name: 'WaitingParty',
        kind: 'record',
        x: 34,
        y: 44,
        fields: [
          { visibility: '-', name: 'ticket', type: 'int', isFinal: true },
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'size', type: 'int', isFinal: true },
        ],
        methods: [{ visibility: '+', name: 'fits', params: 'freeSeats: int', returns: 'boolean' }],
      },
    ],
    relations: [
      { id: 's-repo', from: 'service', to: 'repo', kind: 'association', navigable: true, label: 'line' },
      { id: 's-order', from: 'service', to: 'order', kind: 'association', navigable: true, label: 'callOrder' },
      { id: 'repo-party', from: 'repo', to: 'party', kind: 'dependency' },
      { id: 'order-party', from: 'order', to: 'party', kind: 'dependency' },
    ],
  },
};

export default layersSortWaitlistExercise;
