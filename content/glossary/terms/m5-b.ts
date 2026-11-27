/** Module 5 and 6 terms from lessons 5.5 to 5.7 and 6.1: Builder, Prototype, Object Pool and Adapter. */
import type { GlossaryTerm } from '../../types';

const BLD = 'builder';
const PRO = 'prototype';
const POOL = 'object-pool';
const ADP = 'adapter';

const terms: GlossaryTerm[] = [
  {
    id: 'builder-pattern',
    term: 'Builder pattern',
    aliases: ['Builder', 'builders'],
    definition: "A creational pattern where a separate builder object collects an object's options one call at a time, then build() checks them and creates it.",
    example: 'DrinkOrder.builder("Latte").size(Size.LARGE).build()',
    category: 'patterns',
    lessons: [BLD],
  },
  {
    id: 'telescoping-constructor',
    term: 'telescoping constructor',
    aliases: ['telescoping constructors'],
    definition: 'A chain of constructors, each taking one more parameter and passing defaults to the next. Call sites become long, positional and easy to mix up.',
    example: 'new DrinkOrder("Mocha", Size.LARGE, Milk.OAT, 2, null, false, true)',
    category: 'java',
    lessons: [BLD],
  },
  {
    id: 'prototype-pattern',
    term: 'Prototype pattern',
    aliases: ['Prototype', 'prototypes'],
    definition: 'A creational pattern that makes new objects by copying a ready-made instance, the prototype, and then changing a few fields.',
    example: 'CateringOrder offsite = new CateringOrder(teamBreakfast);',
    category: 'patterns',
    lessons: [PRO],
  },
  {
    id: 'copy-constructor',
    term: 'copy constructor',
    aliases: ['copy constructors'],
    definition: 'A constructor that takes another object of the same class and copies its state, deeply where parts are mutable, so the two never share.',
    example: 'public CateringLine(CateringLine original) { this(original.item, original.quantity); }',
    category: 'java',
    lessons: [PRO],
  },
  {
    id: 'cloneable',
    term: 'Cloneable',
    aliases: ['clone()', 'Object.clone()'],
    definition: 'A marker interface with no methods. Implementing it lets Object.clone() copy an object field by field, shallowly and without running a constructor.',
    category: 'java',
    lessons: [PRO],
  },
  {
    id: 'object-pool',
    term: 'object pool',
    aliases: ['Object Pool', 'object pools', 'pooling'],
    definition: 'A creational pattern that keeps a fixed set of expensive objects and lends them out, so callers reuse them instead of creating new ones.',
    example: 'LoyaltyConnection connection = pool.lease();',
    category: 'patterns',
    lessons: [POOL],
  },
  {
    id: 'semaphore',
    term: 'Semaphore',
    aliases: ['semaphores'],
    definition: 'A java.util.concurrent counter of permits. acquire() takes one, waiting while none are left; release() gives one back and wakes a waiting thread.',
    example: 'Semaphore permits = new Semaphore(2, true);',
    category: 'concurrency',
    lessons: [POOL, 'coordination-tools'],
  },
  {
    id: 'lease',
    term: 'lease',
    aliases: ['leases', 'leasing', 'leased'],
    definition: 'Borrowing a pooled object for one job. The borrower must give it back, usually in a finally block, so the next caller can reuse it.',
    category: 'patterns',
    lessons: [POOL],
  },
  {
    id: 'adapter-pattern',
    term: 'Adapter pattern',
    aliases: ['Adapter', 'adapters', 'object adapter', 'class adapter'],
    definition: "A structural pattern: a class that implements the interface your code expects and translates each call into an existing class's different interface.",
    example: 'BoilerThermometer t = new FahrenheitProbeAdapter(probe);',
    category: 'patterns',
    lessons: [ADP],
  },
  {
    id: 'adaptee',
    term: 'adaptee',
    definition: 'The existing class an adapter wraps: it does the work, but its methods, units or results do not match the interface your code expects.',
    example: 'int tenths = probe.readTenthsF(); // the adaptee speaks Fahrenheit',
    category: 'patterns',
    lessons: [ADP],
  },
  {
    id: 'target-interface',
    term: 'target interface',
    definition: 'In the Adapter pattern, the interface your code already depends on. The adapter implements it, so clients never see the adaptee.',
    example: 'interface BoilerThermometer { int celsius(); }',
    category: 'patterns',
    lessons: [ADP],
  },
];

export default terms;
