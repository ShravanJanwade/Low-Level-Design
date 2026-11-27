# Deploying Blueprint LLD

Blueprint LLD has two parts, and they deploy to different places:

| Part | What it is | Where it can run |
| --- | --- | --- |
| Web app (`apps/web`) | A static site: React built by Vite into `apps/web/dist` | Vercel, set up by `vercel.json`, or any static host |
| Runner (`apps/runner`) | A Java service that compiles and runs code in sandboxed JVMs, plus the code intelligence worker | Each learner's own computer, or a server that runs Docker |

The runner can't run on Vercel. Vercel Functions have no JDK, can't keep a process running between
requests, and stop after a time limit. The runner needs all three: javac, a JVM per run, and a
long-lived worker for completion and live errors.

Lessons, diagrams, flashcards and quizzes work with the web app alone. Run, tests and code
intelligence need a runner.

## 1. Put the web app on Vercel

`vercel.json` at the repository root holds the settings, so the Vercel dashboard needs no build
configuration:

- It installs with `npm ci` and builds with `npm run build` from the repository root, because the
  app reads `content/`, which lives outside `apps/web`.
- It publishes `apps/web/dist`.
- It sends every path except `/assets/` to `index.html`, so reloading a page such as
  `/workspace/...` works.
- It caches the fingerprinted files in `/assets/` for a year.

`.vercelignore` keeps the Java sources and the runner out of the upload. The generated content
(`content/generated/`) is committed, so the build needs no JDK.

### From Git: a new deployment on every push

1. Push the repository to GitHub, GitLab or Bitbucket.
2. In Vercel, choose **Add New**, then **Project**, and import the repository.
3. Keep the **Root Directory** at the repository root and don't override the build settings.
4. Set `VITE_RUNNER_URL` now if you use a shared runner (see below), then deploy.

### From your computer: the Vercel CLI

```sh
npm install -g vercel
vercel          # a preview deployment; the first run asks which account and project to use
vercel --prod   # the production deployment
```

Run both from the repository root, and keep the project's root directory at `./` when asked.

### Point the app at a shared runner

Until a learner changes it in **Settings**, the app looks for a runner at `http://localhost:8787`
(the runner on their own computer). For a shared runner, set `VITE_RUNNER_URL` before building:

- In Vercel: **Project Settings**, **Environment Variables**, with a value such as
  `https://runner.example.com`, then redeploy. Vite writes the address into the build, so a change
  needs a new deployment.
- With the CLI or a local build: `VITE_RUNNER_URL=https://runner.example.com npm run build`.

Learners can still change the address in Settings.

## 2. Choose where the runner runs

### Option A: on each learner's computer

There's no server to run or secure, and each learner's code stays on their machine. Learners
install Node 20+ and a JDK 17+ (or Docker), as in the README.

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

Things to know:

- **Browser permission.** The first time, Chrome and Edge may ask whether the site may reach devices
  on the local network. The learner must allow it.
- **Browsers.** A secure page may call `http://localhost` in Chrome, Edge and Firefox. If a browser
  refuses, use one of those.
- **The app's own advice.** When the runner can't be reached, the app shows the exact command, with
  your site's address already filled in.

### Option B: one shared runner on a server

Everyone's code runs on your server. Read [Before you open a runner to the internet](#before-you-open-a-runner-to-the-internet)
first.

**Recommended: a Linux server with Docker.** Two vCPUs and 2 GB of memory or more.

1. Install Docker with the Compose plugin, and copy the repository onto the server.
2. Start the runner's containers: the gateway, the sandboxed runner and the review service.

   ```sh
   RUNNER_ALLOWED_ORIGINS=https://your-app.vercel.app docker compose up -d --build runner
   ```

   The gateway listens on `127.0.0.1:8787` only. The sandbox container:
   - has no route to the internet;
   - runs every program as an unprivileged user;
   - has capped memory, CPUs and processes.
3. Give it HTTPS, because a page on Vercel can't call a plain-http server. With
   [Caddy](https://caddyserver.com), which gets the certificate itself, this is the whole Caddyfile:

   ```text
   runner.example.com {
       reverse_proxy 127.0.0.1:8787
   }
   ```

4. Set `VITE_RUNNER_URL=https://runner.example.com` in Vercel and redeploy the web app.
5. Check it. Opening `https://runner.example.com/health` should show `"ok":true` and
   `"analysis":true`. Then run `apps/runner/smoke/smoke.sh https://runner.example.com` (it needs
   curl and jq), which runs a program, a test and a completion.

To update, copy the new code and run the same `docker compose up -d --build runner` again.

**A container platform: Fly.io, Render, Railway or Google Cloud Run.**

- **Build.** Use `apps/runner/Dockerfile`, with the repository root as the build context.
- **Run.** Expose port 8787, give the service about 2 GB of memory, and set `RUNNER_ALLOWED_ORIGINS`.
  These platforms provide HTTPS themselves.
- **Network access.** Learner programs can reach the internet, because these platforms give every
  container network access. The Docker Compose setup blocks it.
- **Sandbox user.** Dropping to the sandbox user needs the SETUID and SETGID capabilities. Where a
  platform removes them, set `RUNNER_SANDBOX_USER` to an empty value. Programs then run as the
  service's own user, with less isolation.

### Runner settings for a server

| Variable | Default | Set it to |
| --- | --- | --- |
| `RUNNER_ALLOWED_ORIGINS` | pages on localhost | Your site's exact address, such as `https://your-app.vercel.app`. Add `https://your-app-*.vercel.app` for Vercel's preview deployments (a `*` matches letters, digits and hyphens, never a dot) |
| `RUNNER_MAX_CONCURRENT` | `2` | How many programs run at once; the rest wait up to 20 s |
| `RUNNER_TIMEOUT_MS` | `10000` | The time limit for one run |
| `RUNNER_ANALYSIS` | `on` | `off` to turn off code intelligence and save about 400 MB of memory |
| `BLUEPRINT_AI_REVIEW` | `off` | Keep it off on a shared runner |

### Before you open a runner to the internet

- **No logins.** The runner has no accounts. Anyone who finds its address can run programs on it.
  The allowed origins stop other websites in a browser, not scripts.
- **Limit traffic.** Add rate limiting in the proxy in front of it, such as nginx's `limit_req`, and
  keep an eye on the server's load.
- **AI review.** Keep it off, or anyone could spend your Anthropic credits.
- **Isolation.** Prefer the Docker Compose setup, where the sandbox has no internet access.

## Troubleshooting

- **Reloading a page shows Vercel's 404.** The deployment didn't use `vercel.json`. Make sure the
  project's root directory is the repository root.
- **The build fails on a missing native module** (Rolldown, Lightning CSS or TypeScript). The
  lockfile lost its Linux packages. Run `npm install` with npm 10 or later and commit
  `package-lock.json`.
- **The app says the runner isn't running, but it is.** The runner doesn't accept your site.
  `RUNNER_ALLOWED_ORIGINS` must match the address in the browser exactly: the scheme, the host and
  any port, without a path.
- **The browser console shows mixed content errors.** An https page can't call a plain-http runner;
  only localhost is exempt. Put the runner behind HTTPS.
