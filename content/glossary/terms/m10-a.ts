/** Module 10 terms from lessons 10.1 to 10.6: round styles, the framework, clarifying, the public API and coding under time pressure. */
import type { GlossaryTerm } from '../../types';

const RST = 'round-styles';
const FRW = 'framework';
const CLR = 'clarifying';
const ELV = 'entities-live';
const DAPI = 'designing-api';
const TMP = 'time-pressure';

const terms: GlossaryTerm[] = [
  {
    id: 'round-style',
    term: 'round style',
    aliases: ['round styles', 'interview format', 'interview formats'],
    definition: 'The format of a low-level design interview: OOD discussion, machine coding, code design, practical multi-part or data-structure design.',
    category: 'interviews',
    lessons: [RST],
  },
  {
    id: 'timebox',
    term: 'timebox',
    aliases: ['timeboxes', 'time box', 'timeboxed', 'time-boxed', 'timeboxing'],
    definition: 'A fixed amount of time set aside for one step. When it runs out, you wrap the step up and move on.',
    category: 'interviews',
    lessons: [FRW],
  },
  {
    id: 'assumption',
    term: 'assumption',
    aliases: ['assumptions', 'stated assumption', 'stated assumptions'],
    definition: 'A decision you state out loud when the interviewer leaves a detail open, such as "the machine never runs out of coins".',
    category: 'interviews',
    lessons: [CLR],
  },
  {
    id: 'scope',
    term: 'scope',
    aliases: ['in scope', 'out of scope', 'out-of-scope'],
    definition: 'What a design must cover in this round. Naming what is out of scope, such as payments or screens, protects your time.',
    category: 'interviews',
    lessons: [CLR],
  },
  {
    id: 'persistence',
    term: 'persistence',
    aliases: ['persist', 'persisted', 'persistent storage'],
    definition: 'Keeping data after the program stops, in a database or a file. Interview designs usually keep data in memory instead.',
    category: 'ood',
    lessons: [CLR],
  },
  {
    id: 'thinking-aloud',
    term: 'thinking aloud',
    aliases: ['think aloud', 'think-aloud', 'thinking out loud'],
    definition: 'Saying your reasoning as you work, so the interviewer can follow each choice and steer you before a wrong turn costs time.',
    category: 'interviews',
    lessons: [ELV],
  },
  {
    id: 'association-class',
    term: 'association class',
    aliases: ['association classes', 'link class'],
    definition: 'A relationship with data of its own, modeled as a class: a loan links a member and a copy, and has a due date.',
    category: 'uml',
    lessons: [ELV],
  },
  {
    id: 'command-method',
    term: 'command method',
    aliases: ['command methods'],
    definition: 'A method that changes state and returns nothing, or at most what it created, such as a new id.',
    example: 'String id = service.addEqualExpense("ana", 9_000, users);',
    category: 'ood',
    lessons: [DAPI],
  },
  {
    id: 'query-method',
    term: 'query method',
    aliases: ['query methods'],
    definition: 'A method that answers a question and changes nothing, so calling it twice gives the same answer.',
    example: 'long net = service.netBalanceCents("ana");',
    category: 'ood',
    lessons: [DAPI],
  },
  {
    id: 'walking-skeleton',
    term: 'walking skeleton',
    aliases: ['walking skeletons', 'skeleton'],
    definition: 'The thinnest version of a system that runs end to end: the main classes wired to a driver, even while the logic is still fake.',
    category: 'interviews',
    lessons: [TMP],
  },
  {
    id: 'kata',
    term: 'kata',
    aliases: ['katas', 'timed kata', 'code kata'],
    definition: 'A short practice exercise you repeat to build fluency, such as one small feature built until its tests pass.',
    category: 'interviews',
    lessons: [TMP],
  },
];

export default terms;
