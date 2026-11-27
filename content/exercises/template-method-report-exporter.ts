import type { Exercise } from '../types';
import { exerciseBundle } from '../java';

const bundle = exerciseBundle('template-method-report-exporter');

export const templateMethodReportExporterExercise: Exercise = {
  id: 'template-method-report-exporter',
  kind: 'refactor',
  title: 'Pull an export sequence up into a template method',
  minutes: 15,
  openFirst: 'dailygrind/reports/TextExporter.java',
  lessonId: 'template-method',
  brief: `Daily Grind exports each day's sales twice: as comma-separated values (CSV) for the accountant, and as plain text for the shift manager. \`CsvExporter\` and \`TextExporter\` run the same steps: reject an empty day, sort the lines by product, write a header, then one row per line, and, for text only, a total. Each class has its own copy of that sequence, and every behavior test passes today. Pull the shared steps up into a template method:

- create an abstract class \`ReportExporter\` in \`dailygrind.reports\` with a \`public final String export(List<SalesLine> lines)\` that runs the shared steps in order;
- declare the steps that differ as abstract methods, such as \`header()\` and \`row(SalesLine line)\`, and add a hook \`footer(long totalCents)\` that returns \`Optional.empty()\` unless a format overrides it;
- make both exporters extend \`ReportExporter\`, keep only their format-specific steps, and delete their own \`export\` methods;
- leave \`SalesLine.java\` as it is.

Use **Add class** in the file tree to create \`ReportExporter\`, and keep every behavior test green as you go.`,
  starter: bundle.starter,
  visibleTests: bundle.visibleTests,
  hiddenTests: bundle.hiddenTests,
  designChecks: bundle.designChecks,
  solution: bundle.solution,
  unchangedFiles: bundle.meta.unchangedFiles,
  mainClass: bundle.meta.mainClass ?? 'dailygrind.reports.Main',
  hints: [
    'Create `ReportExporter`, mark it `abstract`, and copy `TextExporter.export` into it as `public final String export(List<SalesLine> lines)`. That copy already has every shared step, including the running total; only the format-specific strings need to become method calls.',
    'Replace the format-specific pieces with calls: the header string becomes `header()`, each row becomes `row(line)`, and the total line becomes `footer(totalCents).ifPresent(out::add)`. Declare `protected abstract String header();`, `protected abstract String row(SalesLine line);` and a hook `protected Optional<String> footer(long totalCents)` that returns `Optional.empty()`.',
    'Make each exporter `extends ReportExporter` and implement `header()` and `row(...)` with its own format. Override `footer` only in `TextExporter`, move its `dollars` helper along with it, then delete both old `export` methods and run the design checks.',
  ],
  solutionNotes: `\`ReportExporter.export\` is now the only place that knows the order of the steps: reject an empty day, sort a copy of the lines, write the header, one row per line, then the footer hook. It is \`final\`, so no format can skip the empty check or forget to sort.

Each exporter shrank to the two or three methods that make it a format. \`CsvExporter\` keeps the hook's default, so it gets no total line, while \`TextExporter\` overrides \`footer\` to add one. A new format, say Markdown for the team chat, is one subclass with a header and a row, and the design checks confirm that neither exporter declares its own \`export\` any more.`,
  testLessons: {
    'dailygrind.reports.SalesExportTest': 'template-method',
    'dailygrind.reports.SalesExportHiddenTest': 'template-method',
    'dailygrind.reports.TemplateMethodDesignTest': 'template-method',
  },
  diagram: {
    classes: [
      {
        id: 'exporter',
        name: 'ReportExporter',
        kind: 'abstract',
        x: 22,
        y: 2,
        fields: [],
        methods: [
          { visibility: '+', name: 'export', params: 'lines: List<SalesLine>', returns: 'String' },
          { visibility: '#', name: 'header', params: '', returns: 'String', isAbstract: true },
          { visibility: '#', name: 'row', params: 'line: SalesLine', returns: 'String', isAbstract: true },
          { visibility: '#', name: 'footer', params: 'totalCents: long', returns: 'Optional<String>' },
        ],
      },
      {
        id: 'csv',
        name: 'CsvExporter',
        kind: 'class',
        x: 2,
        y: 22,
        fields: [],
        methods: [
          { visibility: '#', name: 'header', params: '', returns: 'String' },
          { visibility: '#', name: 'row', params: 'line: SalesLine', returns: 'String' },
        ],
      },
      {
        id: 'text',
        name: 'TextExporter',
        kind: 'class',
        x: 40,
        y: 22,
        fields: [],
        methods: [
          { visibility: '#', name: 'header', params: '', returns: 'String' },
          { visibility: '#', name: 'row', params: 'line: SalesLine', returns: 'String' },
          { visibility: '#', name: 'footer', params: 'totalCents: long', returns: 'Optional<String>' },
        ],
      },
    ],
    relations: [
      { id: 'r-csv', from: 'csv', to: 'exporter', kind: 'inheritance' },
      { id: 'r-text', from: 'text', to: 'exporter', kind: 'inheritance' },
    ],
  },
};

export default templateMethodReportExporterExercise;
