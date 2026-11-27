import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { builderDiagram } from '../lessons/builder';

export const builderPattern: PatternEntry = {
  id: 'builder',
  name: 'Builder',
  family: 'creational',
  intent: 'Assemble an object through named steps on a separate builder, then check the whole combination in build() before handing back one immutable result.',
  analogy: 'Ordering a custom sandwich: you pick the bread, the filling and the extras one at a time, and it is checked and wrapped only when you say "that\'s it".',
  lessonId: 'builder',
  diagram: builderDiagram,
  skeleton: unitFiles('lessons/lesson-5-5-builder/example', { only: ['DrinkOrder.java', 'Size.java', 'Main.java'] }),
  useWhen: [
    'An object has many optional settings, and constructor calls grow long and positional.',
    'Settings depend on each other, and the combination must be checked before the object exists.',
    'The result should be immutable but is easier to assemble step by step.',
  ],
  avoidWhen: [
    'There are two or three required values; a constructor or a record is clearer.',
    'Callers need only a few fixed combinations; named static factory methods read better.',
    'You only need a copy with one value changed; add a with method instead.',
  ],
  inTheJdk: [
    { api: '`java.net.http.HttpRequest.newBuilder()`', explanation: 'Named steps such as `uri` and `header`, then `build()` returns an immutable request.' },
    { api: '`java.util.Locale.Builder`', explanation: 'Each setter checks its value, and `build()` returns an immutable `Locale`.' },
    { api: '`Stream.builder()`', explanation: 'Add elements one at a time, then `build()` makes the stream; adding afterwards throws.' },
  ],
  lookAlikes: [
    { pattern: 'Factory Method', difference: 'A factory method decides which class to create in one call. A builder assembles one object over several calls and checks it at the end.' },
    { pattern: 'Abstract Factory', difference: 'An abstract factory creates families of related objects that must match. A builder creates one complex object step by step.' },
    { pattern: 'Prototype', difference: 'Prototype starts from a copy of an existing object and changes a few fields. Builder starts from defaults and adds each option by name.' },
  ],
  problems: ['Coffee machine (Daily Grind)', 'In-memory database'],
};

export default builderPattern;
