import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('new-requirements-flag-rollouts');

export const newRequirementsFlagRolloutsExercise: Exercise = {
  id: 'new-requirements-flag-rollouts',
  kind: 'extend',
  title: 'Part 2 arrives: roll a flag out to some users',
  minutes: 20,
  openFirst: 'featureflags/Flag.java',
  lessonId: 'new-requirements',
  brief: `A two-part round in miniature. A feature flag turns a feature on or off without shipping new code. **Part 1 is done:** \`FeatureFlags\` registers flags and answers \`isEnabled(flagName, userId)\`, and each \`Flag\` is simply on or off for everyone. Press Run tests: the Part 1 tests in \`FeatureFlagsTest\` pass.

Start the workspace timer for 20 minutes. The interviewer adds:

**Part 2: a flag can be on for a list of users, or for a percentage of users, and the same user must always get the same answer.**

Build it in this order:

1. **Make room.** Create an interface \`Rollout\` with one method, \`boolean includes(String userId)\`. Give \`Flag\` a \`Rollout\` field in place of its \`boolean\`, so \`on\` and \`off\` become rollouts too. Run the tests: Part 1 must still pass.
2. **Add \`UserListRollout\`**, a class that implements \`Rollout\` and is on only for the listed users. It copies the set, so changing the original set later has no effect, and a missing set throws \`NullPointerException\`.
3. **Add \`PercentageRollout\`**, a class that implements \`Rollout\` and is on for a user exactly when \`Math.floorMod(userId.hashCode(), 100) < percent\`. A percent below 0 or above 100 throws \`IllegalArgumentException\`.
4. **Wire them up.** \`Flag.forUsers(name, userIds)\` and \`Flag.forPercentage(name, percent)\` return flags that use your new rollouts. A blank name is still refused, as in Part 1.

Leave \`FeatureFlags.java\` and \`UnknownFlagException.java\` exactly as they are: a check compares them with the originals. The tests call only \`Flag\`'s static methods and \`FeatureFlags\`, so the design checks are what look for \`Rollout\` and its two classes.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'featureflags.Main',
  hints: [
    'Do the refactor on its own first. Add `Rollout`, change the field `boolean enabled` to `Rollout rollout`, make `on` return `new Flag(name, userId -> true)` and `off` return `new Flag(name, userId -> false)`, and let `isOnFor` return `rollout.includes(userId)`. Run the tests: Part 1 should still pass.',
    '`UserListRollout` keeps `Set.copyOf(userIds)`, which copies the set and throws on `null`, and answers with `contains`. `PercentageRollout` checks the percent in its constructor and answers with `Math.floorMod(userId.hashCode(), 100) < percent`.',
    '`forUsers` and `forPercentage` are now one line each, such as `return new Flag(name, new PercentageRollout(percent));`. Use `floorMod`, not `%`: a hash code can be negative, and `-7 % 100` is `-7`, which would count as "below the percentage" even at 0%.',
  ],
  solutionNotes: `Part 1 kept the on/off decision in one method, \`Flag.isOnFor\`, and its public method already took a user ID, so Part 2 had one place to land. The first move was a refactor with no new behavior: \`Flag\` traded its \`boolean\` for a \`Rollout\`, \`on\` and \`off\` became one-line lambdas, and the Part 1 tests still passed.

Then each new rule arrived as a new class, \`UserListRollout\` and \`PercentageRollout\`. \`FeatureFlags\` never changed, because it only ever asks a flag for its answer. A user's bucket, \`floorMod(hashCode, 100)\`, never changes, so the same user always gets the same answer, and raising the percentage only adds users.`,
  testLessons: {
    'featureflags.FeatureFlagsTest': 'new-requirements',
    'featureflags.RolloutTest': 'new-requirements',
    'featureflags.RolloutHiddenTest': 'new-requirements',
    'featureflags.RolloutDesignTest': 'encapsulate-what-varies',
  },
  diagram: {
    classes: [
      {
        id: 'service',
        name: 'FeatureFlags',
        kind: 'class',
        x: 2,
        y: 2,
        fields: [{ visibility: '-', name: 'flags', type: 'Map<String, Flag>', isFinal: true }],
        methods: [
          { visibility: '+', name: 'register', params: 'flag: Flag', returns: 'void' },
          { visibility: '+', name: 'isEnabled', params: 'flagName, userId', returns: 'boolean' },
          { visibility: '+', name: 'names', params: '', returns: 'Set<String>' },
        ],
      },
      {
        id: 'flag',
        name: 'Flag',
        kind: 'class',
        x: 50,
        y: 2,
        fields: [
          { visibility: '-', name: 'name', type: 'String', isFinal: true },
          { visibility: '-', name: 'enabled', type: 'boolean', isFinal: true },
        ],
        methods: [
          { visibility: '+', name: 'on', params: 'name', returns: 'Flag', isStatic: true },
          { visibility: '+', name: 'off', params: 'name', returns: 'Flag', isStatic: true },
          { visibility: '+', name: 'forUsers', params: 'name, userIds', returns: 'Flag', isStatic: true },
          { visibility: '+', name: 'forPercentage', params: 'name, percent', returns: 'Flag', isStatic: true },
          { visibility: '+', name: 'isOnFor', params: 'userId', returns: 'boolean' },
        ],
      },
      {
        id: 'unknown',
        name: 'UnknownFlagException',
        kind: 'class',
        x: 2,
        y: 26,
        fields: [],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-flags', from: 'service', to: 'flag', kind: 'association', navigable: true, label: 'flags', toMultiplicity: '*' },
      { id: 'r-throws', from: 'service', to: 'unknown', kind: 'dependency', label: 'throws' },
    ],
  },
};

export default newRequirementsFlagRolloutsExercise;
