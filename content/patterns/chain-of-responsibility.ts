import type { PatternEntry } from '../types';
import { unitFiles } from '../java';
import { intakeChainDiagram } from '../lessons/chain-of-responsibility';

export const chainOfResponsibilityPattern: PatternEntry = {
  id: 'chain-of-responsibility',
  name: 'Chain of Responsibility',
  family: 'behavioral',
  intent: 'Pass a request along a chain of handlers, each of which answers it or hands it to the next, so the sender never has to pick the receiver.',
  analogy: 'A help line passes your call from agent to supervisor to manager until someone can solve the problem, and you only ever dial one number.',
  lessonId: 'chain-of-responsibility',
  diagram: intakeChainDiagram,
  skeleton: unitFiles('lessons/lesson-7-6-chain-of-responsibility/example', { only: ['OrderHandler.java', 'SizeLimit.java', 'Kitchen.java', 'IntakeChains.java'] }),
  useWhen: [
    'Several objects may deal with a request, and the sender should not choose between them.',
    'The handlers, or their order, change per channel or over time.',
    'Each check should be written, tested and reused on its own, as middleware is.',
  ],
  avoidWhen: [
    'There are two fixed checks that will never change; a couple of if statements are clearer.',
    'Every request must reach one known receiver; call it directly.',
    'Every handler must run and their answers combine; loop over a list of rules.',
  ],
  inTheJdk: [
    { api: '`ClassLoader.loadClass`', explanation: 'Each loader hands the request to its parent first and searches for the class itself only when the parent cannot find it.' },
    { api: '`java.util.logging.Logger`', explanation: 'A log record goes to the logger’s own handlers, then to its parent’s handlers, up to the root logger.' },
  ],
  lookAlikes: [
    { pattern: 'Decorator', difference: 'A decorator always calls the object it wraps and adds to the result; a handler may answer and stop the request.' },
    { pattern: 'Composite', difference: 'In a Composite, one call fans out to every child; in a chain, a request travels one link at a time and usually stops at the first handler that answers.' },
    { pattern: 'Observer', difference: 'Observer delivers an event to every subscriber; a chain hands a request from one handler to the next until one takes it.' },
  ],
  problems: ['Vending machine', 'Logger framework', 'ATM', 'HTTP router with middleware', 'Multi-level cache'],
};

export default chainOfResponsibilityPattern;
