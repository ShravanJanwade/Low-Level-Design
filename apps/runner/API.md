# Runner API

The web app talks to the runner through the `JavaRunner` interface (`apps/web/src/runner/`).
This file is the contract both sides implement. All bodies are JSON, UTF-8.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Liveness and capabilities |
| POST | `/run` | Compile `main` files, run the driver's `main` method |
| POST | `/test` | Compile `main` + `test` + `design` files, run visible tests and design checks |
| POST | `/submit` | Compile everything, run visible + hidden tests and design checks |
| POST | `/format` | Format one Java source with google-java-format |
| POST | `/analysis` | Code intelligence for the editor: completion, hints, hovers, live errors, fixes, navigation |
| GET, POST | `/review` | The optional AI design review: whether it is on, and a review (below) |

CORS: requests from `http://localhost:*` and `http://127.0.0.1:*` are allowed by default.
`RUNNER_ALLOWED_ORIGINS` (comma-separated, or `*`) overrides this. An entry may use `*` inside its
host, such as `https://blueprint-lld-*.vercel.app`; each `*` matches letters, digits and hyphens,
never a dot. `OPTIONS` preflight returns 204. When an allowed origin's preflight carries
`Access-Control-Request-Private-Network: true` (a website calling a runner on the learner's own
computer), the answer adds `Access-Control-Allow-Private-Network: true`.

## Request: `/run`, `/test`, `/submit`

```json
{
  "files": [
    { "path": "dailygrind/pricing/Checkout.java", "source": "package dailygrind.pricing; ...", "role": "main" }
  ],
  "mainClass": "dailygrind.pricing.Main",
  "release": 17,
  "unchanged": [
    { "path": "dailygrind/pricing/Checkout.java", "sha256": "<lowercase hex of the original UTF-8 source>" }
  ],
  "repeat": { "tag": "concurrency", "runs": 50 }
}
```

- `role` is one of `main`, `test`, `hidden`, `design`.
  - `/run` compiles only `main` files.
  - `/test` compiles `main`, `test` and `design` files and runs the `test` and `design` classes.
  - `/submit` compiles all roles and runs `test`, `hidden` and `design` classes.
  - Files with roles the mode does not use are ignored.
- `path` is relative, uses `/`, ends in `.java`, matches `^[A-Za-z0-9_$]+(/[A-Za-z0-9_$]+)*\.java$`. No `..`, no absolute paths.
- `mainClass` (run mode) is a fully qualified class name. If absent, the runner picks the only class that declares `public static void main(String[] args)`; if there are none or several, the response has status `rejected` and a clear `error`.
- `release` is `17` (default) or `21`. Passed to javac as `--release`.
- `unchanged` (optional) adds one design check per entry: the submitted file at `path` must hash to `sha256`
  (after normalizing line endings to `\n`). Display name: `<FileName>.java stays exactly as it was`.
- `repeat` (optional): tests tagged with JUnit `@Tag(tag)` run `runs` times (1–100). Other tests run once.

## Limits

| Limit | Value |
| --- | --- |
| Wall time per request | 10 s (30 s when `repeat.runs > 1`) |
| JVM heap of the child process | 256 MB, plus metaspace/code-cache caps: about 512 MB in total |
| Files per request | 100 |
| Size of one file | 256 KB |
| Total source size | 1 MB |
| stdout and stderr | 64 KB each; the rest is dropped and `outputTruncated` is true |
| Concurrent runs | 2 (`RUNNER_MAX_CONCURRENT`); others wait up to 20 s, then get HTTP 503 |

Requests over a limit get HTTP 413 (size) or 400 (invalid) with `status: "rejected"`.

## Response: `/run`, `/test`, `/submit`

```json
{
  "mode": "test",
  "status": "ok",
  "compile": {
    "ok": true,
    "diagnostics": [
      {
        "path": "dailygrind/pricing/Main.java",
        "line": 12,
        "column": 9,
        "severity": "error",
        "code": "compiler.err.cant.resolve.location",
        "message": "cannot find symbol\n  symbol:   variable totl\n  location: class Main"
      }
    ]
  },
  "stdout": "",
  "stderr": "",
  "outputTruncated": false,
  "exitCode": 0,
  "tests": [
    {
      "id": "[engine:junit-jupiter]/[class:dailygrind.pricing.LoyaltyPricingTest]/[method:takesTenPercentOff()]",
      "className": "dailygrind.pricing.LoyaltyPricingTest",
      "classDisplayName": "LoyaltyPricing",
      "methodName": "takesTenPercentOff",
      "displayName": "takes 10% off 1,000 cents",
      "role": "test",
      "status": "failed",
      "message": "expected: <900> but was: <1000>",
      "expected": "900",
      "actual": "1000",
      "exceptionClass": "org.opentest4j.AssertionFailedError",
      "location": { "path": "dailygrind/pricing/LoyaltyPricingTest.java", "line": 21 },
      "stackTrace": "org.opentest4j.AssertionFailedError: expected: <900> but was: <1000>\n\tat dailygrind.pricing.LoyaltyPricingTest.takesTenPercentOff(LoyaltyPricingTest.java:21)",
      "durationMs": 4,
      "runs": 1,
      "passedRuns": 0
    }
  ],
  "summary": { "total": 4, "passed": 3, "failed": 1, "skipped": 0 },
  "durationMs": 2410,
  "timedOut": false,
  "limits": { "timeoutMs": 10000, "memoryMb": 512 },
  "error": null
}
```

Field notes:

- `status`: `ok` (compiled and ran; tests may still have failed), `compile-error`, `runtime-error`
  (run mode: `main` threw or exited non-zero; test mode: the JVM died before finishing),
  `timeout`, `rejected` (bad request), `internal-error`.
- `compile.diagnostics[].path` is the request path of the file; `line`/`column` are 1-based.
  `code` is javac's diagnostic key (for example `compiler.err.prob.found.req`), used by the web app
  to show plain-English explanations.
- `tests[]` holds every executed test method (containers are not listed) plus the `unchanged`
  file checks. `role` is the role of the file that declared the test class; `unchanged` checks have
  role `design` and an id of the form `unchanged:<path>`.
- `status` per test: `passed`, `failed`, `aborted`, `skipped`.
- `expected`/`actual` are present only when the failure carried them (opentest4j).
- `location` is the deepest stack frame that belongs to a submitted file, when there is one.
- `stackTrace` keeps the exception line and the frames from submitted files only, at most 20 lines.
- `runs`/`passedRuns`: 1 and 0/1 normally; with `repeat`, tagged tests report e.g. `50`/`50`.
- When `timedOut` is true, `status` is `timeout` and `stdout`/`stderr` hold what was printed before
  the process was killed. `exitCode` is `null` then.
- `stdout` and `stderr` use `\n` line endings on every OS (CRLF from a Windows JVM is normalized).
- `compile.diagnostics[].line`/`column` are `null` for the rare diagnostics javac reports without a
  position.
- `tests[]` order: visible tests, then hidden tests, then design checks (JUnit classes by name within
  each role), then the `unchanged` checks.
- When a test class fails before its tests run (a throwing constructor, `@BeforeAll` or static
  initializer, or an invalid parameter source), `tests[]` gets one `failed` entry for that container,
  with the container's unique id and the display name `<name> could not run`. A class that cannot be
  loaded at all gets an entry with id `class:<fully qualified name>`.
- Skipped tests (`@Disabled`) report `runs: 0` and `passedRuns: 0`; `summary.skipped` counts skipped
  and aborted tests.
- Run mode: a missing or ambiguous `main` method is found after compiling, so it comes back as HTTP 200
  with `status: "rejected"` and the reason in `error`. HTTP 400/413 are only for invalid requests.

## `/format`

Request `{ "source": "..." }`. Response `{ "formatted": "...", "error": null }`, or on a parse error
`{ "formatted": null, "error": { "line": 3, "column": 5, "message": "..." } }`.

## `/health`

```json
{ "ok": true, "version": "0.1.0", "javaVersion": "21.0.5", "releases": [17, 21],
  "limits": { "timeoutMs": 10000, "memoryMb": 512 }, "sandboxUser": "sandbox", "analysis": true }
```

`sandboxUser` is `null` when child processes run as the service's own user (local mode).
`analysis` says whether `/analysis` is on; runners from before it existed leave it out.

## `/analysis`: code intelligence for the editor

The editor asks this endpoint as you type. One long-lived child JVM, the analysis worker, answers
every request with javac's own parser and type checker, so the answers match what a run compiles:
the same `--release`, the same classpath (JUnit included), and the same user as a sandboxed run.
The worker never runs learner code. It starts with the service, warms up in a few seconds, stops
after 30 minutes without requests, and restarts on the next one. `RUNNER_ANALYSIS=off` turns the
endpoint off (HTTP 404).

Every request names an `op` and, except for `doc`, sends every workspace file with its current text:

```json
{ "op": "complete", "release": 17, "path": "shop/Cart.java", "offset": 116,
  "files": [{ "path": "shop/Cart.java", "source": "package shop; ...", "role": "main", "readOnly": false }] }
```

- `role` is `main` or `test`; `readOnly` files are never edited by a rename or a fix.
- Offsets count UTF-16 code units of the file's text, as the editor's model counts them.
- The file limits of `/run` apply (100 files, 256 KB each, 1 MB in all).
- `path` must be one of the files; `offset` (and `end`) must lie inside it.

| `op` | Extra fields | Answer (besides `"status": "ok"`) |
| --- | --- | --- |
| `complete` | `offset` | `items`, `context`, `replaceStart`, `cursor`, `replaceEnd`, `incomplete` |
| `doc` | `key` (from an item's `docKey`) | `documentation`: Markdown, or `null` |
| `signature` | `offset` | `signatures` (each `label`, `documentation`, `parameters` as label ranges), `activeSignature`, `activeParameter` |
| `hover` | `offset` | `contents` (Markdown sections), `start`, `end` |
| `diagnostics` | none | `diagnostics`: every file's errors and warnings, plus unused imports as `hint` |
| `definition` | `offset` | `locations`; `library` names the JDK type when the symbol isn't in the workspace |
| `references` | `offset` | `locations`, the declaration included |
| `renameTarget` | `offset` | `start`, `end`, `text` of the name that would change |
| `rename` | `offset`, `newName` | `edits` in every file, and `renameFile` when a public top-level class moves |
| `actions` | `offset`, `end`, optional `only` (`quickfix` or `source`) | `actions`, each with `title`, `kind`, `preferred` and `edits` |
| `symbols` | none | `symbols`: the file's types and members, nested |

Edits are `{ "path", "start", "end", "text" }`: replace `[start, end)` of that file with `text`.
A completion item carries `label`, `kind`, `insertText` (a snippet when `snippet` is true),
`sortText`, and optionally `labelDetail`, `description`, `detail`, `filterText`, `edits` (the import
a type needs), `documentation` or a `docKey` to fetch it with `doc`, `deprecated` and `hints` (show
parameter hints after inserting). `incomplete: true` means the list was cut short; ask again as the
word grows.

Instead of `ok`, `status` can be:

- `rejected`: the request can't be honored, such as renaming a JDK method, with the reason in `error`;
- `superseded`: a newer request of the same kind arrived while this one waited;
- `busy`: requests queued for longer than 8 s;
- `timeout`: the worker took longer than 15 s and was restarted;
- `error`: the analysis failed.

Invalid requests get HTTP 400 or 413 with `status: "rejected"`.

## `/review`: the optional AI design review

Spec section 9's AI review, off by default. The runner holds the API key; the browser never sees it.

- **Turning it on:** start the runner with `BLUEPRINT_AI_REVIEW=on`, plus an Anthropic API key in
  `ANTHROPIC_API_KEY` (the SDK also finds an `ant auth login` profile).
- **Model:** `BLUEPRINT_AI_REVIEW_MODEL` picks the model; the default is `claude-opus-5-5` at high
  effort. If the model declines a request, the API runs it again on `claude-opus-4-8` (server-side
  fallbacks).
- **Docker:** `docker compose up` runs the review in a container of its own, `runner-review`. It is
  the only runner container with internet access, it never runs code (`RUNNER_ROLE=review`), and
  the sandbox can't reach it. Pass the variables through from the shell that runs compose.

`GET /review` answers `{ "aiReview": true, "model": "claude-opus-5-5" }`, or `aiReview: false` and
`model: null` when it is off.

`POST /review` takes the learner's own marks and their code:

```json
{ "title": "Checkout", "brief": "Total the cart...",
  "rubric": [{ "area": "encapsulation", "name": "Encapsulation", "item": "No public mutable state.", "mark": "partly" }],
  "files": [{ "path": "shop/Checkout.java", "source": "package shop;..." }] }
```

Every rubric item needs a `mark` (`met`, `partly` or `missed`): the review comes after the self-review.
The limits:
- 1–12 rubric items;
- 1–40 files of `.java` paths;
- 200 KB of source in all, and a brief of 8,000 characters or fewer.

One review runs at a time.

The answer:

```json
{ "status": "ok", "summary": "...", "model": "claude-opus-5-5",
  "comments": [{ "area": "encapsulation", "file": "shop/Checkout.java", "line": 4, "comment": "..." }] }
```

Every comment cites a rubric area, a file and a line of the request; the runner drops any other. On
failure, `status` is one of these, with the message to show in `error`:

| `status` | HTTP | When |
| --- | --- | --- |
| `off` | 404 | The review is off. |
| `rejected` | 400 or 413 | The request breaks a rule above. |
| `busy` | 429 | Another review is running. |
| `failed` | 429, 502 or 503 | The API's answer: no or a bad key, a rate limit, an overloaded service, or a declined review. |
