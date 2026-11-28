# Deploying Blueprint LLD

Blueprint LLD has two parts, and they deploy to different places:

| Part | What it is | Where it runs |
| --- | --- | --- |
| Web app (`apps/web`) | A static site: React built by Vite into `apps/web/dist` | **Vercel** (`vercel.json`), or any static host |
| Runner (`apps/runner`) | A Java service that compiles and runs code in sandboxed JVMs, plus the code intelligence worker | **Railway** (`railway.json`), another container host, or each learner's own computer |

The runner can't run on Vercel. Vercel Functions have no JDK, can't keep a process running between
requests, and stop after a time limit. The runner needs all three: javac, a JVM per run, and a
long-lived worker for completion and live errors.

Lessons, diagrams, flashcards and quizzes work with the web app alone. Run, tests and code
intelligence need a runner.

## 1. Put the web app on Vercel

1. Push the repository to GitHub (or GitLab or Bitbucket).
2. In Vercel, choose **Add New**, then **Project**, and import the repository.
3. Set the **Root Directory**: either works.
   - **The repository root (recommended).** `vercel.json` there holds every setting.
   - **`apps/web`.** `apps/web/vercel.json` installs and builds from the repository root, because
     the app reads `content/`, which lives outside `apps/web`. Keep **Include files outside the root
     directory in the Build Step** turned on; it is on by default.
4. Leave the framework, build and output settings alone. The `vercel.json` files set them:
   - `npm ci` and `npm run build`;
   - the output folder;
   - every page path served by the app, so reloading `/workspace/...` works;
   - a year of caching for the fingerprinted files in `/assets/`.
5. If you use a shared runner, add `VITE_RUNNER_URL` (below), then deploy.

Every push to GitHub then deploys again. The generated content (`content/generated/`) is committed,
so the build needs no JDK. The build type-checks the app and its content but not the tests, which
`npm run typecheck` and `npm test` cover.

### Point the app at a shared runner

Until a learner changes it in **Settings**, the app looks for a runner at `http://localhost:8787`
(the runner on their own computer). For a shared runner:

1. In Vercel, open **Project Settings**, **Environment Variables**.
2. Add `VITE_RUNNER_URL` with the runner's address, such as `https://your-runner.up.railway.app`.
3. Redeploy. Vite writes the address into the build, so a change needs a new deployment.

Learners can still change the address in Settings.

## 2. Put the runner on Railway (recommended)

[Railway](https://railway.com) builds a Docker image straight from GitHub. `railway.json` at the
repository root tells it how:

- build `apps/runner/Dockerfile`, with the repository root as the build context;
- rebuild only when runner files change;
- check `/health` before switching to a new version, and restart the service if it crashes.

Steps:

1. In Railway, choose **New Project**, then **Deploy from GitHub repo**, and pick the repository.
   The first build takes a few minutes: it downloads Gradle, JUnit and the formatter.
2. In the service's **Variables**, add `RUNNER_ALLOWED_ORIGINS` with your Vercel address, such as
   `https://your-app.vercel.app`. To allow Vercel's preview deployments too, add a pattern after a
   comma: `https://your-app.vercel.app,https://your-app-*.vercel.app`.
3. In **Settings**, **Networking**, choose **Generate Domain**. Railway gives the service an HTTPS
   address such as `https://your-runner.up.railway.app`. The runner listens on the port Railway
   provides.
4. Open `https://your-runner.up.railway.app/health`. It should show `"ok":true` and
   `"analysis":true`.
5. Set `VITE_RUNNER_URL` to that address in Vercel and redeploy the web app.

Things to know:

- **Memory.** The service, the code intelligence worker and one run use about 1.5 GB at their
  peak. Railway gives a service what it needs, up to your plan's limit.
- **Cost.** Railway bills for the memory and CPU the service actually uses. To pay almost nothing
  while nobody uses it, turn on **Serverless** in the service's settings. The first request after a
  quiet spell then waits about 20 seconds while the runner starts.
- **Network access.** Learner programs can reach the internet, because Railway gives every container
  network access. Each run still stops after 10 seconds.
- **Sandbox user.** At startup the runner checks that it can drop each run to the unprivileged
  `sandbox` user. If the host doesn't allow it, the log says so and runs use the service's own user.

Before you share the address, read [Before you open a runner to the internet](#before-you-open-a-runner-to-the-internet).

## Other places for the runner

### Each learner's computer

There's no server to run or secure, and each learner's code stays on their machine. Learners
install Node 20+ and a JDK 17+ (or Docker), as in the README. Don't set `VITE_RUNNER_URL` in this
case.

The runner accepts requests only from pages on localhost unless told otherwise. So learners start it
with your site's address allowed. In Windows PowerShell:

```powershell
$env:RUNNER_ALLOWED_ORIGINS = "https://your-app.vercel.app"
npm run runner
```

On macOS and Linux:

```sh
RUNNER_ALLOWED_ORIGINS=https://your-app.vercel.app npm run runner
```

With Docker, put the same variable in front of `docker compose up runner`.

- **The app's own advice.** When the runner can't be reached, the app shows this command, with your
  site's address already filled in.
- **Browser permission.** The first time, Chrome and Edge may ask whether the site may reach devices
  on the local network. The learner must allow it.
- **Browsers.** A secure page may call `http://localhost` in Chrome, Edge and Firefox.

### A Linux server with Docker: the most isolated

Use two vCPUs and 2 GB of memory or more. On this setup, the sandbox container:

- has no route to the internet;
- runs every program as an unprivileged user;
- has capped memory, CPUs and processes.

Steps:

1. Install Docker with the Compose plugin, and copy the repository onto the server.
2. Start the gateway, the sandboxed runner and the review service:

   ```sh
   RUNNER_ALLOWED_ORIGINS=https://your-app.vercel.app docker compose up -d --build runner
   ```

   The gateway listens on `127.0.0.1:8787` only.
3. Give it HTTPS with [Caddy](https://caddyserver.com), which gets the certificate itself. The
   whole Caddyfile:

   ```text
   runner.example.com {
       reverse_proxy 127.0.0.1:8787
   }
   ```

4. Set `VITE_RUNNER_URL=https://runner.example.com` in Vercel and redeploy.
5. Check it: `apps/runner/smoke/smoke.sh https://runner.example.com` (it needs curl and jq) runs a
   program, a test and a completion.

### Fly.io, Render or Google Cloud Run

- **Build.** Use `apps/runner/Dockerfile`, with the repository root as the build context.
- **Run.** Give the service about 2 GB of memory and set `RUNNER_ALLOWED_ORIGINS`. The runner
  listens on the platform's `PORT`, or on 8787 when there is none (set Fly.io's `internal_port` to
  8787). These platforms provide HTTPS themselves.
- **Render's plans.** The free plan and the 512 MB plan are too small; use one with 2 GB.

## Runner settings

| Variable | Default | What it does |
| --- | --- | --- |
| `RUNNER_ALLOWED_ORIGINS` | pages on localhost | The sites that may call the runner, comma-separated. A `*` inside a host matches letters, digits and hyphens, never a dot |
| `PORT` or `RUNNER_PORT` | `8787` | The port to listen on; hosting platforms set `PORT` |
| `RUNNER_MAX_CONCURRENT` | `2` | How many programs run at once; the rest wait up to 20 s |
| `RUNNER_TIMEOUT_MS` | `10000` | The time limit for one run |
| `RUNNER_ANALYSIS` | `on` | `off` turns off code intelligence and saves about 400 MB of memory |
| `RUNNER_SANDBOX_USER` | `sandbox` in Docker | The user each run drops to; empty keeps the service's own user |
| `BLUEPRINT_AI_REVIEW` | `off` | Keep it off on a shared runner |

## Before you open a runner to the internet

- **No logins.** The runner has no accounts. Anyone who finds its address can run programs on it.
  The allowed origins stop other websites in a browser, not scripts.
- **Limits.** Keep `RUNNER_MAX_CONCURRENT` low, and watch the service's load and bill. On your own
  server, add rate limiting in the proxy, such as nginx's `limit_req`.
- **AI review.** Keep it off, or anyone could spend your Anthropic credits.
- **Isolation.** For the strongest isolation, use the Docker server setup, where programs have no
  internet access.

## Troubleshooting

- **The Vercel build fails with `Cannot find module 'vitest'` in `content/content.test.ts`.** That
  came from building with `apps/web` as the root directory before the build skipped the tests.
  Push the current code and redeploy.
- **Reloading a page shows Vercel's 404.** The deployment didn't use a `vercel.json`. The project's
  root directory must be the repository root or `apps/web`, not another folder.
- **The app says the runner isn't answering.** Two things to check:
  - The runner's `/health` address opens in a browser tab.
  - `RUNNER_ALLOWED_ORIGINS` matches the address in your browser exactly: the scheme, the host and
    any port, without a path or a trailing slash. Redeploy the runner after changing it.
- **The browser console shows mixed content errors.** An https page can't call a plain-http runner;
  only localhost is exempt. Use the runner's https address.
- **Runs fail with `setpriv` errors.** Set `RUNNER_SANDBOX_USER` to an empty value. Runs then use the
  service's own user.
