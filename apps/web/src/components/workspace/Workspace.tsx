import { memo, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import Editor from '@monaco-editor/react';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { ArrowLeft, Download, Eye, FlaskConical, History, Lock, PanelRight, Play, RotateCcw, Send, Timer, Wand2, X } from 'lucide-react';
import type { Exercise, JavaFileRef, Lesson, UmlDiagram as UmlDiagramData } from '@content/types';
import { lessonPath } from '@content/index';
import { SnapshotDiff } from '@/components/code/DiffView';
import { UmlDiagram } from '@/components/diagram/UmlDiagram';
import { buttonClass, Sheet } from '@/components/ui/primitives';
import { RunnerOffline } from '@/components/code/RunnerOffline';
import { HighlightProvider, useMediaQuery, useReducedMotion, useResolvedTheme } from '@/lib/hooks';
import { Md } from '@/lib/markdown';
import { cn, fileName, sha256Hex, timeAgo } from '@/lib/util';
import type { AnalysisFailure, AnalysisFile, Diagnostic, DiagnosticsResponse, LiveDiagnostic, RunMode, RunRequest, RunResult } from '@/runner/types';
import { RunnerOfflineError } from '@/runner/JavaRunner';
import { useExecution, useJavaRunner, useRunnerHealth } from '@/runner/useRunner';
import { exerciseProgress, useProgress } from '@/store/progress';
import { useSettings } from '@/store/settings';
import { renameJavaFile, useDraft, type NewFileKind, type WsFile } from './draft';
import { downloadBlob, exportProject } from './exportProject';
import { FileTree } from './FileTree';
import { EditorStatusBar, type IntelligenceState } from './EditorStatusBar';
import { setIntelligenceHost } from './intelligence/host';
import { addCommonBindings, addIntelliJBindings, configureMonaco, EDITOR_FONT_FAMILY, editorFontReady, liveMarkers, toMarkers, type CodeEditor, type EditorOptions, type Monaco } from './monacoSetup';
import { OutputPanel, type OutputTab } from './OutputPanel';
import { WorkspaceContext } from './WorkspaceContext';

export type WorkspaceSpec = {
  id: string;
  title: string;
  kind: 'exercise' | 'example';
  exercise?: Exercise;
  /** Only its id and number are used, so lesson metadata is enough. */
  lesson?: Pick<Lesson, 'id' | 'number'>;
  starter: WsFile[];
  mainClass: string;
  brief?: string;
  hints?: string[];
  diagram?: UmlDiagramData;
  /** The diagram is the reference design (a problem part), so the UML tab hides it until asked. */
  diagramIsSpoiler?: boolean;
  /** Where the back link goes, when it isn't the lesson or the exercise list (a problem page). */
  backTo?: { label: string; href: string };
  /** A problem's parts, shown as a switcher in the header. */
  parts?: { label: string; href: string; state: 'current' | 'open' | 'locked'; lockedReason?: string }[];
  /** A message that stays above the editor, such as "Part 2 has arrived". */
  banner?: ReactNode;
  /**
   * Extra side-panel tabs. A mock interview's interviewer panel comes first and opens by default;
   * a tab with `last` (a lesson exercise's self-review) goes after Notes.
   */
  sideTabs?: { id: string; label: string; content: ReactNode; last?: boolean }[];
  /** Mock interviews: shown in the header in place of the stopwatch, such as the phase timer. */
  headerExtra?: ReactNode;
  /** Mock interviews: no reference solution until the round is over. */
  hideSolution?: boolean;
  /** Lets the page that owns the workspace submit the code and read the current files. */
  controlRef?: { current: WorkspaceControl | null };
};

export type WorkspaceControl = { submit: () => Promise<RunResult | null>; files: () => WsFile[] };

const monaco = configureMonaco();

function displayNames(files: JavaFileRef[]): string[] {
  return files.flatMap((f) => [...f.source.matchAll(/@Test\s*\n\s*@DisplayName\("([^"]+)"\)/g)].map((m) => m[1] ?? ''));
}

function useStopwatch() {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (startedAt === null) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [startedAt]);
  const elapsed = startedAt === null ? 0 : Math.floor((now - startedAt) / 1000);
  const text = `${String(Math.floor(elapsed / 60)).padStart(2, '0')}:${String(elapsed % 60).padStart(2, '0')}`;
  return { running: startedAt !== null, text, toggle: () => setStartedAt((s) => (s === null ? Date.now() : null)) };
}

function summarize(result: RunResult): string {
  if (result.status === 'compile-error') return 'Compile error';
  if (result.status === 'timeout') return 'Timed out';
  if (result.mode === 'run') return result.status === 'ok' ? 'Ran successfully' : 'Stopped with an exception';
  return `Tests passed: ${result.summary.passed} of ${result.summary.total}`;
}

const toolButton = 'inline-flex h-8 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-ui text-ink hover:bg-ink-wash disabled:opacity-40 disabled:hover:bg-transparent';

/**
 * A callback whose identity never changes but that always runs the latest version, so memoized
 * panels don't re-render on every keystroke just because a handler was re-created.
 */
function useStableCallback<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  const ref = useRef(fn);
  ref.current = fn;
  return useCallback((...args: A) => ref.current(...args), []);
}

/** The Java workspace: file tree, editor tabs, side panel, output tabs and the toolbar. */
export function Workspace({ spec }: { spec: WorkspaceSpec }) {
  const { draft, update, addSnapshot } = useDraft(spec.id, spec.starter);
  const { execution, execute } = useExecution();
  const runner = useJavaRunner();
  const health = useRunnerHealth();
  const settings = useSettings();
  const theme = useResolvedTheme();
  const recordAttempt = useProgress((s) => s.recordAttempt);
  const visitExercise = useProgress((s) => s.visitExercise);
  const markSolutionViewed = useProgress((s) => s.markSolutionViewed);
  const exProgress = useProgress((s) => exerciseProgress(s.exercises, spec.id));
  const wide = useMediaQuery('(min-width: 1024px)');
  const phone = useMediaQuery('(max-width: 767px)');
  const [lastResult, setLastResult] = useState<RunResult | null>(null);
  const [outputTab, setOutputTab] = useState<OutputTab>('console');
  const [sideTab, setSideTab] = useState<string>(spec.sideTabs?.find((t) => !t.last)?.id ?? 'brief');
  const [sideOpen, setSideOpen] = useState(true);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [solutionOpen, setSolutionOpen] = useState(false);
  const [reveal, setReveal] = useState<{ path: string; line: number; start?: number; end?: number } | null>(null);
  const [live, setLive] = useState<LiveDiagnostic[] | null>(null);
  const [editorInstance, setEditorInstance] = useState<CodeEditor | null>(null);
  const [fontReady, setFontReady] = useState(false);
  const reducedMotion = useReducedMotion();
  const editorRef = useRef<CodeEditor | null>(null);
  const actionsRef = useRef({ run: () => undefined as void, runTests: () => undefined as void, format: () => undefined as void });
  const stopwatch = useStopwatch();
  const exercise = spec.exercise;

  useEffect(() => {
    document.title = `${spec.title} | Workspace | Blueprint LLD`;
    if (exercise) visitExercise(exercise.id);
  }, [spec.title, exercise, visitExercise]);

  // The editor mounts once its font has loaded, so Monaco measures the real character width and the
  // cursor sits exactly after the last character typed.
  useEffect(() => {
    let alive = true;
    void editorFontReady().then(() => alive && setFontReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const files = draft?.files ?? [];
  const active = draft?.active ?? '';
  const activeFile = files.find((f) => f.path === active) ?? files[0];
  const modelPath = (path: string) => `file:///${spec.id}/${path}`;
  // Changes only when a file is added, renamed or removed, not on every keystroke.
  const pathsKey = files.map((f) => f.path).join('|');
  const workspacePaths = useMemo(() => new Set(pathsKey ? pathsKey.split('|') : []), [pathsKey]);

  // Code intelligence: on when the setting allows it and the runner answers /analysis.
  const intelligence: IntelligenceState = !settings.codeIntelligence
    ? 'off'
    : health.status === 'offline'
      ? 'offline'
      : health.status === 'checking'
        ? 'starting'
        : health.health?.analysis === true
          ? 'on'
          : health.health?.analysis === false
            ? 'disabled'
            : 'unsupported';
  const liveOn = intelligence === 'on' && live !== null;
  const liveProblems = useMemo<Diagnostic[] | null>(
    () =>
      liveOn && live
        ? live
            .filter((d) => d.severity !== 'hint')
            .map((d) => ({ path: d.path, line: d.line, column: d.column, severity: d.severity === 'error' ? ('error' as const) : ('warning' as const), code: d.code, message: d.message }))
        : null,
    [live, liveOn],
  );
  const runErrors = useMemo(() => (lastResult?.compile.diagnostics ?? []).filter((d) => d.severity === 'error'), [lastResult]);
  const errorPaths = useMemo(() => {
    if (!liveProblems) return new Set(runErrors.map((d) => d.path));
    return new Set([...liveProblems.filter((d) => d.severity === 'error'), ...runErrors.filter((d) => !workspacePaths.has(d.path))].map((d) => d.path));
  }, [liveProblems, runErrors, workspacePaths]);
  const problemCounts = liveProblems
    ? { errors: liveProblems.filter((d) => d.severity === 'error').length, warnings: liveProblems.filter((d) => d.severity === 'warning').length }
    : { errors: runErrors.length, warnings: 0 };

  const filesRef = useRef(files);
  filesRef.current = files;
  const intelligenceRef = useRef(intelligence);
  intelligenceRef.current = intelligence;
  const releaseRef = useRef(settings.javaRelease);
  releaseRef.current = settings.javaRelease;
  const runnerRef = useRef(runner);
  runnerRef.current = runner;

  /** Every workspace file with the text in its editor model (the draft can lag a keystroke behind). */
  const currentFiles = useCallback(
    (): AnalysisFile[] =>
      filesRef.current.map((f) => ({
        path: f.path,
        role: f.role,
        readOnly: f.readOnly,
        source: monaco.editor.getModel(monaco.Uri.parse(`file:///${spec.id}/${f.path}`))?.getValue() ?? f.source,
      })),
    [spec.id],
  );

  const openFile = useCallback(
    (path: string) => update((d) => ({ ...d, active: path, openTabs: d.openTabs.includes(path) ? d.openTabs : [...d.openTabs, path] })),
    [update],
  );

  const openFileRef = useRef(openFile);
  openFileRef.current = openFile;

  /** Moves a file after a class rename; the rename edits are already in its model. */
  const renamePath = (from: string, to: string) => {
    const model = monaco.editor.getModel(monaco.Uri.parse(modelPath(from)));
    update((d) => {
      if (!d.files.some((f) => f.path === from) || d.files.some((f) => f.path === to)) return d;
      return {
        ...d,
        files: d.files.map((f) => (f.path === from ? { ...f, path: to, source: model?.getValue() ?? f.source } : f)),
        openTabs: d.openTabs.map((t) => (t === from ? to : t)),
        active: d.active === from ? to : d.active,
      };
    });
    setNotice({ ok: true, text: `Renamed ${fileName(from)} to ${fileName(to)} to match the class.` });
  };
  const renamePathRef = useRef(renamePath);
  renamePathRef.current = renamePath;

  const closeTab = (path: string) =>
    update((d) => {
      const tabs = d.openTabs.filter((t) => t !== path);
      return { ...d, openTabs: tabs, active: d.active === path ? (tabs[tabs.length - 1] ?? d.files[0]?.path ?? '') : d.active };
    });

  const setSource = (path: string, source: string) =>
    update((d) => ({ ...d, files: d.files.map((f) => (f.path === path && f.source !== source ? { ...f, source } : f)) }));
  const setSourceRef = useRef(setSource);
  setSourceRef.current = setSource;

  // Every file gets an editor model up front, so live errors, rename and go to definition reach
  // files that aren't open; an edit in any model (a rename touches several) flows into the draft.
  useEffect(() => {
    const listeners = filesRef.current.map((f) => {
      const uri = monaco.Uri.parse(modelPath(f.path));
      const model = monaco.editor.getModel(uri) ?? monaco.editor.createModel(f.source, 'java', uri);
      return model.onDidChangeContent(() => setSourceRef.current(f.path, model.getValue()));
    });
    return () => listeners.forEach((l) => l.dispose());
    // modelPath depends only on spec.id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathsKey, spec.id]);

  // The editor's providers find this workspace through the host.
  useEffect(() => {
    setIntelligenceHost({
      id: spec.id,
      enabled: () => intelligenceRef.current === 'on',
      release: () => releaseRef.current,
      runner: () => runnerRef.current,
      files: currentFiles,
      open: (path, start, end) => {
        openFileRef.current(path);
        setReveal({ path, line: 0, start, end });
      },
      renameFile: (from, to) => renamePathRef.current(from, to),
      notify: (text, ok) => setNotice({ ok, text }),
    });
    return () => setIntelligenceHost(null);
  }, [spec.id, currentFiles]);

  // Live errors: javac checks every file a moment after typing stops.
  const liveRequest = useRef(0);
  useEffect(() => {
    if (intelligence !== 'on') {
      setLive(null);
      for (const f of filesRef.current) {
        const model = monaco.editor.getModel(monaco.Uri.parse(modelPath(f.path)));
        if (model) monaco.editor.setModelMarkers(model, 'java', []);
      }
      return;
    }
    const request = ++liveRequest.current;
    const timer = window.setTimeout(
      async () => {
        let response: DiagnosticsResponse | AnalysisFailure;
        try {
          response = await runnerRef.current.analyze<DiagnosticsResponse>({ op: 'diagnostics', release: releaseRef.current, files: currentFiles() });
        } catch {
          return;
        }
        if (request !== liveRequest.current || response.status !== 'ok') return;
        const diagnostics = response.diagnostics;
        setLive(diagnostics);
        for (const f of filesRef.current) {
          const model = monaco.editor.getModel(monaco.Uri.parse(modelPath(f.path)));
          if (model) monaco.editor.setModelMarkers(model, 'java', liveMarkers(model, diagnostics.filter((d) => d.path === f.path)));
        }
      },
      live === null ? 50 : 450,
    );
    return () => {
      window.clearTimeout(timer);
      liveRequest.current++;
    };
    // modelPath depends only on spec.id; `live` only picks the first delay
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [files, intelligence, settings.javaRelease, runner, currentFiles]);

  // A run's compile errors become squiggles, unless the live check already draws them.
  useEffect(() => {
    for (const f of files) {
      const model = monaco.editor.getModel(monaco.Uri.parse(modelPath(f.path)));
      if (!model) continue;
      const diagnostics = liveOn ? [] : (lastResult?.compile.diagnostics ?? []).filter((d) => d.path === f.path);
      monaco.editor.setModelMarkers(model, 'javac', toMarkers(diagnostics));
    }
    // modelPath depends only on spec.id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastResult, files.length, active, liveOn]);

  // Jump to a line once the right model is showing.
  useEffect(() => {
    if (!reveal || reveal.path !== active) return;
    const editor = editorRef.current;
    if (!editor) return;
    const timer = window.setTimeout(() => {
      const model = editor.getModel();
      if (reveal.start !== undefined && model) {
        const from = model.getPositionAt(reveal.start);
        const to = model.getPositionAt(reveal.end ?? reveal.start);
        const range = new monaco.Range(from.lineNumber, from.column, to.lineNumber, to.column);
        editor.setSelection(range);
        editor.revealRangeInCenter(range);
      } else {
        editor.revealLineInCenter(reveal.line);
        editor.setPosition({ lineNumber: reveal.line, column: 1 });
      }
      editor.focus();
      setReveal(null);
    }, 30);
    return () => window.clearTimeout(timer);
  }, [reveal, active]);

  const jump = useStableCallback((path: string, line: number) => {
    if (!filesRef.current.some((f) => f.path === path)) {
      setNotice({ ok: false, text: `${fileName(path)} is a hidden test or design check, so it isn't open in the editor.` });
      return;
    }
    openFile(path);
    setReveal({ path, line });
  });

  const buildRequest = async (mode: RunMode): Promise<RunRequest> => {
    // From the editor models, which hold every keystroke even before React has re-rendered.
    const current = currentFiles();
    const main = current.filter((f) => f.role === 'main').map((f) => ({ path: f.path, source: f.source, role: 'main' as const }));
    const request: RunRequest = { files: main, mainClass: spec.mainClass };
    if (mode === 'run' || !exercise) return request;
    const visible = current.filter((f) => f.role === 'test').map((f) => ({ path: f.path, source: f.source, role: 'test' as const }));
    const design = exercise.designChecks.map((f) => ({ path: f.path, source: f.source, role: 'design' as const }));
    const hidden = mode === 'submit' ? exercise.hiddenTests.map((f) => ({ path: f.path, source: f.source, role: 'hidden' as const })) : [];
    request.files = [...main, ...visible, ...hidden, ...design];
    if (exercise.unchangedFiles?.length) {
      request.unchanged = await Promise.all(
        exercise.unchangedFiles.map(async (path) => ({ path, sha256: await sha256Hex(exercise.starter.find((f) => f.path === path)?.source ?? '') })),
      );
    }
    if (exercise.repeatRuns && exercise.repeatRuns > 1) request.repeat = { tag: 'concurrency', runs: exercise.repeatRuns };
    return request;
  };

  const go = async (mode: RunMode): Promise<RunResult | null> => {
    if (!draft || execution.state === 'running') return null;
    if (mode !== 'run' && !exercise) return null;
    setNotice(null);
    const result = await execute(mode, await buildRequest(mode));
    if (!result) {
      setOutputTab('console');
      return null;
    }
    setLastResult(result);
    addSnapshot(mode, summarize(result));
    const errors = result.compile.diagnostics.some((d) => d.severity === 'error');
    if (errors) setOutputTab('problems');
    else if (mode === 'run') setOutputTab('console');
    else {
      const testsFailed = result.tests.some((t) => t.role !== 'design' && t.status !== 'passed' && t.status !== 'skipped');
      const designFailed = result.tests.some((t) => t.role === 'design' && t.status !== 'passed');
      setOutputTab(!testsFailed && designFailed ? 'design' : 'tests');
    }
    if (mode !== 'run' && exercise) {
      const allPassed = result.status === 'ok' && result.tests.length > 0 && result.tests.every((t) => t.status === 'passed');
      recordAttempt(exercise.id, { mode, allPassed });
      if (mode === 'submit' && allPassed) setNotice({ ok: true, text: 'Every visible test, hidden test and design check passed.' });
    }
    return result;
  };

  if (spec.controlRef) spec.controlRef.current = { submit: () => go('submit'), files: () => (draft ? currentFiles() : []) };

  const format = async () => {
    if (!activeFile || activeFile.readOnly) return;
    try {
      const editor = editorRef.current;
      const model = editor?.getModel() ?? null;
      const showing = model !== null && model.uri.toString() === monaco.Uri.parse(modelPath(activeFile.path)).toString();
      const fileModel = monaco.editor.getModel(monaco.Uri.parse(modelPath(activeFile.path)));
      const result = await runner.format(fileModel ? fileModel.getValue() : activeFile.source);
      if (result.formatted !== null) {
        if (editor && showing && model) {
          // Through the editor, so Ctrl+Z undoes the formatting.
          editor.pushUndoStop();
          editor.executeEdits('format', [{ range: model.getFullModelRange(), text: result.formatted }]);
          editor.pushUndoStop();
        } else if (fileModel) {
          fileModel.pushEditOperations([], [{ range: fileModel.getFullModelRange(), text: result.formatted }], () => null);
        } else {
          setSource(activeFile.path, result.formatted);
        }
        setNotice({ ok: true, text: `Formatted ${fileName(activeFile.path)} with google-java-format.` });
      } else if (result.error) {
        setNotice({ ok: false, text: `Couldn't format: line ${result.error.line}, ${result.error.message}` });
      }
    } catch (error) {
      setNotice({ ok: false, text: error instanceof RunnerOfflineError ? "Formatting needs the code runner, which isn't running." : 'Formatting failed.' });
    }
  };

  actionsRef.current = { run: () => void go('run'), runTests: () => void go(exercise ? 'test' : 'run'), format: () => void format() };

  const addFile = useStableCallback((kind: NewFileKind, pkg: string, name: string): string | null => {
    const path = `${pkg ? `${pkg.replace(/\./g, '/')}/` : ''}${name}.java`;
    if (files.some((f) => f.path === path)) return `${name}.java already exists in that package.`;
    const source = { class: `public class ${name} {\n}\n`, interface: `public interface ${name} {\n}\n`, enum: `public enum ${name} {\n}\n`, record: `public record ${name}() {\n}\n` }[kind];
    const full = `${pkg ? `package ${pkg};\n\n` : ''}${source}`;
    update((d) => ({ ...d, files: [...d.files, { path, source: full, role: 'main' }], openTabs: [...d.openTabs, path], active: path }));
    return null;
  });

  const renameFile = useStableCallback((path: string, pkg: string, name: string): string | null => {
    const file = currentFiles().find((f) => f.path === path);
    if (!file) return 'That file no longer exists.';
    const next = renameJavaFile(file, pkg, name);
    if (next.path === path && next.source === file.source) return null;
    if (next.path !== path && files.some((f) => f.path === next.path)) return `${name}.java already exists in that package.`;
    update((d) => ({
      ...d,
      files: d.files.map((f) => (f.path === path ? next : f)),
      openTabs: d.openTabs.map((t) => (t === path ? next.path : t)),
      active: d.active === path ? next.path : d.active,
    }));
    setNotice({ ok: true, text: `Renamed to ${fileName(next.path)}. Other files keep the old name until you change them; Run tests points them out.` });
    return null;
  });

  const deleteFile = useStableCallback((path: string) => {
    update((d) => {
      const left = d.files.filter((f) => f.path !== path);
      const tabs = d.openTabs.filter((t) => t !== path);
      return { ...d, files: left, openTabs: tabs, active: d.active === path ? (tabs[tabs.length - 1] ?? left[0]?.path ?? '') : d.active };
    });
    setNotice({ ok: true, text: `Deleted ${fileName(path)}. Reset to starter brings every starter file back.` });
  });

  // Editor models of files that were renamed or deleted are dropped once the editor has moved on.
  useEffect(() => {
    const live = new Set(files.map((f) => monaco.Uri.parse(modelPath(f.path)).toString()));
    for (const model of monaco.editor.getModels()) {
      const uri = model.uri.toString();
      if (uri.startsWith(monaco.Uri.parse(`file:///${spec.id}/`).toString()) && !live.has(uri)) model.dispose();
    }
    // modelPath depends only on spec.id
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathsKey, spec.id]);

  const resetToStarter = () => {
    update((d) => ({ ...d, files: spec.starter.map((f) => ({ ...f })), openTabs: spec.starter[0] ? [spec.starter[0].path] : [], active: spec.starter[0]?.path ?? '' }));
    for (const f of spec.starter) monaco.editor.getModel(monaco.Uri.parse(modelPath(f.path)))?.setValue(f.source);
    setLastResult(null);
    setConfirmReset(false);
    setNotice({ ok: true, text: 'Reset to the starter code. Earlier runs are still in History.' });
  };

  const exportZip = async () => {
    const files = currentFiles();
    const tests = [...files.filter((f) => f.role === 'test'), ...(exercise?.designChecks ?? [])];
    const blob = await exportProject({
      id: spec.id,
      title: spec.title,
      brief: spec.brief,
      mainClass: spec.mainClass,
      release: settings.javaRelease,
      mainFiles: files.filter((f) => f.role === 'main'),
      testFiles: tests,
    });
    downloadBlob(blob, `${spec.id}.zip`);
  };

  const keybindings = settings.keybindings;
  const onMount = useCallback(
    (editor: CodeEditor, _monaco: Monaco) => {
      editorRef.current = editor;
      setEditorInstance(editor);
      addCommonBindings(editor, { runTests: () => actionsRef.current.runTests() });
      if (keybindings === 'intellij') {
        addIntelliJBindings(editor, {
          run: () => actionsRef.current.run(),
          runTests: () => actionsRef.current.runTests(),
          format: () => actionsRef.current.format(),
        });
      }
    },
    [keybindings],
  );

  // One options object per setting change: a new object on every keystroke makes the editor
  // re-validate all of its options each time.
  const activePath = activeFile?.path ?? '';
  const activeReadOnly = activeFile?.readOnly ?? false;
  const editorOptions = useMemo<EditorOptions>(
    () => ({
      fontFamily: EDITOR_FONT_FAMILY,
      fontSize: settings.editorFontSize,
      lineHeight: Math.round(settings.editorFontSize * 1.57),
      minimap: { enabled: settings.editorMinimap },
      wordWrap: settings.editorWordWrap ? 'on' : 'off',
      scrollBeyondLastLine: false,
      renderLineHighlight: 'line',
      tabSize: 4,
      insertSpaces: true,
      automaticLayout: true,
      readOnly: activeReadOnly,
      padding: { top: 12, bottom: 12 },
      bracketPairColorization: { enabled: true },
      guides: { indentation: true, bracketPairs: 'active' },
      stickyScroll: { enabled: true, maxLineCount: 3 },
      fixedOverflowWidgets: true,
      accessibilitySupport: 'auto',
      ariaLabel: `Java editor: ${fileName(activePath)}. Press Ctrl+M, or Ctrl+Shift+M on a Mac, to make Tab move focus out of the editor.`,
      wordBasedSuggestions: 'off',
      quickSuggestions: { other: 'on', comments: 'off', strings: 'off' },
      suggestOnTriggerCharacters: true,
      // Enter accepts a suggestion only when it changes what you typed; otherwise it starts a new line.
      acceptSuggestionOnEnter: 'smart',
      suggestSelection: 'recentlyUsedByPrefix',
      suggest: { showStatusBar: true, preview: true, localityBonus: true, insertMode: 'insert' },
      tabCompletion: 'onlySnippets',
      parameterHints: { enabled: true, cycle: true },
      hover: { delay: 350 },
      lightbulb: { enabled: monaco.editor.ShowLightbulbIconMode.OnCode },
      occurrencesHighlight: 'singleFile',
      renderWhitespace: 'selection',
      cursorWidth: 2,
      cursorBlinking: reducedMotion ? 'solid' : 'smooth',
      cursorSmoothCaretAnimation: 'off',
      smoothScrolling: !reducedMotion,
      scrollbar: { useShadows: false, verticalScrollbarSize: 12, horizontalScrollbarSize: 12 },
      gotoLocation: { multipleDefinitions: 'goto', multipleReferences: 'peek' },
      inlineSuggest: { enabled: false },
    }),
    [settings.editorFontSize, settings.editorMinimap, settings.editorWordWrap, reducedMotion, activeReadOnly, activePath],
  );

  const onNotes = useCallback((notes: string) => update((d) => ({ ...d, notes })), [update]);
  const onHint = useCallback(() => update((d) => ({ ...d, hintsShown: Math.min(d.hintsShown + 1, 3) })), [update]);
  const designCheckNames = useMemo(() => (exercise ? displayNames(exercise.designChecks) : []), [exercise]);
  const treeFiles = useMemo(
    () => filesRef.current.map(({ path, role, readOnly }) => ({ path, role, readOnly })),
    // The tree shows paths and roles only, so typing doesn't redraw it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pathsKey],
  );
  const workspaceApi = useMemo(() => ({ files, jump }), [files, jump]);
  const showProblems = useCallback(() => setOutputTab('problems'), []);

  if (!draft) {
    return <div className="flex h-dvh items-center justify-center text-ui text-graphite">Opening your saved code…</div>;
  }

  const sidePanel = <SidePanel spec={spec} tab={sideTab} onTab={setSideTab} notes={draft.notes} onNotes={onNotes} hintsShown={draft.hintsShown} onHint={onHint} />;

  const attempted = exProgress.attempts > 0;

  return (
    <HighlightProvider>
      <WorkspaceContext.Provider value={workspaceApi}>
      <div className="flex h-dvh flex-col bg-canvas">
        <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-rule bg-canvas px-3 py-2">
          <Link
            to={spec.backTo?.href ?? (spec.lesson ? lessonPath(spec.lesson.id) : '/practice/exercises')}
            className="inline-flex items-center gap-1.5 text-ui text-graphite hover:text-ink"
          >
            <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
            {spec.backTo?.label ?? (spec.lesson ? `Lesson ${spec.lesson.number}` : 'Exercises')}
          </Link>
          <h1 className="order-last w-full min-w-0 font-display text-[20px] leading-6 font-semibold text-ink sm:order-none sm:w-auto sm:flex-1 sm:truncate">{spec.title}</h1>
          {spec.parts && (
            <nav aria-label="Parts" className="flex gap-1">
              {spec.parts.map((p) => (
                <Link
                  key={p.label}
                  to={p.href}
                  title={p.state === 'locked' ? p.lockedReason : undefined}
                  aria-current={p.state === 'current' ? 'page' : undefined}
                  className={cn(
                    'inline-flex h-8 items-center gap-1 rounded-control border px-2.5 text-ui',
                    p.state === 'current' ? 'border-blueprint bg-blueprint-wash text-ink' : 'border-rule text-graphite hover:border-graphite hover:text-ink',
                  )}
                >
                  {p.state === 'locked' && <Lock size={13} strokeWidth={1.5} aria-hidden />}
                  {p.label}
                  {p.state === 'locked' && <span className="sr-only">, locked{p.lockedReason ? `: ${p.lockedReason}` : ''}</span>}
                </Link>
              ))}
            </nav>
          )}
          <span className="flex items-center gap-2 text-small text-graphite" aria-live="polite">
            <span className={cn('size-2 rounded-full', health.status === 'online' ? 'bg-success' : health.status === 'offline' ? 'bg-alert' : 'bg-rule')} aria-hidden />
            {health.status === 'online' ? `Runner ready, Java ${settings.javaRelease}` : health.status === 'offline' ? 'Runner offline' : 'Checking runner'}
          </span>
          {spec.headerExtra ?? (
            <button type="button" onClick={stopwatch.toggle} className={cn(toolButton, 'tabular-nums')} aria-pressed={stopwatch.running} title="Interview timer">
              <Timer size={15} strokeWidth={1.5} aria-hidden />
              {stopwatch.running ? stopwatch.text : 'Start timer'}
            </button>
          )}
        </header>

        <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-rule bg-paper px-2 py-1.5" role="toolbar" aria-label="Workspace actions">
          <button type="button" className={cn(buttonClass.primary, 'h-8 px-3')} onClick={() => void go('run')} disabled={execution.state === 'running'}>
            <Play size={14} strokeWidth={1.5} aria-hidden />
            Run
          </button>
          {exercise && (
            <>
              <button type="button" className={cn(buttonClass.secondary, 'h-8 px-3')} onClick={() => void go('test')} disabled={execution.state === 'running'} title="Ctrl+Enter">
                <FlaskConical size={14} strokeWidth={1.5} aria-hidden />
                Run tests
              </button>
              <button type="button" className={cn(buttonClass.secondary, 'h-8 px-3')} onClick={() => void go('submit')} disabled={execution.state === 'running'}>
                <Send size={14} strokeWidth={1.5} aria-hidden />
                Submit
              </button>
            </>
          )}
          <span className="mx-1 h-5 w-px bg-rule" aria-hidden />
          <button type="button" className={toolButton} onClick={() => void format()} disabled={activeFile?.readOnly}>
            <Wand2 size={15} strokeWidth={1.5} aria-hidden />
            Format
          </button>
          <button type="button" className={toolButton} onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} strokeWidth={1.5} aria-hidden />
            Reset to starter
          </button>
          {exercise && !spec.hideSolution && (
            <button
              type="button"
              className={toolButton}
              disabled={!attempted}
              title={attempted ? undefined : 'Available after your first test run'}
              onClick={() => {
                setSolutionOpen(true);
                markSolutionViewed(exercise.id);
              }}
            >
              <Eye size={15} strokeWidth={1.5} aria-hidden />
              View solution
            </button>
          )}
          <HistoryMenu
            snapshots={draft.snapshots}
            onRestore={(id) => {
              const snap = draft.snapshots.find((s) => s.id === id);
              if (!snap) return;
              update((d) => ({ ...d, files: snap.files.map((f) => ({ ...f })) }));
              for (const f of snap.files) monaco.editor.getModel(monaco.Uri.parse(modelPath(f.path)))?.setValue(f.source);
              setNotice({ ok: true, text: `Restored the code from ${timeAgo(snap.at)}.` });
            }}
          />
          <button type="button" className={toolButton} onClick={() => void exportZip()}>
            <Download size={15} strokeWidth={1.5} aria-hidden />
            Export project
          </button>
          <button
            type="button"
            className={cn(toolButton, 'ml-auto')}
            onClick={() => (wide ? setSideOpen((o) => !o) : setSheetOpen(true))}
            aria-pressed={wide ? sideOpen : undefined}
          >
            <PanelRight size={15} strokeWidth={1.5} aria-hidden />
            {exercise ? 'Brief' : 'Notes'}
          </button>
        </div>

        {spec.banner && <div className="shrink-0 border-b border-rule bg-blueprint-wash px-3 py-2 text-ui text-ink">{spec.banner}</div>}

        {(notice || phone) && (
          <div className="shrink-0 border-b border-rule bg-paper px-3 py-1.5 text-ui" role="status">
            {notice && <p className={notice.ok ? 'text-success' : 'text-alert'}>{notice.text}</p>}
            {phone && !notice && <p className="text-graphite">Editing works best on a tablet or a larger screen. You can still read, run and test the code here.</p>}
          </div>
        )}

        <div className="flex min-h-0 flex-1">
          {wide && (
            <nav className="w-56 shrink-0 border-r border-rule bg-canvas" aria-label="Project files">
              <FileTree
                files={treeFiles}
                active={active}
                errorPaths={errorPaths}
                onOpen={openFile}
                onAdd={exercise ? addFile : undefined}
                onRename={exercise ? renameFile : undefined}
                onDelete={exercise ? deleteFile : undefined}
              />
            </nav>
          )}
          <div className="flex min-w-0 flex-1 flex-col">
            <div className="scrollbar-thin flex shrink-0 items-end gap-0.5 overflow-x-auto border-b border-rule bg-canvas px-1 pt-1" role="tablist" aria-label="Open files">
              {(wide ? draft.openTabs : files.map((f) => f.path)).map((path) => (
                <div
                  key={path}
                  className={cn(
                    'group flex shrink-0 items-center rounded-t-control border border-b-0',
                    path === active ? 'border-rule bg-paper' : 'border-transparent hover:bg-ink-wash',
                  )}
                >
                  <button type="button" role="tab" aria-selected={path === active} onClick={() => openFile(path)} title={path} className={cn('py-1.5 pr-1 pl-3 font-mono text-[13px]', errorPaths.has(path) ? 'text-alert' : path === active ? 'text-ink' : 'text-graphite')}>
                    {fileName(path)}
                  </button>
                  {wide && (
                    <button type="button" onClick={() => closeTab(path)} className="mr-1 rounded-[3px] p-0.5 text-graphite opacity-60 hover:bg-ink-wash hover:opacity-100" aria-label={`Close ${fileName(path)}`}>
                      <X size={12} strokeWidth={1.5} aria-hidden />
                    </button>
                  )}
                </div>
              ))}
              {wide && (
                <span className="ml-auto self-center pr-2 text-small text-graphite">
                  {exercise ? 'Ctrl+Enter runs the tests. ' : ''}Ctrl+M lets Tab leave the editor (Ctrl+Shift+M on a Mac).
                </span>
              )}
            </div>
            <div className={cn('min-h-0 bg-paper', phone ? 'h-[45dvh] shrink-0' : 'flex-[3]')}>
              {activeFile && !fontReady && <p className="p-4 text-ui text-graphite">Loading the editor…</p>}
              {activeFile && fontReady ? (
                <Editor
                  key={`${spec.id}-${settings.keybindings}`}
                  path={modelPath(activeFile.path)}
                  defaultLanguage="java"
                  language="java"
                  // The editor's own model is the source of truth while you type; edits flow back to
                  // the draft through the model listeners above, never the other way round.
                  defaultValue={activeFile.source}
                  theme={theme === 'dark' ? 'blueprint-dark' : 'blueprint-light'}
                  onMount={onMount}
                  loading={<span className="text-ui text-graphite">Loading the editor…</span>}
                  options={editorOptions}
                />
              ) : !activeFile ? (
                <p className="p-4 text-ui text-graphite">Open a file from the list.</p>
              ) : null}
            </div>
            {activeFile && (
              <EditorStatusBar
                errors={problemCounts.errors}
                warnings={problemCounts.warnings}
                editor={editorInstance}
                release={settings.javaRelease}
                intelligence={intelligence === 'on' && live === null ? 'starting' : intelligence}
                keymap={settings.keybindings}
                onProblems={showProblems}
              />
            )}
            <div className={cn('min-h-0 border-t border-rule', phone ? 'min-h-[40dvh] flex-1' : 'flex-[2]')}>
              <OutputPanel
                execution={execution}
                lastResult={lastResult}
                tab={outputTab}
                onTab={setOutputTab}
                onJump={jump}
                testLessons={exercise?.testLessons}
                designCheckNames={designCheckNames}
                liveProblems={liveProblems}
                workspacePaths={workspacePaths}
              />
            </div>
          </div>
          {wide && sideOpen && <aside className="w-[360px] shrink-0 border-l border-rule bg-paper xl:w-[400px]">{sidePanel}</aside>}
        </div>
      </div>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} side="right" title={exercise ? 'Brief' : 'Notes'}>
        {sidePanel}
      </Sheet>

      <Dialog.Root open={confirmReset} onOpenChange={setConfirmReset}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
          <Dialog.Content className="fixed top-[25vh] left-1/2 z-50 w-[min(440px,calc(100vw-32px))] -translate-x-1/2 rounded-panel border border-rule bg-paper p-5 shadow-pop">
            <Dialog.Title className="font-display text-[22px] font-semibold text-ink">Reset to the starter code?</Dialog.Title>
            <Dialog.Description className="mt-2 text-ui text-ink">Your current code is replaced by the starter files. Snapshots of earlier runs stay in History.</Dialog.Description>
            <div className="mt-5 flex justify-end gap-2">
              <Dialog.Close className={buttonClass.ghost}>Keep my code</Dialog.Close>
              <button type="button" className={buttonClass.primary} onClick={resetToStarter}>
                Reset to starter
              </button>
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      {exercise && (
        <Dialog.Root open={solutionOpen} onOpenChange={setSolutionOpen}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-40 bg-scrim" />
            <Dialog.Content className="fixed inset-x-3 top-[5vh] bottom-[5vh] z-50 mx-auto flex max-w-[1180px] flex-col overflow-hidden rounded-panel border border-rule bg-paper shadow-pop">
              <div className="flex items-center justify-between border-b border-rule px-5 py-3">
                <Dialog.Title className="font-display text-[22px] font-semibold text-ink">Reference solution</Dialog.Title>
                <Dialog.Close className="rounded-control p-1.5 text-graphite hover:bg-ink-wash" aria-label="Close">
                  <X size={18} strokeWidth={1.5} aria-hidden />
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">Your code beside the reference solution, with a diff.</Dialog.Description>
              <div className="scrollbar-thin flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto p-5">
                <Md text={exercise.solutionNotes} className="prose-lld" />
                <SnapshotDiff before={files.filter((f) => f.role === 'main')} after={exercise.solution} beforeLabel="Your code" afterLabel="Reference solution" />
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      )}
      {health.status === 'offline' && execution.state === 'idle' && wide && (
        <div className="pointer-events-none fixed right-4 bottom-4 z-30 w-[420px] rounded-panel border border-rule bg-paper p-4 shadow-pop">
          <div className="pointer-events-auto">
            <RunnerOffline url={settings.runnerUrl} />
          </div>
        </div>
      )}
      </WorkspaceContext.Provider>
    </HighlightProvider>
  );
}

function HistoryMenu({ snapshots, onRestore }: { snapshots: { id: string; at: number; summary: string; mode: RunMode }[]; onRestore: (id: string) => void }) {
  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger className={toolButton} disabled={snapshots.length === 0}>
        <History size={15} strokeWidth={1.5} aria-hidden />
        History
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content align="start" sideOffset={4} className="z-50 max-h-80 w-80 overflow-y-auto rounded-panel border border-rule bg-paper p-1 shadow-pop">
          <DropdownMenu.Label className="px-3 py-1.5 text-small text-graphite">Every run saves a snapshot. Choose one to restore its code.</DropdownMenu.Label>
          {snapshots.map((s) => (
            <DropdownMenu.Item key={s.id} onSelect={() => onRestore(s.id)} className="flex cursor-pointer flex-col rounded-control px-3 py-2 text-ui outline-none data-[highlighted]:bg-blueprint-wash">
              <span className="text-ink">{s.summary}</span>
              <span className="text-small text-graphite">
                {s.mode === 'run' ? 'Run' : s.mode === 'test' ? 'Run tests' : 'Submit'}, {timeAgo(s.at)}
              </span>
            </DropdownMenu.Item>
          ))}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}

const SidePanel = memo(function SidePanel({
  spec,
  tab,
  onTab,
  notes,
  onNotes,
  hintsShown,
  onHint,
}: {
  spec: WorkspaceSpec;
  tab: string;
  onTab: (t: string) => void;
  notes: string;
  onNotes: (n: string) => void;
  hintsShown: number;
  onHint: () => void;
}) {
  const tabs: (readonly [string, string])[] = [
    ...(spec.sideTabs ?? []).filter((t) => !t.last).map((t) => [t.id, t.label] as const),
    ...(spec.brief ? [['brief', 'Brief'] as const] : []),
    ...(spec.diagram ? [['uml', 'UML'] as const] : []),
    ['notes', 'Notes'] as const,
    ...(spec.sideTabs ?? []).filter((t) => t.last).map((t) => [t.id, t.label] as const),
  ];
  const current = tabs.some(([t]) => t === tab) ? tab : (tabs[0]?.[0] ?? 'notes');
  const extra = spec.sideTabs?.find((t) => t.id === current);
  const [diagramShown, setDiagramShown] = useState(false);
  const designNames = spec.exercise ? displayNames(spec.exercise.designChecks) : [];
  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 gap-1 border-b border-rule px-2" role="tablist" aria-label="Side panel">
        {tabs.map(([t, label]) => (
          <button key={t} type="button" role="tab" aria-selected={current === t} onClick={() => onTab(t)} className={cn('-mb-px border-b-2 px-3 py-2 text-ui', current === t ? 'border-blueprint text-ink' : 'border-transparent text-graphite hover:text-ink')}>
            {label}
          </button>
        ))}
      </div>
      <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-4">
        {extra?.content}
        {current === 'brief' && spec.brief && (
          <div className="flex flex-col gap-5">
            <Md text={spec.brief} className="text-[15px] leading-6 text-ink [&_li+li]:mt-1 [&_p+p]:mt-3 [&_p+ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul+p]:mt-3" />
            {designNames.length > 0 && (
              <div>
                <p className="text-ui font-bold text-ink">Design checks</p>
                <ul className="mt-1 list-disc pl-5 text-ui text-ink">
                  {designNames.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                  {spec.exercise?.unchangedFiles?.map((p) => <li key={p}>{fileName(p)} stays exactly as it was</li>)}
                </ul>
              </div>
            )}
            {spec.hints && (
              <div className="flex flex-col gap-2">
                <p className="text-ui font-bold text-ink">Hints</p>
                {spec.hints.slice(0, hintsShown).map((h, i) => (
                  <div key={h} className="border-l-[3px] border-blueprint pl-3 text-ui text-ink">
                    <span className="text-small text-graphite">Hint {i + 1} of 3</span>
                    <Md text={h} />
                  </div>
                ))}
                {hintsShown < 3 && (
                  <button type="button" onClick={onHint} className="self-start text-ui text-blueprint underline underline-offset-2">
                    {hintsShown === 0 ? 'Show a hint' : 'Show the next hint'}
                  </button>
                )}
              </div>
            )}
            {spec.exercise && (
              <p className="text-small text-graphite">
                Submit runs {spec.exercise.hiddenTests.length > 0 ? 'the hidden tests as well as' : ''} the visible tests and the design checks.
              </p>
            )}
          </div>
        )}
        {current === 'uml' && spec.diagram && spec.diagramIsSpoiler && !diagramShown && (
          <div className="flex flex-col gap-3">
            <p className="text-ui text-ink">This is the reference design at the end of this part. Sketch your own first: choosing the classes is part of the round.</p>
            <button type="button" className={cn(buttonClass.secondary, 'self-start')} onClick={() => setDiagramShown(true)}>
              Show the reference diagram
            </button>
          </div>
        )}
        {current === 'uml' && spec.diagram && (!spec.diagramIsSpoiler || diagramShown) && (
          <UmlDiagram diagram={spec.diagram} stage={spec.diagram.stages ? spec.diagram.stages.length - 1 : undefined} title={`${spec.title}: class diagram`} />
        )}
        {current === 'notes' && (
          <label className="flex h-full flex-col gap-2 text-ui text-graphite">
            Your notes for this exercise, saved as you type.
            <textarea
              value={notes}
              onChange={(e) => onNotes(e.target.value)}
              className="min-h-64 flex-1 resize-none rounded-control border border-rule bg-paper p-3 font-mono text-[13px] leading-5 text-ink"
              placeholder="Requirements, edge cases, questions for the interviewer"
            />
          </label>
        )}
      </div>
    </div>
  );
});


