import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('abstract-vs-interface-notifier');

export const abstractVsInterfaceNotifierExercise: Exercise = {
  id: 'abstract-vs-interface-notifier',
  kind: 'extend',
  title: 'Model Notifier as an interface',
  minutes: 15,
  openFirst: 'dailygrind/notify/OrderService.java',
  lessonId: 'abstract-vs-interface',
  brief: `Daily Grind tells customers their drink is ready by email, and \`OrderService\` is wired straight to \`EmailNotifier\`. Now some customers want a text message, a Short Message Service (SMS) message, instead.

Model the role as an interface:

- create an interface \`Notifier\` in \`dailygrind.notify\` with \`void send(Customer customer, String message)\`;
- give it a default method \`sendToAll(List<Customer> customers, String message)\` that sends the message to each customer;
- make \`EmailNotifier\` implement \`Notifier\`, and keep its output: \`EMAIL to ana@example.com: <message>\`;
- add \`SmsNotifier\`, which implements \`Notifier\`, records \`SMS to <phone>: <message>\` and has a \`sent()\` method like \`EmailNotifier\`;
- an SMS carries at most 160 characters: send a longer message as its first 157 characters plus \`...\`;
- a customer without a phone number cannot get an SMS: throw \`IllegalArgumentException\`;
- change \`OrderService\` so it depends on \`Notifier\` only, and works with any notifier, including ones written later.

Use **Add interface** and **Add class** in the file tree to create the files.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.notify.Main',
  hints: [
    'Start with what `OrderService` needs from a notifier: one method, `send(Customer, String)`. That method is the heart of the interface.',
    'Write `public interface Notifier { void send(Customer customer, String message); }`, then `EmailNotifier implements Notifier` and a new `SmsNotifier implements Notifier`. Change the field and constructor parameter of `OrderService` to the type `Notifier`.',
    'For the long-message rule, keep `message.substring(0, 157)` and add `"..."`. For `sendToAll`, add `default void sendToAll(List<Customer> customers, String message)` to the interface and call `send` in a loop.',
  ],
  solutionNotes: `\`Notifier\` names the role, one method that every channel provides, and \`OrderService\` now depends only on it. Email, SMS, or a notifier written next year all plug in without touching the order code. The hidden tests prove it with a notifier the service has never seen, built at run time from the interface.

\`sendToAll\` is a default method: it is written once, in terms of \`send\`, and every notifier gets it for free. It needs no fields, which is exactly what interface code is allowed to do.

The two notifiers still repeat the small \`sent\` list. If more channels arrive and they share real code, add an abstract class that implements \`Notifier\` and holds that list: the "both" option from the lesson.`,
  testLessons: {
    'dailygrind.notify.NotifierTest': 'abstract-vs-interface',
    'dailygrind.notify.NotifierHiddenTest': 'abstract-vs-interface',
    'dailygrind.notify.NotifierDesignTest': 'abstract-vs-interface',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'OrderService',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'notifier', type: 'Notifier', isFinal: true }],
        methods: [
          { visibility: '+', name: 'OrderService', params: 'notifier: Notifier', returns: '' },
          { visibility: '+', name: 'orderReady', params: 'customer: Customer, drink: String', returns: 'void' },
        ],
      },
      {
        id: 'notifier',
        name: 'Notifier',
        kind: 'interface',
        x: 54,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'send', params: 'customer: Customer, message: String', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'sendToAll', params: 'customers: List<Customer>, message: String', returns: 'void' },
        ],
      },
      {
        id: 'email',
        name: 'EmailNotifier',
        kind: 'class',
        x: 40,
        y: 26,
        fields: [{ visibility: '-', name: 'sent', type: 'List<String>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'send', params: 'customer: Customer, message: String', returns: 'void' },
          { visibility: '+', name: 'sent', params: '', returns: 'List<String>' },
        ],
      },
      {
        id: 'sms',
        name: 'SmsNotifier',
        kind: 'class',
        x: 86,
        y: 26,
        fields: [{ visibility: '-', name: 'sent', type: 'List<String>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'send', params: 'customer: Customer, message: String', returns: 'void' },
          { visibility: '+', name: 'sent', params: '', returns: 'List<String>' },
        ],
      },
    ],
    relations: [
      { id: 'uses', from: 'service', to: 'notifier', kind: 'association', navigable: true, label: 'notifier', toMultiplicity: '1' },
      { id: 'email-realizes', from: 'email', to: 'notifier', kind: 'realization' },
      { id: 'sms-realizes', from: 'sms', to: 'notifier', kind: 'realization' },
    ],
  },
};

export default abstractVsInterfaceNotifierExercise;
