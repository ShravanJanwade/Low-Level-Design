import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('deadlock-card-transfers');

export const deadlockCardTransfersExercise: Exercise = {
  id: 'deadlock-card-transfers',
  kind: 'concurrency',
  title: 'Fix a gift-card transfer that deadlocks',
  minutes: 15,
  openFirst: 'dailygrind/transfers/CardTransfers.java',
  lessonId: 'deadlock',
  brief: `Daily Grind's app lets friends send each other gift-card credit. \`CardTransfers.transfer\` locks the paying card, asks the \`FraudCheck\` whether the transfer is allowed, then locks the receiving card and moves the money. One transfer at a time, it works. Press Run to see Ana and Ben send each other credit at the same moment: each transfer holds one card and waits forever for the other.

Fix \`transfer\` so that it can never deadlock:

- lock both cards in one fixed order, whichever way the money goes (card numbers are unique);
- keep using the cards' own locks (\`synchronized\`), and call \`fraudCheck.allows(from, cents)\` while the paying card is locked, because the check reads the card's activity;
- reject a transfer from a card to itself, or of zero or fewer cents, with \`IllegalArgumentException\`;
- a refused transfer changes nothing.

Leave \`GiftCard\`, \`FraudCheck\` and \`TransferRefusedException\` as they are. The tests force the unlucky timing on every run and fail fast when the Java Virtual Machine reports a deadlock; the tests tagged \`concurrency\` run 50 times.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.transfers.Main',
  repeatRuns: bundle.meta.repeat?.runs,
  hints: [
    'Take the order from the cards, not from the arguments: `GiftCard first = from.number() < to.number() ? from : to;` and `GiftCard second = first == from ? to : from;`. Then Ana-to-Ben and Ben-to-Ana both lock card 1 before card 2.',
    'Nest `synchronized (first) { synchronized (second) { ... } }` and do all the work inside: the fraud check, `from.withdraw(cents)` and `to.deposit(cents)`. Both cards are locked there, so the check still runs with the paying card locked.',
    'Before locking anything, throw `IllegalArgumentException` when `from == to` or `cents <= 0`. A refused transfer needs nothing extra: the check runs before any money moves, and `withdraw` throws before it changes the balance.',
  ],
  solutionNotes: `The deadlock came from the order of the locks. Each transfer locked its paying card first, so two transfers in opposite directions each held the card the other one needed next. The fix takes the order from the cards themselves: whatever the direction, both transfers lock the lower card number first, so every thread waits in the same direction and the waits can never form a cycle.

The fraud check and the money move both happen while both cards are locked, so the check sees a paying card that nobody else can change before the withdrawal. Transfers between different cards take different locks and never wait for each other; only transfers that share a card do, which is why one lock for every transfer would have been a worse fix. Card numbers are unique here. If two objects could tie, a common trick is to order them by \`System.identityHashCode\` and take one extra shared lock to break the rare tie.`,
  testLessons: {
    'dailygrind.transfers.CardTransfersTest': 'deadlock',
    'dailygrind.transfers.CardTransfersHiddenTest': 'deadlock',
    'dailygrind.transfers.TransferDesignTest': 'deadlock',
  },
  diagram: {
    classes: [
      {
        id: 'transfers',
        name: 'CardTransfers',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'fraudCheck', type: 'FraudCheck', isFinal: true }],
        methods: [{ visibility: '+', name: 'transfer', params: 'from: GiftCard, to: GiftCard, cents: long', returns: '' }],
      },
      {
        id: 'check',
        name: 'FraudCheck',
        kind: 'interface',
        x: 62,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'allows', params: 'from: GiftCard, cents: long', returns: 'boolean', isAbstract: true }],
      },
      {
        id: 'card',
        name: 'GiftCard',
        kind: 'class',
        x: 2,
        y: 20,
        fields: [
          { visibility: '-', name: 'number', type: 'int', isFinal: true },
          { visibility: '-', name: 'balanceCents', type: 'long' },
          { visibility: '-', name: 'sentTodayCents', type: 'long' },
        ],
        methods: [
          { visibility: '+', name: 'number', params: '', returns: 'int' },
          { visibility: '+', name: 'balanceCents', params: '', returns: 'long' },
          { visibility: '~', name: 'withdraw', params: 'cents: long', returns: '' },
          { visibility: '~', name: 'deposit', params: 'cents: long', returns: '' },
        ],
      },
    ],
    relations: [
      { id: 'r-check', from: 'transfers', to: 'check', kind: 'association', navigable: true, label: 'fraudCheck', toMultiplicity: '1' },
      { id: 'r-card', from: 'transfers', to: 'card', kind: 'dependency', label: 'locks two' },
    ],
  },
};

export default deadlockCardTransfersExercise;
