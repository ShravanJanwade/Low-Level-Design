import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { adapterDiagram } from '../lessons/adapter';

export const adapterPattern: PatternEntry = {
  id: 'adapter',
  name: 'Adapter',
  family: 'structural',
  intent: 'Make an existing class fit the interface your code expects by wrapping it in a class that translates every call, answer and failure.',
  analogy: 'A travel plug adapter: the charger keeps its plug, the wall keeps its socket, and the small adapter in between is the only thing that knows both shapes.',
  lessonId: 'adapter',
  diagram: adapterDiagram,
  skeleton: unitFiles('lessons/lesson-6-1-adapter/example', { only: ['BoilerThermometer.java', 'FahrenheitProbeAdapter.java', 'FahrenheitProbe.java', 'BrewController.java'] }),
  useWhen: [
    'A class does the job, but its interface does not match the one your code expects, and you cannot change it.',
    "You bring in a third-party library or legacy system and want to keep its names, units and error codes out of your domain.",
    'Several suppliers do the same job differently, and each should plug into one interface.',
  ],
  avoidWhen: [
    'You own both sides; change one of them to fit.',
    'The interfaces already match apart from a name.',
    'You want a simpler interface over a whole subsystem; use Facade.',
  ],
  inTheJdk: [
    { api: '`java.io.InputStreamReader`', explanation: 'Adapts a byte-based `InputStream` to the character-based `Reader` interface.' },
    { api: '`Arrays.asList(array)`', explanation: 'Presents an array through the `List` interface, as a view rather than a copy.' },
    { api: '`Executors.callable(Runnable)`', explanation: 'Wraps a `Runnable` as a `Callable` that returns null.' },
  ],
  lookAlikes: [
    { pattern: 'Decorator', difference: 'A decorator keeps the interface of the object it wraps and adds behavior. An adapter changes the interface so a class fits.' },
    { pattern: 'Facade', difference: 'A facade puts a new, simpler interface in front of many classes. An adapter fits one class to an interface that already exists.' },
    { pattern: 'Proxy', difference: 'A proxy offers the same interface as its subject and controls access to it. An adapter offers a different interface than the class it wraps.' },
    { pattern: 'Bridge', difference: 'Bridge is designed up front so abstraction and implementation can vary separately. Adapter is fitted afterwards to make existing classes work together.' },
  ],
  problems: ['Payment flow', 'Notification service'],
};

export default adapterPattern;
