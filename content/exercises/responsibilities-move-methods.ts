import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('responsibilities-move-methods');

export const responsibilitiesMoveMethodsExercise: Exercise = {
  id: 'responsibilities-move-methods',
  kind: 'refactor',
  title: 'Move the stamp card rules to the stamp card',
  minutes: 12,
  openFirst: 'dailygrind/rewards/RewardsDesk.java',
  lessonId: 'responsibilities',
  brief: `Daily Grind's \`RewardsDesk\` handles the till's loyalty requests, and it also does all of the stamp card's math: it reads \`getStamps()\`, computes, and writes the result back with \`setStamps(...)\`. \`StampCard\` is just a bag of data.

Move each rule to the class that owns the stamps:

- give \`StampCard\` the methods \`addStamps(int drinks)\`, \`boolean freeDrinkDue()\`, \`int stampsUntilFreeDrink()\` and \`redeemFreeDrink()\`, and move the ten-stamp rule in with them;
- remove \`setStamps\`, so no other class can change the stamps directly;
- leave \`RewardsDesk\` as a thin controller: each of its methods finds the card and tells it what to do, without calling a getter or setter on it.

Keep the desk's public methods exactly as they are. The behavior tests use only those, so they pass now and must keep passing.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.rewards.Main',
  hints: [
    'Look at each `RewardsDesk` method and ask whose data it uses. Every one of them uses only the card’s stamps, so every one belongs on `StampCard`.',
    'Move `STAMPS_PER_FREE_DRINK` into `StampCard`, then add the four methods there: `addStamps` adds to `stamps`, `freeDrinkDue` compares with the constant, and `redeemFreeDrink` throws `IllegalStateException` when too few stamps are left.',
    'Make each desk method one line, such as `card(memberId).redeemFreeDrink();`. For `stampsOf`, add a plain query such as `int stamps()` on the card, then delete `getStamps` and `setStamps`.',
  ],
  solutionNotes: `Every rule about stamps now lives on \`StampCard\`, the information expert: it holds the stamps, so it adds them, checks for a free drink, counts down to the next one, and refuses to redeem too early. Without a setter, no other class can push the stamps into an impossible state.

\`RewardsDesk\` became a controller: it receives each request, finds the right card, and delegates. It still creates the cards in \`join\`, because it records them, which fits the creator guideline. The design checks confirm the new methods on the card, the missing setter, and a desk that calls no getter or setter on the card.`,
  testLessons: {
    'dailygrind.rewards.RewardsDeskTest': 'responsibilities',
    'dailygrind.rewards.RewardsDeskHiddenTest': 'responsibilities',
    'dailygrind.rewards.ResponsibilityDesignTest': 'responsibilities',
  },
  diagram: {
    classes: [
      {
        id: 'desk',
        name: 'RewardsDesk',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'cards', type: 'Map<String, StampCard>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'join', params: 'memberId: String', returns: 'void' },
          { visibility: '+', name: 'stamp', params: 'memberId: String, drinks: int', returns: 'void' },
          { visibility: '+', name: 'freeDrinkDue', params: 'memberId: String', returns: 'boolean' },
          { visibility: '+', name: 'redeem', params: 'memberId: String', returns: 'void' },
        ],
      },
      {
        id: 'card',
        name: 'StampCard',
        kind: 'class',
        x: 2,
        y: 30,
        fields: [
          { visibility: '-', name: 'memberId', type: 'String', isFinal: true },
          { visibility: '-', name: 'stamps', type: 'int' },
        ],
        methods: [
          { visibility: '+', name: 'addStamps', params: 'drinks: int', returns: 'void' },
          { visibility: '+', name: 'freeDrinkDue', params: '', returns: 'boolean' },
          { visibility: '+', name: 'stampsUntilFreeDrink', params: '', returns: 'int' },
          { visibility: '+', name: 'redeemFreeDrink', params: '', returns: 'void' },
        ],
      },
    ],
    relations: [{ id: 'cards', from: 'desk', to: 'card', kind: 'association', navigable: true, toMultiplicity: '*', label: 'cards' }],
  },
};

export default responsibilitiesMoveMethodsExercise;
