# Code intelligence in the editor

The workspace editor offers what you'd expect from a Java IDE:

- completion as you type, with automatic imports and the JDK's Javadoc;
- parameter hints and hover cards;
- errors underlined as you type;
- quick fixes and code generation;
- go to definition, find references and rename.

This file says what it does and how it works.

## A change from the spec

Section 8 of the spec scoped the editor to keyword and snippet completion ("Full Java IntelliSense
is out of scope"). After the build plan was done, the editor's completion turned out to be the
weakest part of the workspace: typing `gateway.` offered nothing. So full code intelligence was
added on top of the spec. Everything the spec asked for still holds:

- keyword and snippet completion;
- squiggles with javac's message;
- the Problems tab that jumps to a line;
- both keymaps.

## What it does

| Feature | VS Code keymap | IntelliJ keymap |
| --- | --- | --- |
| Suggestions: members after a dot, names in scope, every JDK and JUnit type with its import, constructors after `new`, override stubs in a class body, enum constants in a `case` | Ctrl+Space | Ctrl+Space |
| Snippets (`sout`, `soutv`, `psvm`, `fori`, `iter`, `ifn`, `trycatch`, `test` and more) | type the prefix, then Tab | same |
| Parameter hints for the call around the cursor | Ctrl+Shift+Space | Ctrl+P |
| Documentation: the declaration and its Javadoc, from your code or the JDK's sources | hover | Ctrl+Q |
| Live errors and warnings, explained in the Problems tab; unused imports faded | as you type | as you type |
| Quick fixes: import a class, implement missing methods, add `throws`, surround with try/catch, cast, remove an unused import | Ctrl+. | Alt+Enter |
| Generate a constructor, getters, setters, `toString`, `equals` and `hashCode`; organize imports | F1, then Source Action; Shift+Alt+O | Alt+Insert; Ctrl+Alt+O |
| Go to definition, also in another file | F12 or Ctrl+Click | Ctrl+B or Ctrl+Click |
| Find references | Shift+F12 | Alt+F7 |
| Rename everywhere, the file too for a public class | F2 | Shift+F6 |
| Outline of the file and sticky headers | Ctrl+Shift+O | Ctrl+F12 |
| Format with google-java-format, undoable | Shift+Alt+F | Ctrl+Alt+L |

The status bar under the editor shows:

- the problem count (select it to open the Problems tab);
- the cursor position and the Java level;
- whether code intelligence is on;
- a Shortcuts list for the chosen keymap.

Settings has switches for code intelligence, the minimap and word wrap.

## How it works

- **The worker.** The runner starts one long-lived child JVM, `AnalysisWorker`
  (`apps/runner/src/sandbox/java/dev/blueprintlld/sandbox/analysis/`). The editor's requests reach it
  through `POST /analysis` (described in `apps/runner/API.md`). It runs with the same classpath, the
  same `--release` and the same user as a sandboxed run, and it never runs learner code. Only javac's
  parser and type checker touch it, through the public Compiler Tree API.
- **Keeping it fast.** The worker keeps javac's file managers warm, reuses the last compilation
  while the code is unchanged, and answers one request at a time. A request that is still queued
  when a newer one of the same kind arrives is dropped. A warm completion takes 40 to 100 ms, a hover
  a few ms. A worker that takes longer than 15 s is killed and restarted.
- **Half-typed code.** Code at the cursor rarely parses. Before compiling a completion request, the
  worker inserts a placeholder name and the missing `);` at the cursor. That gives javac a tree to
  type-check, so `names.` on a line of its own still knows `names` is a `List<String>`.
- **Imports.** An index of the JDK packages a learner uses (`java.util`, `java.time`,
  `java.util.concurrent` and so on, never `java.awt`) and of JUnit (in test files only) supplies
  importable types. For each type, the index keeps what it extends, which is how
  `List<String> names = new` puts `ArrayList` first.
- **Documentation and parameter names.** Both come from the JDK's `lib/src.zip`, since compiled JDK
  classes keep neither. Without the zip, parameters show as `arg0` and suggestions have no Javadoc.
- **The editor side.** It lives in `apps/web/src/components/workspace/intelligence/`. The workspace
  registers itself as the host, and every file gets an editor model, so rename and go to definition
  reach files that aren't open. Live errors are checked 450 ms after typing stops. They replace the
  last run's squiggles, and the Problems tab lists them. Errors in hidden tests still come from runs.
- **Without the runner.** Completion falls back to keywords, snippets that fit the brace depth, and
  the words in the file.

## Limits

- Suggestions cover your workspace, the JDK packages above and JUnit; there is no Maven or Gradle
  dependency resolution.
- Go to definition on a JDK class says it is part of the JDK; the JDK's sources don't open in the
  editor.
- Unused-import hints ignore names used only in Javadoc tags other than `@link`, `@see` and `@throws`.
- In Docker the runner container needs about 400 MB more memory for the worker; `docker-compose.yml`
  allows for it, and `RUNNER_ANALYSIS=off` turns the feature off.

## Tests

- `apps/runner/src/test/java/dev/blueprintlld/runner/AnalysisTest.java` covers every operation:
  - completion after a dot, in lambdas and chains, with imports, after `new`, in imports,
    annotations, `case` labels, type arguments and class bodies;
  - parameter hints, hover, live errors and quick fixes;
  - generators, rename, definition and the outline.
- `AnalysisServiceTest` checks request validation and a real worker JVM.
- `apps/web/src/components/workspace/intelligence/text.test.ts` covers the offline fallback.
- The Docker smoke test (`apps/runner/smoke/smoke.sh`) asks for one completion.
