# Deploying Blueprint LLD

Blueprint LLD has two parts, and they deploy to different places:

| Part | What it is | Where it runs |
| --- | --- | --- |
| Web app (`apps/web`) | A static site: React built by Vite into `apps/web/dist` | **Vercel** (`vercel.json`), or any static host |
| Runner (`apps/runner`) | A Java service that compiles and runs code in sandboxed JVMs, plus the code intelligence worker | **Render** (`render.yaml`), another container host, or each learner's own computer |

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
`npm run typecheck` and `npm test` cover. Vercel builds from the files in Git with the same commands
as the `web` job in CI, so when that job passes, the Vercel build does too.

### Point the app at a shared runner

Until a learner changes it in **Settings**, the app looks for a runner at `http://localhost:8787`
(the runner on their own computer). For a shared runner:

1. In Vercel, open **Project Settings**, **Environment Variables**.
2. Add `VITE_RUNNER_URL` with the runner's address, such as `https://blueprint-runner.onrender.com`.
3. Redeploy. Vite writes the address into the build, so a change needs a new deployment.

Learners can still change the address in Settings.

## 2. Put the runner on Render

[Render](https://render.com) builds the runner's Docker image straight from GitHub, and its free
instance is enough for one learner at a time. `render.yaml` at the repository root is a Render
Blueprint that holds every setting:

- build `apps/runner/Dockerfile`, with the repository root as the build context, and rebuild only
  when runner files change;
- check `/health` before switching to a new version;
- stay inside the free instance's 512 MB and 0.1 CPU: code intelligence off, one run at a time,
  90 seconds per run and a small JVM for the service. Measured, the service and one test run peak
  at about 200 MB.

Steps:

1. In Render, choose **New**, then **Blueprint**, and connect the GitHub repository. Render reads
   `render.yaml` and lists one web service, `blueprint-runner`, on the free instance type.
2. Render asks for `RUNNER_ALLOWED_ORIGINS`. Enter your Vercel address, such as
   `https://your-app.vercel.app`. To allow Vercel's preview deployments too, add a pattern after a
   comma: `https://your-app.vercel.app,https://your-app-*.vercel.app`.
3. Confirm. The first build takes a few minutes: it downloads Gradle, JUnit and the formatter.
4. Open the service. Its address is at the top of the page, such as
   `https://blueprint-runner.onrender.com`. Add `/health` to the address and open it. It should show
   `"ok":true` and `"analysis":false`.
5. Set `VITE_RUNNER_URL` to that address in Vercel and redeploy the web app.

To change a setting later, edit `render.yaml` and push, and Render applies the file again. Change
`RUNNER_ALLOWED_ORIGINS` on the service's **Environment** page instead: Render asks for it only once.

What the free instance means:

- **Speed.** A tenth of a CPU makes each run or test take about 10 to 40 seconds, where a laptop
  takes a second or two.
- **Sleep.** After 15 minutes without requests, Render stops the service, and the next request
  wakes it in about a minute. The app says so and checks again every few seconds until it answers.
  Pages that show the runner's status check it every 15 seconds while they are open and visible, so
  the service sleeps once nobody has them open.
- **Code intelligence.** Off. Completion, live errors and quick fixes need a worker that uses about
  400 MB more than the free instance has. The editor says "Code intelligence is off on this runner",
  and running, testing and formatting still work.
- **Free hours.** The free plan includes 750 instance hours a month per workspace, more than one
  service running all month needs. A sleeping service uses none.
- **Network access.** Learner programs can reach the internet, because Render gives every service
  network access. Each run still stops at its time limit.
- **Sandbox user.** At startup the runner checks that it can drop each run to the unprivileged
  `sandbox` user. If the host doesn't allow it, the log says so and runs use the service's own user.
- **Tested in CI.** The workflow's `render` job starts the image with the free instance's memory and
  CPU limits and the values in `render.yaml`, then runs the smoke test against it.

For more speed or for code intelligence, set `plan` in `render.yaml` to a paid instance type:

| Instance type | Memory and CPU | What you get |
| --- | --- | --- |
| `free` | 512 MB, 0.1 CPU | Slow runs, sleeps when idle, no code intelligence |
| `0.5c-512mb`, $7 a month | 512 MB, 0.5 CPU | Runs take a few seconds and the service never sleeps. Still no code intelligence |
| `1c-2g`, $25 a month | 2 GB, 1 CPU | Everything. Set `RUNNER_ANALYSIS` to `on` and `RUNNER_MAX_CONCURRENT` to `2`, and delete `RUNNER_TIMEOUT_MS` and `JAVA_OPTS` |

The prices are Render's list prices in November 2026.

Before you share the address, read [Before you open a runner to the internet](#before-you-open-a-runner-to-the-internet).

## Other places for the runner

### Each learner's computer

There's no server to run or secure, and each learner's code stays on their machine. Learners
install Node 22.22+ and a JDK 17+ (or Docker), as in the README. Don't set `VITE_RUNNER_URL` in this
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

### Fly.io, Railway or Google Cloud Run

- **Build.** Use `apps/runner/Dockerfile`, with the repository root as the build context.
- **Run.** Give the service about 2 GB of memory and set `RUNNER_ALLOWED_ORIGINS`. With only 512 MB,
  also copy the free-instance settings from `render.yaml`: `RUNNER_ANALYSIS`,
  `RUNNER_MAX_CONCURRENT`, `RUNNER_TIMEOUT_MS` and `JAVA_OPTS`.
- **Port and HTTPS.** The runner listens on the platform's `PORT`, or on 8787 when there is none
  (set Fly.io's `internal_port` to 8787). These platforms provide HTTPS themselves.

## Runner settings

| Variable | Default | What it does |
| --- | --- | --- |
| `RUNNER_ALLOWED_ORIGINS` | pages on localhost | The sites that may call the runner, comma-separated. A `*` inside a host matches letters, digits and hyphens, never a dot |
| `PORT` or `RUNNER_PORT` | `8787` | The port to listen on; hosting platforms set `PORT` |
| `RUNNER_MAX_CONCURRENT` | `2` | How many programs run at once; the rest wait up to 20 s |
| `RUNNER_TIMEOUT_MS` | `10000` | The time limit for one run, compiling included |
| `RUNNER_ANALYSIS` | `on` | `off` turns off code intelligence and saves about 400 MB of memory |
| `JAVA_OPTS` | none | Extra options for the service's own JVM, such as a smaller heap. Runs keep their own fixed settings |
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

- **The Vercel build fails with `[UNRESOLVED_IMPORT]` for `gradlew?raw` in `exportProject.ts`.**
  The app puts the Gradle wrapper into exported projects, and an earlier `.vercelignore` kept those
  files from Vercel. The current code has no `.vercelignore`: push it and redeploy. Don't add one
  back, so that Vercel builds the same files as CI.
- **Reloading a page shows Vercel's 404.** The deployment didn't use a `vercel.json`. The project's
  root directory must be the repository root or `apps/web`, not another folder.
- **The app says the runner isn't answering.** Two things to check:
  - The runner's `/health` address opens in a browser tab.
  - `RUNNER_ALLOWED_ORIGINS` matches the address in your browser exactly: the scheme, the host and
    any port, without a path or a trailing slash. Redeploy the runner after changing it.
- **On Render, the app says the runner isn't answering, then works a minute later.** The free
  instance was asleep, and the first request woke it.
- **Runs on Render stop with a time-out.** A tenth of a CPU was too slow for that program. Raise
  `RUNNER_TIMEOUT_MS` in `render.yaml`, or choose a faster instance type.
- **The browser console shows mixed content errors.** An https page can't call a plain-http runner;
  only localhost is exempt. Use the runner's https address.
- **Runs fail with `setpriv` errors.** Set `RUNNER_SANDBOX_USER` to an empty value. Runs then use the
  service's own user.
