import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('extension-points-notifier-registry');

export const extensionPointsNotifierRegistryExercise: Exercise = {
  id: 'extension-points-notifier-registry',
  kind: 'refactor',
  title: 'Register notifiers in a map instead of a switch',
  minutes: 15,
  openFirst: 'dailygrind/alerts/NotifierRegistry.java',
  lessonId: 'extension-points',
  brief: `Daily Grind tells customers their drink is ready on the channel each one chose: text, email or push. \`ReadyAlerts\` asks \`NotifierFactory\` for a notifier, and the factory picks one with a switch, so every new channel edits it. A \`NotifierRegistry\` is sketched but empty. Press Run: the alerts go out, but asking the registry for its channels fails.

Replace the switch with the registry:

- \`register(channel, notifier)\` stores a notifier under its channel name, and throws \`IllegalArgumentException\` for a blank name or a name that is already registered;
- \`notifierFor(channel)\` returns the registered notifier, and for an unknown channel throws \`IllegalArgumentException\` whose message lists the known channels, such as \`[email, push, sms]\`;
- \`channels()\` returns the names in alphabetical order;
- \`Channels.standard()\`, the composition root, registers \`sms\`, \`email\` and \`push\`;
- \`ReadyAlerts\` asks its registry for the notifier, and \`NotifierFactory.java\` is deleted (use Delete in the file tree once nothing calls it).

The notifiers keep no state, so one shared object per channel is enough: compare the receipt writers in the lesson, which needed a \`Supplier\`. Leave \`Notifier\` and the three notifier classes as they are.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.alerts.Main',
  unchangedFiles: bundle.meta.unchangedFiles,
  hints: [
    'Give `NotifierRegistry` one field, `private final Map<String, Notifier> notifiers = new TreeMap<>();`. A `TreeMap` keeps its keys sorted, so `channels()` can return `Collections.unmodifiableSet(notifiers.keySet())` and the names come out in alphabetical order.',
    'In `register`, reject a blank name first, then use `putIfAbsent`: it returns the old value when the name was already taken. In `notifierFor`, a `null` from `get` means an unknown channel, so throw with `"Unknown channel: " + channel + ". Known channels: " + channels()`.',
    'Register the three notifiers in `Channels.standard()`, for example `registry.register("sms", new SmsNotifier());`. Then change one line in `ReadyAlerts` to `notifiers.notifierFor(channel)`, and delete `NotifierFactory.java`.',
  ],
  solutionNotes: `\`NotifierRegistry\` is a map from channel names to notifiers that never names a concrete notifier class. It refuses blank and repeated names, so a mistake in the wiring fails at startup, and an unknown channel fails with a message that lists the channels that do exist instead of falling back to a default.

The choice of channels moved to \`Channels.standard()\`, the composition root, one line per channel. That is why the visible test can plug in a pigeon channel with one \`register\` call and \`ReadyAlerts\` uses it with no edit at all. The notifiers keep no state, so the map stores shared objects; if each alert needed its own notifier, the values would become \`Supplier<Notifier>\`, exactly as the lesson's receipt writers did.`,
  testLessons: {
    'dailygrind.alerts.NotifierRegistryTest': 'extension-points',
    'dailygrind.alerts.NotifierRegistryHiddenTest': 'extension-points',
    'dailygrind.alerts.RegistryDesignTest': 'extension-points',
  },
  diagram: {
    classes: [
      {
        id: 'registry',
        name: 'NotifierRegistry',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'notifiers', type: 'Map<String, Notifier>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'register', params: 'channel, notifier', returns: 'void' },
          { visibility: '+', name: 'notifierFor', params: 'channel: String', returns: 'Notifier' },
          { visibility: '+', name: 'channels', params: '', returns: 'Set<String>' },
        ],
      },
      {
        id: 'notifier',
        name: 'Notifier',
        kind: 'interface',
        x: 56,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'send', params: 'customer, text', returns: 'String', isAbstract: true }],
      },
      { id: 'sms', name: 'SmsNotifier', kind: 'class', x: 46, y: 20, fields: [], methods: [] },
      { id: 'email', name: 'EmailNotifier', kind: 'class', x: 66, y: 20, fields: [], methods: [] },
      { id: 'push', name: 'PushNotifier', kind: 'class', x: 88, y: 20, fields: [], methods: [] },
      {
        id: 'alerts',
        name: 'ReadyAlerts',
        kind: 'class',
        x: 2,
        y: 24,
        fields: [{ visibility: '-', name: 'notifiers', type: 'NotifierRegistry', isFinal: true }],
        methods: [{ visibility: '+', name: 'drinkReady', params: 'customer, drink', returns: 'String' }],
      },
    ],
    relations: [
      { id: 'r-holds', from: 'registry', to: 'notifier', kind: 'association', navigable: true, label: 'notifiers', toMultiplicity: '*' },
      { id: 'r-sms', from: 'sms', to: 'notifier', kind: 'realization' },
      { id: 'r-email', from: 'email', to: 'notifier', kind: 'realization' },
      { id: 'r-push', from: 'push', to: 'notifier', kind: 'realization' },
      { id: 'r-alerts', from: 'alerts', to: 'registry', kind: 'association', navigable: true, label: 'notifiers', toMultiplicity: '1' },
    ],
  },
};

export default extensionPointsNotifierRegistryExercise;
