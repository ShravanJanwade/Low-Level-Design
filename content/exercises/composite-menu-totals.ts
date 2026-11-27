import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('composite-menu-totals');

export const compositeMenuTotalsExercise: Exercise = {
  id: 'composite-menu-totals',
  kind: 'kata',
  title: 'Build a menu of categories that adds itself up',
  minutes: 15,
  openFirst: 'dailygrind/menu/MenuEntry.java',
  lessonId: 'composite',
  brief: `Daily Grind's menu is a tree: the menu holds categories such as Drinks and Pastries, and a category holds items and smaller categories. \`MenuEntry\` already says what every entry must answer. Create two classes in the \`dailygrind.menu\` package that implement it:

- \`MenuItem\`, with a public constructor \`(String name, long priceCents)\`: it counts as one item, its total is its price, and its outline is one line such as \`Latte 450\`. Reject a negative price with \`IllegalArgumentException\`.
- \`MenuCategory\`, with a public constructor \`(String name, List<MenuEntry> entries)\`: its item count and total add up its entries, and its outline is its name followed by every entry's outline, indented by two more spaces. Keep your own copy of the list, and reject a missing name or list with \`NullPointerException\`.

Categories must nest to any depth, and \`MenuCategory\` must never check which kind of entry it holds. Then build the menu in \`Main\`. Don't edit \`MenuEntry\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.menu.Main',
  hints: [
    '`MenuItem` is a leaf, so a record fits: `public record MenuItem(String name, long priceCents) implements MenuEntry`, with a compact constructor for the checks. `itemCount()` returns 1, `totalCents()` returns the price, and `outline()` returns `List.of(name + " " + priceCents)`.',
    '`MenuCategory` keeps `private final List<MenuEntry> entries = List.copyOf(...)`. Both totals are a loop that asks each entry the same question and adds up the answers, with no `instanceof` anywhere.',
    'For the outline, start a new `ArrayList` with the category name, then for each entry add every line of `entry.outline()` with two spaces in front. Nested categories indent their own lines first, so the indentation grows by itself at each level.',
  ],
  solutionNotes: `\`MenuItem\` and \`MenuCategory\` answer the same three questions, so a category can hold either one, and a category inside a category needs no special code. Each total is a loop that asks every entry and adds up the answers: an item answers straight away, and a category runs the same loop one level down. That is the recursion, and it reaches any depth without a single \`instanceof\`.

The outline shows the same idea with text: a category prints its name, then indents whatever its entries print, so a sub-category's lines are indented once by itself and again by its parent. \`List.copyOf\` makes each category immutable, so a list the caller changes later cannot alter the menu, and a category can never end up inside itself.`,
  testLessons: {
    'dailygrind.menu.MenuTest': 'composite',
    'dailygrind.menu.MenuHiddenTest': 'composite',
    'dailygrind.menu.MenuDesignTest': 'composite',
  },
  diagram: {
    classes: [
      {
        id: 'entry',
        name: 'MenuEntry',
        kind: 'interface',
        x: 28,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true },
          { visibility: '+', name: 'itemCount', params: '', returns: 'int', isAbstract: true },
          { visibility: '+', name: 'totalCents', params: '', returns: 'long', isAbstract: true },
          { visibility: '+', name: 'outline', params: '', returns: 'List<String>', isAbstract: true },
        ],
      },
      { id: 'item', name: 'MenuItem', kind: 'record', x: 2, y: 2, fields: [], methods: [] },
      {
        id: 'category',
        name: 'MenuCategory',
        kind: 'class',
        x: 48,
        y: 28,
        fields: [{ visibility: '-', name: 'entries', type: 'List<MenuEntry>', isFinal: true }],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-item', from: 'item', to: 'entry', kind: 'realization' },
      { id: 'r-category', from: 'category', to: 'entry', kind: 'realization' },
      { id: 'holds', from: 'category', to: 'entry', kind: 'aggregation', label: 'entries', toMultiplicity: '*', fromSide: 'top', toSide: 'right' },
    ],
  },
};

export default compositeMenuTotalsExercise;
