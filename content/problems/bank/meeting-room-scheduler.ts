import type { Problem, SequenceSpec, UmlDiagram } from '../../types';
import { unitFiles } from '../../java';
import { demoOutput, pickFiles, problemPart } from '../helpers';

const EXT = 'problems/meeting-room-scheduler';

/** The scheduler's classes, one stage per part. Members a later part adds carry `since`. */
const diagram: UmlDiagram = {
  classes: [
    {
      id: 'scheduler',
      name: 'MeetingScheduler',
      kind: 'class',
      x: 58,
      y: 2,
      fields: [
        { visibility: '-', name: 'rooms', type: 'List<Room>', isFinal: true },
        { visibility: '-', name: 'selector', type: 'RoomSelector', isFinal: true },
        { visibility: '-', name: 'bookings', type: 'Bookings', isFinal: true },
        { visibility: '-', name: 'nextMeetingNumber', type: 'long' },
        { visibility: '-', name: 'nextSeriesNumber', type: 'long', since: 1 },
      ],
      methods: [
        { visibility: '+', name: 'book', params: 'request: MeetingRequest', returns: 'Meeting' },
        { visibility: '+', name: 'bookRecurring', params: 'first, recurrence', returns: 'MeetingSeries', since: 1 },
        { visibility: '+', name: 'cancel', params: 'meetingId: String', returns: 'void' },
        { visibility: '+', name: 'cancelSeries', params: 'seriesId: String', returns: 'void', since: 1 },
        { visibility: '+', name: 'meetingsIn', params: 'roomId: String', returns: 'List<Meeting>' },
        { visibility: '+', name: 'meetingsOf', params: 'person: String', returns: 'List<Meeting>' },
        { visibility: '+', name: 'findEarliestSlot', params: 'people, length, window', returns: 'Optional<TimeSlot>', since: 2 },
      ],
    },
    {
      id: 'room',
      name: 'Room',
      kind: 'record',
      x: 2,
      y: 2,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'capacity', type: 'int', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'request',
      name: 'MeetingRequest',
      kind: 'record',
      x: 2,
      y: 22,
      fields: [
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'attendees', type: 'Set<String>', isFinal: true },
        { visibility: '-', name: 'slot', type: 'TimeSlot', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'headcount', params: '', returns: 'int' },
        { visibility: '+', name: 'withSlot', params: 'newSlot: TimeSlot', returns: 'MeetingRequest', since: 1 },
      ],
    },
    {
      id: 'slot',
      name: 'TimeSlot',
      kind: 'record',
      x: 2,
      y: 52,
      fields: [
        { visibility: '-', name: 'start', type: 'LocalDateTime', isFinal: true },
        { visibility: '-', name: 'end', type: 'LocalDateTime', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'of', params: 'start, length', returns: 'TimeSlot', isStatic: true },
        { visibility: '+', name: 'overlaps', params: 'other: TimeSlot', returns: 'boolean' },
      ],
    },
    {
      id: 'meeting',
      name: 'Meeting',
      kind: 'record',
      x: 2,
      y: 80,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'roomId', type: 'String', isFinal: true },
        { visibility: '-', name: 'title', type: 'String', isFinal: true },
        { visibility: '-', name: 'attendees', type: 'Set<String>', isFinal: true },
        { visibility: '-', name: 'slot', type: 'TimeSlot', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'series',
      name: 'MeetingSeries',
      kind: 'record',
      x: 2,
      y: 110,
      fields: [
        { visibility: '-', name: 'id', type: 'String', isFinal: true },
        { visibility: '-', name: 'occurrences', type: 'List<Meeting>', isFinal: true },
      ],
      methods: [],
    },
    {
      id: 'bookings',
      name: 'Bookings',
      kind: 'class',
      x: 58,
      y: 50,
      fields: [
        { visibility: '-', name: 'byId', type: 'Map<String, Meeting>', isFinal: true },
        { visibility: '-', name: 'byRoom', type: 'Map<String, Agenda>', isFinal: true },
        { visibility: '-', name: 'byPerson', type: 'Map<String, Agenda>', isFinal: true },
      ],
      methods: [
        { visibility: '~', name: 'meeting', params: 'meetingId: String', returns: 'Optional<Meeting>' },
        { visibility: '~', name: 'room', params: 'roomId: String', returns: 'Agenda' },
        { visibility: '~', name: 'person', params: 'name: String', returns: 'Optional<Agenda>' },
        { visibility: '~', name: 'add', params: 'meeting: Meeting', returns: 'void' },
        { visibility: '~', name: 'remove', params: 'meeting: Meeting', returns: 'void' },
      ],
    },
    {
      id: 'agenda',
      name: 'Agenda',
      kind: 'class',
      x: 58,
      y: 86,
      fields: [{ visibility: '-', name: 'byStart', type: 'NavigableMap<LocalDateTime, Meeting>', isFinal: true }],
      methods: [
        { visibility: '~', name: 'clashWith', params: 'slot: TimeSlot', returns: 'Optional<Meeting>' },
        { visibility: '~', name: 'isFree', params: 'slot: TimeSlot', returns: 'boolean' },
        { visibility: '~', name: 'add', params: 'meeting: Meeting', returns: 'void' },
        { visibility: '~', name: 'remove', params: 'meeting: Meeting', returns: 'void' },
        { visibility: '~', name: 'meetings', params: '', returns: 'List<Meeting>' },
        { visibility: '~', name: 'during', params: 'window: TimeSlot', returns: 'List<Meeting>', since: 2 },
      ],
    },
    {
      id: 'selector',
      name: 'RoomSelector',
      kind: 'interface',
      x: 140,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'choose', params: 'freeRooms, headcount', returns: 'Optional<Room>', isAbstract: true }],
    },
    {
      id: 'smallest',
      name: 'SmallestFitSelector',
      kind: 'class',
      x: 200,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'choose', params: 'freeRooms, headcount', returns: 'Optional<Room>' }],
    },
    {
      id: 'recurrence',
      name: 'Recurrence',
      kind: 'record',
      x: 140,
      y: 22,
      fields: [
        { visibility: '-', name: 'frequency', type: 'Frequency', isFinal: true },
        { visibility: '-', name: 'count', type: 'int', isFinal: true },
      ],
      methods: [{ visibility: '+', name: 'slotsFrom', params: 'first: TimeSlot', returns: 'List<TimeSlot>' }],
    },
    {
      id: 'finder',
      name: 'SlotFinder',
      kind: 'class',
      x: 140,
      y: 50,
      fields: [
        { visibility: '-', name: 'people', type: 'List<Agenda>', isFinal: true },
        { visibility: '-', name: 'rooms', type: 'List<Agenda>', isFinal: true },
      ],
      methods: [{ visibility: '~', name: 'earliest', params: 'length, window', returns: 'Optional<TimeSlot>' }],
    },
  ],
  relations: [
    { id: 'r-rooms', from: 'scheduler', to: 'room', kind: 'association', navigable: true, label: 'rooms', toMultiplicity: '1..*', field: 'rooms' },
    { id: 'r-books', from: 'scheduler', to: 'request', kind: 'dependency', label: 'books' },
    { id: 'r-selector', from: 'scheduler', to: 'selector', kind: 'association', navigable: true, label: 'selector', toMultiplicity: '1', field: 'selector' },
    { id: 'r-smallest', from: 'smallest', to: 'selector', kind: 'realization' },
    { id: 'r-bookings', from: 'scheduler', to: 'bookings', kind: 'composition', label: 'bookings', toMultiplicity: '1', field: 'bookings' },
    { id: 'r-agendas', from: 'bookings', to: 'agenda', kind: 'composition', label: 'byRoom, byPerson', toMultiplicity: '0..*', field: 'byRoom' },
    { id: 'r-by-start', from: 'agenda', to: 'meeting', kind: 'association', navigable: true, label: 'byStart', toMultiplicity: '0..*', field: 'byStart' },
    { id: 'r-meeting-slot', from: 'meeting', to: 'slot', kind: 'association', navigable: true, toMultiplicity: '1', field: 'slot' },
    { id: 'r-request-slot', from: 'request', to: 'slot', kind: 'association', navigable: true, toMultiplicity: '1', field: 'slot' },
    { id: 'r-expands', from: 'scheduler', to: 'recurrence', kind: 'dependency', label: 'expands' },
    { id: 'r-occurrences', from: 'series', to: 'meeting', kind: 'association', navigable: true, label: 'occurrences', toMultiplicity: '1..*', field: 'occurrences' },
    { id: 'r-asks', from: 'scheduler', to: 'finder', kind: 'dependency', label: 'asks' },
    { id: 'r-searches', from: 'finder', to: 'agenda', kind: 'association', navigable: true, label: 'people, rooms', toMultiplicity: '0..*', field: 'people' },
  ],
  stages: [
    {
      caption: 'Part 1: rooms and people each get an agenda sorted by start time, and a room selector chooses among the free rooms.',
      add: ['scheduler', 'room', 'request', 'slot', 'meeting', 'bookings', 'agenda', 'selector', 'smallest', 'r-rooms', 'r-books', 'r-selector', 'r-smallest', 'r-bookings', 'r-agendas', 'r-by-start', 'r-meeting-slot', 'r-request-slot'],
      focus: ['scheduler', 'agenda'],
    },
    {
      caption: 'Part 2: a recurrence turns one request into every occurrence, and a series books them all in one room or none of them.',
      add: ['recurrence', 'series', 'r-expands', 'r-occurrences'],
      focus: ['recurrence', 'series'],
    },
    {
      caption: 'Part 3: SlotFinder searches the agendas for the earliest time that suits every invitee and a room big enough for them.',
      add: ['finder', 'r-asks', 'r-searches'],
      focus: ['finder'],
    },
  ],
};

/** Booking one meeting, as the final solution runs it. */
const bookSequence: SequenceSpec = {
  participants: [
    { id: 'ana', label: 'Ana', kind: 'actor' },
    { id: 'scheduler', label: 'scheduler: MeetingScheduler' },
    { id: 'bookings', label: 'bookings: Bookings' },
    { id: 'huddle', label: 'huddle: Agenda' },
    { id: 'selector', label: 'selector: SmallestFitSelector' },
  ],
  messages: [
    {
      from: 'ana',
      to: 'scheduler',
      label: 'book(Design review, 09:00-10:00)',
      kind: 'sync',
      caption: 'Ana asks for a room for herself, Ben and Chen from 9:00 to 10:00. The scheduler runs every check before it changes anything.',
    },
    {
      from: 'scheduler',
      to: 'bookings',
      label: 'person(name).clashWith(slot)',
      kind: 'sync',
      caption: "For each attendee, the scheduler fetches that person's agenda and asks it for a meeting that overlaps the slot.",
    },
    { from: 'bookings', to: 'scheduler', label: 'nothing', kind: 'return', caption: 'Nobody is busy at that time, so the scheduler moves on to the rooms.' },
    {
      from: 'scheduler',
      to: 'huddle',
      label: 'isFree(09:00-10:00)',
      kind: 'sync',
      caption: "Each room's agenda looks at two meetings only: floorEntry(09:00), the last one starting at or before 9:00, and ceilingEntry(09:00), the first one starting at or after it.",
    },
    { from: 'huddle', to: 'scheduler', label: 'true', kind: 'return', caption: 'Neither neighbor overlaps, so Huddle is free. Focus and Board answer the same way.' },
    {
      from: 'scheduler',
      to: 'selector',
      label: 'choose([Focus, Huddle, Board], 3)',
      kind: 'sync',
      caption: 'The scheduler passes every free room, in the order it was given them, and the headcount.',
    },
    {
      from: 'selector',
      to: 'scheduler',
      label: 'Huddle',
      kind: 'return',
      caption: 'Focus seats only two, so the smallest free room that seats three is Huddle. The scheduler checks that Huddle really was free and big enough.',
    },
    {
      from: 'scheduler',
      to: 'bookings',
      label: 'add(M1)',
      kind: 'sync',
      caption: "Only now does the scheduler make the id M1 and record the meeting in Huddle's agenda and in Ana's, Ben's and Chen's.",
    },
    { from: 'scheduler', to: 'ana', label: 'M1 in Huddle', kind: 'return', caption: 'Ana gets the booked meeting back, with its id and its room.' },
  ],
};

const parts = [
  problemPart('meeting-room-scheduler', 1, diagram, {
    requirement: 'Part 1: rooms seat a number of people. Book each meeting into a free room that seats everyone, and never put a room or a person in two meetings at once.',
    brief: `Build \`MeetingScheduler\` in \`meetingroomscheduler.service\`. The records \`Room\`, \`TimeSlot\`, \`MeetingRequest\` and \`Meeting\`, the three exceptions and the \`RoomSelector\` interface are given. A \`TimeSlot\` is [[half-open-interval|half-open]]: it includes its start but not its end, and \`overlaps\` already follows that rule. The tests call:

- \`new MeetingScheduler(List<Room> rooms, RoomSelector selector)\`. Throw \`IllegalArgumentException\` for no rooms or a room id listed twice.
- \`Meeting book(MeetingRequest request)\`. If any attendee already has a meeting that overlaps the slot, throw \`AttendeeBusyException\`. Otherwise pass the selector the rooms that are free for the whole slot, in the order you were given them, with \`request.headcount()\`, and book the room it returns. An empty answer means \`NoRoomAvailableException\`, and a room that is busy or too small means \`IllegalStateException\`. Meeting ids are \`"M1"\`, \`"M2"\` and so on.
- \`void cancel(String meetingId)\` frees the room and every attendee. An unknown or already cancelled id throws \`MeetingNotFoundException\`.
- \`List<Meeting> meetingsIn(String roomId)\` and \`List<Meeting> meetingsOf(String person)\` list meetings earliest first. An unknown room throws \`IllegalArgumentException\`, and a person with no meetings gets an empty list.

Write \`SmallestFitSelector\` too: the smallest room that seats everyone, then the lowest room id. A refused booking changes nothing and uses up no id. A design check looks for a \`NavigableMap\`, such as a \`TreeMap\`, so a clash check looks at the meetings just before and just after a slot instead of every meeting. Another makes sure \`MeetingScheduler\` names only \`RoomSelector\`, never \`SmallestFitSelector\`.`,
    hints: [
      'Rooms and people need the same question answered: does anything already booked overlap this slot? One small class that holds one agenda, sorted by start time, can answer it for both.',
      'Keep each agenda in a `TreeMap<LocalDateTime, Meeting>` keyed by start. Booked meetings never overlap, so only two can clash with a new slot: `floorEntry(start)`, the last one starting at or before it, and `ceilingEntry(start)`, the first one starting at or after it.',
      'In `book`, run every check first: each attendee\'s agenda, then the free rooms and the selector\'s answer. Only then make the id with `"M" + nextMeetingNumber++` and add the meeting to its room\'s agenda and to each attendee\'s.',
    ],
    solutionNotes:
      '`Agenda` keeps one room\'s or one person\'s meetings in a [[tree-map|TreeMap]] keyed by start time, so a clash check reads two neighbors, `floorEntry` and `ceilingEntry`, in O(log n). `Bookings` keeps the three indexes (by id, by room and by person) in step, and `MeetingScheduler` runs every check before it records anything. The scheduler never names `SmallestFitSelector`; `Main` passes it in.',
    openFirst: 'meetingroomscheduler/service/MeetingScheduler.java',
  }),
  problemPart('meeting-room-scheduler', 2, diagram, {
    requirement: 'Part 2: meetings can now repeat daily or weekly, and a series is booked whole, in one room, or not at all.',
    brief: `\`Frequency\`, \`Recurrence\`, \`MeetingSeries\` and \`SeriesNotFoundException\` are given, and \`MeetingRequest\` gains \`withSlot\`, which copies a request to another time. \`new Recurrence(Frequency.WEEKLY, 4).slotsFrom(first)\` returns four slots, a week apart, starting with \`first\`. Add:

- \`MeetingSeries bookRecurring(MeetingRequest first, Recurrence recurrence)\` books one meeting per slot, all in the same room. Check every occurrence's attendees first (\`AttendeeBusyException\`), then pass the selector only the rooms that are free at every occurrence (\`NoRoomAvailableException\` when it finds none). If anything fails, book nothing and use up no ids.
- Occurrences get meeting ids in date order, continuing the \`"M"\` numbers, and the series gets \`"S1"\`, \`"S2"\` and so on.
- \`void cancelSeries(String seriesId)\` cancels every occurrence that is still booked, skipping any that was cancelled on its own. An unknown or already cancelled series throws \`SeriesNotFoundException\`.

The part 1 rules still hold, and \`book\` and \`cancel\` treat occurrences like any other meeting.`,
    hints: [
      'A one-off booking is a series of one. If `book` and `bookRecurring` share one private method that books a list of requests, the all-or-nothing rule lives in one place.',
      'Turn the recurrence into requests with `recurrence.slotsFrom(first.slot())` and `first::withSlot`. Check every request\'s attendees, then keep only the rooms whose agenda is free at every slot.',
      'Only after the room is chosen, loop over the requests to make ids and record the meetings. Store each series as its id mapped to its occurrence ids, and in `cancelSeries` cancel only the ones still booked.',
    ],
    solutionNotes:
      '`book` became a series of one: both methods call `placeAll`, which checks every occurrence and picks one room free on every date before it records anything, so a refused series leaves no trace. Each occurrence is the first request copied with `withSlot`, a [[with-method|with method]] on an immutable record. A series is just its id mapped to its occurrence ids.',
    openFirst: 'meetingroomscheduler/service/MeetingScheduler.java',
  }),
  problemPart('meeting-room-scheduler', 3, diagram, {
    requirement: 'Part 3: people want the earliest time in a window when everyone invited is free, and a room that seats them all is free too.',
    brief: `Add \`Optional<TimeSlot> findEarliestSlot(Set<String> people, Duration length, TimeSlot window)\`. It returns the earliest slot of exactly \`length\` that lies inside \`window\`, when every person is free and at least one room that seats \`people.size()\` is free for the whole slot. Return empty when there is none.

- The slot may start at the window's start and may end exactly at its end.
- A meeting that began before the window still blocks the window until it ends.
- People with no meetings are free all the time. Only rooms big enough count: a free room that is too small does not help.
- Throw \`IllegalArgumentException\` for no people, a blank name, or a length of zero or less, and \`NullPointerException\` for a missing window.

A slot the search returns can be booked right away with \`book\`. The part 1 and part 2 rules still hold.`,
    hints: [
      "Don't step through the window minute by minute. The earliest slot always starts at the window's start or at the moment some meeting ends: a free slot slid earlier stays free until it bumps into the end of a meeting.",
      "Collect those candidates in a `TreeSet<LocalDateTime>`: the window's start, plus the end of every meeting inside the window in the invitees' agendas and in the agendas of the rooms big enough. `TreeMap.lowerEntry(window.start())` finds a meeting that began before the window.",
      'Try the candidates in order. Stop with empty once a slot would end after the window, and return the first slot where every invitee\'s agenda is free and any big enough room\'s agenda is free.',
    ],
    solutionNotes:
      "`SlotFinder` tries only the starts that can win: the window's start and every meeting end inside it, taken from the invitees' agendas and the big enough rooms', earliest first. Each try reuses the same two-neighbor clash check, so it costs O(log n) per agenda. `Agenda.during` finds the meetings in the window with `lowerEntry` and `subMap`, including one that began before it.",
    openFirst: 'meetingroomscheduler/service/MeetingScheduler.java',
  }),
];

const solution = parts[parts.length - 1]!.solution;

const problem: Problem = {
  id: 'meeting-room-scheduler',
  number: 26,
  title: 'Meeting room scheduler',
  tier: 2,
  flagship: false,
  styles: ['MC', 'DS'],
  minutes: 90,
  prompt: 'Design a meeting room scheduler for an office. People book rooms for their meetings, and nothing should ever be double-booked.',
  askTheInterviewer: [
    {
      q: 'Do people pick a room, or does the system pick one for them?',
      answer: 'They say who is coming and when, and the system picks a free room that seats everyone. Prefer the smallest room that fits, so big rooms stay free for big groups. Facilities may change that rule later.',
      importance: 'mustAsk',
      why: 'It makes room choice a [[variation-point|variation point]]: a `RoomSelector` interface with `SmallestFitSelector` as the rule today, injected into the scheduler.',
    },
    {
      q: 'Does a meeting that ends at 10:00 clash with one that starts at 10:00?',
      answer: 'No. Back-to-back meetings in one room are fine.',
      importance: 'mustAsk',
      why: 'It fixes the interval rule: slots are [[half-open-interval|half-open]], [start, end). Get it wrong and every back-to-back booking is refused.',
    },
    {
      q: 'Can one person be in two meetings at the same time?',
      answer: 'No. If anyone invited is already busy, refuse the booking and say who.',
      importance: 'mustAsk',
      why: 'People need agendas too, not only rooms, and the same clash check serves both. Part 3 depends on it, since a common free slot means every agenda is free.',
    },
    {
      q: 'How do recurring meetings work, and what if one date is taken?',
      answer: 'Daily or weekly, a fixed number of times, all in the same room. If any occurrence cannot be booked, book none of them.',
      importance: 'mustAsk',
      why: 'All-or-nothing means every check runs before anything is recorded, and the room must be free on every date, not just the first.',
    },
    {
      q: 'How many rooms and meetings should it handle?',
      answer: 'A few dozen rooms and a few thousand meetings a month.',
      importance: 'useful',
      why: 'Scanning every meeting would still work at that size, but a sorted map per agenda keeps a clash check at O(log n) as calendars fill up, which is what a data-structure round wants to see.',
    },
    {
      q: 'What should happen when no room fits?',
      answer: 'Refuse with a clear message. Never put ten people in a four-seat room.',
      importance: 'useful',
      why: 'It calls for a domain exception, `NoRoomAvailableException`, instead of a null meeting or an overfull room.',
    },
    {
      q: 'Can meetings be cancelled?',
      answer: 'Yes, one meeting or a whole series.',
      importance: 'useful',
      why: "Cancelling must free the room and every attendee at once, so the scheduler's indexes by room and by person have to change together.",
    },
    {
      q: 'Should the system suggest a time when everyone is free?',
      answer: 'Yes, later on: the earliest slot in a window when all the invitees and a big enough room are free.',
      importance: 'useful',
      why: "It previews part 3, and it tells you to keep each person's meetings sorted, not only each room's.",
    },
    {
      q: 'Do we need time zones?',
      answer: 'No. Everyone is in one office, so local times are enough.',
      importance: 'useful',
      why: 'It lets you use `LocalDateTime` and skip zone conversions. Several offices would need instants or zoned times.',
    },
    {
      q: 'Does the data need to survive a restart?',
      answer: 'No. Keep everything in memory.',
      importance: 'useful',
      why: 'Storage leaves the round, so agendas live in maps instead of a repository.',
    },
    {
      q: 'What color should each room show on the lobby screen?',
      answer: 'Whatever the front-end team likes.',
      importance: 'irrelevant',
      why: 'Display colors are presentation, and nothing in the scheduler depends on them.',
    },
    {
      q: 'Which video-call app does each room use?',
      answer: 'Rooms come with their own equipment. It is not part of booking.',
      importance: 'irrelevant',
      why: 'No booking rule depends on it. Equipment would matter only if meetings could ask for it, and they cannot here.',
    },
  ],
  parts,
  walkthrough: {
    requirements: {
      functional: [
        'Book a meeting into a free room that seats every attendee, chosen by a replaceable rule: the smallest room that fits, for now.',
        'Refuse a booking when an attendee is busy or no room that fits is free, and change nothing.',
        "Cancel a meeting, freeing its room and its attendees, and list a room's or a person's meetings in time order.",
        'Book daily or weekly series in one room, every occurrence or none, and cancel a whole series.',
        'Find the earliest slot in a window when all the invitees and a room big enough for them are free.',
      ],
      nonFunctional: [
        'Fast clash checks: O(log n) per room or person, with meetings kept sorted by start time.',
        'Extensible: a new rule for choosing rooms plugs in without editing `MeetingScheduler`.',
        'In-memory storage, with ids and demo output that repeat exactly on every run.',
      ],
      outOfScope: [
        'Time zones, holidays and working-hours calendars: one office, local times.',
        'Invitations that people accept or decline, reminders, and room equipment.',
        'Keeping bookings across restarts.',
      ],
    },
    useCases: [
      'Ana books a design review for three people, and the scheduler picks the smallest free room that seats them.',
      'Dev tries to book a 1:1 while Ana is in another meeting, and the booking is refused with her clash named.',
      'A team books a weekly stand-up for four weeks, and every occurrence lands in the same room.',
      'Before booking, the team asks for the earliest free hour this morning for all four of them and a room.',
    ],
    api: [
      {
        signature: 'MeetingScheduler(List<Room> rooms, RoomSelector selector)',
        description: 'Builds the scheduler. Throws IllegalArgumentException for no rooms or a room id listed twice.',
      },
      {
        signature: 'Meeting book(MeetingRequest request)',
        description: 'Books the request into the room the selector picks among the free ones. Throws AttendeeBusyException or NoRoomAvailableException, and then nothing has changed.',
      },
      {
        signature: 'MeetingSeries bookRecurring(MeetingRequest first, Recurrence recurrence)',
        description: 'Books every occurrence in one room, or none of them. Each occurrence is an ordinary meeting with its own id.',
      },
      {
        signature: 'void cancel(String meetingId)',
        description: 'Frees the meeting\'s room and attendees, or throws MeetingNotFoundException. `cancelSeries(String seriesId)` does the same for every occurrence still booked.',
      },
      {
        signature: 'Optional<TimeSlot> findEarliestSlot(Set<String> people, Duration length, TimeSlot window)',
        description: 'The earliest slot of that length inside the window when everyone and a big enough room are free, or empty when there is none.',
      },
      {
        signature: 'Optional<Room> choose(List<Room> freeRooms, int headcount)',
        description: "RoomSelector's one method: picks one of the free rooms, or returns empty when none seats everyone.",
      },
    ],
    entities: [
      { name: 'MeetingScheduler', why: 'The one class callers use. It applies the booking rules and hands out ids.' },
      { name: 'Bookings', why: 'Every meeting by id, by room and by person, with the three indexes always changed together.' },
      { name: 'Agenda', why: "One room's or one person's meetings in a TreeMap keyed by start time, so a clash check reads two neighbors." },
      { name: 'TimeSlot', why: 'A half-open range from start to end; overlaps holds the one rule that decides a clash.' },
      { name: 'MeetingRequest', why: 'What a caller asks for: a title, the attendees and a slot. Its with method copies it to another time.' },
      { name: 'Meeting', why: 'A booked request with its id and room. It is immutable, so several agendas can share it.' },
      { name: 'Room', why: 'An id and the number of seats.' },
      { name: 'RoomSelector', why: 'The variation point for choosing a room; SmallestFitSelector is the rule today.' },
      { name: 'Recurrence', why: "Daily or weekly, a number of times. It turns the first slot into every occurrence's slot." },
      { name: 'MeetingSeries', why: 'A booked series: its id and every occurrence, earliest first.' },
      { name: 'SlotFinder', why: "Part 3's search. It tries the window's start and every meeting end, earliest first." },
    ],
    diagram,
    patternsUsed: [
      {
        pattern: 'Strategy',
        why: 'Choosing a room is the rule facilities may change, so it sits behind `RoomSelector`, injected into the scheduler. `SmallestFitSelector` is a [[best-fit|best fit]] rule; a nearest-floor or least-used rule would be one new class.',
      },
      {
        pattern: 'Value Object',
        why: '`TimeSlot`, `Room`, `MeetingRequest`, `Meeting`, `Recurrence` and `MeetingSeries` are immutable [[record|records]]. One meeting can sit in a room\'s agenda and in three people\'s agendas at once, and nobody can change it under them.',
      },
      {
        pattern: 'Dependency Injection',
        why: 'The scheduler receives its rooms and its selector through its constructor, and `Main` is the [[composition-root|composition root]]. The tests pass recording and broken selectors the same way.',
      },
      {
        pattern: 'Service Layer',
        why: '`MeetingScheduler` is the one entry point: it validates, applies the rules and assigns ids, while `Bookings`, `Agenda` and `SlotFinder` stay package-private helpers behind it.',
      },
    ],
    patternsNotUsed: [
      {
        pattern: 'Prototype',
        why: 'Each occurrence of a series is the first request copied with a new slot, which sounds like Prototype. But the request is an immutable record, so a [[with-method|with method]], `withSlot`, does the copying, with nothing mutable to protect and no class hierarchy to hide. Prototype earns its place when templates are mutable objects of several kinds, such as meeting templates that users edit.',
      },
      {
        pattern: 'Singleton',
        why: 'One office has one scheduler today, but a static instance would let every test share its bookings. `Main` creates one and hands it to whoever needs it.',
      },
      {
        pattern: 'Observer',
        why: 'Nothing in the three parts reacts to a booking. Reminders or a screen outside each room would add listeners that the scheduler tells after each change.',
      },
      {
        pattern: 'Repository',
        why: 'Meetings live only as long as the scheduler, in `Bookings`. A `MeetingRepository` would arrive once other services must store or query meetings.',
      },
    ],
    sequence: bookSequence,
    solution,
    solutionNotes: {
      'meetingroomscheduler/service/Agenda.java:18': 'One sorted map per room and per person, keyed by start time. Meetings in one agenda never overlap, and that is what makes the two-neighbor check below correct.',
      'meetingroomscheduler/service/Agenda.java:22': 'floorEntry finds the last meeting that starts at or before the slot. It is the only earlier meeting that can still be running when the slot starts.',
      'meetingroomscheduler/service/Agenda.java:26': 'ceilingEntry finds the first meeting that starts at or after the slot. If it starts before the slot ends they clash, and every later meeting starts later still.',
      'meetingroomscheduler/service/Agenda.java:56': 'lowerEntry catches the one meeting that began before the window and may still be running into it; subMap adds the rest.',
      'meetingroomscheduler/model/TimeSlot.java:29': 'The half-open rule in one line: strict comparisons, so 9:00 to 10:00 and 10:00 to 11:00 do not overlap.',
      'meetingroomscheduler/service/MeetingScheduler.java:45': 'A one-off booking is a series of one, so the all-or-nothing logic exists once, in placeAll.',
      'meetingroomscheduler/service/MeetingScheduler.java:52': 'Each occurrence is the first request copied with withSlot: the same title and attendees at a new time.',
      'meetingroomscheduler/service/MeetingScheduler.java:102': 'Only rooms that seat everyone count. A free room that is too small cannot host the meeting, so its meetings are not even candidates.',
      'meetingroomscheduler/service/MeetingScheduler.java:110': 'Every check runs first, attendees on every date and then one room free on every date, so a refused booking records nothing.',
      'meetingroomscheduler/service/MeetingScheduler.java:115': 'Ids are made only after every check has passed, so refused bookings never leave gaps in M1, M2, M3.',
      'meetingroomscheduler/service/MeetingScheduler.java:142': "The scheduler checks its plug-in's answer: a buggy selector can fail a booking, but it can never double-book a room or overfill one.",
      'meetingroomscheduler/service/Bookings.java:41': "The room's agenda, each attendee's agenda and the id index change together, so a meeting is never in one and missing from another.",
      'meetingroomscheduler/service/SlotFinder.java:29': 'Candidates come in time order, so the first one that would run past the window ends the search.',
      'meetingroomscheduler/service/SlotFinder.java:43': "The window's start is always a candidate; every other candidate is the moment some meeting ends.",
      'meetingroomscheduler/strategy/SmallestFitSelector.java:11': 'Best fit is one comparator: seats first, then the room id as a [[tie-breaker]], so the answer never depends on the order of the list.',
      'meetingroomscheduler/Main.java:30': 'Main is the composition root, the only class that names SmallestFitSelector.',
    },
    demoOutput: demoOutput('meeting-room-scheduler-p3'),
    concurrency: `**What would be shared.** Nothing in the three parts runs on more than one thread, but a real office books from many laptops at once. Then the agendas, the id counters and the series map are [[shared-mutable-state|shared mutable state]], and \`book\` is a [[check-then-act]]: check the attendees, list the free rooms, choose one, record it. Two people booking the last free hour of Huddle could both see it free and both record a meeting there.

**How to guard it.** One private lock in \`MeetingScheduler\`, held by every public method from the first check to the last write, so checking and recording become one atomic step. Reads such as \`meetingsIn\` and \`findEarliestSlot\` take the same lock, or the read side of a [[read-write-lock|ReadWriteLock]] if searches far outnumber bookings.

**Why one lock.** A booking touches several agendas at once: every attendee's, plus every room it compares. A lock per room or per person would need several locks taken in a fixed [[lock-ordering|order]], and choosing among the rooms would still race. Office booking traffic is a few requests a second, so one lock costs nothing you could measure.`,
    edgeCases: [
      'A meeting that ends at 10:00 and one that starts at 10:00 share a room, because slots are half-open.',
      'A slot that starts inside, ends inside, covers or exactly matches a booked meeting clashes; the two-neighbor check catches all four.',
      'More attendees than any room seats: NoRoomAvailableException, and nothing changes.',
      'A series whose third week clashes is refused whole, with no meeting id and no series id used up.',
      'One occurrence cancelled on its own, then the whole series: the series cancels the rest and skips the one already gone.',
      "A meeting that began before the search window still blocks the window's start.",
      "A slot may end exactly at the window's end; one minute longer and the answer is empty.",
      'A daily meeting longer than a day: IllegalArgumentException from Recurrence before anything is booked.',
    ],
    testsExplained: [
      {
        test: 'back-to-back meetings share a room, because a slot does not include its end',
        proves: 'Slots are half-open, so a meeting may start in a room at the very moment the last one ends.',
      },
      {
        test: 'a meeting that starts during a booked one clashes with it',
        proves: 'The floorEntry neighbor is checked: the meeting just before the new slot is still running when it starts.',
      },
      {
        test: 'a meeting that ends during a booked one clashes with it',
        proves: 'The ceilingEntry neighbor is checked too, so a slot that runs into the next meeting is refused.',
      },
      {
        test: 'a series that clashes on one date is refused as a whole, and nothing is booked',
        proves: 'Every occurrence is checked before any is recorded, so a refused series leaves no meeting behind.',
      },
      {
        test: 'a series goes to a bigger room when the smallest one is busy on one of its dates',
        proves: 'The selector sees only rooms free on every date, so the whole series lands in one room.',
      },
      {
        test: "a meeting that began before the window still blocks the window's start",
        proves: 'The search finds the meeting that started before the window and uses its end as a candidate start.',
      },
      {
        test: 'a slot needs a free room that seats everyone, not only free people',
        proves: "The search checks rooms as well as people, and the ends of the rooms' meetings are candidates too.",
      },
      {
        test: 'Meetings are kept sorted by start time in a NavigableMap, such as a TreeMap',
        proves: 'A design check shows that the clash check can use two neighbors instead of scanning every meeting.',
      },
      {
        test: "the scheduler rejects a selector's choice that is busy or too small",
        proves: "The scheduler checks its plug-in's answer, so a buggy rule cannot double-book or overfill a room.",
      },
    ],
    extensions: [
      {
        whatIf: 'What if a meeting can be moved to another time?',
        change:
          'Add `reschedule(meetingId, newSlot)` to `MeetingScheduler`. It takes the meeting out of every agenda first, so the move is not refused for clashing with itself, then runs the same checks as a booking. If any check fails, it puts the old meeting back and rethrows, so a refused move changes nothing. The id stays the same, so a series still finds its occurrence.',
        before: pickFiles(solution, ['meetingroomscheduler/service/MeetingScheduler.java']),
        after: unitFiles(`${EXT}/ext-reschedule`, { only: ['MeetingScheduler.java'] }),
      },
      {
        whatIf: 'What if every room needs ten minutes of cleaning between meetings?',
        change:
          "Give each `Agenda` a buffer: rooms get the cleanup time and people get none. A clash check widens the slot by the buffer on both sides before it asks the two neighbors, so the sorted-map logic stays the same. The search changes too: a room is free again at a meeting's end plus the buffer, and a meeting that ended just before the window can still block its start. `MeetingScheduler` gains a constructor that takes the cleanup time and passes it to `Bookings`.",
        before: pickFiles(solution, ['Agenda.java', 'SlotFinder.java', 'Bookings.java', 'meetingroomscheduler/service/MeetingScheduler.java']),
        after: unitFiles(`${EXT}/ext-cleanup-buffer`, { only: ['Agenda.java', 'SlotFinder.java', 'Bookings.java', 'MeetingScheduler.java'] }),
      },
    ],
    complexity: [
      { operation: 'book, with R rooms, A attendees and n meetings per agenda', time: 'O((A + R) log n) for the clash checks, plus O(R) for the selector', space: 'O(A) for the new agenda entries' },
      { operation: 'cancel', time: 'O(A log n): one removal from the room and from each attendee', space: 'O(1)' },
      { operation: 'bookRecurring with k occurrences', time: 'O(k (A + R) log n)', space: 'O(k A)' },
      { operation: 'findEarliestSlot with P people and C candidate starts', time: 'O(C log C) to order the candidates, plus O(C (P + R) log n) to try them', space: 'O(C)' },
      { operation: 'meetingsIn(room) or meetingsOf(person)', time: 'O(n) to copy the list', space: 'O(n)' },
    ],
    mistakes: [
      'Closed intervals: counting 10:00 as part of a meeting that ends at 10:00, which refuses every back-to-back booking.',
      "Scanning every meeting in a room for each check. It is fine for ten meetings and slow for ten thousand, while a TreeMap needs only the two neighbors.",
      'Checking only the meeting just before the new slot (`floorEntry`) and forgetting the one just after (`ceilingEntry`), so a slot that runs into the next meeting slips through.',
      'Booking a series one occurrence at a time and stopping at the first failure, which leaves half a series booked.',
      "Searching for a free slot minute by minute. The answer always starts at the window's start or at a meeting's end, so try only those.",
      'Making the id before the checks, so every refused booking burns one.',
    ],
    levelSignals: [
      {
        level: 'entry',
        signals: [
          'Books rooms without clashes, with half-open slots so back-to-back meetings work.',
          'Refuses busy attendees and full rooms with named exceptions, and lists meetings in time order.',
        ],
      },
      {
        level: 'mid',
        signals: [
          'Keeps each agenda in a TreeMap and explains why floorEntry and ceilingEntry are enough.',
          'Puts room choice behind an interface, and makes a series all-or-nothing by checking every date before recording any.',
        ],
      },
      {
        level: 'senior',
        signals: [
          "Argues why the earliest slot starts at the window's start or at a meeting's end, and gives the cost of the search.",
          'Spots the check-then-act that a shared scheduler would have, and explains why one lock beats a lock per room here.',
        ],
      },
    ],
  },
  followUps: [
    {
      q: 'Two people book the last free hour of the same room at the same moment. What happens?',
      a: 'In the code as it stands, both could see the room free and both record a meeting, because `book` is a check-then-act. Guard every public method with one lock held from the first check to the last write, so the second booking sees the room taken and gets `NoRoomAvailableException`. A lock per room is not enough, because a booking also checks every attendee\'s agenda.',
    },
    {
      q: 'Why a TreeMap instead of a list of meetings?',
      a: "A list makes every clash check scan all of a room's meetings. Meetings in one agenda never overlap, so once they are sorted by start only two can clash with a new slot: the one just before and the one just after, which `floorEntry` and `ceilingEntry` find in O(log n). Adding and removing stay O(log n) too.",
    },
    {
      q: "How would you add a rule that prefers the room nearest the organizer's floor?",
      a: 'Give rooms a floor and requests an organizer, then write a `NearestFloorSelector` that implements `RoomSelector`. `MeetingScheduler` does not change, because it knows only the interface, and `Main` wires in the new rule.',
    },
    {
      q: 'What changes if people may be double-booked, as in many real calendars?',
      a: "A person's agenda can no longer be a map keyed by start, since two of their meetings could start together. Keep rooms strict, and turn the attendee check into a warning or drop it. The common-free-slot search would then merge each person's overlapping busy times before it looks for gaps.",
    },
    {
      q: 'How would you support every weekday, or repeating until a date?',
      a: 'Make the recurrence rule an interface that produces the list of slots: weekly, every weekday, every second Tuesday, until a date. `bookRecurring` needs only the slots, so the scheduler stays the same.',
    },
    {
      q: 'Could the search be faster for many people and long windows?',
      a: "Yes. Collect every invitee's busy times in the window, sort them by start and merge overlaps in one pass; the gaps between the merged times are when everyone is free. Then check rooms only inside gaps that are long enough, for O(B log B) work on B busy times before any room check.",
    },
  ],
  rubric: [
    { area: 'correctness', item: 'Bookings, refusals, cancellations, series and the search behave as the parts describe, back-to-back meetings included.', weight: 20, lessonId: 'testing-demoing' },
    { area: 'correctness', item: 'A TreeMap per agenda with floorEntry and ceilingEntry keeps a clash check at O(log n), and the search tries only meeting ends.', weight: 15, lessonId: 'collections' },
    { area: 'extensibility', item: 'Room choice sits behind `RoomSelector`, injected, and the scheduler never names a concrete rule.', weight: 15, lessonId: 'encapsulate-what-varies' },
    { area: 'validation', item: 'Busy attendees, missing rooms and bad search input fail fast with named exceptions, and a refused booking or series leaves no trace.', weight: 15, lessonId: 'error-handling' },
    { area: 'responsibilities', item: 'The scheduler applies the rules, agendas answer clash questions, and the search lives in its own class.', weight: 10, lessonId: 'responsibilities' },
    { area: 'patterns', item: 'Strategy where the rule varies, a with method rather than Prototype for occurrences, and no Singleton.', weight: 10, lessonId: 'choosing-patterns' },
    { area: 'encapsulation', item: 'Records for values, private maps, and agendas hidden behind the scheduler.', weight: 5, lessonId: 'immutability-records' },
    { area: 'tests', item: 'Tests pin the interval edges (inside, covering, touching) and the all-or-nothing series, and `Main` shows every part running.', weight: 10, lessonId: 'testing-design' },
  ],
};

export default problem;
