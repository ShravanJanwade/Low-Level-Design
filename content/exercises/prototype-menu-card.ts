import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('prototype-menu-card');

export const prototypeMenuCardExercise: Exercise = {
  id: 'prototype-menu-card',
  kind: 'kata',
  title: 'Deep-copy a menu card with nested lists',
  minutes: 15,
  openFirst: 'dailygrind/menu/MenuCard.java',
  lessonId: 'prototype',
  brief: `Each season, Daily Grind starts its new menu card from a copy of the old one: \`new MenuCard(winter)\`, then a new title, a few new prices and an extra item. A \`MenuCard\` holds a list of \`MenuSection\` objects, and each section holds its own list of \`MenuItem\` objects, whose prices can change.

Press Run: the spring changes show up on the winter card, because \`MenuCard\`'s copy constructor copies the list but shares the sections inside it. Make every copy deep:

- \`MenuCard(MenuCard original)\`: the same title, and a new list holding a copy of every section;
- \`MenuSection(MenuSection original)\`: the same name, and a new list holding a copy of every item;
- \`MenuItem(MenuItem original)\`: the same name and price.

After a copy, no change to either card, section or item may show up in the other. Strings can be shared, since they never change. Use copy constructors, not \`Cloneable\`.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.menu.Main',
  hints: [
    'Start at the bottom. `MenuItem` has a name, which never changes, and a price, which does: `this(original.name, original.priceCents);` makes a new item with both.',
    'In `MenuSection`, call `this(original.name)` to get a new, empty item list, then loop over `original.items` and add `new MenuItem(item)` for each one. Adding `item` itself would share it.',
    'Fix `MenuCard` the same way: `sections.addAll(original.sections)` puts the very same section objects in the new list. Loop instead and add `new MenuSection(section)`, which in turn copies every item.',
  ],
  solutionNotes: `Each class copies only what it owns and asks its parts to copy themselves: \`MenuCard\` copies its list of sections by calling the \`MenuSection\` copy constructor, which copies its items by calling the \`MenuItem\` copy constructor. Every mutable object in the copy is new, so changing a price, adding an item, renaming a section or adding a section touches one card only.

The names and titles are \`String\` values, which never change, so sharing them is safe and copying them would gain nothing. The starter's \`sections.addAll(original.sections)\` was a shallow copy: a new list, the same sections. Copy constructors keep the copying inside each class, so a new mutable field is copied in one place, and they avoid \`clone()\`, which would copy shallowly unless every class overrode it by hand.`,
  testLessons: {
    'dailygrind.menu.MenuCardCopyTest': 'prototype',
    'dailygrind.menu.MenuCardCopyHiddenTest': 'prototype',
    'dailygrind.menu.CopyDesignTest': 'prototype',
  },
  diagram: {
    classes: [
      {
        id: 'card',
        name: 'MenuCard',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'title', type: 'String' },
          { visibility: '-', name: 'sections', type: 'List<MenuSection>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'MenuCard', params: 'original: MenuCard', returns: '' },
          { visibility: '+', name: 'section', params: 'name: String', returns: 'MenuSection' },
        ],
      },
      {
        id: 'section',
        name: 'MenuSection',
        kind: 'class',
        x: 2,
        y: 28,
        fields: [
          { visibility: '-', name: 'name', type: 'String' },
          { visibility: '-', name: 'items', type: 'List<MenuItem>', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'MenuSection', params: 'original: MenuSection', returns: '' },
          { visibility: '+', name: 'item', params: 'name: String', returns: 'MenuItem' },
        ],
      },
      {
        id: 'item',
        name: 'MenuItem',
        kind: 'class',
        x: 2,
        y: 54,
        fields: [
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'priceCents', type: 'long' },
        ],
        methods: [
          { visibility: '+', name: 'MenuItem', params: 'original: MenuItem', returns: '' },
          { visibility: '+', name: 'setPriceCents', params: 'priceCents: long', returns: 'void' },
        ],
      },
    ],
    relations: [
      { id: 'r-sections', from: 'card', to: 'section', kind: 'composition', label: 'sections', toMultiplicity: '*' },
      { id: 'r-items', from: 'section', to: 'item', kind: 'composition', label: 'items', toMultiplicity: '*' },
    ],
  },
};

export default prototypeMenuCardExercise;
