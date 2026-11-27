import type { Exercise, UmlDiagram } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('relationships-fields-from-diagram');

/** The shift planner the learner turns into fields and parameters. */
export const shiftDiagram: UmlDiagram = {
  classes: [
    {
      id: 'staff',
      name: 'StaffMember',
      kind: 'interface',
      x: 30,
      y: 2,
      fields: [],
      methods: [{ visibility: '+', name: 'name', params: '', returns: 'String', isAbstract: true }],
    },
    {
      id: 'equipment',
      name: 'Equipment',
      kind: 'abstract',
      x: 104,
      y: 2,
      fields: [{ visibility: '-', name: 'serialNumber', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'serialNumber', params: '', returns: 'String' }],
    },
    {
      id: 'manager',
      name: 'Manager',
      kind: 'class',
      x: 2,
      y: 22,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [{ visibility: '+', name: 'name', params: '', returns: 'String' }],
    },
    {
      id: 'barista',
      name: 'Barista',
      kind: 'class',
      x: 40,
      y: 22,
      fields: [{ visibility: '-', name: 'name', type: 'String', isFinal: true }],
      methods: [
        { visibility: '+', name: 'name', params: '', returns: 'String' },
        { visibility: '+', name: 'grindFor', params: 'drink: String, grinder: Grinder', returns: 'String' },
      ],
    },
    {
      id: 'grinder',
      name: 'Grinder',
      kind: 'class',
      x: 104,
      y: 22,
      fields: [],
      methods: [
        { visibility: '+', name: 'Grinder', params: 'serialNumber: String', returns: '' },
        { visibility: '+', name: 'grind', params: 'drink: String', returns: 'String' },
      ],
    },
    {
      id: 'shift',
      name: 'Shift',
      kind: 'class',
      x: 20,
      y: 50,
      fields: [
        { visibility: '-', name: 'manager', type: 'Manager', isFinal: true },
        { visibility: '-', name: 'baristas', type: 'List<Barista>', isFinal: true },
        { visibility: '-', name: 'tasks', type: 'List<Task>', isFinal: true },
      ],
      methods: [
        { visibility: '+', name: 'Shift', params: 'manager: Manager, baristas: List<Barista>', returns: '' },
        { visibility: '+', name: 'addTask', params: 'description: String', returns: 'void' },
        { visibility: '+', name: 'managerName', params: '', returns: 'String' },
        { visibility: '+', name: 'baristaCount', params: '', returns: 'int' },
        { visibility: '+', name: 'taskCount', params: '', returns: 'int' },
      ],
    },
    {
      id: 'task',
      name: 'Task',
      kind: 'class',
      x: 84,
      y: 56,
      fields: [{ visibility: '-', name: 'description', type: 'String', isFinal: true }],
      methods: [
        { visibility: '~', name: 'Task', params: 'description: String', returns: '' },
        { visibility: '+', name: 'description', params: '', returns: 'String' },
      ],
    },
  ],
  relations: [
    { id: 'r-manager', from: 'shift', to: 'manager', kind: 'association', navigable: true, label: 'manager', toMultiplicity: '1' },
    { id: 'r-baristas', from: 'shift', to: 'barista', kind: 'aggregation', label: 'baristas', fromMultiplicity: '*', toMultiplicity: '*' },
    { id: 'r-tasks', from: 'shift', to: 'task', kind: 'composition', label: 'tasks', fromMultiplicity: '1', toMultiplicity: '*' },
    { id: 'r-grinder', from: 'barista', to: 'grinder', kind: 'dependency' },
    { id: 'r-staff-manager', from: 'manager', to: 'staff', kind: 'realization' },
    { id: 'r-staff-barista', from: 'barista', to: 'staff', kind: 'realization' },
    { id: 'r-equipment', from: 'grinder', to: 'equipment', kind: 'inheritance' },
  ],
};

export const relationshipsFieldsExercise: Exercise = {
  id: 'relationships-fields-from-diagram',
  kind: 'kata',
  title: 'Write the fields and parameters a diagram describes',
  minutes: 15,
  openFirst: 'dailygrind/shifts/Shift.java',
  lessonId: 'relationships',
  brief: `Daily Grind's shift planner exists only as the class diagram in the UML panel. \`StaffMember\`, \`Manager\`, \`Equipment\`, \`Grinder\` and \`Task\` are written already. Turn each remaining arrow into Java:

- **Association** (solid arrow from \`Shift\` to \`Manager\`): a private final \`Manager\` field.
- **Aggregation** (hollow diamond at \`Shift\`): baristas exist before the shift, so they arrive through the constructor \`Shift(Manager manager, List<Barista> baristas)\` and go into a \`List<Barista>\` field. Keep your own copy of the list.
- **Composition** (filled diamond at \`Shift\`): the shift creates its own tasks in \`addTask(String description)\` and keeps them in a \`List<Task>\` field. No method or constructor accepts a \`Task\`.
- **Dependency** (dashed arrow to \`Grinder\`): \`Barista\` gets \`grindFor(String drink, Grinder grinder)\`, which returns text such as \`Ana ground beans for a latte (grinder G-7)\`. No \`Grinder\` field.
- **Realization**: \`Barista\` implements \`StaffMember\`.

Then fill in the four \`Shift\` methods that still throw.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.shifts.Main',
  hints: [
    'Read each arrow from its tail: a solid arrow or a diamond from `Shift` means `Shift` gets a field; the dashed arrow from `Barista` means a method parameter, not a field.',
    'In `Shift`, declare `private final Manager manager;`, `private final List<Barista> baristas;` and `private final List<Task> tasks = new ArrayList<>();`, then write the constructor that sets the first two. `List.copyOf(baristas)` keeps your own copy.',
    '`addTask` is one line: `tasks.add(new Task(description));`. In `Barista`, add `implements StaffMember` and `public String grindFor(String drink, Grinder grinder) { return name + " ground " + grinder.grind(drink); }`.',
  ],
  solutionNotes: `Each arrow became exactly one kind of Java. The association is a \`Manager\` field set once in the constructor. The aggregation is a \`List<Barista>\` that arrives from outside: \`List.copyOf\` copies the list, so later changes to the caller's list cannot reach the shift, but the \`Barista\` objects themselves are shared, which is why two shifts can hold the same barista.

The composition is a \`List<Task>\` that only \`addTask\` fills, so no outside code ever holds a task. The dependency is a \`Grinder\` parameter: a barista can use a different grinder for every drink because none is stored. The design checks read all of this with reflection, the same way a reviewer would read the diagram against the code.`,
  testLessons: {
    'dailygrind.shifts.ShiftTest': 'relationships',
    'dailygrind.shifts.ShiftHiddenTest': 'relationships',
    'dailygrind.shifts.ShiftDesignTest': 'relationships',
  },
  diagram: shiftDiagram,
};

export default relationshipsFieldsExercise;
