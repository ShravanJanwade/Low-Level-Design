/** Build-time settings, read from VITE_* environment variables when the app is built. */
interface ImportMetaEnv {
  /**
   * The runner address the app uses until a learner changes it in Settings. Set it when the site
   * is built for a shared runner, such as https://runner.example.com; without it, the app looks for
   * a runner on the learner's own computer at http://localhost:8787.
   */
  readonly VITE_RUNNER_URL?: string;
}
