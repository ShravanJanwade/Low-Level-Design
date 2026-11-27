import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { proxyDiagram } from '../lessons/proxy';

export const proxyPattern: PatternEntry = {
  id: 'proxy',
  name: 'Proxy',
  family: 'structural',
  intent: 'Stand in for another object with the same interface and control how calls reach it, whether by creating it late, checking permissions, saving answers or crossing the network.',
  analogy: 'A receptionist screens visitors at the front desk, answers simple questions from memory and sends people through only when they really need the director.',
  lessonId: 'proxy',
  diagram: proxyDiagram,
  skeleton: unitFiles('lessons/lesson-6-4-proxy/example', { only: ['PriceService.java', 'SupplierPriceService.java', 'CachingPriceService.java', 'Main.java'] }),
  useWhen: [
    'The real object is slow to call and the same questions repeat (caching proxy).',
    'The real object is expensive to create and not always needed (virtual proxy).',
    'Some callers may use only some operations (protection proxy).',
    'The real object lives in another process or machine (remote proxy).',
  ],
  avoidWhen: [
    'The real object is fast and cheap to call.',
    'Callers must always see the latest value, and a cache would serve stale answers.',
    'You want to change the answers rather than control access; use a decorator.',
  ],
  inTheJdk: [
    { api: '`Collections.unmodifiableList(list)`', explanation: 'A protection proxy: reads go through to your list, and writes throw `UnsupportedOperationException`.' },
    { api: '`java.lang.reflect.Proxy`', explanation: 'Builds proxy classes at run time that send every call to one `InvocationHandler`.' },
    { api: '`java.rmi` stubs', explanation: 'Local objects that implement a remote interface and send each call over the network.' },
  ],
  lookAlikes: [
    {
      pattern: 'Decorator',
      difference: 'A decorator adds behavior and changes the result, and the client chooses which layers to stack; a proxy controls access to one real object and returns what that object would return.',
    },
    {
      pattern: 'Adapter',
      difference: 'An adapter gives the wrapped object a different interface; a proxy offers exactly the same interface as the object it stands in for.',
    },
    {
      pattern: 'Facade',
      difference: 'A facade puts a new, simpler interface in front of many classes; a proxy stands in for one object with that object’s own interface.',
    },
  ],
  problems: ['Connection pool', 'LRU cache', 'Multi-level cache', 'Rate limiter'],
};

export default proxyPattern;
