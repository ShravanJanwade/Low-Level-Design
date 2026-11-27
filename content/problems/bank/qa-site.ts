import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/qa-site';

/** The Q&A site's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'user',
      name: 'User',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'name', type: 'String', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'site',
      name: 'QaSite',
      kind: 'class',
      x: 2,
      y: 24,
      fields: [
        { visibility: '-', name: 'policy', type: 'ReputationPolicy', isFinal: true, since: 1 },
        { visibility: '-', name: 'users', type: 'Map<String, User>', isFinal: true },
        { visibility: '-', name: 'answers', type: 'Map<String, Answer>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'ask', params: 'userId, title, body, tags', returns: 'String' },
        { visibility: '+', name: 'answer', params: 'userId, questionId, body', returns: 'String' },
        { visibility: '+', name: 'vote', params: 'userId, postId, type', returns: 'void' },
        { visibility: '+', name: 'accept', params: 'userId, answerId', returns: 'void', since: 1 },
        { visibility: '+', name: 'reputation', params: 'userId', returns: 'int', since: 1 },
        { visibility: '+', name: 'search', params: 'tags, order', returns: 'List<QuestionSummary>', since: 2 },
        { visibility: '+', name: 'answersByVotes', params: 'questionId', returns: 'List<String>', since: 2 },
      ],
    },
    {
      id: 'policy',
      name: 'ReputationPolicy',
      kind: 'interface',
      x: 2,
      y: 70,
      fields: [],
      methods: [{ visibility: '+', name: 'points', params: 'event', returns: 'int', isAbstract: true }],
    },
    {
      id: 'standard',
      name: 'StandardReputation',
      kind: 'class',
      x: 2,
      y: 90,
      fields: [],
      methods: [{ visibility: '+', name: 'points', params: 'event', returns: 'int' }],
    },
    {
      id: 'post',
      name: 'Post',
      kind: 'abstract',
      x: 74,
      y: 2,
      fields: [
        { visibility: '-', name: 'authorId', type: 'String', isFinal: true },
        { visibility: '-', name: 'postedAt', type: 'Instant', isFinal: true },
        { visibility: '-', name: 'votesByUser', type: 'Map<String, VoteType>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'vote', params: 'userId, type', returns: 'void' },
        { visibility: '+', name: 'score', params: '', returns: 'int' },
        { visibility: '+', name: 'reputationEvents', params: '', returns: 'List<ReputationEvent>', since: 1 },
        { visibility: '#', name: 'eventFor', params: 'vote', returns: 'ReputationEvent', isAbstract: true, since: 1 },
      ],
    },
    {
      id: 'votetype',
      name: 'VoteType',
      kind: 'enum',
      x: 196,
      y: 2,
      constants: ['UP', 'DOWN'],
      fields: [],
      methods: [{ visibility: '+', name: 'value', params: '', returns: 'int' }],
    },
    {
      id: 'event',
      name: 'ReputationEvent',
      kind: 'enum',
      x: 196,
      y: 20,
      constants: ['QUESTION_UPVOTED', 'QUESTION_DOWNVOTED', 'ANSWER_UPVOTED', 'ANSWER_DOWNVOTED', 'ANSWER_ACCEPTED'],
      fields: [],
      methods: [],
    },
    {
      id: 'question',
      name: 'Question',
      kind: 'class',
      x: 74,
      y: 46,
      fields: [
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'tags', type: 'Set<String>', isFinal: true },
        { visibility: '-', name: 'accepted', type: 'Answer', since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'add', params: 'answer', returns: 'void' },
        { visibility: '+', name: 'accept', params: 'answer', returns: 'void', since: 1 },
        { visibility: '+', name: 'answersByVotes', params: '', returns: 'List<Answer>', since: 2 },
        { visibility: '+', name: 'summary', params: '', returns: 'QuestionSummary' },
      ],
    },
    {
      id: 'answer',
      name: 'Answer',
      kind: 'class',
      x: 132,
      y: 46,
      fields: [{ visibility: '-', name: 'question', type: 'Question', isFinal: true }],
      methods: [{ visibility: '#', name: 'extraEvents', params: '', returns: 'List<ReputationEvent>', since: 1 }],
    },
    {
      id: 'summary',
      name: 'QuestionSummary',
      kind: 'record',
      x: 132,
      y: 66,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'tags', type: 'Set<String>', isFinal: true },
        { visibility: '-', name: 'score', type: 'int', isFinal: true },
        { visibility: '-', name: 'answerCount', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'index',
      name: 'QuestionIndex',
      kind: 'class',
      x: 74,
      y: 92,
      fields: [
        { visibility: '-', name: 'byId', type: 'Map<String, Question>', isFinal: true },
        { visibility: '-', name: 'byTag', type: 'Map<String, Set<Question>>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'add', params: 'question', returns: 'void' },
        { visibility: '~', name: 'search', params: 'tags, order', returns: 'List<Question>' },
      ],
    },
    {
      id: 'sort',
      name: 'SortOrder',
      kind: 'enum',
      x: 150,
      y: 100,
      constants: ['VOTES', 'NEWEST'],
      fields: [],
      methods: [],
    },
  ],
  relations: [
    { id: 'r-users', from: 'site', to: 'user', kind: 'composition', label: 'users', toMultiplicity: '0..*', field: 'users' },
    { id: 'r-questions', from: 'site', to: 'question', kind: 'composition', label: 'questions', toMultiplicity: '0..*' },
    { id: 'r-question-post', from: 'question', to: 'post', kind: 'inheritance' },
    { id: 'r-answer-post', from: 'answer', to: 'post', kind: 'inheritance' },
    { id: 'r-answers', from: 'question', to: 'answer', kind: 'composition', label: 'answers', toMultiplicity: '0..*', field: 'answers' },
    { id: 'r-votes', from: 'post', to: 'votetype', kind: 'association', navigable: true, label: 'votesByUser', toMultiplicity: '0..*', field: 'votesByUser' },
    { id: 'r-summary', from: 'question', to: 'summary', kind: 'dependency', label: 'creates' },
    { id: 'r-policy', from: 'site', to: 'policy', kind: 'association', navigable: true, label: 'policy', toMultiplicity: '1', field: 'policy' },
    { id: 'r-standard', from: 'standard', to: 'policy', kind: 'realization' },
    { id: 'r-events', from: 'post', to: 'event', kind: 'dependency', label: 'earns' },
    { id: 'r-index', from: 'site', to: 'index', kind: 'composition', label: 'tag index', fromSide: 'right', toSide: 'left' },
    { id: 'r-bytag', from: 'index', to: 'question', kind: 'aggregation', label: 'byTag', toMultiplicity: '0..*', field: 'byTag' },
    { id: 'r-sort', from: 'index', to: 'sort', kind: 'dependency', label: 'sorts by' },
  ],
  stages: [
    {
      caption: 'Part 1: Question and Answer share one Post class, which keeps at most one vote per user.',
      add: ['user', 'site', 'post', 'votetype', 'question', 'answer', 'summary', 'r-users', 'r-questions', 'r-question-post', 'r-answer-post', 'r-answers', 'r-votes', 'r-summary'],
      focus: ['post'],
    },
    {
      caption: 'Part 2: each post turns its votes into reputation events, and a ReputationPolicy prices them.',
      add: ['policy', 'standard', 'event', 'r-policy', 'r-standard', 'r-events'],
      focus: ['policy', 'post'],
    },
    {
      caption: 'Part 3: a QuestionIndex finds questions by tag and sorts them; a question ranks its own answers.',
      add: ['index', 'sort', 'r-index', 'r-bytag', 'r-sort'],
      focus: ['index'],
    },
  ],
};

/** Dee upvotes Ben's answer, and Ben's reputation is worked out, as the final solution runs it. */
const voteSequence: SequenceSpec = {
  participants: [
    { id: 'dee', label: 'Dee', kind: 'actor' },
    { id: 'site', label: 'site: QaSite' },
    { id: 'answer', label: 'A1: Answer' },
    { id: 'policy', label: 'policy: StandardReputation' },
  ],
  messages: [
    {
      from: 'dee',
      to: 'site',
      label: 'vote(U4, A1, UP)',
      kind: 'sync',
      caption: 'Dee upvotes Ben\'s answer A1. The site checks that Dee exists and finds the post, whether it is a question or an answer.',
    },
    {
      from: 'site',
      to: 'answer',
      label: 'vote(U4, UP)',
      kind: 'sync',
      caption: 'The answer guards its own rules: no vote on your own post, and the same vote twice is refused. Its map from voter to vote holds one entry per user.',
    },
    { from: 'answer', to: 'site', label: '', kind: 'return', caption: 'The vote is stored. Nothing else changes: reputation is not a stored number.' },
    {
      from: 'site',
      to: 'answer',
      label: 'reputationEvents()',
      kind: 'sync',
      caption: "Later, someone asks for Ben's reputation. The site asks each of Ben's posts which events it earns right now.",
    },
    {
      from: 'answer',
      to: 'site',
      label: '[ANSWER_UPVOTED]',
      kind: 'return',
      caption: 'One event per vote, plus ANSWER_ACCEPTED if the asker has accepted it. The answer decides; the site never checks what kind of post it holds.',
    },
    { from: 'site', to: 'policy', label: 'points(ANSWER_UPVOTED)', kind: 'sync', caption: 'The policy prices each event. Swapping the policy changes every reputation at once, with no stored totals to fix.' },
    { from: 'policy', to: 'site', label: '10', kind: 'return', caption: "Ben's reputation is 1 plus 10: eleven. Had his posts lost points overall, the floor would keep him at 1." },
  ],
};

const parts = [
  problemPart('qa-site', 1, diagram, {
    requirement: 'Part 1: users post questions with tags, answer them, and vote on questions and answers, with one vote per user per post.',
    brief: `Build \`QaSite\` in \`qasite.service\`. \`VoteType\` (\`UP\` adds 1 to a score, \`DOWN\` takes 1 away), the record \`QuestionSummary\`, the four exceptions and \`ManualClock\` are given; the classes behind the site are yours to design. The tests call:

- \`new QaSite(Clock clock)\`.
- \`String addUser(String name)\` returns \`"U1"\`, then \`"U2"\` and so on. Throw \`IllegalArgumentException\` for a blank name.
- \`String ask(String userId, String title, String body, Set<String> tags)\` returns \`"Q1"\`, \`"Q2"\` and so on. Each tag is trimmed and lower-cased, a repeat counts once, and a tag may hold only letters, digits and hyphens. A question needs a title, a body and 1 to 5 tags.
- \`String answer(String userId, String questionId, String body)\` returns \`"A1"\`, \`"A2"\` and so on. An answer needs a body.
- \`void vote(String userId, String postId, VoteType type)\` votes on a question or an answer.
- \`int score(String postId)\` is up votes minus down votes. \`QuestionSummary summary(String questionId)\` describes a question as it stands now, with its time from the clock. \`List<String> answers(String questionId)\` lists its answer ids, oldest first.

The vote rules: a user has at most one vote on a post. A different vote replaces their earlier one, the same vote again throws \`AlreadyVotedException\`, and voting on your own post throws \`NotAllowedException\`. Throw \`IllegalArgumentException\` for bad text or tags, \`UserNotFoundException\` for an unknown user, and \`PostNotFoundException\` for an unknown post or an answer id where a question id is needed. A refused call changes nothing and uses up no id.`,
    hints: [
      'Questions and answers share almost everything: an id, an author, a body, a time and votes. A `Post` base class can hold those and the vote rules, with `Question` and `Answer` adding their own fields.',
      'Store votes as a map from voter id to `VoteType`. One entry per user is then the data structure itself, and changing a vote is just putting the new one.',
      'Let `Post.vote` check its own rules (not the author, not the same vote again), so the site only finds the user and the post. Keep questions in a `LinkedHashMap` so they stay in the order asked.',
    ],
    solutionNotes:
      '`Post` holds what questions and answers share, and its `vote` method guards the one-vote rule: a map from voter to vote can hold only one vote per user, so switching is a plain `put`. `QaSite` finds users and posts and delegates, so the rules live with the data they protect. Ids come from the map sizes, taken only after every check has passed.',
    openFirst: 'qasite/service/QaSite.java',
  }),
  problemPart('qa-site', 2, diagram, {
    requirement: 'Part 2: votes now earn their authors reputation, and the asker can accept one answer, which earns extra points.',
    brief: `Reputation rules will change, so they sit behind \`ReputationPolicy\` (given): \`int points(ReputationEvent event)\`. \`ReputationEvent\` (given) lists \`QUESTION_UPVOTED\`, \`QUESTION_DOWNVOTED\`, \`ANSWER_UPVOTED\`, \`ANSWER_DOWNVOTED\` and \`ANSWER_ACCEPTED\`.

- Write \`StandardReputation\`, today's rules: an up vote earns 5 on a question and 10 on an answer, a down vote costs 2 on either, and an accepted answer earns 15.
- Replace the constructor with \`QaSite(ReputationPolicy policy, Clock clock)\`.
- \`int reputation(String userId)\` starts at 1 and adds the policy's points for every event on the user's posts: one event for each vote a post holds now, and \`ANSWER_ACCEPTED\` for an accepted answer, unless its author asked the question. The total never drops below 1. Voting earns the voter nothing.
- \`void accept(String userId, String answerId)\` marks the answer as its question's accepted answer. Only the user who asked may accept (\`NotAllowedException\` otherwise), and accepting another answer moves the acceptance. Accepting the accepted answer again changes nothing, and an id that is not an answer throws \`PostNotFoundException\`.
- \`Optional<String> acceptedAnswer(String questionId)\` returns the accepted answer's id, if there is one.

Because reputation follows the votes and the acceptance as they are now, a changed vote or a moved acceptance changes it too: when an answer's up vote becomes a down vote, its author's 10 points become -2. A design check makes sure \`QaSite\` names only \`ReputationPolicy\`, never \`StandardReputation\`. The part 1 rules still hold.`,
    hints: [
      'You can store reputation and update it on every vote, or work it out from the posts whenever it is asked for. Working it out means a changed vote, a moved acceptance and the floor of 1 can never leave it wrong.',
      'Let each post say what it earns: a `reputationEvents()` method on `Post` turns each vote into an event, and a question and an answer each map an up or down vote to their own events. An answer adds `ANSWER_ACCEPTED` when its question has accepted it.',
      'Reputation is then `Math.max(1, 1 + sum)`, where the sum is `policy.points(event)` over the events of every post the user wrote. Keep the accepted answer in its `Question`, and check that the caller asked it before you change anything.',
    ],
    solutionNotes:
      'Reputation is never stored: `reputation` asks each of the user\'s posts for its events as things stand and prices them with the injected policy, so switching a vote or an acceptance needs no undo, and the floor of 1 applies to the total. `Post.reputationEvents()` is a [[template-method|template method]]: it loops over the votes once, and `Question` and `Answer` each say what one vote is worth. The asker check sits in the site, and the accepted answer lives in its `Question`.',
    openFirst: 'qasite/strategy/StandardReputation.java',
  }),
  problemPart('qa-site', 3, diagram, {
    requirement: 'Part 3: users want to find questions by tag, sorted by votes or by age, and to see a question\'s best answers first.',
    brief: `\`SortOrder\` (given) has \`VOTES\` (the highest score first) and \`NEWEST\` (the most recently asked first). In both orders, ties go to the newest question, even when two questions were asked at the same moment.

- \`List<QuestionSummary> search(Set<String> tags, SortOrder order)\` returns the questions that carry every given tag, in the order asked for. Search tags follow the same rules as \`ask\` (trimmed, lower-cased, and a malformed tag throws \`IllegalArgumentException\`), and no tags means every question. A tag no question carries finds nothing, and each summary shows the score and answer count as they are now.
- \`List<String> answersByVotes(String questionId)\` lists the question's answers best first: the accepted answer, then the highest score, with the oldest first among ties. \`answers\` keeps its oldest-first order.

A search should not look at every question to find a few: keep an [[inverted-index|index]] from each tag to its questions, and start from the tag with the fewest. A missing order throws \`NullPointerException\`. The part 1 and 2 rules still hold.`,
    hints: [
      'Keep a map from each tag to the questions that carry it, filled when a question is asked. For several tags, take the smallest set and keep the questions that also carry the others.',
      "For the tie rule, start from the matches newest first, then sort them by score: `List.sort` is a [[stable-sort|stable sort]], so questions with equal scores keep their newest-first order.",
      'Answers rank with one comparator: first `answer != accepted` (false sorts before true), then score from high to low. Sorting a copy of the oldest-first list keeps the oldest first among ties.',
    ],
    solutionNotes:
      '`QuestionIndex` keeps the questions in the order asked plus an index from each tag to its questions, so a search reads only the questions that carry its rarest tag. It reverses the matches to newest first and then sorts, and because the sort is stable, ties stay newest first. A `Question` ranks its own answers, since it already knows which one is accepted.',
    openFirst: 'qasite/service/QaSite.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'qa-site',
  number: 31,
  title: 'Q&A site (Stack Overflow-style)',
  tier: 2,
  flagship: false,
  styles: ['OOD'],
  minutes: 45,
  prompt: 'Design a question-and-answer site. People ask questions, others answer them, and the best answers rise to the top.',
  askTheInterviewer: [
    {
      q: 'Can a user vote more than once on the same post?',
      answer: 'No. One vote per user per post. They may change it from up to down, but not cast the same vote twice.',
      importance: 'mustAsk',
      why: 'It fixes how votes are stored: a map from voter to vote, not a counter. A counter cannot tell a second vote from a changed one.',
    },
    {
      q: 'How does reputation work?',
      answer: 'Up votes earn points, down votes cost a few, and an accepted answer earns more. The exact numbers will change.',
      importance: 'mustAsk',
      why: '"The numbers will change" puts the rules behind a `ReputationPolicy` interface, a [[strategy-pattern|strategy]], so new numbers never edit the site.',
    },
    {
      q: 'Who can accept an answer, and can the choice change?',
      answer: 'Only the person who asked. They may accept a different answer later, and the points move with it.',
      importance: 'mustAsk',
      why: 'Points that move with a changed choice make stored reputation risky. Working reputation out from the current votes and acceptance makes the move free.',
    },
    {
      q: 'Can people vote on their own posts?',
      answer: 'No.',
      importance: 'useful',
      why: 'It adds a rule the post itself can check, and a `NotAllowedException` for it.',
    },
    {
      q: 'How will people find questions?',
      answer: 'By tags, sorted by votes or by how new they are.',
      importance: 'useful',
      why: 'It shapes part 3: an index from each tag to its questions, and comparators for the two orders, with a tie rule so results never shuffle.',
    },
    {
      q: 'What makes a valid tag?',
      answer: 'Lower-case letters, digits and hyphens, one to five per question. Treat "Java" and "java" as the same tag.',
      importance: 'useful',
      why: 'Normalizing tags once, when a question is asked and when a search arrives, keeps the index from splitting one tag into two.',
    },
    {
      q: 'Can a reputation go below zero?',
      answer: 'No. Everyone starts at 1 and never drops below it.',
      importance: 'useful',
      why: 'A floor is easy to get wrong with stored totals: clamp a loss, undo the vote later, and the user gains points. Applying the floor to a total worked out fresh avoids that.',
    },
    {
      q: 'Should the answers to a question be shown in a particular order?',
      answer: 'Best first: the accepted answer at the top, then by score.',
      importance: 'useful',
      why: 'It gives the question a ranking method of its own, since only the question knows which answer it accepted.',
    },
    {
      q: 'Do we need comments, edits or closing questions?',
      answer: 'Not in this round.',
      importance: 'useful',
      why: 'Each would add a lifecycle and more permissions. Ruling them out keeps the round to posts, votes, reputation and search.',
    },
    {
      q: 'Does it need to survive a restart, or handle many users at once?',
      answer: 'Keep it in memory, for one user at a time. We can talk about scale at the end.',
      importance: 'useful',
      why: 'In memory and single-threaded lets you use plain maps. The concurrency section still says what you would guard first.',
    },
    {
      q: 'What font should the question titles use?',
      answer: 'Whatever the designers pick.',
      importance: 'irrelevant',
      why: 'Fonts are presentation. Nothing in the classes depends on them.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Users ask questions with one to five tags, answer them, and vote on questions and answers, at most once per post.',
        'Votes and accepted answers earn the authors reputation under rules that can change.',
        'The asker accepts one answer and may move the acceptance later.',
        'Find questions by tags, sorted by votes or by age, and list a question\'s answers best first.',
      ],
      nonFunctional: [
        'Extensible: new reputation rules plug in behind `ReputationPolicy` without editing `QaSite`.',
        'Consistent: reputation is always right after a changed vote or a moved acceptance, with no totals to repair.',
        'In-memory storage, with time from an injected `Clock`, so tests and the demo repeat exactly.',
      ],
      outOfScope: [
        'Comments, edits, closing questions and moderation.',
        'Searching the text of questions, and user profiles or badges.',
        'Keeping data across restarts, and many users at once.',
      ],
    },
    useCases: [
      'A user asks a question and tags it, and others answer it.',
      'A user votes a good answer up, or changes their mind and votes it down.',
      'The asker accepts the answer that solved the problem, and its author earns reputation.',
      'A user finds the best questions tagged java and concurrency.',
      'A reader opens a question and sees the accepted answer first, then the rest by score.',
    ],
    api: [
      { signature: 'QaSite(ReputationPolicy policy, Clock clock)', description: 'Builds an empty site with the reputation rules to use. Throws NullPointerException for a missing policy or clock.' },
      { signature: 'String ask(String userId, String title, String body, Set<String> tags)', description: 'Posts a question and returns its id. Throws IllegalArgumentException for bad text or tags, and UserNotFoundException.' },
      { signature: 'void vote(String userId, String postId, VoteType type)', description: 'Casts or changes a vote. Throws AlreadyVotedException for the same vote twice and NotAllowedException for a vote on your own post.' },
      { signature: 'void accept(String userId, String answerId)', description: 'The asker accepts one answer, replacing any earlier choice. Throws NotAllowedException for anyone else.' },
      { signature: 'int reputation(String userId)', description: "Starts at 1, adds the policy's points for the events on the user's posts, and never goes below 1." },
      { signature: 'List<QuestionSummary> search(Set<String> tags, SortOrder order)', description: 'The questions with every tag, sorted by votes or by age, the newest first among ties.' },
      { signature: 'List<String> answersByVotes(String questionId)', description: 'The answers best first: the accepted one, then by score, the oldest first among ties.' },
    ],
    entities: [
      { name: 'QaSite', why: 'The service every caller uses: it finds users and posts and runs each use case.' },
      { name: 'User', why: 'An id and a name; reputation is worked out from posts, so the user stores none.' },
      { name: 'Post', why: 'What questions and answers share, including the one-vote rule and the loop that turns votes into reputation events.' },
      { name: 'Question', why: 'A title, tags, its answers and the one it accepted; it ranks its own answers.' },
      { name: 'Answer', why: 'Belongs to one question and adds the accepted-answer event when it has been accepted.' },
      { name: 'VoteType', why: 'Up or down, each knowing what it adds to a score.' },
      { name: 'ReputationEvent', why: 'The things that earn or cost points, so the rules can price them by name.' },
      { name: 'ReputationPolicy', why: 'The variation point for reputation rules; StandardReputation is today\'s table.' },
      { name: 'QuestionIndex', why: 'The questions in the order asked, plus an index from each tag to its questions.' },
      { name: 'QuestionSummary', why: 'An immutable snapshot of a question for lists and search results.' },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'Reputation rules change on their own schedule, so `QaSite` asks a `ReputationPolicy` for the points of each event, and `Main` picks `StandardReputation`. New numbers, or a policy for a trial week, are new classes.',
      },
      {
        pattern: 'Template Method',
        why: '`Post.reputationEvents()` loops over the votes once and calls `eventFor(vote)`, which `Question` and `Answer` each define; the `extraEvents()` hook lets `Answer` add the accepted-answer event. The site never asks what kind of post it holds.',
      },
      {
        pattern: 'Value Object',
        why: '`QuestionSummary` and `User` are immutable [[record|records]]. A summary is a snapshot, so a list on screen never changes under the reader.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The policy and the clock arrive through the constructor, so tests pass their own policy, such as one that gives 100 points for anything, and a manual clock.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Singleton',
        why: 'There is one site in the demo, but each test needs a fresh one with its own policy. Create one in `Main` and pass it around.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a new answer or vote. The answer alerts extension adds it: the site tells its listeners when someone else answers a question.',
      },
      {
        pattern: 'Specification',
        why: 'A search combines only tags, so a set intersection on the index is enough. When text, dates and answer counts can be combined freely, small rule objects become worth it.',
      },
      {
        pattern: 'Repository',
        why: 'Posts live as long as the site, in maps and the tag index. If they had to be stored elsewhere, a `QuestionRepository` with `find` and `byTag` would be the step.',
      },
    ],
    sequence: voteSequence,
    solution,
    solutionNotes: {
      'qasite/model/Post.java:18': 'One vote per user falls out of the data structure: a map from voter to vote holds one entry per user.',
      'qasite/model/Post.java:52': 'The same vote twice is refused; a different vote simply replaces the entry, so switching needs no undo.',
      'qasite/model/Post.java:64': 'A template method: the loop over the votes is written once, and each kind of post says what a vote earns.',
      'qasite/model/Answer.java:29': 'An accepted answer earns its author the extra event, unless they asked the question themselves.',
      'qasite/model/Question.java:62': 'One comparator ranks the answers: the accepted answer first (false sorts before true), then the score. The stable sort keeps the oldest first among ties.',
      'qasite/service/QaSite.java:111': 'Only the asker may accept, checked before anything changes.',
      'qasite/service/QaSite.java:124': 'Reputation is worked out from the votes and acceptances as they stand, never stored, so a changed vote or a moved acceptance can never leave it wrong.',
      'qasite/service/QaSite.java:129': 'The floor of 1 applies to the total, so points earned later are never lost to an earlier clamp.',
      'qasite/service/QuestionIndex.java:32': 'The index is filled when a question is asked, so each tag already knows its questions, in the order asked.',
      'qasite/service/QuestionIndex.java:47': 'Newest first, then a stable sort: questions with equal scores keep their newest-first order.',
      'qasite/service/QuestionIndex.java:55': 'Starting from the rarest tag reads the fewest questions; the others are checked one question at a time.',
      'qasite/strategy/StandardReputation.java:15': 'A switch expression over the enum must cover every event, so a new event without points will not compile.',
    },
    demoOutput: demoOutput('qa-site-p3'),
    concurrency: `**What would be shared.** The parts run one user at a time, but a real site gets many votes at once. Each post's votes, each question's answers and accepted answer, the tag index and the id counters would all be [[shared-mutable-state|shared mutable state]], and \`vote\` is a [[check-then-act]]: two clicks from one user could both see "no vote yet" and both count.

**How to guard it.** Lock each post while it checks and stores a vote, so votes on different posts never wait for each other. Accepting an answer locks its question. The id counters become [[atomic-variable|atomic variables]], and the user and post maps become a [[concurrent-hash-map|ConcurrentHashMap]].

**Why reputation helps here.** Because reputation is worked out from the posts when asked, there is no total to keep in step with every vote, so no lock has to span a post and a user. The trade-off is cost: a busy profile page sums every post each time, so at scale you would cache the total and rebuild it after each change, or store it and accept the undo logic.

**The index.** Questions are added far less often than they are searched. A [[read-write-lock|read-write lock]] lets many searches read the index at once while an \`ask\` updates it alone.`,
    edgeCases: [
      'The same vote twice: AlreadyVotedException, and the score counts it once.',
      'A vote on your own question or answer: NotAllowedException, and nothing changes.',
      'Tags: " Java " and "JAVA" are one tag, "c#" and "java 17" are refused, and a question needs one to five tags.',
      'A refused question or answer uses up no id.',
      'Accepting your own answer is allowed but earns no points, and accepting the accepted answer again changes nothing.',
      'Reputation never drops below 1, and points earned after a run of down votes still count.',
      'Two questions asked at the same moment sort newest first, in both orders.',
      'A search for a tag nobody used finds nothing, and a question that matches several tags appears once.',
    ],
    testsExplained: [
      {
        test: 'changing a vote changes the reputation it earned',
        proves: "Reputation follows the votes as they are now: an up vote that becomes a down vote turns the author's 10 points into -2.",
      },
      {
        test: 'accepting another answer moves the acceptance and its points',
        proves: 'The 15 points leave the first answer\'s author and go to the second, with no undo code.',
      },
      {
        test: 'the floor applies to the total, so points earned later are not lost',
        proves: 'Clamping at 1 after each event would lose the early down votes for good; the floor belongs on the total.',
      },
      {
        test: 'sorting by votes puts the highest score first, and the newest first among ties',
        proves: 'The tie rule holds, so equal scores never come back in a shuffled order.',
      },
      {
        test: 'answers by votes put the accepted answer first, then the highest score, oldest first among ties',
        proves: 'Acceptance beats score, even for an answer with no votes at all.',
      },
      {
        test: 'the site scores reputation with whatever policy it is given',
        proves: 'Rules really are a variation point: a policy that gives 100 points for anything changes every total.',
      },
      {
        test: 'the same vote twice is refused with AlreadyVotedException and counts once',
        proves: 'The one-vote rule is kept by the post itself.',
      },
      {
        test: 'QaSite depends on the ReputationPolicy interface, never on a concrete policy',
        proves: 'An ArchUnit rule shows the site never names StandardReputation, so new rules need no edit to QaSite.',
      },
    ],
    extensions: [
      {
        whatIf: 'What if users want the questions with the most answers first?',
        change:
          'Move each order\'s comparator into `SortOrder` itself, so an order is one enum constant, and add `MOST_ANSWERS`. `QuestionIndex` just calls `order.comparator()`, and the next order touches only the enum. `Question` gains an `answerCount()` method so the comparator does not copy the answer list.',
        before: pickFiles(solution, ['qasite/model/SortOrder.java', 'qasite/service/QuestionIndex.java']),
        after: unitFiles(`${EXT}/ext-most-answers`, { only: ['SortOrder.java', 'QuestionIndex.java', 'Question.java'] }),
      },
      {
        whatIf: 'What if askers get a message when someone answers their question?',
        change:
          'This is the [[observer-pattern|Observer pattern]]: `QaSite` keeps a list of `AnswerListener` objects and tells them after it stores an answer to someone else\'s question. `Inbox` is one listener that keeps a message per asker, and an email sender would be another, with no change to the site.',
        before: pickFiles(solution, ['qasite/service/QaSite.java', 'qasite/Main.java']),
        after: unitFiles(`${EXT}/ext-answer-alerts`, { only: ['AnswerListener.java', 'Inbox.java', 'QaSite.java', 'Main.java'] }),
      },
    ],
    complexity: [
      { operation: 'vote, or score', time: 'O(1) to vote; O(V) for a score, with V votes on the post', space: 'O(1)' },
      { operation: "reputation, with P posts by the user and V votes on them", time: 'O(all posts + V): the site filters every post by author, then sums events', space: 'O(V) for the events' },
      { operation: 'search, with M questions on the rarest tag', time: 'O(M log M): filter the rarest tag\'s questions, then sort them', space: 'O(M)' },
    ],
    mistakes: [
      'A vote counter on each post. It cannot tell a second vote from a changed one, so the one-vote rule is lost.',
      'Storing reputation and updating it on every vote, then forgetting to undo the old points when a vote or an acceptance changes.',
      'Clamping reputation at 1 after each event. Undoing a vote later gives the user points they never lost.',
      'A `switch` on the post type in the site to decide points. Each post can say what its votes earn.',
      'Scanning every question for every tag search, or comparing tags without normalizing them, so "Java" misses "java".',
      'Sorting without a tie rule, so equal scores come back in a different order each time.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Questions, answers and votes work, with the one-vote rule stored as a map from voter to vote.',
          'Named exceptions for repeated and self votes, and tags cleaned up before they are stored.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Shares the common parts in a `Post` base class, and puts reputation rules behind an injected policy.',
          'Explains how a changed vote or a moved acceptance keeps reputation right.',
        ],
      },
      {
        level: 'senior',
        signals: [
          'Weighs working reputation out against storing it, including the floor and the cost at scale.',
          'Indexes tags, defines tie rules for every order, and names what to lock first when votes arrive at once.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'How do you keep reputation right when a vote changes from up to down?',
      a: 'Reputation here is never stored: it is worked out from the votes and acceptances as they stand, so a changed vote changes it automatically. If you store totals for speed, every change must undo the old points and apply the new ones, and the floor of 1 makes that undo easy to get wrong.',
    },
    {
      q: 'Two people vote on the same answer at the same moment. What could go wrong?',
      a: 'Each vote checks "has this user voted?" and then stores, a check-then-act. Locking each post around that step keeps one vote per user, and votes on different posts still run in parallel. Because reputation is worked out when asked, no lock needs to span the post and the user.',
    },
    {
      q: 'The rules change: down votes on answers now also cost the voter a point. What changes?',
      a: 'Add an event for casting a down vote, give it a price in the policy, and count it for the voter, which means a user\'s reputation also looks at the votes they cast. The policy interface stays the same, and the site gains one more source of events.',
    },
    {
      q: 'How would search scale to millions of questions?',
      a: 'The tag index already avoids scanning everything, and starting from the rarest tag keeps the work small. Beyond that, keep each tag\'s questions sorted by score so the top results come first, and page through results instead of sorting them all. At real scale the index would live in a search engine, not in memory.',
    },
    {
      q: 'How would you add badges, such as one for an answer with ten up votes?',
      a: 'Badges react to votes and acceptances, so they fit Observer: the site tells listeners about each event, and a badge listener checks its rules and awards the badge once. The core classes do not change.',
    },
    {
      q: 'Why does a question rank its own answers?',
      a: 'It owns the answers and knows which one is accepted, so ranking there needs no data from anyone else. The site only turns the ranked answers into ids.',
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Posting, voting, accepting, reputation and search behave as the parts describe, including the floor of 1 and the tie rule.', weight: 25, lessonId: 'testing-demoing' },
    { area: 'responsibilities', item: 'Each rule lives with its data: a post guards its votes, a question ranks its answers, and the site only coordinates.', weight: 15, lessonId: 'responsibilities' },
    { area: 'extensibility', item: 'Reputation rules sit behind `ReputationPolicy`, injected into the site, so new rules need no edit to `QaSite`.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'patterns', item: 'Strategy for the rules and a template method for the events, with no Singleton for the site.', weight: 10, lessonId: 'template-method' },
    { area: 'validation', item: 'Repeated and self votes, bad tags, and acceptance by anyone but the asker fail with named exceptions and change nothing.', weight: 10, lessonId: 'error-handling' },
    { area: 'encapsulation', item: 'Callers get ids and immutable summaries, never the mutable posts.', weight: 10, lessonId: 'encapsulation' },
    { area: 'naming', item: 'Names follow the domain: `reputationEvents`, `answersByVotes`, `acceptedAnswer`, `SortOrder.VOTES`.', weight: 5, lessonId: 'naming' },
    { area: 'tests', item: 'Tests cover changed votes, moved acceptances, the floor and both tie rules, and `Main` shows every part.', weight: 10, lessonId: 'testing-design' },
  ],
};

export default problem;
