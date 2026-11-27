import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { decoratorDiagram } from '../lessons/decorator';

export const decoratorPattern: PatternEntry = {
  id: 'decorator',
  name: 'Decorator',
  family: 'structural',
  intent: 'Wrap an object in another object with the same interface, so you can add behavior in layers, stacked in any order, without changing the wrapped class.',
  analogy: 'Oat milk, syrup and whipped cream go on top of an espresso, and it is still a coffee you pay for and drink the same way; each layer wraps the one before, like paper around a gift.',
  lessonId: 'decorator',
  diagram: decoratorDiagram,
  skeleton: unitFiles('lessons/lesson-6-2-decorator/example', { only: ['Drink.java', 'Espresso.java', 'AddOn.java', 'OatMilk.java', 'Main.java'] }),
  useWhen: [
    'Extras stack on a core object in any number and order.',
    'You want to add a behavior around every call, such as buffering, logging or retries, without editing the class.',
    'The class you are extending belongs to the JDK, a library or another team.',
  ],
  avoidWhen: [
    'The extras only add data, such as a name and a price; keep a list of them instead.',
    'Callers need to know the exact class inside, which wrapping hides.',
    'There is one fixed combination that a plain, well-named class can express.',
  ],
  inTheJdk: [
    { api: '`java.io.BufferedReader`, wrapping any `Reader`', explanation: 'A `Reader` that holds a `Reader`, adding a buffer and `readLine()` and forwarding the reading.' },
    { api: '`java.io.FilterInputStream` and its subclasses', explanation: '`BufferedInputStream`, `DataInputStream` and `GZIPInputStream` each wrap an `InputStream` and add one behavior.' },
    { api: '`Collections.synchronizedList(list)`', explanation: 'Returns a `List` that wraps yours and adds locking around every call.' },
  ],
  lookAlikes: [
    {
      pattern: 'Proxy',
      difference: 'A proxy controls access to one real object, often creating it lazily, caching it or checking permissions; a decorator adds behavior, and the client chooses which layers to stack.',
    },
    { pattern: 'Adapter', difference: 'An adapter changes the interface so an incompatible class fits; a decorator keeps the interface exactly the same and adds behavior.' },
    { pattern: 'Composite', difference: 'A composite holds many children and combines their answers; a decorator holds exactly one inner object.' },
    {
      pattern: 'Chain of Responsibility',
      difference: 'A handler in a chain may stop the request and answer it alone; a decorator always passes the call on and adds its part.',
    },
  ],
  problems: ['Coffee machine (Daily Grind)', 'Car rental', 'Notification service', 'Logger framework'],
};

export default decoratorPattern;
