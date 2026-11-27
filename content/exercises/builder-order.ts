import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('builder-order');

export const builderOrderExercise: Exercise = {
  id: 'builder-order',
  kind: 'kata',
  title: 'Write Order.Builder for Daily Grind',
  minutes: 15,
  openFirst: 'dailygrind/orders/Order.java',
  lessonId: 'builder',
  brief: `Daily Grind's \`Order\` says who an order is for, what is in it and how it reaches the customer. Its fields, accessors and \`Order.builder(customer)\` are written; the builder itself is not. Fill in \`Order.Builder\` and the private \`Order\` constructor so that:

- \`Order.builder(customer)\` rejects a null customer (\`NullPointerException\`) or a blank one (\`IllegalArgumentException\`) straight away;
- \`item(name, priceCents)\`, \`pickupAt(time)\`, \`table(number)\` and \`note(text)\` each store their value and return the same builder, so calls chain;
- \`table\` accepts 1 to 20 and \`note\` at most 80 characters; anything else throws \`IllegalArgumentException\` in that step;
- \`build()\` throws \`IllegalStateException\` for an order with no items, or for a table order that also has a pickup time, whatever order the calls came in;
- a built order never changes, even when the builder keeps adding items afterwards.

Without a pickup time an order is ready as soon as possible; without a table it is takeaway; without a note, the note is empty.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.orders.Main',
  hints: [
    'Give the builder its own fields: a final `customer`, a final `List<LineItem> items = new ArrayList<>()`, and plain fields for the pickup time, the table (0 for none) and the note (`""` for none). Each step checks its own argument, sets one field and ends with `return this;`.',
    'A rule that compares two values goes in `build()`, because only then is every value known: `if (table != 0 && pickupTime != null) throw new IllegalStateException(...)`. Check for an empty item list there too, then `return new Order(this);`.',
    "In the private `Order(Builder builder)` constructor, copy each field from the builder. Copy the list with `List.copyOf(builder.items)`: that one call stops later `item(...)` calls from reaching an order that is already built, and it makes `items()` unmodifiable.",
  ],
  solutionNotes: `\`Order.builder("Maya")\` takes the one value every order needs, so the compiler enforces it, and the builder's constructor rejects a blank name before anything else happens. Each step checks only its own argument and returns \`this\`, which keeps call sites readable: \`Order.builder("Maya").item("Latte", 450).pickupAt(LocalTime.of(8, 30)).build()\`.

\`build()\` holds the rules that need the whole order: at least one item, and no pickup time on a table order. Checking those in a step would depend on the order of the calls. The private constructor copies the item list with \`List.copyOf\`, so the order is immutable and the builder can be reused without reaching back into orders it already built. The design checks confirm the rest: private final fields, no public constructor and no setters.`,
  testLessons: {
    'dailygrind.orders.OrderBuilderTest': 'builder',
    'dailygrind.orders.OrderBuilderHiddenTest': 'builder',
    'dailygrind.orders.OrderDesignTest': 'builder',
  },
  diagram: {
    classes: [
      {
        id: 'builder',
        name: 'Order.Builder',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'customer', type: 'String', isFinal: true },
          { visibility: '-', name: 'items', type: 'List<LineItem>', isFinal: true },
          { visibility: '-', name: 'pickupTime', type: 'LocalTime' },
          { visibility: '-', name: 'table', type: 'int' },
          { visibility: '-', name: 'note', type: 'String' },
        ],
        methods: [
          { visibility: '+', name: 'item', params: 'name: String, priceCents: long', returns: 'Builder' },
          { visibility: '+', name: 'pickupAt', params: 'time: LocalTime', returns: 'Builder' },
          { visibility: '+', name: 'table', params: 'number: int', returns: 'Builder' },
          { visibility: '+', name: 'note', params: 'note: String', returns: 'Builder' },
          { visibility: '+', name: 'build', params: '', returns: 'Order' },
        ],
      },
      {
        id: 'order',
        name: 'Order',
        kind: 'class',
        x: 56,
        y: 2,
        fields: [
          { visibility: '-', name: 'customer', type: 'String', isFinal: true },
          { visibility: '-', name: 'items', type: 'List<LineItem>', isFinal: true },
          { visibility: '-', name: 'pickupTime', type: 'LocalTime', isFinal: true },
          { visibility: '-', name: 'table', type: 'int', isFinal: true },
          { visibility: '-', name: 'note', type: 'String', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'builder', params: 'customer: String', returns: 'Builder', isStatic: true },
          { visibility: '+', name: 'totalCents', params: '', returns: 'long' },
        ],
      },
      {
        id: 'item',
        name: 'LineItem',
        kind: 'record',
        x: 56,
        y: 36,
        fields: [
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'priceCents', type: 'long', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-creates', from: 'builder', to: 'order', kind: 'dependency', label: 'creates' },
      { id: 'r-items', from: 'order', to: 'item', kind: 'association', navigable: true, label: 'items', toMultiplicity: '1..*' },
    ],
  },
};

export default builderOrderExercise;
