import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/notification-service';

/** The service's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'service',
      name: 'NotificationService',
      kind: 'class',
      x: 2,
      y: 14,
      fields: [
        { visibility: '-', name: 'channels', type: 'Map<ChannelType, Channel>', isFinal: true },
        { visibility: '-', name: 'templates', type: 'Map<String, Template>', isFinal: true, since: 1 },
        { visibility: '-', name: 'subscribers', type: 'Map<String, Map<String, Subscription>>', isFinal: true, since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'send', params: 'user, message, type', returns: 'void' },
        { visibility: '+', name: 'defineTemplate', params: 'topic, subject, body', returns: 'void', since: 1 },
        { visibility: '+', name: 'subscribe', params: 'user, topic, channels', returns: 'void', since: 1 },
        { visibility: '+', name: 'publish', params: 'topic, values', returns: 'PublishResult', since: 1 },
      ],
    },
    {
      id: 'template',
      name: 'Template',
      kind: 'record',
      x: 2,
      y: 52,
      fields: [
        { visibility: '-', name: 'subject', type: 'String', isFinal: true },
        { visibility: '-', name: 'body', type: 'String', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'render', params: 'values', returns: 'Message' }],
    },
    {
      id: 'subscription',
      name: 'Subscription',
      kind: 'record',
      x: 44,
      y: 52,
      fields: [
        { visibility: '-', name: 'user', type: 'User', isFinal: true },
        { visibility: '-', name: 'channels', type: 'Set<ChannelType>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'sleeper',
      name: 'Sleeper',
      kind: 'interface',
      x: 128,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'sleep', params: 'duration: Duration', returns: 'void', isAbstract: true }],
    },
    {
      id: 'retry',
      name: 'RetryingChannel',
      kind: 'class',
      x: 94,
      y: 16,
      fields: [
        { visibility: '-', name: 'inner', type: 'Channel', isFinal: true },
        { visibility: '-', name: 'maxAttempts', type: 'int', isFinal: true },
        { visibility: '-', name: 'firstDelay', type: 'Duration', isFinal: true },
        { visibility: '-', name: 'sleeper', type: 'Sleeper', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'send', params: 'user, message', returns: 'void' }],
    },
    {
      id: 'limit',
      name: 'RateLimitedChannel',
      kind: 'class',
      x: 146,
      y: 16,
      fields: [
        { visibility: '-', name: 'inner', type: 'Channel', isFinal: true },
        { visibility: '-', name: 'perSecond', type: 'int', isFinal: true },
        { visibility: '-', name: 'clock', type: 'Clock', isFinal: true },
        { visibility: '-', name: 'sentInWindow', type: 'int' },
      ],
      methods: [{ visibility: '+', name: 'send', params: 'user, message', returns: 'void' }],
    },
    {
      id: 'channel',
      name: 'Channel',
      kind: 'interface',
      x: 112,
      y: 40,
      fields: [],
      methods: [
        { visibility: '+', name: 'type', params: '', returns: 'ChannelType', isAbstract: true },
        { visibility: '+', name: 'send', params: 'user: User, message: Message', returns: 'void', isAbstract: true },
      ],
    },
    {
      id: 'email',
      name: 'EmailChannel',
      kind: 'class',
      x: 70,
      y: 62,
      fields: [{ visibility: '-', name: 'provider', type: 'EmailProvider', isFinal: true }],
      methods: [{ visibility: '+', name: 'send', params: 'user, message', returns: 'void' }],
    },
    {
      id: 'sms',
      name: 'SmsChannel',
      kind: 'class',
      x: 112,
      y: 62,
      fields: [{ visibility: '-', name: 'provider', type: 'SmsProvider', isFinal: true }],
      methods: [{ visibility: '+', name: 'send', params: 'user, message', returns: 'void' }],
    },
    {
      id: 'push',
      name: 'PushChannel',
      kind: 'class',
      x: 152,
      y: 62,
      fields: [{ visibility: '-', name: 'provider', type: 'PushProvider', isFinal: true }],
      methods: [{ visibility: '+', name: 'send', params: 'user, message', returns: 'void' }],
    },
    {
      id: 'provider',
      name: 'EmailProvider',
      kind: 'class',
      x: 70,
      y: 84,
      fields: [{ visibility: '-', name: 'sent', type: 'List<String>', isFinal: true }],
      methods: [{ visibility: '+', name: 'sendEmail', params: 'to, subject, body', returns: 'void' }],
    },
  ],
  relations: [
    { id: 'r-channels', from: 'service', to: 'channel', kind: 'association', navigable: true, label: 'channels', toMultiplicity: '1..*', field: 'channels' },
    { id: 'r-email', from: 'email', to: 'channel', kind: 'realization' },
    { id: 'r-sms', from: 'sms', to: 'channel', kind: 'realization' },
    { id: 'r-push', from: 'push', to: 'channel', kind: 'realization' },
    { id: 'r-adaptee', from: 'email', to: 'provider', kind: 'association', navigable: true, label: 'provider', toMultiplicity: '1', field: 'provider' },
    { id: 'r-templates', from: 'service', to: 'template', kind: 'association', navigable: true, label: 'templates', toMultiplicity: '0..*', field: 'templates' },
    { id: 'r-subs', from: 'service', to: 'subscription', kind: 'association', navigable: true, label: 'subscribers', toMultiplicity: '0..*', field: 'subscribers' },
    { id: 'r-retry', from: 'retry', to: 'channel', kind: 'realization' },
    { id: 'r-limit', from: 'limit', to: 'channel', kind: 'realization' },
    { id: 'r-sleeper', from: 'retry', to: 'sleeper', kind: 'association', navigable: true, label: 'sleeper', toMultiplicity: '1', field: 'sleeper' },
  ],
  stages: [
    {
      caption: 'Part 1: NotificationService knows only the Channel interface. Each channel adapts one provider; EmailProvider stands for all three.',
      add: ['service', 'channel', 'email', 'sms', 'push', 'provider', 'r-channels', 'r-email', 'r-sms', 'r-push', 'r-adaptee'],
      focus: ['channel'],
    },
    {
      caption: 'Part 2: topics get templates and subscriptions, and publish notifies every subscriber on the channels they chose.',
      add: ['template', 'subscription', 'r-templates', 'r-subs'],
      focus: ['template', 'subscription'],
    },
    {
      caption: 'Part 3: RetryingChannel and RateLimitedChannel each are a Channel and hold one in their inner field, with time and waiting injected. The service does not change.',
      add: ['sleeper', 'retry', 'limit', 'r-retry', 'r-limit', 'r-sleeper'],
      focus: ['retry', 'limit'],
    },
  ],
};

/** One subscriber's text during a publish, with the gateway failing once. */
const publishSequence: SequenceSpec = {
  participants: [
    { id: 'driver', label: 'driver', kind: 'actor' },
    { id: 'service', label: 'service: NotificationService' },
    { id: 'retry', label: 'texts: RetryingChannel' },
    { id: 'limit', label: 'limit: RateLimitedChannel' },
    { id: 'sms', label: 'sms: SmsChannel' },
    { id: 'sleeper', label: 'sleeper: Sleeper' },
  ],
  messages: [
    {
      from: 'driver',
      to: 'service',
      label: 'publish("orders", {orderId=1042})',
      kind: 'sync',
      caption: 'The driver publishes one event. The service checks that every placeholder but {name} has a value before anything is sent.',
    },
    {
      from: 'service',
      to: 'retry',
      label: 'send(ana, message)',
      kind: 'sync',
      caption: "For Ana's text, the service calls the channel it holds for SMS. It cannot tell that this channel is two wrappers around SmsChannel.",
    },
    { from: 'retry', to: 'limit', label: 'send(ana, message)', kind: 'sync', caption: 'The retrying wrapper passes the call on...' },
    {
      from: 'limit',
      to: 'sms',
      label: 'send(ana, message)',
      kind: 'sync',
      caption: '...the rate limiter counts it against this second and passes it on, and the gateway is down.',
    },
    { from: 'sms', to: 'retry', label: 'DeliveryException', kind: 'return', caption: 'The failure travels back to the retrying wrapper, which catches only DeliveryException.' },
    { from: 'retry', to: 'sleeper', label: 'sleep(1 s)', kind: 'sync', caption: 'It waits one second through the injected sleeper; in tests that only moves a ManualClock.' },
    {
      from: 'retry',
      to: 'limit',
      label: 'send(ana, message)',
      kind: 'sync',
      caption: 'The second attempt falls in a new second, so the limiter lets it straight through and the text is sent.',
    },
    {
      from: 'service',
      to: 'driver',
      label: 'PublishResult(3, [u1 by EMAIL: ...])',
      kind: 'return',
      caption: 'A failure that outlasts every retry is collected, not thrown, so one bad delivery never stops the rest.',
    },
  ],
};

const parts = [
  problemPart('notification-service', 1, diagram, {
    requirement: 'Part 1: send a message to a user by email, text message or push notification.',
    brief: `Build three channels and the service that uses them. \`User\` (an id, a name and an address per channel), \`Message\` (a subject and a body), \`ChannelType\`, the \`Channel\` interface, \`MissingContactException\` and three provider stand-ins are given. The providers play third-party clients, each with its own method, and record what they send:

- \`EmailChannel(EmailProvider)\` calls \`sendEmail(address, subject, body)\`.
- \`SmsChannel(SmsProvider)\` calls \`sendText(phone, text)\`, where the text is \`subject + ": " + body\`. The gateway refuses more than 160 characters, so a longer text is cut to its first 157 characters followed by \`...\`.
- \`PushChannel(PushProvider)\` calls \`push(deviceToken, subject, body)\`.
- \`NotificationService(List<Channel> channels)\` keeps one channel per type and refuses two of the same type with \`IllegalArgumentException\`. \`void send(User user, Message message, ChannelType type)\` sends through that type's channel.

Each channel throws \`MissingContactException\` when the user has no address for it, and nothing is sent. Sending on a type the service has no channel for throws \`IllegalArgumentException\`. A design check makes sure \`NotificationService\` knows only the \`Channel\` interface, never a concrete channel or a provider.`,
    hints: [
      "Each channel is an adapter: it takes our `Message` and calls its provider's own method, with the address it finds on the user.",
      'Look the address up with `user.addressFor(type())`, and turn an empty `Optional` into `MissingContactException` with `orElseThrow` before calling the provider.',
      'Keep the channels in an `EnumMap<ChannelType, Channel>` filled from the list; `putIfAbsent` returning something means a duplicate. For a long text, cut with `text.substring(0, 157) + "..."`.',
    ],
    solutionNotes:
      'Each channel is an [[adapter-pattern|adapter]]: the providers each have their own method, and the channel turns our `Message` into that call. `NotificationService` keeps the channels in an `EnumMap` and only ever calls the `Channel` interface, which a design check enforces, so a new channel never edits the service. The 160-character rule lives in `SmsChannel`, the one class that knows about text messages.',
    openFirst: 'notification/channel/EmailChannel.java',
  }),
  problemPart('notification-service', 2, diagram, {
    requirement: "Part 2: users subscribe to topics and choose the channels they want for each, and every topic's message comes from a template.",
    brief: `Users now choose what they hear about, and how. \`PublishResult\` (a count of deliveries and a list of failures) is given, and \`NotificationService\` gets four methods:

- \`void defineTemplate(String topic, String subject, String body)\` sets the topic's template, replacing any earlier one. Placeholders look like \`{orderId}\`.
- \`void subscribe(User user, String topic, Set<ChannelType> channels)\` remembers the user's choice for that topic, replacing any earlier one. An empty set throws \`IllegalArgumentException\`, and a channel the user has no address for throws \`MissingContactException\`.
- \`void unsubscribe(String userId, String topic)\` forgets it; an unknown subscription changes nothing.
- \`PublishResult publish(String topic, Map<String, String> values)\` fills in the template for each subscriber and sends it on each channel they chose.

\`{name}\` is always the subscriber's name, and every other placeholder takes its value from \`values\`. A topic with no template, or a placeholder with no value, throws \`IllegalArgumentException\` before anything is sent. Subscribers hear in the order they subscribed, each on email, then text, then push, and the result counts every message sent, with no failures yet. The part 1 rules still hold.`,
    hints: [
      'Keep one subscription per user per topic, in the order they subscribed: a `LinkedHashMap` keyed by user id, one per topic, keeps the order and makes subscribing again a simple replace.',
      'A template can list its placeholders with a regular expression such as `\\{(\\w+)}`. Check them all against the values, skipping `name`, before the first send.',
      "Keep the chosen channels in an `EnumSet`, which runs in the enum's order: email, text, push. Publish is then two loops, over the subscribers and then over their channels.",
    ],
    solutionNotes:
      "Subscriptions are the observers of a topic: `publish` walks the topic's subscribers and notifies each one through the channels they chose, without the publisher knowing who is listening. That is the [[observer-pattern|Observer pattern]], with the channels doing the delivery. `Template` checks every placeholder before the first send, so a missing value never leaves half the subscribers notified.",
    openFirst: 'notification/service/NotificationService.java',
  }),
  problemPart('notification-service', 3, diagram, {
    requirement: 'Part 3: providers fail now and then and each has a rate limit, so deliveries need retries with backoff and a limit per channel.',
    brief: `Providers now fail sometimes, and the text gateway takes only so many messages a second. \`Sleeper\` (waits for a \`Duration\`), \`DeliveryException\` and \`ManualClock\` are given, and each provider's \`failNext(n)\` makes its next n calls throw \`DeliveryException\`. Build two channels that wrap another channel:

- \`RetryingChannel(Channel inner, int maxAttempts, Duration firstDelay, Sleeper sleeper)\` tries up to \`maxAttempts\` times. After a \`DeliveryException\` it waits \`firstDelay\`, then twice as long before each later attempt (1 s, 2 s, 4 s), and if the last attempt fails, it throws that exception. Other exceptions, such as \`MissingContactException\`, are never retried.
- \`RateLimitedChannel(Channel inner, int perSecond, Clock clock, Sleeper sleeper)\` lets at most \`perSecond\` sends through in each second of clock time, from \`09:00:00.000\` up to but not including \`09:00:01.000\`. When the current second is full, it waits until the next second starts, then sends. Every call counts, even one the provider then fails.
- Both report the type of the channel they wrap, and both refuse settings that make no sense (fewer than one attempt or one send a second, or a negative delay) with \`IllegalArgumentException\`.

\`publish\` now catches a \`DeliveryException\` for one delivery, records \`"<userId> by <TYPE>: <message>"\` in the result's failures, such as \`u1 by EMAIL: email provider unavailable\`, and carries on with the rest. Nothing may really wait or read the system clock: tests pass a sleeper that only moves the \`ManualClock\`.`,
    hints: [
      'Each wrapper implements `Channel` and holds the `Channel` it wraps, so wrappers stack: a retrying channel around a rate-limited one around `SmsChannel` is still just a `Channel` to the service.',
      'Retrying is a loop: try `inner.send`; on `DeliveryException`, rethrow if this was the last attempt, otherwise `sleeper.sleep(delay)` and double the delay.',
      'For the limit, keep the start of the current second, `clock.instant().truncatedTo(ChronoUnit.SECONDS)`, and a count. When the count reaches the limit, sleep until that second plus one, then start a new window with the count at zero.',
    ],
    solutionNotes:
      'Retries and rate limits are [[decorator-pattern|decorators]]: each implements `Channel`, wraps another `Channel` and adds one behavior, so `Main` stacks them per channel and neither the service nor the channels change. Wrapping the limiter inside the retrier makes every attempt count against the limit, which is what the provider sees. Time comes only from the injected `Clock` and `Sleeper`, so a test of a two-second backoff runs in microseconds.',
    openFirst: 'notification/channel/RetryingChannel.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'notification-service',
  number: 11,
  title: 'Notification service',
  tier: 1,
  flagship: false,
  styles: ['OOD', 'CD'],
  minutes: 60,
  prompt: 'Design a service that sends notifications to users by email, text message and push.',
  askTheInterviewer: [
    {
      q: 'Which channels must we support?',
      answer: 'Email, text message (Short Message Service, or SMS) and push to a phone app. More, such as chat apps, will come.',
      importance: 'mustAsk',
      why: '"More will come" makes the channel the main [[variation-point|variation point]]: one interface, one class per channel, and a service that never names a concrete channel.',
    },
    {
      q: 'Do the channels talk to outside providers?',
      answer: 'Yes. Each has a provider with its own client and its own way of being called.',
      importance: 'mustAsk',
      why: 'Different method shapes behind one interface is the [[adapter-pattern|Adapter pattern]]: each channel adapts one provider.',
    },
    {
      q: 'Who decides which channel a user gets?',
      answer: 'The user does, per topic: order updates by text, newsletters by email, and so on.',
      importance: 'mustAsk',
      why: 'It turns preferences into subscriptions per topic, and publishing into notifying every subscriber, which is the [[observer-pattern|Observer pattern]].',
    },
    {
      q: 'What happens when a provider fails?',
      answer: 'Retry a few times, waiting longer each time. If it still fails, report it and carry on with everyone else.',
      importance: 'mustAsk',
      why: 'It sets the retry rule, the backoff and the failure report, and says one failure must never stop a whole publish.',
    },
    {
      q: 'Do the providers limit how fast we can send?',
      answer: 'Yes, each one, such as two texts a second.',
      importance: 'useful',
      why: 'Limits belong to each channel, which makes them a second wrapper you can put around any channel.',
    },
    {
      q: 'Are the messages fixed text, or do they change per user?',
      answer: "Each topic has a template with placeholders, such as the order number and the user's name.",
      importance: 'useful',
      why: 'Templates keep wording out of code, and checking every placeholder before sending avoids half-sent messages.',
    },
    {
      q: 'How long can a text message be?',
      answer: 'The gateway accepts 160 characters at most.',
      importance: 'useful',
      why: 'It is a channel-specific rule, so it belongs in `SmsChannel`, the one class that knows about texts.',
    },
    {
      q: 'Must messages survive a restart, or be queued?',
      answer: 'No. Send them right away and keep everything in memory.',
      importance: 'useful',
      why: 'It keeps queues and storage out of the round, and a queue becomes a natural follow-up.',
    },
    {
      q: 'How should the tests deal with waiting between retries?',
      answer: 'Inject the clock and anything that waits, so tests never really sleep.',
      importance: 'useful',
      why: 'A backoff of seconds must not slow the tests: a `Sleeper` that moves a manual clock makes them instant and exact.',
    },
    {
      q: 'Do several threads send at once?',
      answer: 'One thread runs each publish for now.',
      importance: 'useful',
      why: "It keeps locks out of the parts, but the rate limiter's counter is the first thing that would need one.",
    },
    {
      q: 'Which email provider should we use?',
      answer: 'It does not matter. You have a client for each.',
      importance: 'irrelevant',
      why: 'The design hides providers behind adapters, so the vendor never shapes the classes.',
    },
    {
      q: 'What font should the emails use?',
      answer: 'That is for the designers.',
      importance: 'irrelevant',
      why: 'Presentation inside a message does not change any class.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Send a message to a user by email, text or push, through one interface.',
        "Let users subscribe to topics on the channels they choose, and publish a topic's template to every subscriber.",
        'Retry failed deliveries with growing waits, and report those that fail for good.',
        'Keep each provider within its rate limit by waiting for the next second.',
      ],
      nonFunctional: [
        'Extensible: a new channel, provider or wrapper never edits NotificationService.',
        'Deterministic: time comes from an injected Clock, and waiting from an injected Sleeper.',
        'Resilient: one failed delivery never stops the rest of a publish.',
      ],
      outOfScope: [
        'Message queues, storage, and delivery across restarts.',
        'Real provider accounts, delivery receipts and bounces.',
        'Formatting beyond plain text with placeholders.',
      ],
    },
    useCases: [
      'An order ships, and the shop publishes to the orders topic with the order number.',
      'Ana gets the message by email and text, and Ben by push, each addressed by name.',
      'The text gateway is down for a moment; the delivery is retried and gets through.',
      "A burst of texts is spread out so the gateway's limit is never exceeded.",
    ],
    api: [
      { signature: 'void send(User user, Message message, ChannelType type)', description: 'Sends one message on one channel. Throws MissingContactException if the user has no address for it.' },
      {
        signature: 'void subscribe(User user, String topic, Set<ChannelType> channels)',
        description: "Remembers the user's channels for a topic. Throws MissingContactException for a channel without an address.",
      },
      {
        signature: 'PublishResult publish(String topic, Map<String, String> values)',
        description: 'Renders the template for each subscriber and sends it; failures that outlast their retries are reported, not thrown.',
      },
      { signature: 'void defineTemplate(String topic, String subject, String body)', description: 'Sets the template for a topic; placeholders look like {orderId}, and {name} is the subscriber.' },
      { signature: 'RetryingChannel(Channel inner, int maxAttempts, Duration firstDelay, Sleeper sleeper)', description: 'A channel that retries DeliveryException with doubling waits.' },
      { signature: 'RateLimitedChannel(Channel inner, int perSecond, Clock clock, Sleeper sleeper)', description: 'A channel that waits for the next second once the current one is full.' },
    ],
    entities: [
      { name: 'NotificationService', why: 'Holds the channels, templates and subscriptions, and runs publish.' },
      { name: 'Channel', why: 'The one interface every way of delivering implements.' },
      { name: 'EmailChannel', why: "An adapter that turns a message into the email provider's call." },
      { name: 'SmsChannel', why: 'An adapter that also owns the 160-character rule.' },
      { name: 'PushChannel', why: 'An adapter that sends the subject as the notification title.' },
      { name: 'EmailProvider', why: 'Stands for the third-party clients the channels adapt.' },
      { name: 'Template', why: 'A subject and body with placeholders, checked and filled per subscriber.' },
      { name: 'Subscription', why: "One user's channels for one topic: the observer that publish notifies." },
      { name: 'RetryingChannel', why: 'A decorator that retries delivery failures with doubling waits.' },
      { name: 'RateLimitedChannel', why: 'A decorator that keeps a channel within its sends per second.' },
      { name: 'Sleeper', why: 'Waiting as an injected interface, so tests never really wait.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Adapter',
        why: 'Each provider has its own method: `sendEmail`, `sendText` and `push`. `EmailChannel`, `SmsChannel` and `PushChannel` adapt them to one `Channel` interface, so nothing else in the system ever sees a provider.',
      },
      {
        pattern: 'Strategy',
        why: 'The channel is chosen per subscriber, and the service treats every `Channel` alike: interchangeable ways of delivering behind one interface.',
      },
      {
        pattern: 'Observer',
        why: 'Subscriptions are the observers of a topic. `publish` notifies every subscriber through the channels they chose, and the code that publishes never knows who is listening.',
      },
      {
        pattern: 'Decorator',
        why: '`RetryingChannel` and `RateLimitedChannel` implement `Channel`, wrap a `Channel` and add one behavior each. They stack in any order around any channel, and neither the service nor the channels change.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'Channels, the clock and the sleeper arrive through constructors, and `Main` is the [[composition-root|composition root]] that stacks the wrappers.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Bridge',
        why: 'A bridge separates two things that vary independently, such as kinds of notification and ways to deliver them. Here only the channel varies; if alerts and digests needed different formatting on every channel, formatting and delivery would become the two sides of a bridge.',
      },
      {
        pattern: 'Abstract Factory',
        why: 'There are no families of related objects to create together. Each channel stands alone and is built once in `Main`.',
      },
      {
        pattern: 'Factory Method',
        why: 'No subclass decides which channel to create. The channels are built once at startup and passed in as a list, so a factory would add a layer without a decision.',
      },
      {
        pattern: 'Template Method',
        why: 'The message templates are data with placeholders, not the pattern. No algorithm here has fixed steps that subclasses fill in.',
      },
      {
        pattern: 'Singleton',
        why: 'One service is enough today, but each test needs a fresh service with its own providers and clock, so it is created in `Main` and passed on.',
      },
    ],
    sequence: publishSequence,
    solution,
    solutionNotes: {
      'notification/service/NotificationService.java:29': 'One channel per type: putIfAbsent returning a channel means the list had two of a kind.',
      'notification/service/NotificationService.java:52': 'Subscribing checks every chosen channel up front, so publish never meets a user it cannot reach.',
      'notification/service/NotificationService.java:72': 'Every placeholder is checked before the first send, so a missing value never leaves half the subscribers notified.',
      'notification/service/NotificationService.java:82': "A failure that outlasts its channel's retries is reported, not thrown, so one broken delivery never stops the rest.",
      'notification/service/NotificationService.java:106': '{name} always comes from the subscriber, so one template speaks to each person by name.',
      'notification/channel/RetryingChannel.java:43': 'Only DeliveryException is retried. A missing address will never succeed, so it goes straight back to the caller.',
      'notification/channel/RetryingChannel.java:48': 'Exponential backoff: each wait is twice the last, which gives a struggling provider room to recover.',
      'notification/channel/RateLimitedChannel.java:40': 'The count goes up before the provider is called, so a failed attempt still counts, just as the provider counts it.',
      'notification/channel/RateLimitedChannel.java:50': 'Waiting goes through the injected Sleeper; in tests it only moves a ManualClock.',
      'notification/channel/SmsChannel.java:36': 'The 160-character rule lives in the one class that knows about texts.',
      'notification/service/Template.java:43': 'quoteReplacement keeps a value such as "$12.50" from being read as a reference to a regular expression group.',
      'notification/Main.java:40': 'Main stacks the decorators: retries around a rate limit around SmsChannel. The service sees one Channel.',
    },
    demoOutput: demoOutput('notification-service-p3'),
    concurrency: `**What would be shared.** In the parts, one thread runs each publish, so nothing needs a lock. If several threads published at once, they would share the subscription and template maps and each \`RateLimitedChannel\`'s window and count, and reading the count and then raising it is a [[check-then-act]]: two threads could both see room for one more and exceed the limit.

**How to guard it.** Give \`RateLimitedChannel\` a lock around checking the window and claiming a slot, but not around the provider call, so a slow provider does not hold up the counting. The service's maps can be \`ConcurrentHashMap\`s, with each topic's subscribers in a [[copy-on-write]] list, because subscribing is rare and publishing is frequent.

**Why not hold the lock while waiting.** A thread that sleeps inside the lock would stop every other sender, even after the next second begins. Claim a slot under the lock, work out how long to wait, release the lock, then sleep.

**Retries need no lock.** \`RetryingChannel\` keeps no shared state, only local variables for each call, so it is [[thread-safe]] as it stands.`,
    edgeCases: [
      'A text over 160 characters: cut to 157 characters followed by "...".',
      'A user without an address for a chosen channel: refused when they subscribe, not when a message is published.',
      'A placeholder with no value: refused before anything is sent.',
      'A provider that fails every attempt: reported in the result, and the other deliveries still go out.',
      'A missing address inside a retrying channel: thrown at once, never retried.',
      'A burst over the rate limit: the extra send waits exactly until the next second.',
      'A retry that lands in a full second: it waits for the next second too, because every attempt counts.',
    ],
    testsExplained: [
      { test: 'a failed send is retried after one second, then after two, and then gets through', proves: 'Backoff doubles, and the sleeper, not real time, does the waiting.' },
      { test: 'when every attempt fails, the last failure is thrown and nothing is sent', proves: 'The retrier gives up after maxAttempts and passes the failure on.' },
      { test: 'a channel over its limit waits for the next second before sending', proves: 'The limiter waits exactly until the next second starts: 750 ms from 09:00:00.250.' },
      { test: 'retries count against the rate limit', proves: "With the limiter inside the retrier, a failed attempt still uses up the second's allowance." },
      { test: 'publish reports a delivery that failed for good, and still makes the others', proves: 'Failures are collected per delivery, so one broken provider never stops a publish.' },
      { test: 'a missing address is never retried', proves: 'Only DeliveryException is worth retrying; MissingContactException goes straight back.' },
      { test: 'placeholders are filled from the values, and {name} from each subscriber', proves: 'One template produces a personal message for each subscriber.' },
      { test: 'RetryingChannel and RateLimitedChannel each wrap another Channel', proves: 'A reflection check confirms both are decorators: each holds the Channel it wraps.' },
    ],
    extensions: [
      {
        whatIf: 'What if we add a chat app as a fourth channel?',
        change:
          'A chat app is one more adapter: `ChatChannel` turns a message into `ChatProvider.postMessage`, with the subject in bold. `ChannelType` gains `CHAT` and `Main` passes the new channel in, while `NotificationService`, the subscriptions and the wrappers stay exactly as they were. Retries and limits come for free: wrap `ChatChannel` like any other channel.',
        before: pickFiles(solution, ['notification/model/ChannelType.java', 'notification/Main.java']),
        after: unitFiles(`${EXT}/ext-chat-channel`, { only: ['ChannelType.java', 'ChatProvider.java', 'ChatChannel.java', 'Main.java'] }),
      },
      {
        whatIf: 'What if a text that fails for good should go by email instead?',
        change:
          "`FallbackChannel` is one more decorator: it tries a primary channel and, on a `DeliveryException` that outlasted the primary's retries, delivers through a backup. Filed under the primary's type, it turns \"text, or email if texts are down\" into one line in `Main`. The user still needs an address on the backup channel, which a production version would check when they subscribe.",
        before: pickFiles(solution, ['notification/Main.java']),
        after: unitFiles(`${EXT}/ext-fallback`, { only: ['FallbackChannel.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'send on one channel', time: 'O(1), plus the provider call', space: 'O(1)' },
      { operation: 'publish to S subscribers with up to C channels each, templates of length L', time: 'O(S × (L + C)) to render and send', space: 'O(L) for each rendered message' },
      { operation: 'a retried send with A attempts', time: 'O(A) calls, plus waits that add up to firstDelay × (2^(A-1) - 1)', space: 'O(1)' },
    ],
    mistakes: [
      '`NotificationService` with a switch on the channel type that calls each provider directly. Every new channel edits the service; one adapter per channel behind an interface does not.',
      'Retrying inside each channel, copying the same loop three times. A decorator adds retries to any channel once.',
      '`Thread.sleep` in the retry loop, so tests take seconds and the timing is flaky. Inject a sleeper and a clock.',
      'Retrying every exception, including a missing address that can never succeed.',
      'Throwing from publish on the first failed delivery, so the remaining subscribers never hear anything.',
      'Filling in templates while sending, so a missing value is found after half the subscribers have their message.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Three channels work, with texts cut to 160 characters and named exceptions for missing addresses.',
          'Subscriptions and templates deliver the right words to the right people, in a fixed order.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Channels are adapters behind one interface, and retries and limits are decorators stacked in Main.',
          'Time and waiting are injected, so backoff and limits are tested exactly and instantly.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Explains which failures to retry, why the limiter sits inside the retrier, and why one failure must not stop a publish.',
          'Discusses jitter, queues, duplicate-safe retries, and locking the limiter without holding the lock while waiting.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'The text gateway is down for a minute. What happens?',
      a: 'Each text is retried with doubling waits, and once its attempts run out, publish records the failure and moves on, so emails and pushes still go out. A fallback decorator could send an email instead, and a queue could try again later.',
    },
    {
      q: 'How would you add a chat app as a channel?',
      a: 'Write one adapter that implements `Channel` and calls the chat provider, add `CHAT` to the channel types, and pass the new channel in from `Main`. The service, the subscriptions and the wrappers do not change.',
    },
    {
      q: 'What if several threads publish at once?',
      a: "The rate limiter's count becomes shared, and checking it and then raising it is a check-then-act. Lock around claiming a slot, release the lock before waiting, and keep the service's maps in concurrent collections.",
    },
    {
      q: 'Why does the wait double instead of retrying at once?',
      a: 'A provider that just failed is often overloaded, and instant retries from every client make it worse. Waiting longer each time gives it room, and a little random jitter stops many clients retrying in step.',
    },
    {
      q: 'How would you make sure a retried message is not delivered twice?',
      a: 'Give each message an id and have the provider ignore an id it has already seen, so a retry is harmless. Without that, a send that succeeded but timed out on the way back would arrive twice.',
    },
    {
      q: 'How would you send a daily digest instead of one message per event?',
      a: "Collect each subscriber's messages for a topic during the day, and send one rendered digest on a schedule. It is a new kind of publish, while the channels and wrappers stay the same.",
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Channels, subscriptions, templates, retries and limits behave as the parts describe, including the 160-character cut and the failure report.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'patterns', item: 'Adapter for providers, Observer for topic subscriptions and Decorator for retries and limits, each for a stated reason.', weight: 20, lessonId: 'decorator' },
    { area: 'extensibility', item: 'A new channel or provider is one new adapter, and NotificationService never names a concrete channel.', weight: 15, lessonId: 'program-to-interface' },
    { area: 'responsibilities', item: "Each channel owns its provider's rules, the service owns subscriptions and templates, and each wrapper owns one cross-cutting behavior.", weight: 10, lessonId: 'responsibilities' },
    { area: 'validation', item: 'Missing addresses, missing values and bad settings fail fast, and only failures worth retrying are retried.', weight: 10, lessonId: 'error-handling' },
    { area: 'tests', item: 'Tests inject a clock and a sleeper, so backoff and limits are checked to the millisecond without waiting.', weight: 15, lessonId: 'testing-design' },
    { area: 'naming', item: 'Names say what each wrapper adds, and failure lines say who, on which channel and why.', weight: 5, lessonId: 'naming' },
    { area: 'encapsulation', item: 'Users, messages and results are immutable records, and the service keeps its maps private.', weight: 5, lessonId: 'immutability-records' },
  ],
};

export default problem;
