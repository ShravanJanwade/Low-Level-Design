import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('iterator-playlist');

export const iteratorPlaylistExercise: Exercise = {
  id: 'iterator-playlist',
  kind: 'kata',
  title: 'Make a playlist iterable, with a seeded shuffle',
  minutes: 15,
  openFirst: 'dailygrind/music/Playlist.java',
  lessonId: 'iterator',
  brief: `The café's background music lives in a \`Playlist\`, which keeps its tracks in a private array that grows as tracks are added. Make it playable without ever handing out that array:

- implement \`iterator()\` so a for-each loop plays the tracks in the order they were added; \`next()\` past the last track throws \`NoSuchElementException\`;
- implement \`shuffled(Random random)\` so it returns an \`Iterable<Track>\` that plays every track exactly once, in a shuffled order. Build the order by calling \`Collections.shuffle\` on a list of track positions with the \`Random\` you are given, so a fixed seed always gives the same order, and leave the playlist's own order alone;
- make both iterators fail fast: if a track is added while one is playing, its next call to \`next()\` throws \`ConcurrentModificationException\`. The \`changes\` counter is already there;
- keep the iterators read-only: \`remove()\` throws \`UnsupportedOperationException\`, which is what \`Iterator\` does by default.

Don't add a getter for the array or a list of tracks; a design check looks for one.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.music.Main',
  hints: [
    'Write a private inner class, such as `TrackIterator implements Iterator<Track>`; an inner class can read the playlist’s private fields. Give it a cursor, `int next`, and copy `changes` into a final field when it is created.',
    'Let the iterator walk a list of positions: 0, 1, 2 and so on for `iterator()`, and the same list after `Collections.shuffle(positions, random)` for `shuffled`. `next()` returns `tracks[positions.get(next++)]`. Return the shuffle as a lambda, `() -> new TrackIterator(positions)`, so it can be played more than once.',
    'In `next()`, first compare the remembered count with `changes` and throw `ConcurrentModificationException` if they differ, then throw `NoSuchElementException` when `hasNext()` is false. `hasNext()` only compares the cursor with the number of positions; it never moves it.',
  ],
  solutionNotes: `Both play orders share one cursor class: \`TrackIterator\` walks a list of positions into the private array. In order, the positions are 0, 1, 2 and so on; shuffled, they are the same list after \`Collections.shuffle\` with the caller's \`Random\`, which is why a fixed seed always gives the same order and the tests can check it.

The playlist never hands out its array, so it could switch to a linked list or a file of tracks tomorrow and no caller would notice. Each iterator remembers the change count it started with and fails fast when a track is added mid-play, and \`shuffled\` returns an \`Iterable\` built from a lambda, so one shuffle can be replayed with a fresh cursor each time.`,
  testLessons: {
    'dailygrind.music.PlaylistTest': 'iterator',
    'dailygrind.music.PlaylistHiddenTest': 'iterator',
    'dailygrind.music.IteratorDesignTest': 'iterator',
  },
  diagram: {
    classes: [
      {
        id: 'iterable',
        name: 'Iterable',
        kind: 'interface',
        typeParams: 'T',
        x: 2,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'iterator', params: '', returns: 'Iterator<T>', isAbstract: true }],
      },
      {
        id: 'iteratorIf',
        name: 'Iterator',
        kind: 'interface',
        typeParams: 'T',
        x: 52,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'hasNext', params: '', returns: 'boolean', isAbstract: true },
          { visibility: '+', name: 'next', params: '', returns: 'T', isAbstract: true },
        ],
      },
      {
        id: 'playlist',
        name: 'Playlist',
        kind: 'class',
        x: 2,
        y: 16,
        fields: [
          { visibility: '-', name: 'tracks', type: 'Track[]' },
          { visibility: '-', name: 'size', type: 'int' },
          { visibility: '-', name: 'changes', type: 'int' },
        ],
        methods: [
          { visibility: '+', name: 'add', params: 'track: Track', returns: 'void' },
          { visibility: '+', name: 'iterator', params: '', returns: 'Iterator<Track>' },
          { visibility: '+', name: 'shuffled', params: 'random: Random', returns: 'Iterable<Track>' },
        ],
      },
      {
        id: 'trackIt',
        name: 'TrackIterator',
        kind: 'class',
        x: 52,
        y: 16,
        fields: [
          { visibility: '-', name: 'positions', type: 'List<Integer>', isFinal: true },
          { visibility: '-', name: 'next', type: 'int' },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-iterable', from: 'playlist', to: 'iterable', kind: 'realization' },
      { id: 'r-iterator', from: 'trackIt', to: 'iteratorIf', kind: 'realization' },
      { id: 'creates', from: 'playlist', to: 'trackIt', kind: 'dependency', label: 'creates' },
    ],
  },
};

export default iteratorPlaylistExercise;
