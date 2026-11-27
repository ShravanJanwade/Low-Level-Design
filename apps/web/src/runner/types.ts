/** Request and response types of the runner service. The contract lives in apps/runner/API.md. */

export type FileRole = 'main' | 'test' | 'hidden' | 'design';

export type RunMode = 'run' | 'test' | 'submit';

export type RunFile = { path: string; source: string; role: FileRole };

export type RunRequest = {
  files: RunFile[];
  mainClass?: string;
  release?: 17 | 21;
  unchanged?: { path: string; sha256: string }[];
  repeat?: { tag: string; runs: number };
};

export type Diagnostic = {
  path: string;
  line: number | null;
  column: number | null;
  severity: 'error' | 'warning';
  code: string;
  message: string;
};

export type TestStatus = 'passed' | 'failed' | 'aborted' | 'skipped';

export type TestResult = {
  id: string;
  className: string;
  classDisplayName: string;
  methodName: string;
  displayName: string;
  role: 'test' | 'hidden' | 'design';
  status: TestStatus;
  message?: string | null;
  expected?: string | null;
  actual?: string | null;
  exceptionClass?: string | null;
  location?: { path: string; line: number } | null;
  stackTrace?: string | null;
  durationMs: number;
  runs: number;
  passedRuns: number;
};

export type RunStatus = 'ok' | 'compile-error' | 'runtime-error' | 'timeout' | 'rejected' | 'internal-error';

export type RunResult = {
  mode: RunMode;
  status: RunStatus;
  compile: { ok: boolean; diagnostics: Diagnostic[] };
  stdout: string;
  stderr: string;
  outputTruncated: boolean;
  exitCode: number | null;
  tests: TestResult[];
  summary: { total: number; passed: number; failed: number; skipped: number };
  durationMs: number;
  timedOut: boolean;
  limits: { timeoutMs: number; memoryMb: number };
  error: string | null;
};

export type RunnerHealth = {
  ok: boolean;
  version: string;
  javaVersion: string;
  releases: number[];
  limits: { timeoutMs: number; memoryMb: number };
  sandboxUser: string | null;
  /** Whether /analysis (code intelligence) is available; absent on runners from before it existed. */
  analysis?: boolean;
};

/** GET /review: whether the runner has the optional AI design review on, and its model. */
export type ReviewStatus = { aiReview: boolean; model: string | null };

/** POST /review: the learner's code and their own rubric marks (spec section 9's optional AI review). */
export type ReviewRequest = {
  title: string;
  brief: string;
  rubric: { area: string; name: string; item: string; mark: 'met' | 'partly' | 'missed' }[];
  files: { path: string; source: string }[];
};

export type ReviewComment = { area: string; file: string; line: number; comment: string };

export type ReviewResult =
  | { status: 'ok'; summary: string; comments: ReviewComment[]; model: string }
  | { status: 'off' | 'rejected' | 'busy' | 'failed'; error: string };

export type FormatResult = {
  formatted: string | null;
  error: { line: number; column: number; message: string } | null;
};

/**
 * POST /analysis: code intelligence for the editor (apps/runner/API.md). Offsets count UTF-16 code
 * units of the file's text, exactly as Monaco's model.getOffsetAt does.
 */
export type AnalysisOp =
  | 'complete'
  | 'doc'
  | 'signature'
  | 'hover'
  | 'diagnostics'
  | 'definition'
  | 'references'
  | 'renameTarget'
  | 'rename'
  | 'actions'
  | 'symbols';

export type AnalysisFile = { path: string; source: string; role: 'main' | 'test'; readOnly?: boolean };

export type AnalysisRequest = {
  op: AnalysisOp;
  release?: 17 | 21;
  files?: AnalysisFile[];
  path?: string;
  offset?: number;
  end?: number;
  newName?: string;
  key?: string;
  only?: string;
};

/** Replace [start, end) of one file with text. */
export type AnalysisEdit = { path: string; start: number; end: number; text: string };

export type CompletionData = {
  label: string;
  kind: string;
  labelDetail?: string;
  description?: string;
  detail?: string;
  insertText: string;
  snippet?: boolean;
  filterText?: string;
  sortText: string;
  edits?: AnalysisEdit[];
  docKey?: string;
  documentation?: string;
  deprecated?: boolean;
  hints?: boolean;
};

export type CompletionContextName =
  | 'none'
  | 'statement'
  | 'expression'
  | 'member'
  | 'toplevel'
  | 'type'
  | 'new'
  | 'annotation'
  | 'import'
  | 'package'
  | 'memberSelect'
  | 'methodRef'
  | 'case'
  | 'name';

export type CompletionResponse = {
  status: 'ok';
  context: CompletionContextName;
  replaceStart: number;
  cursor: number;
  replaceEnd: number;
  incomplete: boolean;
  items: CompletionData[];
};

export type SignatureData = {
  label: string;
  documentation?: string;
  parameters: { start: number; end: number; documentation?: string }[];
};

export type SignatureResponse = { status: 'ok'; signatures: SignatureData[]; activeSignature?: number; activeParameter?: number };

export type HoverResponse = { status: 'ok'; contents: string[]; start?: number; end?: number };

export type LiveDiagnostic = {
  path: string;
  start: number;
  end: number;
  line: number;
  column: number;
  severity: 'error' | 'warning' | 'hint';
  code: string;
  message: string;
};

export type DiagnosticsResponse = { status: 'ok'; diagnostics: LiveDiagnostic[] };

export type LocationData = { path: string; start: number; end: number };

export type LocationsResponse = { status: 'ok'; locations: LocationData[]; library?: string };

export type RenameTargetResponse = { status: 'ok'; start: number; end: number; text: string };

export type RenameResponse = { status: 'ok'; edits: AnalysisEdit[]; renameFile?: { from: string; to: string } };

export type CodeActionData = { title: string; kind: string; preferred: boolean; edits: AnalysisEdit[] };

export type ActionsResponse = { status: 'ok'; actions: CodeActionData[] };

export type SymbolData = {
  name: string;
  kind: string;
  detail?: string;
  start: number;
  end: number;
  nameStart: number;
  nameEnd: number;
  children: SymbolData[];
};

export type SymbolsResponse = { status: 'ok'; symbols: SymbolData[] };

export type DocResponse = { status: 'ok'; documentation: string | null };

/** What every analysis op may answer instead: a refusal, a stale request, a timeout or a failure. */
export type AnalysisFailure = { status: 'rejected' | 'superseded' | 'busy' | 'timeout' | 'error'; error: string };
