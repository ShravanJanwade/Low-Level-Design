import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('visitor-price-allergens');

export const visitorPriceAllergensExercise: Exercise = {
  id: 'visitor-price-allergens',
  kind: 'extend',
  title: 'Two visitors over the menu tree',
  minutes: 15,
  openFirst: 'dailygrind/menu/PriceTotal.java',
  lessonId: 'visitor',
  brief: `Daily Grind's menu is a tree of \`MenuSection\`s and \`MenuItem\`s, and each item lists its allergens. The menu classes already accept any \`MenuVisitor<R>\`, and \`ItemCounter\` shows a finished visitor. Add two operations without touching the menu classes:

- \`PriceTotal\` (a \`MenuVisitor<Long>\`): an item answers its own price in cents, and a section answers the sum of its children's answers, however deeply they nest;
- \`AllergenReport\` (a \`MenuVisitor<Set<Allergen>>\`): an item answers a new set of its allergens, and a section merges its children's sets, so each allergen appears once, in the order the \`Allergen\` enum declares them.

\`MenuComponent\`, \`MenuItem\`, \`MenuSection\` and \`MenuVisitor\` must stay exactly as they are. The design checks reject \`instanceof\` in your visitors and any mutable field.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  unchangedFiles: bundle.meta.unchangedFiles,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.menu.Main',
  hints: [
    'Copy the shape of `ItemCounter`. Each visitor has two methods: `visit(MenuItem)` answers for one item, and `visit(MenuSection)` loops over `section.children()` and calls `child.accept(this)` on each one, so every child picks its own visit method.',
    'In `PriceTotal`, `visit(MenuItem)` returns `item.priceCents()`. `visit(MenuSection)` starts a `long total = 0`, adds `child.accept(this)` for every child, and returns the total.',
    'In `AllergenReport`, build each answer in `EnumSet.noneOf(Allergen.class)`, which keeps the enum’s order and holds each constant once. For an item, `addAll(item.allergens())`; for a section, `addAll(child.accept(this))` for every child.',
  ],
  solutionNotes: `Each operation is one class with one method per element type, and neither one edits the menu: that is the point of Visitor. The section methods walk the children themselves and call \`child.accept(this)\`, so a nested section is handled by the same \`visit(MenuSection)\` one level down, and the answers combine on the way back up.

\`EnumSet\` is the natural set for enum constants. It iterates in declaration order, which is why the report always reads DAIRY, GLUTEN, NUTS, SOY whatever order the items listed them in, and it never holds a constant twice. Both visitors return their results instead of storing them in fields, so one visitor object can be reused, and shared between threads, without carrying state from one walk into the next.`,
  testLessons: {
    'dailygrind.menu.MenuVisitorsTest': 'visitor',
    'dailygrind.menu.MenuVisitorsHiddenTest': 'visitor',
    'dailygrind.menu.VisitorDesignTest': 'visitor',
  },
  diagram: {
    classes: [
      {
        id: 'component',
        name: 'MenuComponent',
        kind: 'interface',
        x: 2,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'accept', params: 'MenuVisitor<R>', returns: 'R', isAbstract: true }],
      },
      { id: 'item', name: 'MenuItem', kind: 'record', x: 2, y: 20, fields: [], methods: [] },
      { id: 'section', name: 'MenuSection', kind: 'record', x: 20, y: 20, fields: [], methods: [] },
      {
        id: 'visitor',
        name: 'MenuVisitor',
        kind: 'interface',
        typeParams: 'R',
        x: 50,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'visit', params: 'MenuItem', returns: 'R', isAbstract: true },
          { visibility: '+', name: 'visit', params: 'MenuSection', returns: 'R', isAbstract: true },
        ],
      },
      { id: 'counter', name: 'ItemCounter', kind: 'class', x: 40, y: 20, fields: [], methods: [] },
      { id: 'price', name: 'PriceTotal', kind: 'class', x: 58, y: 20, fields: [], methods: [] },
      { id: 'allergens', name: 'AllergenReport', kind: 'class', x: 76, y: 20, fields: [], methods: [] },
    ],
    relations: [
      { id: 'r-item', from: 'item', to: 'component', kind: 'realization' },
      { id: 'r-section', from: 'section', to: 'component', kind: 'realization' },
      { id: 'accepts', from: 'component', to: 'visitor', kind: 'dependency', label: 'accept(visitor)' },
      { id: 'r-counter', from: 'counter', to: 'visitor', kind: 'realization' },
      { id: 'r-price', from: 'price', to: 'visitor', kind: 'realization' },
      { id: 'r-allergens', from: 'allergens', to: 'visitor', kind: 'realization' },
    ],
  },
};

export default visitorPriceAllergensExercise;
