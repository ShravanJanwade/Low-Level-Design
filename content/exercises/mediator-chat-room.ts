import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('mediator-chat-room');

export const mediatorChatRoomExercise: Exercise = {
  id: 'mediator-chat-room',
  kind: 'kata',
  title: 'Build a chat room mediator',
  minutes: 15,
  openFirst: 'dailygrind/chat/ChatRoom.java',
  lessonId: 'mediator',
  brief: `Daily Grind's staff want a chat room. Each \`Member\` talks only to the \`ChatRoom\`, and the room decides who receives each message. Members are created by the room, so a member always knows its room and never another member. Finish both classes:

- \`ChatRoom.join(name)\` creates a \`Member\` for this room and remembers it by name; a second member with the same name is rejected with \`IllegalArgumentException\`;
- \`Member.send(text)\` hands the message to the room, which delivers \`"Ana: text"\` to every member except the sender;
- \`Member.sendTo(name, text)\` hands a direct message to the room, which delivers \`"Ana (direct): text"\` to that one member, or throws \`IllegalArgumentException\` if nobody in the room has that name;
- \`ChatRoom.leave(member)\` takes a member out: they receive nothing more, and sending afterwards throws \`IllegalStateException\`. Their name becomes free again;
- messages arrive in the order they were sent. Only the room may call \`Member.receive\`, and a member must hold no reference to another member; the design checks look for both.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.chat.Main',
  hints: [
    'Give `ChatRoom` a `private final Map<String, Member> members = new LinkedHashMap<>();`. A `LinkedHashMap` remembers the order members joined, and looking a member up by name is one call.',
    'In `join`, reject a name already in the map, then create the member with `new Member(name, this)`, store it and return it. `Member.send` is one line, `room.broadcast(this, text);`, and `sendTo` is `room.direct(this, memberName, text);`.',
    '`broadcast` loops over `members.values()` and calls `receive` on everyone except `from`; `direct` looks the target up and throws when it is missing. Write one private check, used by both, that throws `IllegalStateException` when the sender is no longer in the map, and call it from `leave` too.',
  ],
  solutionNotes: `The room is the only object that knows who is in the chat. A member hands every message to it and never asks who will read it, and the room's rules decide: everyone except the sender for a broadcast, one named member for a direct message, nobody who has left. That is why no member holds a reference to another, and why only the room ever calls \`receive\`.

Because the room creates members in \`join\`, there is no wiring step and no circular construction: each member gets its room in its constructor. A new rule, such as muting a member or keeping a history for late joiners, changes \`ChatRoom\` alone.`,
  testLessons: {
    'dailygrind.chat.ChatRoomTest': 'mediator',
    'dailygrind.chat.ChatRoomHiddenTest': 'mediator',
    'dailygrind.chat.MediatorDesignTest': 'mediator',
  },
  diagram: {
    classes: [
      {
        id: 'room',
        name: 'ChatRoom',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'members', type: 'Map<String, Member>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'join', params: 'name: String', returns: 'Member' },
          { visibility: '+', name: 'leave', params: 'member: Member', returns: 'void' },
          { visibility: '~', name: 'broadcast', params: 'from: Member, text: String', returns: 'void' },
          { visibility: '~', name: 'direct', params: 'from: Member, toName: String, text: String', returns: 'void' },
        ],
      },
      {
        id: 'member',
        name: 'Member',
        kind: 'class',
        x: 62,
        y: 2,
        fields: [
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'room', type: 'ChatRoom', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'send', params: 'text: String', returns: 'void' },
          { visibility: '+', name: 'sendTo', params: 'memberName: String, text: String', returns: 'void' },
          { visibility: '~', name: 'receive', params: 'line: String', returns: 'void' },
        ],
      },
    ],
    relations: [
      { id: 'members', from: 'room', to: 'member', kind: 'association', label: 'members', fromMultiplicity: '1', toMultiplicity: '0..*' },
    ],
  },
};

export default mediatorChatRoomExercise;
