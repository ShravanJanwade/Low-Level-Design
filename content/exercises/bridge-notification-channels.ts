import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('bridge-notification-channels');

export const bridgeNotificationChannelsExercise: Exercise = {
  id: 'bridge-notification-channels',
  kind: 'refactor',
  title: 'Separate notification types from delivery channels',
  minutes: 20,
  openFirst: 'dailygrind/notify/Notification.java',
  lessonId: 'bridge',
  brief: `Daily Grind sends two kinds of notification, order ready and promo, over two channels, email and text message. Each pair is its own class: \`OrderReadyEmail\`, \`OrderReadySms\`, \`PromoEmail\` and \`PromoSms\`. Push notifications are next, and that would mean two more pair classes. Split the two dimensions with a Bridge, all in \`dailygrind.notify\`:

- implement the \`Channel\` interface (already written; leave it unchanged) in \`EmailChannel\` and \`SmsChannel\`, moving each channel's rules out of the pair classes. Email sends \`EMAIL to <recipient> | <subject> | <body>\`. A text message sends \`SMS to <recipient>: <body>\`, and a body longer than 60 characters is cut to its first 57 characters plus \`...\`;
- add \`PushChannel\`, which sends \`PUSH to <recipient>: <subject>\`;
- turn \`Notification\` into an abstract class that keeps its \`Channel\` in a private final field, takes it in a protected constructor (rejecting \`null\`), and implements \`send(recipient)\` by handing the recipient, its \`subject()\` and its \`body()\` to the channel;
- create \`OrderReadyNotification(Channel channel, int orderNumber)\` and \`PromoNotification(Channel channel, String drink, int percentOff)\` with public constructors, moving each subject and body out of the pair classes;
- delete the four pair classes, then update \`Main\`, which still names them.

The tests build your classes by name, so they compile before the classes exist.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.notify.Main',
  hints: [
    'Start on the channel side. `EmailChannel` and `SmsChannel` each implement `Channel`, and the body of each `deliver` is the last line of the matching pair class, with the subject and body passed in. The 60-character rule moves into `SmsChannel` and nowhere else.',
    'Make `Notification` an abstract class with `private final Channel channel`, a protected constructor that calls `Objects.requireNonNull(channel, "channel")`, and abstract `subject()` and `body()` methods. Then `send` is one line: `return channel.deliver(recipient, subject(), body());`',
    '`OrderReadyNotification` and `PromoNotification` extend `Notification`, pass the channel to `super`, and return the subject and body text from the old pair classes. Delete the four pair classes, write `PushChannel`, and rebuild `Main` with calls such as `new OrderReadyNotification(new SmsChannel(), 42).send("555-0101")`.',
  ],
  solutionNotes: `Each pair class mixed two decisions. Its subject and body said *what* to tell the customer, and its last line said *how* to deliver it. The refactor gives each decision its own hierarchy: \`Notification\` and its two subclasses on one side, \`Channel\` and its three implementations on the other, joined by the \`channel\` field. Two types and three channels are now five classes instead of six, and the gap grows with every new entry on either side.

The 60-character rule now lives only in \`SmsChannel\`, so a change to it is one edit. Push needed one new class and no edit to any notification, and the hidden test proves the point from the other direction: a notification works even with a channel written as a lambda. The design checks confirm the shape: \`Notification\` is an abstract class holding a \`Channel\`, notifications never depend on a concrete channel, channels never mention notifications, and the four pair classes are gone.`,
  testLessons: {
    'dailygrind.notify.NotificationChannelsTest': 'bridge',
    'dailygrind.notify.NotificationChannelsHiddenTest': 'bridge',
    'dailygrind.notify.BridgeDesignTest': 'bridge',
  },
};

export default bridgeNotificationChannelsExercise;
