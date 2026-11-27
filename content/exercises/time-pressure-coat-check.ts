import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('time-pressure-coat-check');

export const timePressureCoatCheckExercise: Exercise = {
  id: 'time-pressure-coat-check',
  kind: 'kata',
  title: 'Timed kata: a coat check',
  minutes: 25,
  openFirst: 'coatcheck/service/CoatCheck.java',
  lessonId: 'time-pressure',
  brief: `**Press Start timer** at the top of the workspace now, before you read on, and aim to finish in 25 minutes.

A theater's coat check has a row of numbered hooks. A guest hands over a coat and gets a tag with the hook's number; later they hand the tag back and get the coat. The public API is already in the starter. Build it in the order lesson 10.6 teaches.

1. **Walking skeleton, about 5 minutes.** Implement \`InMemoryTagRepository\` with a \`Map<Integer, Tag>\` keyed by hook number. Then write \`Main\`: create a \`CoatCheck\` with two hooks and an \`InMemoryTagRepository\`, check a guest in, collect the coat, and print a line for each step. Press **Run**: it stops at the first \`UnsupportedOperationException\` in \`CoatCheck\`, which tells you the wiring works and what to build next.
2. **Core flow, about 10 minutes.** In \`CoatCheck\`, \`checkIn(guest)\` hangs the coat on the lowest-numbered free hook, saves a \`Tag(hook, guest)\` in the repository and returns it. \`collect(hook)\` returns the guest's name and frees the hook, and \`freeHooks()\` returns how many hooks are free. Run the tests after each method.
3. **Edge cases, about 5 minutes.** The constructor throws \`IllegalArgumentException\` for fewer than one hook. \`checkIn\` throws \`IllegalArgumentException\` for a null or blank name, and \`NoFreeHookException\` when every hook is taken. \`collect\` throws \`UnknownTagException\` for a hook with no coat, including one whose coat was already collected. A refused call changes nothing.
4. **Driver, with the time left.** Make \`Main\` print at least four lines, the same on every run, including one refusal, such as a guest turned away from a full rack.

Keep \`CoatCheck\` talking to the \`TagRepository\` interface, since a design check looks for it, and leave \`Tag.java\` and \`TagRepository.java\` as they are. When the visible tests pass, press **Submit** to run the hidden ones. Then look at the timer: which step took longer than planned?`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  unchangedFiles: bundle.meta.unchangedFiles,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'coatcheck.Main',
  hints: [
    'Skeleton first: a `HashMap<Integer, Tag>` field in `InMemoryTagRepository` covers all four methods in one line each. Then make `Main` call `checkIn` and `collect`, and press Run before any rule works.',
    'For the lowest free hook, loop `hook` from 1 up to the number of hooks and take the first one where `tags.findByHook(hook)` is empty. If the loop ends without finding one, every hook is taken: throw `NoFreeHookException`.',
    '`collect` is `tags.findByHook(hook).orElseThrow(() -> new UnknownTagException(hook))`, then `tags.delete(hook)` and `return tag.guest()`. Check `guest == null || guest.isBlank()` at the top of `checkIn`, and `hooks < 1` in the constructor, before anything is saved.',
  ],
  solutionNotes: `The solution follows the lesson's order. The repository is four one-line methods over a \`HashMap\`, which is what made a running skeleton possible within minutes, and \`CoatCheck\` only knows the \`TagRepository\` interface, so a test or a later database can supply the storage.

\`checkIn\` scans the hooks from 1 and takes the first free one, so a returned coat frees its hook for the next guest. With a few dozen hooks a scan is plenty; if the interviewer asks about thousands, a \`TreeSet<Integer>\` of free hooks hands out the lowest one in O(log n). Every check runs before anything is saved or deleted, so a refused call leaves the coat check exactly as it was, which is what the hidden tests check.`,
  testLessons: {
    'coatcheck.service.CoatCheckTest': 'time-pressure',
    'coatcheck.DriverCheckTest': 'testing-demoing',
    'coatcheck.service.CoatCheckHiddenTest': 'error-handling',
    'coatcheck.repository.InMemoryTagRepositoryHiddenTest': 'repositories',
    'coatcheck.CoatCheckDesignTest': 'dip',
  },
  diagram: {
    classes: [
      {
        id: 'desk',
        name: 'CoatCheck',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [
          { visibility: '-', name: 'hooks', type: 'int', isFinal: true },
          { visibility: '-', name: 'tags', type: 'TagRepository', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'checkIn', params: 'guest: String', returns: 'Tag' },
          { visibility: '+', name: 'collect', params: 'hook: int', returns: 'String' },
          { visibility: '+', name: 'freeHooks', params: '', returns: 'int' },
        ],
      },
      {
        id: 'repo',
        name: 'TagRepository',
        kind: 'interface',
        x: 46,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'save', params: 'tag: Tag', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'findByHook', params: 'hook: int', returns: 'Optional<Tag>', isAbstract: true },
          { visibility: '+', name: 'delete', params: 'hook: int', returns: 'void', isAbstract: true },
          { visibility: '+', name: 'count', params: '', returns: 'int', isAbstract: true },
        ],
      },
      {
        id: 'memory',
        name: 'InMemoryTagRepository',
        kind: 'class',
        x: 46,
        y: 28,
        fields: [{ visibility: '-', name: 'byHook', type: 'Map<Integer, Tag>', isFinal: true }],
        methods: [],
      },
      {
        id: 'tag',
        name: 'Tag',
        kind: 'record',
        x: 2,
        y: 28,
        fields: [
          { visibility: '-', name: 'hook', type: 'int', isFinal: true },
          { visibility: '-', name: 'guest', type: 'String', isFinal: true },
        ],
        methods: [],
      },
    ],
    relations: [
      { id: 'desk-repo', from: 'desk', to: 'repo', kind: 'association', navigable: true, label: 'tags', toMultiplicity: '1' },
      { id: 'memory-repo', from: 'memory', to: 'repo', kind: 'realization' },
      { id: 'desk-tag', from: 'desk', to: 'tag', kind: 'dependency', label: 'creates' },
    ],
  },
};

export default timePressureCoatCheckExercise;
