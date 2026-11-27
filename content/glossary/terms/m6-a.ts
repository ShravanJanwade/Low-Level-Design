/** Module 6 terms from lessons 6.2 to 6.5: Decorator, Facade, Proxy and Composite. */
import type { GlossaryTerm } from '../../types';

const DEC = 'decorator';
const FAC = 'facade';
const PRX = 'proxy';
const CMP = 'composite';

const terms: GlossaryTerm[] = [
  {
    id: 'decorator-pattern',
    term: 'Decorator pattern',
    aliases: ['Decorator', 'decorators'],
    definition: 'A structural pattern that wraps an object in another with the same interface, adding behavior in layers without changing the wrapped class.',
    example: 'Drink drink = new WhippedCream(new OatMilk(new Espresso()));',
    category: 'patterns',
    lessons: [DEC, PRX],
  },
  {
    id: 'wrapper',
    term: 'wrapper',
    aliases: ['wrappers'],
    definition: 'An object that holds another object and receives calls in its place, passing them on and possibly adding or changing behavior.',
    example: 'new BufferedReader(new FileReader("orders.csv"))',
    category: 'ood',
    lessons: [DEC, PRX],
  },
  {
    id: 'facade-pattern',
    term: 'Facade pattern',
    aliases: ['Facade', 'facades', 'façade'],
    definition: 'A structural pattern that gives a complicated subsystem one simple entry point, so callers make one call instead of coordinating many classes.',
    example: 'Receipt receipt = checkout.placeOrder(cart, card);',
    category: 'patterns',
    lessons: [FAC],
  },
  {
    id: 'subsystem',
    term: 'subsystem',
    aliases: ['subsystems'],
    definition: 'A group of classes that work together on one area, such as payments or inventory, and can be used as a unit.',
    category: 'ood',
    lessons: [FAC],
  },
  {
    id: 'proxy-pattern',
    term: 'Proxy pattern',
    aliases: ['Proxy', 'proxies'],
    definition: 'A structural pattern where a stand-in with the same interface controls access to a real object, for example by caching, delaying or blocking calls.',
    example: 'PriceService prices = new CachingPriceService(new SupplierPriceService());',
    category: 'patterns',
    lessons: [PRX, DEC],
  },
  {
    id: 'virtual-proxy',
    term: 'virtual proxy',
    aliases: ['virtual proxies', 'lazy proxy'],
    definition: 'A proxy that delays creating an expensive real object until the first call that actually needs it.',
    category: 'patterns',
    lessons: [PRX],
  },
  {
    id: 'protection-proxy',
    term: 'protection proxy',
    aliases: ['protection proxies', 'access proxy'],
    definition: 'A proxy that checks whether the caller may perform an operation before passing the call on to the real object.',
    category: 'patterns',
    lessons: [PRX],
  },
  {
    id: 'caching-proxy',
    term: 'caching proxy',
    aliases: ['caching proxies', 'cache proxy'],
    definition: 'A proxy that remembers answers from the real object and returns the saved answer for a repeated request instead of asking again.',
    category: 'patterns',
    lessons: [PRX],
  },
  {
    id: 'remote-proxy',
    term: 'remote proxy',
    aliases: ['remote proxies'],
    definition: 'A local object that looks like the real one but sends each call over the network to an object in another process.',
    category: 'patterns',
    lessons: [PRX],
  },
  {
    id: 'dynamic-proxy',
    term: 'dynamic proxy',
    aliases: ['dynamic proxies', 'java.lang.reflect.Proxy'],
    definition: 'A proxy class Java generates at run time for the interfaces you name, routing every method call to one InvocationHandler you write.',
    example: 'Proxy.newProxyInstance(loader, new Class<?>[] {PriceService.class}, handler)',
    category: 'java',
    lessons: [PRX],
  },
  {
    id: 'composite-pattern',
    term: 'Composite pattern',
    aliases: ['Composite', 'composites'],
    definition: 'A structural pattern that gives single objects and groups of them one interface, so code can treat a whole tree like one object.',
    example: 'long total = menu.priceCents(); // a section adds up its children',
    category: 'patterns',
    lessons: [CMP],
  },
  {
    id: 'leaf',
    term: 'leaf',
    aliases: ['leaves', 'leaf node', 'leaf nodes'],
    definition: 'In a tree of objects, an element with no children, such as a file in a folder tree or an item on a menu.',
    category: 'patterns',
    lessons: [CMP],
  },
  {
    id: 'part-whole-hierarchy',
    term: 'part-whole hierarchy',
    aliases: ['part-whole hierarchies', 'whole-part hierarchy'],
    definition: 'A tree in which groups contain parts that may themselves be groups, such as a menu of sections holding items and smaller sections.',
    category: 'patterns',
    lessons: [CMP],
  },
];

export default terms;
