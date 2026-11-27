import type { Exercise, UmlDiagram } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('uml-class-diagrams-implement');

/** The rewards design. The starter code ignores its symbols; the learner makes the code match. */
export const rewardsDiagram: UmlDiagram = {
  classes: [
    {
      id: 'catalog',
      name: 'RewardCatalog',
      kind: 'class',
      typeParams: 'T extends Reward',
      x: 2,
      y: 2,
      fields: [
        { visibility: '+', name: 'MAX_REWARDS', type: 'int', isStatic: true, isFinal: true },
        { visibility: '-', name: 'rewards', type: 'List<T>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'withHouseRewards', params: '', returns: 'RewardCatalog<DrinkReward>', isStatic: true },
        { visibility: '+', name: 'add', params: 'reward: T', returns: 'void' },
        { visibility: '+', name: 'cheapest', params: '', returns: 'Optional<T>' },
        { visibility: '~', name: 'size', params: '', returns: 'int' },
      ],
    },
    {
      id: 'reward',
      name: 'Reward',
      kind: 'interface',
      x: 76,
      y: 2,
      fields: [],
      methods: [
        { visibility: '+', name: 'costInStamps', params: '', returns: 'int', isAbstract: true },
        { visibility: '+', name: 'describe', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'drinkReward',
      name: 'DrinkReward',
      kind: 'abstract',
      x: 68,
      y: 24,
      fields: [{ visibility: '#', name: 'drinkName', type: 'String', isFinal: true }],
      methods: [
        { visibility: '#', name: 'DrinkReward', params: 'drinkName: String', returns: '' },
        { visibility: '+', name: 'describe', params: '', returns: 'String' },
        { visibility: '#', name: 'kind', params: '', returns: 'String', isAbstract: true },
      ],
    },
    {
      id: 'freeDrink',
      name: 'FreeDrink',
      kind: 'class',
      x: 44,
      y: 52,
      fields: [{ visibility: '-', name: 'COST_IN_STAMPS', type: 'int', isStatic: true, isFinal: true }],
      methods: [
        { visibility: '+', name: 'FreeDrink', params: 'drinkName: String', returns: '' },
        { visibility: '+', name: 'costInStamps', params: '', returns: 'int' },
        { visibility: '#', name: 'kind', params: '', returns: 'String' },
      ],
    },
    {
      id: 'sizeUpgrade',
      name: 'SizeUpgrade',
      kind: 'class',
      x: 92,
      y: 52,
      fields: [{ visibility: '-', name: 'COST_IN_STAMPS', type: 'int', isStatic: true, isFinal: true }],
      methods: [
        { visibility: '+', name: 'SizeUpgrade', params: 'drinkName: String', returns: '' },
        { visibility: '+', name: 'costInStamps', params: '', returns: 'int' },
        { visibility: '#', name: 'kind', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [
    { id: 'r-rewards', from: 'catalog', to: 'reward', kind: 'association', navigable: true, toMultiplicity: '*', label: 'rewards' },
    { id: 'r-realizes', from: 'drinkReward', to: 'reward', kind: 'realization' },
    { id: 'r-free', from: 'freeDrink', to: 'drinkReward', kind: 'inheritance' },
    { id: 'r-upsize', from: 'sizeUpgrade', to: 'drinkReward', kind: 'inheritance' },
  ],
};

export const umlClassDiagramsImplementExercise: Exercise = {
  id: 'uml-class-diagrams-implement',
  kind: 'kata',
  title: 'Make the code match the class diagram',
  minutes: 15,
  openFirst: 'dailygrind/rewards/DrinkReward.java',
  lessonId: 'uml-class-diagrams',
  brief: `A teammate typed Daily Grind's loyalty rewards from the class diagram in the UML panel, but ignored every symbol except the names. The code compiles, yet a reviewer found it does not match the design. Read the diagram symbol by symbol and fix the code:

- \`«interface»\` means an interface, not an abstract class.
- An *italic* name means abstract: \`DrinkReward\` and its \`kind()\` method.
- \`#\` means protected, \`-\` private, \`~\` package-private (no modifier), \`+\` public.
- An underlined member is static: \`MAX_REWARDS\` and \`withHouseRewards()\`.
- \`RewardCatalog<T extends Reward>\` is generic, holding a \`List<T>\`.

Then implement the two methods that still throw: \`describe()\` returns text such as \`Free latte (10 stamps)\`, and \`cheapest()\` returns the reward with the fewest stamps.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.rewards.Main',
  hints: [
    'Work through the diagram one class at a time, top compartment first: stereotype and italics, then each field, then each method. Every symbol maps to exactly one Java keyword.',
    '`Reward` becomes `public interface Reward`, so `DrinkReward` changes `extends` to `implements`. Make `DrinkReward` abstract, delete its `costInStamps()` stub, make `kind()` `protected abstract`, and make `drinkName` and the constructor protected.',
    'In `RewardCatalog`, declare `<T extends Reward>`, a `private final List<T> rewards`, `public static final int MAX_REWARDS = 20`, a static `withHouseRewards()`, and `int size()` with no modifier. `cheapest()` can be `rewards.stream().min(Comparator.comparingInt(Reward::costInStamps))`.',
  ],
  solutionNotes: `Each symbol on the diagram became one keyword. \`«interface»\` made \`Reward\` an interface; italics made \`DrinkReward\` and \`kind()\` abstract, so the compiler now forces every subclass to name itself. \`#\` became protected for \`drinkName\` and the constructor, which subclasses need and outside code does not.

In \`RewardCatalog\`, the underlines became \`static\`: one \`MAX_REWARDS\` for the class, and a factory you call as \`RewardCatalog.withHouseRewards()\`. The type parameter \`<T extends Reward>\` lets a catalog hold only drink rewards, for example, while \`cheapest()\` still returns the right type. The design checks read every one of these modifiers with reflection, the same way you read the diagram.`,
  testLessons: {
    'dailygrind.rewards.RewardsTest': 'uml-class-diagrams',
    'dailygrind.rewards.RewardsHiddenTest': 'uml-class-diagrams',
    'dailygrind.rewards.RewardsDesignTest': 'uml-class-diagrams',
  },
  diagram: rewardsDiagram,
};

export default umlClassDiagramsImplementExercise;
