/** Module 3 terms from lessons 3.5 to 3.8: dependency inversion, dependency injection, composition, programming to interfaces. */
import type { GlossaryTerm } from '../../types';

const DIP = 'dip';
const DI = 'dependency-injection';
const COI = 'composition-over-inheritance';
const PTI = 'program-to-interface';

const terms: GlossaryTerm[] = [
  {
    id: 'dependency-inversion-principle',
    term: 'Dependency Inversion Principle (DIP)',
    aliases: ['Dependency Inversion Principle', 'DIP', 'dependency inversion'],
    definition: 'High-level policy and low-level details both depend on abstractions the policy owns, so details plug in without the policy changing.',
    example: 'public OrderService(OrderRepository repository) { ... }',
    category: 'ood',
    lessons: [DIP],
  },
  {
    id: 'high-level-policy',
    term: 'high-level policy',
    aliases: ['high-level module', 'high-level modules', 'policy code'],
    definition: 'The code that makes the business decisions, such as how orders are numbered or priced, rather than how data is stored or sent.',
    category: 'ood',
    lessons: [DIP],
  },
  {
    id: 'low-level-detail',
    term: 'low-level detail',
    aliases: ['low-level details', 'low-level module', 'low-level modules'],
    definition: 'Code that handles a mechanism, such as a database, a file, the network or a vendor library, rather than a business decision.',
    category: 'ood',
    lessons: [DIP],
  },
  {
    id: 'object-graph',
    term: 'object graph',
    aliases: ['object graphs'],
    definition: 'The objects a program creates and the references between them, such as a till holding its menu, happy hour and printer.',
    category: 'ood',
    lessons: [DI],
  },
  {
    id: 'hidden-dependency',
    term: 'hidden dependency',
    aliases: ['hidden dependencies'],
    definition: 'A collaborator a class creates or fetches inside its own code, so its constructor does not show it and callers cannot replace it.',
    example: 'private final HappyHour happyHour = new HappyHour();',
    category: 'ood',
    lessons: [DI],
  },
  {
    id: 'clock',
    term: 'Clock',
    aliases: ['java.time.Clock'],
    definition: 'The java.time class that supplies the current instant and time zone. Inject one, and tests can pass Clock.fixed for any moment.',
    example: 'LocalTime now = LocalTime.now(clock);',
    category: 'java',
    lessons: [DI],
  },
  {
    id: 'dependency-injection-container',
    term: 'dependency injection container',
    aliases: ['DI container', 'IoC container', 'injection container'],
    definition: 'A framework part that creates your objects at startup and passes each one its collaborators, matching constructor parameters by type.',
    category: 'ood',
    lessons: [DI],
  },
  {
    id: 'spring-framework',
    term: 'Spring Framework',
    aliases: ['Spring'],
    definition: 'A widely used Java framework whose container creates application objects and injects their collaborators, usually through constructors.',
    category: 'java',
    lessons: [DI],
  },
  {
    id: 'setter-injection',
    term: 'setter injection',
    definition: 'Passing a collaborator through a setter after construction. It suits optional collaborators, but the object can be used half-built.',
    category: 'ood',
    lessons: [DI],
  },
  {
    id: 'service-locator',
    term: 'service locator',
    aliases: ['service locators'],
    definition: 'A registry that classes call to fetch their collaborators. It hides dependencies inside method bodies, so injection is usually better.',
    category: 'patterns',
    lessons: [DI],
  },
  {
    id: 'class-explosion',
    term: 'class explosion',
    aliases: ['combinatorial explosion', 'subclass explosion', 'inheritance explosion'],
    definition: 'A design with one subclass per combination of options, so the number of classes multiplies every time an option is added.',
    example: 'class IcedOatLatte extends OatLatte { ... }',
    category: 'ood',
    lessons: [COI],
  },
  {
    id: 'self-use',
    term: 'self-use',
    aliases: ['self-call', 'self-calls'],
    definition: "A class calling its own overridable methods. Subclasses that override them change the parent's behavior, often by surprise.",
    category: 'ood',
    lessons: [COI],
  },
  {
    id: 'forwarding',
    term: 'forwarding',
    aliases: ['forwarding method', 'forwarding methods', 'forwarding class'],
    definition: 'A method that passes a call straight on to an object the class holds, so the class reuses that object without extending it.',
    example: 'public void stamp() { given++; card.stamp(); }',
    category: 'ood',
    lessons: [COI],
  },
  {
    id: 'program-to-an-interface',
    term: 'program to an interface',
    aliases: ['programming to an interface', 'program to interfaces', 'code to an interface'],
    definition: 'Declaring fields, parameters and return types by the role you need, such as List or CardTerminal, rather than by the class that provides it.',
    example: 'private final List<String> approvals = new ArrayList<>();',
    category: 'ood',
    lessons: [PTI],
  },
];

export default terms;
