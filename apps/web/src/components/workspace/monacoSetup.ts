/**
 * Monaco, bundled locally (no CDN), with the editor features the workspace needs, a Java
 * tokenizer that colors types separately, the code theme from the design tokens, and Java code
 * intelligence (see intelligence/providers.ts). Imported only by the lazily loaded workspace route.
 */
import * as monaco from 'monaco-editor/editor/editor.api';
import 'monaco-editor/features/register.all';
import EditorWorker from 'monaco-editor/editor/editor.worker?worker';
import { loader } from '@monaco-editor/react';
import type { LiveDiagnostic } from '@/runner/types';
import { registerJavaIntelligence } from './intelligence/providers';

declare global {
  interface Window {
    MonacoEnvironment?: { getWorker: (workerId: string, label: string) => Worker };
  }
}

window.MonacoEnvironment = { getWorker: () => new EditorWorker() };
loader.config({ monaco });

const KEYWORDS = [
  'abstract', 'assert', 'boolean', 'break', 'byte', 'case', 'catch', 'char', 'class', 'const', 'continue', 'default', 'do',
  'double', 'else', 'enum', 'extends', 'final', 'finally', 'float', 'for', 'goto', 'if', 'implements', 'import',
  'instanceof', 'int', 'interface', 'long', 'native', 'new', 'package', 'private', 'protected', 'public', 'return',
  'short', 'static', 'strictfp', 'super', 'switch', 'synchronized', 'this', 'throw', 'throws', 'transient', 'try',
  'void', 'volatile', 'while', 'true', 'false', 'null', 'var', 'record', 'sealed', 'permits', 'yield',
];

const javaLanguage: monaco.languages.IMonarchLanguage = {
  defaultToken: '',
  tokenPostfix: '.java',
  keywords: KEYWORDS,
  operators: ['=', '>', '<', '!', '~', '?', ':', '==', '<=', '>=', '!=', '&&', '||', '++', '--', '+', '-', '*', '/', '&', '|', '^', '%', '<<', '>>', '>>>', '+=', '-=', '*=', '/=', '&=', '|=', '^=', '%=', '<<=', '>>=', '>>>=', '->', '::'],
  symbols: /[=><!~?:&|+\-*/^%]+/,
  escapes: /\\(?:[btnfrs"'\\]|[0-7]{1,3}|u+[0-9A-Fa-f]{4})/,
  digits: /\d+(_+\d+)*/,
  tokenizer: {
    root: [
      [/non-sealed/, 'keyword'],
      [/@\s*[a-zA-Z_$][\w$]*/, 'annotation'],
      [/[a-z_$][\w$]*/, { cases: { '@keywords': 'keyword', '@default': 'identifier' } }],
      [/[A-Z][A-Z0-9_]*(?![\w$])/, 'identifier'],
      [/[A-Z][\w$]*/, 'type'],
      { include: '@whitespace' },
      [/[{}()[\]]/, '@brackets'],
      [/[<>](?!@symbols)/, '@brackets'],
      [/@symbols/, { cases: { '@operators': 'delimiter', '@default': '' } }],
      [/(@digits)[eE]([-+]?(@digits))?[fFdD]?/, 'number.float'],
      [/(@digits)\.(@digits)([eE][-+]?(@digits))?[fFdD]?/, 'number.float'],
      [/0[xX][0-9a-fA-F_]+[Ll]?/, 'number.hex'],
      [/0[bB][01_]+[Ll]?/, 'number.binary'],
      [/(@digits)[fFdD]/, 'number.float'],
      [/(@digits)[lL]?/, 'number'],
      [/[;,.]/, 'delimiter'],
      [/"""/, 'string', '@textblock'],
      [/"([^"\\]|\\.)*$/, 'string.invalid'],
      [/"/, 'string', '@string'],
      [/'[^\\']'/, 'string'],
      [/(')(@escapes)(')/, ['string', 'string.escape', 'string']],
      [/'/, 'string.invalid'],
    ],
    whitespace: [
      [/[ \t\r\n]+/, ''],
      [/\/\*\*(?!\/)/, 'comment.doc', '@javadoc'],
      [/\/\*/, 'comment', '@comment'],
      [/\/\/.*$/, 'comment'],
    ],
    comment: [
      [/[^/*]+/, 'comment'],
      [/\*\//, 'comment', '@pop'],
      [/[/*]/, 'comment'],
    ],
    javadoc: [
      [/[^/*]+/, 'comment.doc'],
      [/\*\//, 'comment.doc', '@pop'],
      [/[/*]/, 'comment.doc'],
    ],
    string: [
      [/[^\\"]+/, 'string'],
      [/@escapes/, 'string.escape'],
      [/\\./, 'string.escape.invalid'],
      [/"/, 'string', '@pop'],
    ],
    textblock: [
      [/"""/, 'string', '@pop'],
      [/[^"\\]+/, 'string'],
      [/@escapes/, 'string.escape'],
      [/./, 'string'],
    ],
  },
};

const LIGHT = { keyword: '1D4E89', type: '0F6E7A', string: '1A7A4D', number: 'A85600', annotation: 'B0306A', comment: '4E5D73', ink: '13233A' };
const DARK = { keyword: '7FA8E0', type: '5CC8D4', string: '5BD39A', number: 'F5B14C', annotation: 'F08CB4', comment: '9AA9BF', ink: 'E6ECF5' };

function rules(c: typeof LIGHT): monaco.editor.ITokenThemeRule[] {
  return [
    { token: '', foreground: c.ink },
    { token: 'keyword', foreground: c.keyword },
    { token: 'type', foreground: c.type },
    { token: 'identifier', foreground: c.ink },
    { token: 'string', foreground: c.string },
    { token: 'string.escape', foreground: c.string },
    { token: 'number', foreground: c.number },
    { token: 'annotation', foreground: c.annotation },
    { token: 'comment', foreground: c.comment, fontStyle: 'italic' },
    { token: 'comment.doc', foreground: c.comment, fontStyle: 'italic' },
    { token: 'delimiter', foreground: c.ink },
  ];
}

let configured = false;
let fontsWatched = false;

/** The editor's typeface, with the fallbacks the browser uses until it has loaded. */
export const EDITOR_FONT_FAMILY = '"Atkinson Hyperlegible Mono", ui-monospace, monospace';

/**
 * Resolves once the editor's web font has loaded, or after a short wait if it can't. Monaco measures
 * character widths when an editor is created and places the cursor by those widths; measured with
 * the fallback font, the cursor drifts behind the text as a line grows. Any later font load
 * remeasures every open editor too.
 */
export function editorFontReady(): Promise<void> {
  const fonts = typeof document === 'undefined' ? undefined : document.fonts;
  if (!fonts?.load) return Promise.resolve();
  if (!fontsWatched) {
    fontsWatched = true;
    fonts.addEventListener('loadingdone', () => monaco.editor.remeasureFonts());
  }
  const family = '"Atkinson Hyperlegible Mono"';
  const loads = Promise.all(['400 16px', 'italic 400 16px', '700 16px'].map((face) => fonts.load(`${face} ${family}`)));
  const wait = new Promise<void>((resolve) => window.setTimeout(resolve, 2500));
  return Promise.race([loads.then(() => undefined), wait])
    .catch(() => undefined)
    .then(() => monaco.editor.remeasureFonts());
}

export function configureMonaco(): typeof monaco {
  if (configured) return monaco;
  configured = true;
  if (!monaco.languages.getLanguages().some((l) => l.id === 'java')) {
    monaco.languages.register({ id: 'java', extensions: ['.java'], aliases: ['Java', 'java'] });
  }
  monaco.languages.setMonarchTokensProvider('java', javaLanguage);
  monaco.languages.setLanguageConfiguration('java', {
    comments: { lineComment: '//', blockComment: ['/*', '*/'] },
    brackets: [
      ['{', '}'],
      ['[', ']'],
      ['(', ')'],
    ],
    autoClosingPairs: [
      { open: '{', close: '}' },
      { open: '[', close: ']' },
      { open: '(', close: ')' },
      { open: '"', close: '"', notIn: ['string'] },
      { open: "'", close: "'", notIn: ['string', 'comment'] },
      { open: '/**', close: ' */', notIn: ['string'] },
    ],
    surroundingPairs: [
      { open: '{', close: '}' },
      { open: '(', close: ')' },
      { open: '"', close: '"' },
    ],
    // Indent after an opening brace or parenthesis, and step back out when a line starts by closing one.
    indentationRules: {
      increaseIndentPattern: /^((?!\/\/).)*(\{[^}"'`]*|\([^)"'`]*|\[[^\]"'`]*)$/,
      decreaseIndentPattern: /^((?!.*?\/\*).*\*\/)?\s*[)}\]].*$/,
    },
    onEnterRules: [
      // Inside a Javadoc comment, a new line continues it with " * "; after "*/" the extra space goes.
      { beforeText: /^\s*\/\*\*(?!\/)([^*]|\*(?!\/))*$/, afterText: /^\s*\*\/$/, action: { indentAction: monaco.languages.IndentAction.IndentOutdent, appendText: ' * ' } },
      { beforeText: /^\s*\/\*\*(?!\/)([^*]|\*(?!\/))*$/, action: { indentAction: monaco.languages.IndentAction.None, appendText: ' * ' } },
      { beforeText: /^(\t|[ ])*[ ]\*([ ]([^*]|\*(?!\/))*)?$/, action: { indentAction: monaco.languages.IndentAction.None, appendText: '* ' } },
      { beforeText: /^(\t|[ ])*[ ]\*\/\s*$/, action: { indentAction: monaco.languages.IndentAction.None, removeText: 1 } },
      { beforeText: /^(\t|[ ])*[ ]\*[^/]*\*\/\s*$/, action: { indentAction: monaco.languages.IndentAction.None, removeText: 1 } },
      // A new line after "case X:" is indented one step.
      { beforeText: /^\s*(\bcase\s.+:|\bdefault:)$/, afterText: /^(?!\s*(\bcase\b|\bdefault\b))/, action: { indentAction: monaco.languages.IndentAction.Indent } },
    ],
    // IntelliJ's and VS Code's folding comments: // region ... // endregion, <editor-fold> ... </editor-fold>.
    folding: {
      markers: {
        start: /^\s*\/\/\s*(?:(?:#?region\b)|(?:<editor-fold\b))/,
        end: /^\s*\/\/\s*(?:(?:#?endregion\b)|(?:<\/editor-fold>))/,
      },
    },
  });

  monaco.editor.defineTheme('blueprint-light', {
    base: 'vs',
    inherit: true,
    rules: rules(LIGHT),
    colors: {
      'editor.background': '#FFFFFF',
      'editor.foreground': '#13233A',
      'editorLineNumber.foreground': '#4E5D73',
      'editorLineNumber.activeForeground': '#13233A',
      'editor.lineHighlightBackground': '#F2F4F7',
      'editor.lineHighlightBorder': '#00000000',
      'editor.selectionBackground': '#FFC83266',
      'editor.inactiveSelectionBackground': '#FFC83240',
      'editorCursor.foreground': '#1D4E89',
      'editorIndentGuide.background1': '#D9DEE6',
      'editorBracketMatch.border': '#1D4E89',
      'editorBracketMatch.background': '#1D4E8914',
      'editorError.foreground': '#C8372A',
      'editorWidget.background': '#FFFFFF',
      'editorWidget.border': '#D9DEE6',
      'editorSuggestWidget.selectedBackground': '#1D4E8914',
      'scrollbarSlider.background': '#D9DEE6AA',
      'editorBracketHighlight.foreground1': '#1D4E89',
      'editorBracketHighlight.foreground2': '#0F6E7A',
      'editorBracketHighlight.foreground3': '#B0306A',
      'editorBracketHighlight.foreground4': '#A85600',
      'editorBracketHighlight.foreground5': '#1D4E89',
      'editorBracketHighlight.foreground6': '#0F6E7A',
      'editorBracketHighlight.unexpectedBracket.foreground': '#C8372A',
      'editorBracketPairGuide.activeBackground1': '#1D4E8966',
      'editorBracketPairGuide.activeBackground2': '#0F6E7A66',
      'editorBracketPairGuide.activeBackground3': '#B0306A66',
      'editorStickyScroll.background': '#FFFFFF',
      'editorStickyScrollHover.background': '#F2F4F7',
      'editorInlayHint.foreground': '#4E5D73',
      'editorInlayHint.background': '#F2F4F7',
    },
  });
  monaco.editor.defineTheme('blueprint-dark', {
    base: 'vs-dark',
    inherit: true,
    rules: rules(DARK),
    colors: {
      'editor.background': '#142238',
      'editor.foreground': '#E6ECF5',
      'editorLineNumber.foreground': '#9AA9BF',
      'editorLineNumber.activeForeground': '#E6ECF5',
      'editor.lineHighlightBackground': '#0D1726',
      'editor.lineHighlightBorder': '#00000000',
      'editor.selectionBackground': '#FFC83240',
      'editor.inactiveSelectionBackground': '#FFC83226',
      'editorCursor.foreground': '#7FA8E0',
      'editorIndentGuide.background1': '#26364F',
      'editorBracketMatch.border': '#7FA8E0',
      'editorBracketMatch.background': '#7FA8E01F',
      'editorError.foreground': '#FF7A6B',
      'editorWidget.background': '#142238',
      'editorWidget.border': '#26364F',
      'editorSuggestWidget.selectedBackground': '#7FA8E026',
      'scrollbarSlider.background': '#26364FAA',
      'editorBracketHighlight.foreground1': '#7FA8E0',
      'editorBracketHighlight.foreground2': '#5CC8D4',
      'editorBracketHighlight.foreground3': '#F08CB4',
      'editorBracketHighlight.foreground4': '#F5B14C',
      'editorBracketHighlight.foreground5': '#7FA8E0',
      'editorBracketHighlight.foreground6': '#5CC8D4',
      'editorBracketHighlight.unexpectedBracket.foreground': '#FF7A6B',
      'editorBracketPairGuide.activeBackground1': '#7FA8E066',
      'editorBracketPairGuide.activeBackground2': '#5CC8D466',
      'editorBracketPairGuide.activeBackground3': '#F08CB466',
      'editorStickyScroll.background': '#142238',
      'editorStickyScrollHover.background': '#0D1726',
      'editorInlayHint.foreground': '#9AA9BF',
      'editorInlayHint.background': '#0D1726',
    },
  });

  registerJavaIntelligence(monaco);
  return monaco;
}

export type Monaco = typeof monaco;
export type CodeEditor = monaco.editor.IStandaloneCodeEditor;
export type EditorOptions = monaco.editor.IStandaloneEditorConstructionOptions;

/** IntelliJ-style shortcuts layered on top of Monaco's defaults. */
export function addIntelliJBindings(editor: CodeEditor, actions: { format: () => void; run: () => void; runTests: () => void }) {
  const { KeyMod, KeyCode } = monaco;
  editor.addAction({ id: 'ij.duplicateLine', label: 'Duplicate line', keybindings: [KeyMod.CtrlCmd | KeyCode.KeyD], run: (e) => e.getAction('editor.action.copyLinesDownAction')?.run() });
  editor.addAction({ id: 'ij.deleteLine', label: 'Delete line', keybindings: [KeyMod.CtrlCmd | KeyCode.KeyY], run: (e) => e.getAction('editor.action.deleteLines')?.run() });
  editor.addAction({ id: 'ij.moveUp', label: 'Move line up', keybindings: [KeyMod.Alt | KeyMod.Shift | KeyCode.UpArrow, KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.UpArrow], run: (e) => e.getAction('editor.action.moveLinesUpAction')?.run() });
  editor.addAction({ id: 'ij.moveDown', label: 'Move line down', keybindings: [KeyMod.Alt | KeyMod.Shift | KeyCode.DownArrow, KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.DownArrow], run: (e) => e.getAction('editor.action.moveLinesDownAction')?.run() });
  editor.addAction({ id: 'ij.format', label: 'Reformat code', keybindings: [KeyMod.CtrlCmd | KeyMod.Alt | KeyCode.KeyL], run: () => actions.format() });
  editor.addAction({ id: 'ij.run', label: 'Run', keybindings: [KeyMod.Shift | KeyCode.F10], run: () => actions.run() });
  editor.addAction({ id: 'ij.runTests', label: 'Run tests', keybindings: [KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.F10], run: () => actions.runTests() });
  // IntelliJ's names for the code intelligence actions, mapped onto Monaco's own commands.
  const alias = (keybinding: number, command: string) => editor.addCommand(keybinding, () => editor.trigger('keyboard', command, {}));
  alias(KeyMod.Alt | KeyCode.Enter, 'editor.action.quickFix');
  alias(KeyMod.CtrlCmd | KeyCode.KeyP, 'editor.action.triggerParameterHints');
  alias(KeyMod.CtrlCmd | KeyCode.KeyB, 'editor.action.revealDefinition');
  alias(KeyMod.CtrlCmd | KeyCode.KeyQ, 'editor.action.showHover');
  alias(KeyMod.Shift | KeyCode.F6, 'editor.action.rename');
  alias(KeyMod.Alt | KeyCode.F7, 'editor.action.goToReferences');
  alias(KeyMod.CtrlCmd | KeyMod.Alt | KeyCode.KeyO, 'editor.action.organizeImports');
  alias(KeyMod.Alt | KeyCode.Insert, 'editor.action.sourceAction');
  alias(KeyMod.CtrlCmd | KeyCode.F12, 'editor.action.quickOutline');
  alias(KeyCode.F2, 'editor.action.marker.nextInFiles');
  alias(KeyMod.Shift | KeyCode.F2, 'editor.action.marker.prevInFiles');
  alias(KeyMod.CtrlCmd | KeyMod.Shift | KeyCode.Slash, 'editor.action.blockComment');
}

/** Shortcuts shared by both keymaps: Ctrl/Cmd+Enter runs the tests. */
export function addCommonBindings(editor: CodeEditor, actions: { runTests: () => void }) {
  const { KeyMod, KeyCode } = monaco;
  editor.addAction({ id: 'bp.runTests', label: 'Run tests', keybindings: [KeyMod.CtrlCmd | KeyCode.Enter], run: () => actions.runTests() });
}

/** Live diagnostics from the runner's analysis as markers; offsets map through the model. */
export function liveMarkers(model: monaco.editor.ITextModel, diagnostics: LiveDiagnostic[]): monaco.editor.IMarkerData[] {
  return diagnostics.map((d) => {
    const start = model.getPositionAt(d.start);
    const end = model.getPositionAt(Math.max(d.end, d.start));
    return {
      startLineNumber: start.lineNumber,
      startColumn: start.column,
      endLineNumber: end.lineNumber,
      endColumn: end.column === start.column && end.lineNumber === start.lineNumber ? end.column + 1 : end.column,
      message: d.message,
      code: d.code,
      severity: d.severity === 'error' ? monaco.MarkerSeverity.Error : d.severity === 'warning' ? monaco.MarkerSeverity.Warning : monaco.MarkerSeverity.Hint,
      tags: d.code === 'unused.import' ? [monaco.MarkerTag.Unnecessary] : undefined,
      source: 'javac',
    };
  });
}

export function toMarkers(diagnostics: { line: number | null; column: number | null; message: string; severity: 'error' | 'warning' }[]): monaco.editor.IMarkerData[] {
  return diagnostics.map((d) => ({
    startLineNumber: d.line ?? 1,
    startColumn: d.column ?? 1,
    endLineNumber: d.line ?? 1,
    endColumn: (d.column ?? 1) + 1,
    message: d.message,
    severity: d.severity === 'error' ? monaco.MarkerSeverity.Error : monaco.MarkerSeverity.Warning,
    source: 'javac',
  }));
}
