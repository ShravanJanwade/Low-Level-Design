import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { facadeDiagram } from '../lessons/facade';

export const facadePattern: PatternEntry = {
  id: 'facade',
  name: 'Facade',
  family: 'structural',
  intent: 'Give a group of classes one simple entry point that runs their steps in the right order, so callers make one call instead of driving every part.',
  analogy: 'A hotel concierge books the restaurant, the taxi and the theater in the right order, so you ask one person instead of phoning everyone yourself.',
  lessonId: 'facade',
  diagram: facadeDiagram,
  skeleton: unitFiles('lessons/lesson-6-3-facade/example', { only: ['CoffeeMachine.java', 'Pump.java', 'Main.java'] }),
  useWhen: [
    'Several callers drive the same group of classes through the same steps.',
    'A subsystem has an order or rules that callers keep getting wrong.',
    'You want the rest of the code to depend on a small interface of your own instead of a library or legacy module.',
  ],
  avoidWhen: [
    'There is one caller and a couple of simple calls.',
    'Callers need fine control of every part.',
    'The facade is collecting rules and features and turning into a god class.',
  ],
  inTheJdk: [
    { api: '`java.nio.file.Files.readString(path)`', explanation: 'One call opens a file, decodes it and closes it, hiding channels, providers and decoders.' },
    { api: '`java.net.URL.openStream()`', explanation: 'Documented as a shorthand for `openConnection().getInputStream()`.' },
  ],
  lookAlikes: [
    { pattern: 'Adapter', difference: 'An adapter makes one existing class fit an interface callers already expect; a facade defines a new, simpler interface over several classes.' },
    { pattern: 'Mediator', difference: 'A mediator sits between peers that all know it and talk through it; a facade is one-way, and the classes behind it never know it exists.' },
    { pattern: 'Proxy', difference: 'A proxy has the same interface as the one object it stands in for; a facade offers a different, simpler interface over many objects.' },
  ],
  problems: ['Coffee machine (Daily Grind)', 'Vending machine', 'Movie ticket booking', 'Food delivery'],
};

export default facadePattern;
