/**
 * Cheat sheet: the clarifying-questions checklist (spec section 11), condensed from lesson 10.3.
 * The clarifying timebox comes from content/problems/framework.ts, so it matches lesson 10.2 and
 * the mock interview timer.
 */
import { FRAMEWORK_PHASES } from '../problems/framework';
import type { ReferenceSheet } from '../types';

const clarify = FRAMEWORK_PHASES[0]?.minutes ?? { 45: 5, 60: 5, 90: 6 };
const shortRounds = clarify[45] === clarify[60] ? `${clarify[45]} minutes in a 45- or 60-minute round` : `${clarify[45]} minutes in a 45-minute round, ${clarify[60]} in a 60-minute one`;

const sheet: ReferenceSheet = {
  id: 'clarifying-questions',
  title: 'Clarifying questions',
  summary: 'The nine things to clarify before you design, in order, with example questions and what each answer changes in your classes.',
  kind: 'cheatSheet',
  lessons: ['clarifying', 'framework'],
  sections: [
    {
      title: 'The checklist, in order',
      blocks: [
        {
          kind: 'table',
          columns: ['Checklist item', 'Ask something like', 'What the answer changes'],
          rows: [
            ['Actors', 'Who uses it: customers, staff, an admin?', 'The use cases, and who calls each method. Later actors, such as an operator, wait for a later part.'],
            ['Core use cases', 'What has to work first?', 'The first methods your [[driver]] calls: the core flow you code before any extra.'],
            ['Constraints', 'Which coin types or spot sizes? Can a small parcel go in a large locker?', 'Enums for closed sets, validation rules, and the likely [[variation-point|variation points]].'],
            ['Limits', 'How many floors, products or users? How long can a parcel wait?', 'Whether a simple list or scan is fast enough. A time limit needs an injected `Clock`.'],
            ['Concurrency', 'Can two requests touch the same thing at once, such as two couriers and one free locker?', 'Yes: the [[check-then-act]] becomes one step under one lock. No: say so, and skip the locks.'],
            ['Persistence', 'Does anything need to survive a restart?', 'Usually no: an [[in-memory-repository|in-memory repository]] behind an interface a database could implement later.'],
            ['Input and output', 'What comes in, what comes back, and how do errors show?', 'Parameter and return types, `Optional` for lookups that may find nothing, and the exceptions you throw.'],
            ['Extensibility', 'What is likely to change or grow?', 'Where an interface earns its place. Everything else stays a plain class.'],
            ['Out of scope', 'Can I leave out payments, screens and a database?', 'What you will not build. It protects your time, and you will spot the follow-up when it comes.'],
          ],
          caption: 'Actors and core use cases come first, because every later answer hangs off them.',
        },
        {
          kind: 'callout',
          tone: 'interview',
          md: `Clarifying is a [[timebox]] of about ${shortRounds} and ${clarify[90]} in a 90-minute one. Open with: "Before I design anything, a few quick questions: who uses this, what has to work first, and what can I leave out?"`,
        },
      ],
    },
    {
      title: 'Worth asking, or not',
      blocks: [
        {
          kind: 'prose',
          md: 'A question earns its place when some answer would change a class, a method, a rule or a lock. If no answer would, skip it, along with anything the prompt already answered.',
        },
        {
          kind: 'table',
          columns: ['Question', 'Rating', 'Why'],
          rows: [
            ['Can two couriers deposit at the same location at once?', 'Must ask', 'Two deposits could grab one free locker, so finding and taking it must be one locked step.'],
            ['Do parcels and lockers come in sizes?', 'Must ask', 'An enum, a fitting rule and a choice of locker. Found late, it means rewriting the allocation.'],
            ['How long can a parcel wait?', 'Useful', 'An expiry rule, an injected clock, and tests that move time.'],
            ['What does a pickup code look like, and do I send it?', 'Useful', 'The return type of the deposit method, a uniqueness rule, and messaging left out of scope.'],
            ['What color are the doors?', 'Not needed', 'No class, method or rule depends on it.'],
            ['Should it run as microservices in the cloud?', 'Not needed', '[[high-level-design|High-level design]] covers deployment. This round is about the classes in one program.'],
          ],
          caption: 'Questions about a self-service parcel locker, rated as in the lesson 10.3 drill.',
        },
      ],
    },
    {
      title: 'In a data-structure round',
      blocks: [
        {
          kind: 'prose',
          md: 'A [[data-structure-design|data-structure design round]] needs different questions, because the answers pick the collections. Here they are for a [[lru-cache|least recently used (LRU) cache]].',
        },
        {
          kind: 'table',
          columns: ['Ask', 'What it decides'],
          rows: [
            ['What types are the keys and values?', 'Type parameters such as `K` and `V`, or fixed types.'],
            ['Does `get` count as a use?', 'Whether a read moves an entry to the most recent end.'],
            ['What happens at capacity zero, or with a null key?', 'The validation, and your edge-case tests.'],
            ['What must each operation cost?', '[[big-o|O(1)]] `get` and `put` need a hash map plus a [[doubly-linked-list|doubly linked list]].'],
            ['Is it shared between threads?', 'Whether every operation takes one lock.'],
          ],
          caption: 'Each answer shows up in the fields you choose or the checks you write.',
        },
      ],
    },
    {
      title: 'After the questions',
      blocks: [
        {
          kind: 'prose',
          md: [
            '- **Read the answers back** as a short list: [[functional-requirement|functional]], [[non-functional-requirement|non-functional]] and out of [[scope]]. It shows what you heard, and it is your checklist for the round.',
            '- **Turn "your call" into an [[assumption]]:** Say it out loud, write it down, and keep it in one place in the code so it is cheap to change.',
            '- **Mention the unspoken requirements** instead of asking: money in `long` cents, bad input rejected with a clear error, time from an injected `Clock`.',
            '- **Stop when the interviewer signals enough:** Read the requirements back in one breath, name your assumptions, and move on to the entities.',
          ].join('\n'),
        },
        {
          kind: 'callout',
          tone: 'mistake',
          md: 'Asking only about features. Concurrency, persistence, and what goes in and out shape the classes just as much, and finding them out mid-code forces rewrites.',
        },
      ],
    },
  ],
};

export default sheet;
