import type { MemValue, ObjectMemoryPreset, StandardLesson, UmlDiagram } from '../types';
import { countTouched, unitFile, unitFiles, unitOutput } from '../java';

const U = 'lessons/lesson-1-3-references-aliasing';

const ref = (to: string): MemValue => ({ kind: 'ref', to });
const list = (id: string, data: string, type = 'ArrayList') => ({ id, type, fields: [{ name: 'data', text: data }] });
const recipe = (id: string, name: string, to: string) => ({
  id,
  type: 'Recipe',
  fields: [
    { name: 'name', text: `"${name}"` },
    { name: 'ingredients', text: `→ ${to}` },
  ],
});

/** Step 1: two variables, one list. */
export const twoRemotesPreset: ObjectMemoryPreset = {
  title: 'Two remotes, one TV',
  code: ['List<String> mine = new ArrayList<>();', 'List<String> yours = mine;', 'yours.add("latte");', 'int count = mine.size();', 'boolean same = mine == yours;'],
  steps: [
    {
      line: 0,
      stack: [{ name: 'mine', type: 'List<String>', value: ref('#1') }],
      heap: [list('#1', '[]')],
      caption: 'new builds one ArrayList on the heap. The variable mine holds a reference to it, drawn as an arrow.',
    },
    {
      line: 1,
      stack: [
        { name: 'mine', type: 'List<String>', value: ref('#1') },
        { name: 'yours', type: 'List<String>', value: ref('#1') },
      ],
      heap: [list('#1', '[]')],
      caption: 'yours = mine copies the reference, not the list. Two variables now point at one object: two remotes, one TV.',
    },
    {
      line: 2,
      stack: [
        { name: 'mine', type: 'List<String>', value: ref('#1') },
        { name: 'yours', type: 'List<String>', value: ref('#1') },
      ],
      heap: [list('#1', '[latte]')],
      caption: 'yours.add follows its arrow and changes the only list there is.',
    },
    {
      line: 3,
      stack: [
        { name: 'mine', type: 'List<String>', value: ref('#1') },
        { name: 'yours', type: 'List<String>', value: ref('#1') },
        { name: 'count', type: 'int', value: { kind: 'prim', text: '1' } },
      ],
      heap: [list('#1', '[latte]')],
      caption: 'mine sees the change, because it points at the same list: mine.size() is 1.',
    },
    {
      line: 4,
      stack: [
        { name: 'mine', type: 'List<String>', value: ref('#1') },
        { name: 'yours', type: 'List<String>', value: ref('#1') },
        { name: 'count', type: 'int', value: { kind: 'prim', text: '1' } },
      ],
      heap: [list('#1', '[latte]')],
      compare: { left: 'mine', right: 'yours', op: '==', result: true },
      caption: '== asks whether two references point at the same object.',
    },
  ],
};

/** Step 2: the pain, two recipes sharing one list. */
export const twoRecipesPreset: ObjectMemoryPreset = {
  title: 'Two recipes, one list',
  code: [
    'List<String> base = new ArrayList<>(List.of("shot", "milk"));',
    'Recipe latte = new Recipe("Latte", base);',
    'Recipe pumpkin = new Recipe("Pumpkin", latte.ingredients());',
    'pumpkin.addIngredient("syrup");',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'base', type: 'List<String>', value: ref('#1') }],
      heap: [list('#1', '[shot, milk]')],
      caption: 'The caller builds a list of ingredients.',
    },
    {
      line: 1,
      stack: [
        { name: 'base', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
      ],
      heap: [list('#1', '[shot, milk]'), recipe('#2', 'Latte', '#1')],
      caption: 'The constructor receives a copy of the reference and stores it in its field. The field and base now point at the same list.',
    },
    {
      line: 2,
      stack: [
        { name: 'base', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
        { name: 'pumpkin', type: 'Recipe', value: ref('#3') },
      ],
      heap: [list('#1', '[shot, milk]'), recipe('#2', 'Latte', '#1'), recipe('#3', 'Pumpkin', '#1')],
      caption: 'latte.ingredients() returns the reference to that list, and the pumpkin recipe stores it too. Two recipes, one list.',
    },
    {
      line: 3,
      stack: [
        { name: 'base', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
        { name: 'pumpkin', type: 'Recipe', value: ref('#3') },
      ],
      heap: [list('#1', '[shot, milk, syrup]'), recipe('#2', 'Latte', '#1'), recipe('#3', 'Pumpkin', '#1')],
      caption: "addIngredient adds syrup through the pumpkin recipe. The latte and the caller's base list change with it.",
    },
  ],
};

/** Step 4: copies on the way in and on the way out, then == and equals. */
export const defensiveCopyPreset: ObjectMemoryPreset = {
  title: 'Copies on the way in and out',
  code: [
    'List<String> usual = new ArrayList<>(List.of("shot", "milk"));',
    'Recipe latte = new Recipe("Latte", usual);',
    'List<String> card = latte.ingredients();',
    'boolean same = card == usual;',
    'boolean equal = card.equals(usual);',
    'usual.add("syrup");',
  ],
  steps: [
    {
      line: 0,
      stack: [{ name: 'usual', type: 'List<String>', value: ref('#1') }],
      heap: [list('#1', '[shot, milk]')],
      caption: 'The caller builds its list.',
    },
    {
      line: 1,
      stack: [
        { name: 'usual', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
      ],
      heap: [list('#1', '[shot, milk]'), recipe('#2', 'Latte', '#3'), list('#3', '[shot, milk]')],
      caption: 'The constructor copies the list into a new ArrayList that only the recipe can reach. That is the copy on the way in.',
    },
    {
      line: 2,
      stack: [
        { name: 'usual', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
        { name: 'card', type: 'List<String>', value: ref('#4') },
      ],
      heap: [list('#1', '[shot, milk]'), recipe('#2', 'Latte', '#3'), list('#3', '[shot, milk]'), list('#4', '[shot, milk]', 'List (unmodifiable)')],
      caption: 'ingredients() returns List.copyOf(...), a new unmodifiable list. That is the copy on the way out.',
    },
    {
      line: 3,
      stack: [
        { name: 'usual', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
        { name: 'card', type: 'List<String>', value: ref('#4') },
      ],
      heap: [list('#1', '[shot, milk]'), recipe('#2', 'Latte', '#3'), list('#3', '[shot, milk]'), list('#4', '[shot, milk]', 'List (unmodifiable)')],
      compare: { left: 'card', right: 'usual', op: '==', result: false },
      caption: 'card and usual are different objects.',
    },
    {
      line: 4,
      stack: [
        { name: 'usual', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
        { name: 'card', type: 'List<String>', value: ref('#4') },
      ],
      heap: [list('#1', '[shot, milk]'), recipe('#2', 'Latte', '#3'), list('#3', '[shot, milk]'), list('#4', '[shot, milk]', 'List (unmodifiable)')],
      compare: { left: 'card', right: 'usual', op: 'equals', result: true },
      caption: 'They hold the same ingredients in the same order. A defensive copy is a different object with equal contents.',
    },
    {
      line: 5,
      stack: [
        { name: 'usual', type: 'List<String>', value: ref('#1') },
        { name: 'latte', type: 'Recipe', value: ref('#2') },
        { name: 'card', type: 'List<String>', value: ref('#4') },
      ],
      heap: [list('#1', '[shot, milk, syrup]'), recipe('#2', 'Latte', '#3'), list('#3', '[shot, milk]'), list('#4', '[shot, milk]', 'List (unmodifiable)')],
      caption: "The caller adds syrup to its own list. The recipe's list and the card don't change, because nobody else holds them.",
    },
  ],
};

/** Try it: re-pointing a variable versus changing the object it points at. */
export const repointPreset: ObjectMemoryPreset = {
  title: 'Re-point or change?',
  code: ['List<String> order = new ArrayList<>(List.of("latte"));', 'List<String> saved = order;', 'order = new ArrayList<>();', 'order.add("tea");', 'boolean same = order == saved;'],
  steps: [
    {
      line: 0,
      stack: [{ name: 'order', type: 'List<String>', value: ref('#1') }],
      heap: [list('#1', '[latte]')],
      caption: 'One list, one reference.',
    },
    {
      line: 1,
      stack: [
        { name: 'order', type: 'List<String>', value: ref('#1') },
        { name: 'saved', type: 'List<String>', value: ref('#1') },
      ],
      heap: [list('#1', '[latte]')],
      caption: 'saved = order copies the reference. Predict where saved points after the next line.',
    },
    {
      line: 2,
      stack: [
        { name: 'order', type: 'List<String>', value: ref('#2') },
        { name: 'saved', type: 'List<String>', value: ref('#1') },
      ],
      heap: [list('#1', '[latte]'), list('#2', '[]')],
      caption: 'Assigning a new list re-points order only; saved still points at the latte list. A method that reassigns its parameter does exactly this.',
    },
    {
      line: 3,
      stack: [
        { name: 'order', type: 'List<String>', value: ref('#2') },
        { name: 'saved', type: 'List<String>', value: ref('#1') },
      ],
      heap: [list('#1', '[latte]'), list('#2', '[tea]')],
      caption: 'order.add changes the new list. The latte list is untouched.',
    },
    {
      line: 4,
      stack: [
        { name: 'order', type: 'List<String>', value: ref('#2') },
        { name: 'saved', type: 'List<String>', value: ref('#1') },
      ],
      heap: [list('#1', '[latte]'), list('#2', '[tea]')],
      compare: { left: 'order', right: 'saved', op: '==', result: false },
      caption: 'The two variables now point at different objects.',
    },
  ],
};

const ownershipDiagram: UmlDiagram = {
  classes: [
    {
      id: 'recipe',
      name: 'Recipe',
      kind: 'class',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
        { visibility: '-', name: 'ingredients', type: 'List<String>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'Recipe', params: 'name: String, ingredients: List<String>', returns: '' },
        { visibility: '+', name: 'ingredients', params: '', returns: 'List<String>' },
        { visibility: '+', name: 'addIngredient', params: 'ingredient: String', returns: 'void' },
      ],
    },
    {
      id: 'list',
      name: 'List<String>',
      kind: 'interface',
      x: 2,
      y: 30,
      fields: [],
      methods: [
        { visibility: '+', name: 'add', params: 'item: String', returns: 'boolean', isAbstract: true },
        { visibility: '+', name: 'get', params: 'index: int', returns: 'String', isAbstract: true },
        { visibility: '+', name: 'size', params: '', returns: 'int', isAbstract: true },
      ],
    },
  ],
  relations: [
    { id: 'owns', from: 'recipe', to: 'list', kind: 'composition', label: 'ingredients', fromMultiplicity: '1', toMultiplicity: '1', fromSide: 'bottom', toSide: 'top' },
  ],
  stages: [
    { caption: 'From outside, Recipe looks sealed: both fields are private and final.', add: ['recipe'], focus: ['recipe'] },
    {
      caption: 'But the ingredients field holds a reference to a list that lives elsewhere on the heap. The filled diamond says that list belongs to this recipe and nobody else.',
      add: ['list', 'owns'],
      focus: ['list', 'owns'],
    },
  ],
};

const RECIPE_ORDER = ['Recipe.java', 'SeasonalMenu.java', 'RecipeEditor.java', 'Main.java'];

const before = unitFiles(`${U}/before`, { order: RECIPE_ORDER });
const beforeChanged = unitFiles(`${U}/before-changed`, { order: RECIPE_ORDER });
const after = unitFiles(`${U}/after`, { order: RECIPE_ORDER });
const afterChanged = unitFiles(`${U}/after-changed`, { order: RECIPE_ORDER });

export const referencesAliasingLesson: StandardLesson = {
  id: 'references-aliasing',
  module: 'm1',
  order: 3,
  number: '1.3',
  title: 'References, aliasing, == vs. equals',
  idea: 'A variable holds a reference to an object, not the object itself, so assigning or passing it shares the object; a class that owns mutable data copies it to keep it to itself.',
  minutes: 13,
  prerequisites: ['classes-objects', 'encapsulation'],
  outcomes: [
    'Predict what happens when two variables, or two objects, share one mutable object.',
    'Explain why Java passes everything by value, even objects.',
    'Protect a class from aliasing bugs with defensive copies on the way in and on the way out.',
  ],
  analogy: {
    title: 'Two remotes, one TV',
    body: 'Your living room has two remotes for one TV. Press a button on either one and the same screen changes, because neither remote is the TV; each just points at it. A Java variable works the same way: copying the variable gives you another remote, not another TV. If you want a TV of your own, you have to buy one, and that is a copy.',
  },
  pain: {
    story:
      "Daily Grind keeps each drink's recipe as a list of ingredients, which the barista screen and the menu board both show. Every recipe is built from its own fresh list today, so everything works.",
    code: unitFiles(`${U}/pain`, { order: RECIPE_ORDER }),
    changeRequest: '"Marketing wants a seasonal special every month, built from an existing recipe plus one extra ingredient."',
    hurts: [
      'Adding syrup to the special changed the regular latte too: run the code, and the last line shows pumpkin syrup in every latte.',
      "`final` didn't protect anything. It stops `ingredients` from pointing at a different list, not the list from changing.",
      'Nothing fails loudly. Every screen that holds the list now shows the wrong recipe, and no error points at the line that caused it.',
    ],
  },
  steps: [
    {
      title: 'A variable holds a reference, not an object',
      md: 'When you write `new ArrayList<>()`, Java builds the [[object]] on the [[heap]] and hands back a [[reference]], an arrow to where it lives. The variable stores the arrow. Assigning one variable to another copies the arrow, so `yours = mine` gives you two remotes for one TV. Two references to one object is called [[aliasing]].',
      diagram: { kind: 'visualizer', id: 'object-memory', preset: twoRemotesPreset, caption: 'Step through: one list, two variables, then ==.' },
      callout: {
        tone: 'simplification',
        md: 'The picture shows the strings inside the list. In the real Java Virtual Machine (JVM), each string is its own object on the heap, and the list holds references to them.',
      },
    },
    {
      title: 'Java passes references by value',
      md: "A method call copies each argument into the method's parameter. For an object, the copy is the reference, never the object: Java is always [[pass-by-value|pass by value]]. So the `Recipe` constructor receives an arrow to the caller's list and stores it in its field. From then on the caller and the recipe share one list, and a change through either shows up in both.",
      diagram: { kind: 'visualizer', id: 'object-memory', preset: twoRecipesPreset, caption: 'The pain, in memory: two recipes and the caller share one list.' },
      callout: {
        tone: 'javaNote',
        md: "Reassigning a parameter, as in `ingredients = new ArrayList<>()` inside a method, only re-points the method's own copy of the reference; the caller never sees it. Calling `ingredients.add(...)` follows the reference and changes the shared object.",
      },
    },
    {
      title: 'Decide who owns the list',
      md: 'Marking the field [[final-keyword|final]] freezes the arrow, not the list at the end of it. What a `Recipe` needs is ownership: no reference to its list should exist outside the class. In the Unified Modeling Language (UML), that is [[composition]], drawn as a filled diamond, because the part belongs to exactly one whole. In Java, you keep that promise with copies.',
      diagram: { kind: 'uml', diagram: ownershipDiagram, stage: 1, caption: 'Recipe should own its list outright: composition, not sharing.', title: 'Recipe owns its ingredients' },
    },
    {
      title: 'Copy on the way in, copy on the way out',
      md: "The constructor copies the caller's list into a new `ArrayList` that only the recipe can reach. The getter returns `List.copyOf(ingredients)`, an [[unmodifiable-collection|unmodifiable]] snapshot. Each one is a [[defensive-copy|defensive copy]]: a different object with equal contents, so `==` is false while `equals` is true. Now `addIngredient` is the only way in.",
      diagram: { kind: 'visualizer', id: 'object-memory', preset: defensiveCopyPreset, caption: 'Predict each comparison before you step.' },
      callout: {
        tone: 'javaNote',
        md: '`==` asks *same object?* and `equals` asks *same value?*, as each class defines it. `List.equals` compares the elements in order; [lesson 1.4](/learn/m1/equals-hashcode) shows how to write `equals` for your own classes.',
      },
    },
  ],
  example: {
    intro: '`Recipe` now copies the list it receives and hands out unmodifiable copies, so the special and the latte stay independent. Turn on line notes for the reasoning behind each line.',
    files: unitFiles(`${U}/example`, { order: RECIPE_ORDER }),
    mainClass: 'dailygrind.menu.Main',
    lineNotes: {
      'dailygrind/menu/Recipe.java:8': 'final: no subclass can override these methods and change the rules about the list.',
      'dailygrind/menu/Recipe.java:10': 'private final freezes the reference. The copies below are what protect the list itself.',
      'dailygrind/menu/Recipe.java:13': 'requireNonNull fails fast, with a clear message, if the name is missing.',
      'dailygrind/menu/Recipe.java:14': "Copy on the way in. Later changes to the caller's list never reach this one, and an unmodifiable List.of argument still works.",
      'dailygrind/menu/Recipe.java:22': 'Copy on the way out. List.copyOf returns an unmodifiable snapshot: callers can read the ingredients but not change them.',
      'dailygrind/menu/Recipe.java:26': 'The only way to add an ingredient, so every rule about ingredients has one home.',
      'dailygrind/menu/Main.java:8': 'List.of builds a list nobody can change. The constructor copies it into an ArrayList the recipe owns.',
      'dailygrind/menu/Main.java:9': 'The same line that caused the bug. Now the special gets its own copy.',
      'dailygrind/menu/Main.java:12': 'Prints the latte unchanged: no pumpkin syrup.',
      'dailygrind/menu/Main.java:15': 'false: each call returns a new copy, so the two lists are different objects.',
      'dailygrind/menu/Main.java:16': 'true: List.equals compares the elements, in order.',
      'dailygrind/menu/Main.java:18': 'Throws UnsupportedOperationException, because the copy is read-only.',
    },
    output: unitOutput(`${U}/example`),
  },
  beforeAfter: {
    intro:
      "A common workaround for aliasing is discipline: callers copy when they remember to, and change the list directly when they mean to. It works, and the tests pass. But every class that touches a recipe's list now carries part of the recipe's rules.",
    changeRequest: '"A printed recipe card fits six ingredients, so a recipe may list at most six."',
    before,
    beforeChanged,
    after,
    afterChanged,
    filesTouched: { before: countTouched(before, beforeChanged), after: countTouched(after, afterChanged) },
    summary:
      'Before, the limit has to be checked in every class that adds through the shared list, so the change edits `Recipe`, `SeasonalMenu`, `RecipeEditor` and the test, and any caller still holding the list can slip a seventh ingredient past all of them. After, ingredients only enter through `Recipe`, so the change edits that class and its test.',
  },
  exerciseId: 'references-aliasing-order-items',
  visualizerIds: [],
  tryIt:
    "Daily Grind's receipts are coming out empty, and the cause is how `Order` shares its list. Find the aliasing bug and fix `Order` so its items change only through `addItem`. Then step through the visualizer below and predict each arrow before you click.",
  tryItBlocks: [
    { kind: 'visualizer', id: 'object-memory', preset: repointPreset, caption: 'Re-pointing a variable versus changing the object it points at.' },
  ],
  whenToUse: {
    useWhen: [
      'A class keeps a mutable object it received from outside, such as a `List`, an array or a `java.util.Date`.',
      'A getter would otherwise return a mutable field, handing callers a second remote to your state.',
      'The class has rules about that data, such as a limit or a required order, that only it should enforce.',
    ],
    avoidWhen: [
      'The data is already [[immutable]], such as a `String` or a list from `List.of`. Sharing it is safe, and copying only costs time.',
      'The class exists to share the object on purpose, such as a view or a cache, and says so in its name and documentation.',
      'A hot loop would copy a large collection on every call. Return an unmodifiable view instead, or make the class immutable once.',
    ],
    costs: [
      'Each copy takes time and memory in proportion to the size of the collection.',
      'Copies are shallow: the new list still points at the same element objects.',
      "Callers who used to change the list through the getter now get an exception, so the class's own methods must cover what they need.",
    ],
    alternatives: [
      'An unmodifiable view, `Collections.unmodifiableList(items)`, for read-only access without copying; callers see later changes the owner makes.',
      'An immutable class, built once with `List.copyOf` and never changed, as in [lesson 1.5](/learn/m1/immutability-records).',
      'Methods that answer the real question, such as `contains(item)` or `count()`, instead of handing out the collection at all.',
    ],
  },
  inTheJdk: [
    {
      api: '`Arrays.asList`',
      explanation: 'Returns a fixed-size list backed by the array you pass in. Setting an element through the list changes the array, and the other way round: an alias across two types.',
    },
    {
      api: '`List.subList` and `Map.keySet`',
      explanation: 'Both return views, not copies. Removing a key from `map.keySet()` removes the entry from the map, and clearing a `subList` removes those elements from the original list.',
    },
    {
      api: '`Collections.unmodifiableList` and `List.copyOf`',
      explanation: 'The first wraps a list in a read-only view that still shows later changes to it. The second, added in Java 10, makes an unmodifiable copy that never changes.',
    },
    {
      api: '`java.util.Date` and `java.time.LocalDate`',
      explanation: '`Date` is mutable, with methods such as `setTime`, so a class that stores one must copy it. `LocalDate` is immutable, so sharing it is safe.',
    },
  ],
  interview: {
    whenToMention:
      "Whenever a class in your design holds a collection or another mutable object that came from outside: an order's items, a parking lot's spots, a library member's loans. Say it when you write the constructor and the getters, before the interviewer asks what stops a caller from changing your state.",
    sayItLikeThis: [
      '`Order` owns its items, so the constructor copies the list and `getItems` returns an unmodifiable copy. Nothing outside can change an order except through `addItem`.',
      'Java passes references by value, so a method can change the object I pass in, but not my variable.',
      'If the class can be immutable, I copy once with `List.copyOf` in the constructor and return that list directly.',
    ],
    followUps: [
      {
        q: 'Is Java pass-by-reference for objects?',
        a: "No. Java passes everything by value, and for an object the value is a reference. The method can change the object through its copy of the reference, but reassigning the parameter never changes the caller's variable.",
      },
      {
        q: 'What is the difference between `Collections.unmodifiableList` and `List.copyOf`?',
        a: 'The first is a read-only view: callers cannot change it, but they see every later change to the list behind it. The second is an unmodifiable copy that never changes, and it rejects null elements.',
      },
      {
        q: 'Is copying the list enough if the elements are mutable?',
        a: 'No. A list copy is shallow, so both lists point at the same element objects. Use immutable elements, such as strings or records, or copy each element too.',
      },
    ],
    redFlags: [
      'Returning a mutable internal collection straight from a getter.',
      'Saying that Java passes objects by reference.',
      'Believing a `final` field makes the object it points to unchangeable.',
      'Comparing strings or other objects with `==` to check their contents.',
    ],
  },
  mistakes: [
    'Believing `final` protects the list. It freezes the reference; `items.add(...)` still works on a final field.',
    "Wrapping the caller's list with `Collections.unmodifiableList` in the constructor. That is a view of *their* list, which they can still change; copy it first.",
    'Copying in the getter but storing the caller\'s list in the constructor, or the other way round. A list has two doors, and both need a copy.',
    'Copying a list of mutable objects and calling it safe. The copy is shallow: both lists share the same element objects.',
    'Using `==` to compare contents. It compares references; use `equals`.',
  ],
  quiz: [
    {
      kind: 'predictOutput',
      id: 'ra-q1',
      prompt: 'What does this print?',
      snippetId: 'references-aliasing-pass-by-value',
      distractors: ['[tea, muffin]', '[latte]', '[latte, tea, muffin]'],
      distractorWhy: [
        "`replace` re-points its own parameter at a new list. The caller's variable still points at the latte list, so tea never reaches it.",
        "`append` gets a copy of the reference to the same list, so its `add` changes the caller's list: muffin is there.",
        'tea went into the new list that only `replace` could see, and that list was thrown away when the method returned.',
      ],
      why: 'Java passes the reference by value. replace re-points its own copy, so the caller never sees tea; append follows the same reference and adds muffin.',
    },
    {
      kind: 'predictOutput',
      id: 'ra-q2',
      prompt: 'What does this print?',
      snippetId: 'references-aliasing-copies',
      distractors: ['1 1\nfalse\ntrue', '2 2\ntrue\ntrue', '2 1\nfalse\nfalse'],
      distractorWhy: [
        '`b = a` copies the reference, so `b.add` changes the list that `a` points at: `a.size()` is 2, and `a == b` is true.',
        '`new ArrayList<>(a)` built a separate list before mocha was added, so `c.size()` stays 1 and the contents no longer match.',
        '`a` and `b` point at the same object, so `a == b` is true.',
      ],
      why: "b is an alias of a, so mocha lands in that one list. c is a copy made earlier, so it keeps one element, and its contents no longer equal a's.",
    },
    {
      kind: 'single',
      id: 'ra-q3',
      prompt: 'Which constructor line protects a `Recipe` from changes the caller makes to its own list later?',
      options: [
        { text: '`this.ingredients = ingredients;`', correct: false, why: "This stores the caller's reference, so any later change the caller makes shows up in the recipe." },
        { text: '`this.ingredients = new ArrayList<>(ingredients);`', correct: true, why: 'A copy that only the recipe can reach. The caller can change its own list all it likes.' },
        {
          text: '`this.ingredients = Collections.unmodifiableList(ingredients);`',
          correct: false,
          why: "That is a read-only view of the caller's list. The recipe can't change it, but the caller still can, and the recipe sees every change.",
        },
        { text: 'Declaring the field `final`', correct: false, why: '`final` stops the field from pointing at another list. It does nothing to stop the list itself from changing.' },
      ],
    },
    {
      kind: 'multi',
      id: 'ra-q4',
      prompt: "`Recipe` keeps its ingredients in a private `ArrayList`. Which of these getters let a caller change the recipe's own list?",
      options: [
        { text: '`return ingredients;`', correct: true, why: 'It hands out the reference to the internal list, so the caller can add, remove or clear.' },
        {
          text: '`return ingredients.subList(0, ingredients.size());`',
          correct: true,
          why: '`subList` returns a view backed by the internal list, and a changeable one: clearing it clears the recipe.',
        },
        { text: '`return List.copyOf(ingredients);`', correct: false, why: "An unmodifiable copy. Changes throw, and it is a different object from the recipe's list anyway." },
        { text: '`return new ArrayList<>(ingredients);`', correct: false, why: 'The caller can change this list, but it is their own copy; the recipe never sees the change.' },
        { text: '`return Collections.unmodifiableList(ingredients);`', correct: false, why: "A read-only view: the caller can read the recipe's list, but every attempt to change it throws." },
      ],
    },
    {
      kind: 'spotLines',
      id: 'ra-q5',
      prompt: 'Click the lines that let code outside this `Recipe` change its ingredients.',
      file: unitFile(`${U}/pain`, 'Recipe.java'),
      answerLines: [12, 20],
      why: {
        12: "The constructor stores the caller's list itself, so the caller keeps a second remote to it.",
        20: 'The getter hands out the same reference, so anyone who asks gets a remote too.',
      },
    },
  ],
  takeaways: [
    'A variable holds a reference; assigning it or passing it to a method copies the reference, never the object.',
    'Java passes everything by value, so a method can change the object you pass in, but never your variable.',
    'A class that owns a mutable collection copies it on the way in and on the way out, so no outside reference can change its state.',
  ],
  deeper: [
    {
      title: 'views, copies and Arrays.asList',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[collection-view|view]] is a second object that reads through to the original. `Collections.unmodifiableList`, `List.subList`, `Map.keySet` and `Arrays.asList` all return views, so they show later changes, and some pass changes back. A copy stands on its own from the moment it is made.',
        },
        {
          kind: 'code',
          files: unitFiles(`${U}/deeper-views`),
          runnable: true,
          mainClass: 'dailygrind.menu.Main',
          output: unitOutput(`${U}/deeper-views`),
          caption: 'A view, a copy, and an array seen through Arrays.asList.',
        },
      ],
    },
    {
      title: 'shallow and deep copies',
      blocks: [
        {
          kind: 'prose',
          md: '`new ArrayList<>(items)` copies the list, not the elements: a [[shallow-copy|shallow copy]]. With strings that is fine, because a `String` can never change. If the elements are mutable, say an `OrderLine` with a setter, both lists share them, and a change to one line shows up in both. Prefer [[immutable]] elements, or copy each element too, which is a [[deep-copy|deep copy]].',
        },
      ],
    },
    {
      title: 'the classic form for Java 8 and 9',
      blocks: [
        {
          kind: 'prose',
          md: '`List.copyOf` arrived in Java 10. In older interview environments, copy the list and wrap the copy in a read-only view; wrapping without copying would still share the original.',
        },
        { kind: 'code', files: unitFiles(`${U}/deeper-classic`), runnable: false, caption: 'The same Recipe without List.copyOf.' },
      ],
    },
    {
      title: 'thread safety and the immutable alternative',
      blocks: [
        {
          kind: 'prose',
          md: 'When two threads share one mutable list, one can change it while the other reads it, which needs locking (Module 9 covers how). Defensive copies cut down the sharing. An [[immutable]] class removes the problem: built once with `List.copyOf` and never changed, it is [[thread-safe]] without locks. [Lesson 1.5](/learn/m1/immutability-records) builds one.',
        },
      ],
    },
  ],
  flashcards: [
    { front: 'What does a variable of a class type hold?', back: 'A reference to an object on the heap, not the object itself.' },
    { front: 'What does b = a copy when a is a List?', back: 'The reference. Both variables now point at the same list, which is called aliasing.' },
    { front: 'Is Java pass-by-value or pass-by-reference?', back: 'Always pass-by-value. For an object, the value that gets copied is the reference.' },
    { front: 'Does a final field make its list unchangeable?', back: 'No. final stops the field from pointing at another list; the list itself can still change.' },
    { front: 'What is a defensive copy?', back: 'A copy made when data enters or leaves an object, so outside code cannot change its state.' },
    { front: 'Collections.unmodifiableList versus List.copyOf?', back: 'The first is a read-only view that shows later changes to the list behind it. The second is an unmodifiable copy that never changes.' },
    { front: 'What do == and equals ask about two lists?', back: '== asks whether they are the same object. equals asks whether they hold equal elements in the same order.' },
  ],
  glossaryTerms: [
    'reference',
    'object',
    'heap',
    'aliasing',
    'pass-by-value',
    'reference-equality',
    'equals',
    'final-keyword',
    'composition',
    'defensive-copy',
    'unmodifiable-collection',
    'collection-view',
    'shallow-copy',
    'deep-copy',
    'immutable',
    'thread-safe',
  ],
  related: ['classes-objects', 'encapsulation', 'equals-hashcode', 'immutability-records', 'minimizing-mutability'],
};

export default referencesAliasingLesson;
