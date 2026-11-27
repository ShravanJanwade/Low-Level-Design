/**
 * Monaco providers backed by the runner's /analysis endpoint: completion (with documentation),
 * parameter hints, hovers, go to definition, references, rename, quick fixes, formatting and the
 * outline. Without the runner, completion falls back to keywords, snippets and words in the file.
 */
import type * as Monaco from 'monaco-editor/editor/editor.api';
import type {
  ActionsResponse,
  AnalysisEdit,
  AnalysisFailure,
  AnalysisRequest,
  CompletionData,
  CompletionResponse,
  DocResponse,
  HoverResponse,
  LocationsResponse,
  RenameResponse,
  RenameTargetResponse,
  SignatureResponse,
  SymbolData,
  SymbolsResponse,
} from '@/runner/types';
import { intelligenceHost, pathOfUri, uriOfPath, type IntelligenceHost } from './host';
import { KEYWORDS, documentWords, guessContext, snippetsFor, type SnippetContext } from './text';

type Api = typeof Monaco;
type Model = Monaco.editor.ITextModel;
type DocItem = Monaco.languages.CompletionItem & { docKey?: string };

const docCache = new Map<string, string | null>();

/** Asks the runner, cancelling with Monaco's token; null when offline, cancelled or refused. */
async function ask<T extends { status: 'ok' }>(
  host: IntelligenceHost,
  request: AnalysisRequest,
  token?: Monaco.CancellationToken,
): Promise<T | AnalysisFailure | null> {
  if (!host.enabled()) return null;
  const controller = new AbortController();
  const listener = token?.onCancellationRequested(() => controller.abort());
  try {
    const response = await host.runner().analyze<T>({ release: host.release(), ...request }, controller.signal);
    return token?.isCancellationRequested ? null : response;
  } catch {
    return null;
  } finally {
    listener?.dispose();
  }
}

function isOk<T extends { status: 'ok' }>(response: T | AnalysisFailure | null): response is T {
  return response !== null && response.status === 'ok';
}

/** The workspace and file path a model belongs to, or null for editors outside a workspace. */
function locate(model: Model): { host: IntelligenceHost; path: string } | null {
  const host = intelligenceHost();
  if (!host) return null;
  const path = pathOfUri(host, model.uri.toString());
  return path ? { host, path } : null;
}

function rangeOf(monaco: Api, model: Model, start: number, end: number): Monaco.IRange {
  const from = model.getPositionAt(start);
  const to = model.getPositionAt(end);
  return new monaco.Range(from.lineNumber, from.column, to.lineNumber, to.column);
}

function modelFor(monaco: Api, host: IntelligenceHost, path: string): Model | null {
  return monaco.editor.getModel(monaco.Uri.parse(uriOfPath(host, path)));
}

function completionKind(monaco: Api, kind: string): Monaco.languages.CompletionItemKind {
  const K = monaco.languages.CompletionItemKind;
  switch (kind) {
    case 'method':
      return K.Method;
    case 'field':
      return K.Field;
    case 'constant':
      return K.Constant;
    case 'enumMember':
      return K.EnumMember;
    case 'variable':
      return K.Variable;
    case 'class':
      return K.Class;
    case 'record':
      return K.Struct;
    case 'interface':
      return K.Interface;
    case 'enum':
      return K.Enum;
    case 'module':
      return K.Module;
    case 'keyword':
      return K.Keyword;
    default:
      return K.Text;
  }
}

function textEdits(monaco: Api, model: Model, edits: AnalysisEdit[] | undefined, path: string): Monaco.languages.TextEdit[] {
  return (edits ?? []).filter((e) => e.path === path).map((e) => ({ range: rangeOf(monaco, model, e.start, e.end), text: e.text }));
}

/** A workspace edit over every file it touches, guarded by each model's current version. */
function workspaceEdit(monaco: Api, host: IntelligenceHost, edits: AnalysisEdit[], versions: Map<string, number>): Monaco.languages.WorkspaceEdit {
  const result: Monaco.languages.IWorkspaceTextEdit[] = [];
  for (const edit of edits) {
    const model = modelFor(monaco, host, edit.path);
    if (!model) continue;
    result.push({
      resource: model.uri,
      textEdit: { range: rangeOf(monaco, model, edit.start, edit.end), text: edit.text },
      versionId: versions.get(edit.path) ?? model.getVersionId(),
    });
  }
  return { edits: result };
}

function versionsOf(monaco: Api, host: IntelligenceHost): Map<string, number> {
  const versions = new Map<string, number>();
  for (const file of host.files()) {
    const model = modelFor(monaco, host, file.path);
    if (model) versions.set(file.path, model.getVersionId());
  }
  return versions;
}

function serverContext(context: CompletionResponse['context']): SnippetContext | null {
  return context === 'statement' || context === 'member' || context === 'toplevel' ? context : null;
}

let registered = false;

/** Registers the Java providers once; they serve whichever workspace is open. */
export function registerJavaIntelligence(monaco: Api) {
  if (registered) return;
  registered = true;

  monaco.languages.registerCompletionItemProvider('java', {
    triggerCharacters: ['.', ':', '@'],
    async provideCompletionItems(model, position, context, token) {
      const where = locate(model);
      const offset = model.getOffsetAt(position);
      const text = model.getValue();
      const before = text.slice(0, offset);
      if (context.triggerCharacter === ':' && !before.endsWith('::')) return { suggestions: [] };
      const word = model.getWordUntilPosition(position);
      const fallbackRange = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn);
      const testFile = where ? where.path.endsWith('Test.java') : false;
      const response = where
        ? await ask<CompletionResponse>(where.host, { op: 'complete', files: where.host.files(), path: where.path, offset }, token)
        : null;
      if (token.isCancellationRequested) return { suggestions: [] };
      // A newer keystroke's request replaced this one: ask again rather than guess.
      if (response && (response.status === 'superseded' || response.status === 'busy')) return { suggestions: [], incomplete: true };

      if (!isOk(response)) {
        // Offline (or no workspace): keywords, snippets and the file's own words.
        const guessed = guessContext(before);
        if (guessed === null || /\.\s*\w*$/.test(before)) return { suggestions: [] };
        const suggestions: Monaco.languages.CompletionItem[] = [
          ...snippetsFor(guessed, testFile).map((s) => snippetItem(monaco, s.prefix, s.body, s.description, fallbackRange)),
          ...KEYWORDS.map((k) => ({ label: k, kind: monaco.languages.CompletionItemKind.Keyword, insertText: k, range: fallbackRange, sortText: '50' + k })),
          ...documentWords(text)
            .filter((w) => w !== word.word)
            .map((w) => ({ label: w, kind: monaco.languages.CompletionItemKind.Text, insertText: w, range: fallbackRange, sortText: '60' + w })),
        ];
        return { suggestions };
      }

      const start = model.getPositionAt(response.replaceStart);
      const cursor = model.getPositionAt(response.cursor);
      const end = model.getPositionAt(response.replaceEnd);
      const range = {
        insert: new monaco.Range(start.lineNumber, start.column, cursor.lineNumber, cursor.column),
        replace: new monaco.Range(start.lineNumber, start.column, end.lineNumber, end.column),
      };
      const suggestions: Monaco.languages.CompletionItem[] = response.items.map((item) => toItem(monaco, model, where!.path, item, range));
      const snippetContext = serverContext(response.context);
      for (const s of snippetsFor(snippetContext, testFile)) {
        suggestions.push(snippetItem(monaco, s.prefix, s.body, s.description, range));
      }
      return { suggestions, incomplete: response.incomplete };
    },

    async resolveCompletionItem(item: DocItem, token) {
      if (!item.docKey || item.documentation) return item;
      const host = intelligenceHost();
      if (!host) return item;
      let doc = docCache.get(item.docKey);
      if (doc === undefined) {
        const response = await ask<DocResponse>(host, { op: 'doc', key: item.docKey }, token);
        if (!isOk(response)) return item;
        doc = response.documentation;
        docCache.set(item.docKey, doc);
      }
      if (doc) item.documentation = { value: doc };
      return item;
    },
  });

  monaco.languages.registerSignatureHelpProvider('java', {
    signatureHelpTriggerCharacters: ['(', ','],
    signatureHelpRetriggerCharacters: [')'],
    async provideSignatureHelp(model, position, token) {
      const where = locate(model);
      if (!where) return null;
      const response = await ask<SignatureResponse>(
        where.host,
        { op: 'signature', files: where.host.files(), path: where.path, offset: model.getOffsetAt(position) },
        token,
      );
      if (!isOk(response) || response.signatures.length === 0) return null;
      return {
        value: {
          signatures: response.signatures.map((s) => ({
            label: s.label,
            documentation: s.documentation ? { value: s.documentation } : undefined,
            parameters: s.parameters.map((p) => ({ label: [p.start, p.end] as [number, number], documentation: p.documentation ? { value: p.documentation } : undefined })),
          })),
          activeSignature: response.activeSignature ?? 0,
          activeParameter: response.activeParameter ?? 0,
        },
        dispose() {},
      };
    },
  });

  monaco.languages.registerHoverProvider('java', {
    async provideHover(model, position, token) {
      const where = locate(model);
      if (!where) return null;
      const response = await ask<HoverResponse>(
        where.host,
        { op: 'hover', files: where.host.files(), path: where.path, offset: model.getOffsetAt(position) },
        token,
      );
      if (!isOk(response) || response.contents.length === 0) return null;
      return {
        contents: response.contents.map((value) => ({ value })),
        range: response.start !== undefined && response.end !== undefined ? rangeOf(monaco, model, response.start, response.end) : undefined,
      };
    },
  });

  monaco.languages.registerDefinitionProvider('java', {
    async provideDefinition(model, position, token) {
      const where = locate(model);
      if (!where) return null;
      const response = await ask<LocationsResponse>(
        where.host,
        { op: 'definition', files: where.host.files(), path: where.path, offset: model.getOffsetAt(position) },
        token,
      );
      if (!isOk(response)) return null;
      if (response.locations.length === 0 && response.library) {
        where.host.notify(`${response.library} is part of the JDK, so its source isn't in your project. Hover over the name to read its documentation.`, true);
        return null;
      }
      return locations(monaco, where.host, response);
    },
  });

  monaco.languages.registerReferenceProvider('java', {
    async provideReferences(model, position, _context, token) {
      const where = locate(model);
      if (!where) return null;
      const response = await ask<LocationsResponse>(
        where.host,
        { op: 'references', files: where.host.files(), path: where.path, offset: model.getOffsetAt(position) },
        token,
      );
      return isOk(response) ? locations(monaco, where.host, response) : null;
    },
  });

  monaco.languages.registerRenameProvider('java', {
    async resolveRenameLocation(model, position, token) {
      const where = locate(model);
      if (!where) return { range: new monaco.Range(1, 1, 1, 1), text: '', rejectReason: 'Renaming needs a workspace.' };
      const response = await ask<RenameTargetResponse>(
        where.host,
        { op: 'renameTarget', files: where.host.files(), path: where.path, offset: model.getOffsetAt(position) },
        token,
      );
      if (response === null) return { range: new monaco.Range(1, 1, 1, 1), text: '', rejectReason: 'Renaming needs the code runner, which isn’t running.' };
      if (!isOk(response)) return { range: new monaco.Range(1, 1, 1, 1), text: '', rejectReason: response.error };
      return { range: rangeOf(monaco, model, response.start, response.end), text: response.text };
    },
    async provideRenameEdits(model, position, newName, token) {
      const where = locate(model);
      if (!where) return { edits: [], rejectReason: 'Renaming needs a workspace.' };
      const versions = versionsOf(monaco, where.host);
      const response = await ask<RenameResponse>(
        where.host,
        { op: 'rename', files: where.host.files(), path: where.path, offset: model.getOffsetAt(position), newName },
        token,
      );
      if (response === null) return { edits: [], rejectReason: 'Renaming needs the code runner.' };
      if (!isOk(response)) return { edits: [], rejectReason: response.error };
      if (response.renameFile) {
        const { from, to } = response.renameFile;
        // Monaco applies the text edits first; the file follows once they're in.
        window.setTimeout(() => where.host.renameFile(from, to), 60);
      }
      return workspaceEdit(monaco, where.host, response.edits, versions);
    },
  });

  monaco.languages.registerCodeActionProvider(
    'java',
    {
      async provideCodeActions(model, range, context, token) {
        const where = locate(model);
        const empty = { actions: [], dispose() {} };
        if (!where) return empty;
        // The light bulb asks on every cursor move; only ask the runner when there's a problem there.
        if (context.trigger === monaco.languages.CodeActionTriggerType.Auto && context.markers.length === 0) return empty;
        const versions = versionsOf(monaco, where.host);
        const response = await ask<ActionsResponse>(
          where.host,
          {
            op: 'actions',
            files: where.host.files(),
            path: where.path,
            offset: model.getOffsetAt({ lineNumber: range.startLineNumber, column: range.startColumn }),
            end: model.getOffsetAt({ lineNumber: range.endLineNumber, column: range.endColumn }),
            only: context.only,
          },
          token,
        );
        if (!isOk(response)) return empty;
        return {
          actions: response.actions.map((action) => ({
            title: action.title,
            kind: action.kind,
            isPreferred: action.preferred,
            diagnostics: action.kind === 'quickfix' ? [...context.markers] : undefined,
            edit: workspaceEdit(monaco, where.host, action.edits, versions),
          })),
          dispose() {},
        };
      },
    },
    { providedCodeActionKinds: ['quickfix', 'source.organizeImports', 'source.generate'] },
  );

  monaco.languages.registerDocumentFormattingEditProvider('java', {
    displayName: 'google-java-format',
    async provideDocumentFormattingEdits(model) {
      const host = intelligenceHost();
      if (!host || !locate(model)) return null;
      try {
        const result = await host.runner().format(model.getValue());
        if (result.formatted === null) {
          if (result.error) host.notify(`Couldn't format: line ${result.error.line}, ${result.error.message}`, false);
          return null;
        }
        return [{ range: model.getFullModelRange(), text: result.formatted }];
      } catch {
        host.notify("Formatting needs the code runner, which isn't running.", false);
        return null;
      }
    },
  });

  monaco.languages.registerDocumentSymbolProvider('java', {
    displayName: 'Java outline',
    async provideDocumentSymbols(model, token) {
      const where = locate(model);
      if (!where) return null;
      const response = await ask<SymbolsResponse>(where.host, { op: 'symbols', files: where.host.files(), path: where.path }, token);
      if (!isOk(response)) return null;
      return response.symbols.map((s) => toSymbol(monaco, model, s));
    },
  });

  // Go to definition in another file switches the editor to that file's tab.
  monaco.editor.registerEditorOpener({
    openCodeEditor(_source, resource, selectionOrPosition) {
      const host = intelligenceHost();
      const path = host ? pathOfUri(host, resource.toString()) : null;
      const model = monaco.editor.getModel(resource);
      if (!host || !path || !model) return false;
      if (!selectionOrPosition) {
        host.open(path);
      } else if ('startLineNumber' in selectionOrPosition) {
        host.open(
          path,
          model.getOffsetAt({ lineNumber: selectionOrPosition.startLineNumber, column: selectionOrPosition.startColumn }),
          model.getOffsetAt({ lineNumber: selectionOrPosition.endLineNumber, column: selectionOrPosition.endColumn }),
        );
      } else {
        const at = model.getOffsetAt(selectionOrPosition);
        host.open(path, at, at);
      }
      return true;
    },
  });
}

function snippetItem(monaco: Api, prefix: string, body: string, description: string, range: Monaco.languages.CompletionItem['range']): Monaco.languages.CompletionItem {
  return {
    label: { label: prefix, description },
    kind: monaco.languages.CompletionItemKind.Snippet,
    insertText: body,
    insertTextRules: monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
    detail: description,
    documentation: { value: '```java\n' + body.replace(/\$\{\d+:([^}]*)\}/g, '$1').replace(/\$\d/g, '') + '\n```' },
    sortText: '30' + prefix,
    range,
  };
}

function toItem(
  monaco: Api,
  model: Model,
  path: string,
  item: CompletionData,
  range: { insert: Monaco.IRange; replace: Monaco.IRange },
): DocItem {
  const result: DocItem = {
    label: { label: item.label, detail: item.labelDetail, description: item.description },
    kind: completionKind(monaco, item.kind),
    insertText: item.insertText,
    insertTextRules: item.snippet ? monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet : undefined,
    filterText: item.filterText,
    sortText: item.sortText,
    detail: item.detail,
    documentation: item.documentation ? { value: item.documentation } : undefined,
    tags: item.deprecated ? [monaco.languages.CompletionItemTag.Deprecated] : undefined,
    additionalTextEdits: textEdits(monaco, model, item.edits, path),
    command: item.hints ? { id: 'editor.action.triggerParameterHints', title: 'Show parameter hints' } : undefined,
    range,
  };
  if (item.docKey) result.docKey = item.docKey;
  return result;
}

function locations(monaco: Api, host: IntelligenceHost, response: LocationsResponse): Monaco.languages.Location[] {
  const result: Monaco.languages.Location[] = [];
  for (const location of response.locations) {
    const model = modelFor(monaco, host, location.path);
    if (model) result.push({ uri: model.uri, range: rangeOf(monaco, model, location.start, location.end) });
  }
  return result;
}

function toSymbol(monaco: Api, model: Model, symbol: SymbolData): Monaco.languages.DocumentSymbol {
  const S = monaco.languages.SymbolKind;
  const kind =
    { class: S.Class, interface: S.Interface, enum: S.Enum, record: S.Struct, method: S.Method, constructor: S.Constructor, field: S.Field, constant: S.Constant, enumMember: S.EnumMember }[
      symbol.kind
    ] ?? S.Variable;
  return {
    name: symbol.name,
    detail: symbol.detail ?? '',
    kind,
    tags: [],
    range: rangeOf(monaco, model, symbol.start, symbol.end),
    selectionRange: rangeOf(monaco, model, symbol.nameStart, symbol.nameEnd),
    children: symbol.children.map((child) => toSymbol(monaco, model, child)),
  };
}
