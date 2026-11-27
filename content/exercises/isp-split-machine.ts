import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('isp-split-machine');

export const ispSplitMachineExercise: Exercise = {
  id: 'isp-split-machine',
  kind: 'refactor',
  title: 'Split a fat Machine interface into print, scan and fax',
  minutes: 15,
  openFirst: 'dailygrind/office/Machine.java',
  lessonId: 'isp',
  brief: `Daily Grind's office has an all-in-one \`OfficeMachine\` and a \`BasicPrinter\` at the counter. Both implement one \`Machine\` interface with \`print\`, \`scan\` and \`fax\`, so the basic printer has to throw \`UnsupportedOperationException\` for the two jobs it cannot do. Every desk depends on all three methods, though each uses one.

Split the interface by role:

- create three interfaces, \`Printer\` with \`String print(String text)\`, \`Scanner\` with \`String scan(String text)\` and \`Fax\` with \`String fax(String text, String number)\`;
- make \`OfficeMachine\` implement all three, and \`BasicPrinter\` implement \`Printer\` only, without its throwing \`scan\` and \`fax\`;
- make \`ReceiptDesk\` take a \`Printer\`, \`InvoiceArchive\` a \`Scanner\` and \`SupplierDesk\` a \`Fax\`;
- delete \`Machine\` once nothing uses it.

The visible tests already pass: they are your safety net, so keep them green while you refactor. The design checks pass when the split is done.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.office.Main',
  hints: [
    'Create the three role interfaces first; each is one line inside its braces. Nothing breaks yet, because nobody uses them.',
    'Change `OfficeMachine` to `implements Printer, Scanner, Fax` and `BasicPrinter` to `implements Printer`, then delete the two methods in `BasicPrinter` that only throw.',
    'Change each desk’s field and constructor parameter to its role, such as `private final Printer printer;` in `ReceiptDesk`. When nothing mentions `Machine` any more, delete the file and run the design checks.',
  ],
  solutionNotes: `Each machine now promises only what it can do. \`BasicPrinter\` implements \`Printer\` and nothing else, so it has no \`scan\` or \`fax\` to fake, and nothing throws a surprise \`UnsupportedOperationException\`. \`OfficeMachine\` implements all three roles: splitting the interface did not split the class.

Each desk depends on the one role it uses, so a change to faxing can never reach the receipt desk, and a test for \`ReceiptDesk\` could pass a lambda such as \`text -> "printed " + text\` instead of a real machine. \`Main\` did not change at all: it already passed an \`OfficeMachine\` and a \`BasicPrinter\`, which still fit the narrower parameter types.`,
  testLessons: {
    'dailygrind.office.OfficeTest': 'isp',
    'dailygrind.office.OfficeHiddenTest': 'isp',
    'dailygrind.office.OfficeDesignTest': 'isp',
  },
  diagram: {
    classes: [
      {
        id: 'printer',
        name: 'Printer',
        kind: 'interface',
        x: 24,
        y: 2,
        fields: [],
        methods: [{ visibility: '+', name: 'print', params: 'text: String', returns: 'String', isAbstract: true }],
      },
      {
        id: 'receipt',
        name: 'ReceiptDesk',
        kind: 'class',
        x: 62,
        y: 2,
        fields: [{ visibility: '-', name: 'printer', type: 'Printer', isFinal: true }],
        methods: [],
      },
      {
        id: 'basic',
        name: 'BasicPrinter',
        kind: 'class',
        x: 2,
        y: 22,
        fields: [],
        methods: [{ visibility: '+', name: 'print', params: 'text: String', returns: 'String' }],
      },
      {
        id: 'office',
        name: 'OfficeMachine',
        kind: 'class',
        x: 42,
        y: 22,
        fields: [],
        methods: [
          { visibility: '+', name: 'print', params: 'text: String', returns: 'String' },
          { visibility: '+', name: 'scan', params: 'text: String', returns: 'String' },
          { visibility: '+', name: 'fax', params: 'text: String, number: String', returns: 'String' },
        ],
      },
      {
        id: 'scanner',
        name: 'Scanner',
        kind: 'interface',
        x: 40,
        y: 46,
        fields: [],
        methods: [{ visibility: '+', name: 'scan', params: 'text: String', returns: 'String', isAbstract: true }],
      },
      {
        id: 'fax',
        name: 'Fax',
        kind: 'interface',
        x: 74,
        y: 46,
        fields: [],
        methods: [{ visibility: '+', name: 'fax', params: 'text: String, number: String', returns: 'String', isAbstract: true }],
      },
      {
        id: 'archive',
        name: 'InvoiceArchive',
        kind: 'class',
        x: 40,
        y: 66,
        fields: [{ visibility: '-', name: 'scanner', type: 'Scanner', isFinal: true }],
        methods: [],
      },
      {
        id: 'supplier',
        name: 'SupplierDesk',
        kind: 'class',
        x: 78,
        y: 66,
        fields: [{ visibility: '-', name: 'fax', type: 'Fax', isFinal: true }],
        methods: [],
      },
    ],
    relations: [
      { id: 'r-receipt', from: 'receipt', to: 'printer', kind: 'association', navigable: true, label: 'printer' },
      { id: 'r-basic', from: 'basic', to: 'printer', kind: 'realization' },
      { id: 'r-office-printer', from: 'office', to: 'printer', kind: 'realization' },
      { id: 'r-office-scanner', from: 'office', to: 'scanner', kind: 'realization' },
      { id: 'r-office-fax', from: 'office', to: 'fax', kind: 'realization' },
      { id: 'r-archive', from: 'archive', to: 'scanner', kind: 'association', navigable: true, label: 'scanner' },
      { id: 'r-supplier', from: 'supplier', to: 'fax', kind: 'association', navigable: true, label: 'fax' },
    ],
  },
};

export default ispSplitMachineExercise;
