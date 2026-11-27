/**
 * Cheat sheet: trade-off phrases (spec section 11), condensed from lesson 10.9. Each template comes
 * with one sentence said in a bank problem, so the learner hears the template filled in.
 */
import type { ReferenceSheet } from '../types';

const sheet: ReferenceSheet = {
  id: 'trade-off-phrases',
  title: 'Trade-off phrases',
  summary: 'Sentence templates for explaining a design choice, naming the patterns you skipped, stating what a choice costs, and answering pushback.',
  kind: 'cheatSheet',
  lessons: ['explaining-choices'],
  sections: [
    {
      title: 'Explaining a choice',
      blocks: [
        {
          kind: 'prose',
          md: 'Give every decision one sentence with three parts: what you chose, the force behind it, and what it buys for the next change. Say it as you make the choice, not in a summary at the end.',
        },
        {
          kind: 'table',
          columns: ['Template', 'Filled in'],
          rows: [
            [
              '"I\'m using X here because Y varies independently of Z."',
              '[Parking lot](/problems/parking-lot): "Fees go behind a `FeeStrategy` because how we charge varies independently of how we park, so a new rate is one new class."',
            ],
            ['"Part N asks for A, so B sits behind an interface."', '[Snake and ladder](/problems/snake-and-ladder): "Part 3 adds special cells without editing the game loop, so every cell kind implements one `Cell` interface."'],
            [
              '"I need A and B to be fast, so I combine C and D."',
              '[Least recently used (LRU) cache](/problems/lru-cache): "A `HashMap` finds an entry in [[big-o|O(1)]] and a [[doubly-linked-list|doubly linked list]] moves it in O(1), so `get` and `put` are both O(1)."',
            ],
            [
              '"The same action means different things in different states, so I\'m using State."',
              '[Vending machine](/problems/vending-machine): "Select does one thing before payment and another after, and refill mode is one more state."',
            ],
            ['"Nothing else varies yet, so everything else stays a plain class."', 'Any problem: it tells the interviewer the plain classes are a choice too.'],
          ],
          caption: 'The force is something that varies, or a requirement you can point at.',
        },
      ],
    },
    {
      title: 'Naming the patterns you skipped',
      blocks: [
        {
          kind: 'prose',
          md: 'Turn the template around: **"I considered X, but Y, so I went with Z."** Then add the trigger: "If we ever need W, X becomes worth it." Mention only the patterns the problem seems to invite, because a list of every pattern you know reads as [[pattern-itis]].',
        },
        {
          kind: 'table',
          columns: ['Not used', 'Because', 'What would change my mind'],
          rows: [
            ['Singleton for the [parking lot](/problems/parking-lot)', 'Tests need fresh lots, and the gates can share one lot that is passed in.', 'Nothing: one instance passed in beats a hidden global.'],
            ['Factory for vehicles in the parking lot', 'A `Vehicle` record with a `VehicleType` enum covers every type.', 'Types that need different setup, such as electric cars with a charging plan.'],
            ['Strategy for payment in Part 1 of the [vending machine](/problems/vending-machine)', 'Coins are the only way to pay.', 'Part 3 adds several payment methods.'],
            ['Observer in Part 1 of [library management](/problems/library-management)', 'Nothing needs to hear about returns yet.', 'Part 3 notifies the next reader when a reserved book comes back.'],
          ],
          caption: 'The last column often predicts the next part, so you have already said where the pattern goes.',
        },
      ],
    },
    {
      title: 'Stating the trade-off',
      blocks: [
        {
          kind: 'prose',
          md: 'Four beats: **"I chose A over B; A costs X; I\'m accepting that because Y; if Z changed, I\'d switch to B."** Name the [[trade-off]] before the interviewer asks for it.',
        },
        {
          kind: 'table',
          columns: ['Choice', 'It costs', 'Accepted because', 'Switch when'],
          rows: [
            [
              '[Rate limiter](/problems/rate-limiter): a token bucket over a log of request times',
              'A short burst gets through after a quiet spell.',
              'It keeps two numbers per client, not every request time.',
              'The limit must hold exactly over any window.',
            ],
            [
              '[Movie ticket booking](/problems/movie-ticket-booking): one lock per show',
              'Bookings for a popular show wait in line.',
              'Shows never share seats.',
              'One show becomes the bottleneck: lock per row or per seat.',
            ],
            ['[Library management](/problems/library-management): an in-memory repository', 'Everything is lost on restart.', 'An interface lets a database plug in later.', 'Persistence becomes a requirement.'],
            ['[Parking lot](/problems/parking-lot): an enum for spot sizes', 'A new size edits the enum.', 'Sizes are a small, closed set with no behavior.', 'Each size needs rules of its own.'],
          ],
          caption: 'The same four beats work for data structures, locks and storage.',
        },
      ],
    },
    {
      title: 'Words to swap, and pushback',
      blocks: [
        {
          kind: 'table',
          columns: ['Instead of', 'Say'],
          rows: [
            ['"It\'s more flexible."', 'Flexible for what change? "A new fee rule is one new class."'],
            ['"It\'s best practice."', 'Why here? "Fees vary independently of parking."'],
            ['"Just in case we need it."', 'Name the case, or leave the code out.'],
            ['"I always use X."', 'Tie it to this problem: "Two users can book one seat, so booking takes the show\'s lock."'],
            ['"It\'s cleaner."', 'Say what got simpler: "`ParkingLot` no longer knows any fee rule."'],
          ],
          caption: 'An empty phrase names no force, so the interviewer learns nothing about your judgment.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: 'When the interviewer pushes back, restate the concern, weigh it and decide out loud: "Fair point: with one fee rule, the interface may be early. I\'d keep it because the prompt says more are coming, and drop it otherwise." Changing your mind for a stated reason is a strong signal, not a weak one.',
        },
      ],
    },
  ],
};

export default sheet;
