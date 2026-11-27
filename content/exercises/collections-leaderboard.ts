import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('collections-leaderboard');

export const collectionsLeaderboardExercise: Exercise = {
  id: 'collections-leaderboard',
  kind: 'kata',
  title: 'Build the loyalty leaderboard',
  minutes: 15,
  openFirst: 'dailygrind/loyalty/Leaderboard.java',
  lessonId: 'collections',
  brief: `Daily Grind runs a monthly loyalty contest. \`Leaderboard\` already adds up each customer's points; finish the two methods the screen by the till needs:

- \`top(count)\` returns up to \`count\` customer names, most points first. Break ties by name, alphabetically. A negative count throws \`IllegalArgumentException\`, and asking for more customers than exist returns them all.
- \`removeBelow(minimum)\` is the month-end clean-up: it drops every customer with fewer than \`minimum\` points.

Rank with a \`PriorityQueue\` or a \`TreeMap\` (a design check looks for one), and make sure calling \`top\` never changes the board.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.loyalty.Main',
  hints: [
    'Ranking needs an order: most points first, then the name. Write that order as a `Comparator` before anything else.',
    'In `top`, build a fresh `PriorityQueue` with your comparator on every call, add one entry per customer, then `poll()` up to `count` times. Polling, not iterating, gives you priority order.',
    'For `removeBelow`, a for-each loop that calls `points.remove(...)` throws `ConcurrentModificationException`. Use `points.values().removeIf(total -> total < minimum)` instead.',
  ],
  solutionNotes: `\`top\` builds a new \`PriorityQueue\` each time, ordered by a comparator that puts more points first and breaks ties by name, then polls up to \`count\` entries. Because the queue is a local variable, polling it empties only that copy, so the board itself never changes. Each \`offer\` and \`poll\` is O(log n), so ranking n customers costs O(n log n).

\`removeBelow\` uses \`removeIf\` on the map's values view, which removes the matching entries safely. A hand-written loop that calls \`remove\` on the map it is iterating would throw \`ConcurrentModificationException\` on its next step.`,
  testLessons: {
    'dailygrind.loyalty.LeaderboardTest': 'collections',
    'dailygrind.loyalty.LeaderboardHiddenTest': 'collections',
    'dailygrind.loyalty.LeaderboardDesignTest': 'collections',
  },
  diagram: {
    classes: [
      {
        id: 'board',
        name: 'Leaderboard',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'points', type: 'Map<String, Integer>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'addPoints', params: 'customer: String, earned: int', returns: 'void' },
          { visibility: '+', name: 'pointsOf', params: 'customer: String', returns: 'int' },
          { visibility: '+', name: 'top', params: 'count: int', returns: 'List<String>' },
          { visibility: '+', name: 'removeBelow', params: 'minimum: int', returns: 'void' },
        ],
      },
    ],
    relations: [],
  },
};

export default collectionsLeaderboardExercise;
