#!/usr/bin/env node
/**
 * Verifies java-content with the runner's sandbox jars directly, without Gradle, so several people
 * (or agents) can verify different lessons at the same time.
 *
 *   node tools/verify-content.mjs              everything  -> java-content/build/verification/report.json
 *   node tools/verify-content.mjs lesson-1-6   ids containing the text -> .../verification/parts/lesson-1-6.json
 *
 * Then run `npm run content` to rebuild the bundle; it merges the full report with every part.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { delimiter, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sandboxDir = join(root, 'apps', 'runner', 'build', 'install', 'runner', 'lib', 'sandbox');
const filter = process.argv[2];

if (!existsSync(sandboxDir)) {
  console.log('Building the runner once (gradle installDist)...');
  const gradle = spawnSync(process.execPath, [join(root, 'tools', 'gradlew.mjs'), '-p', 'apps/runner', 'installDist'], { stdio: 'inherit' });
  if (gradle.status !== 0) process.exit(gradle.status ?? 1);
}

const classpath = readdirSync(sandboxDir)
  .filter((name) => name.endsWith('.jar'))
  .map((name) => join(sandboxDir, name))
  .join(delimiter);

const args = [
  '-cp',
  classpath,
  'dev.blueprintlld.sandbox.ContentVerifier',
  join(root, 'java-content'),
  join(root, 'java-content', 'build', 'verification'),
  '--release',
  '17',
  ...(filter ? ['--filter', filter] : []),
];
const result = spawnSync('java', args, { stdio: 'inherit' });
process.exit(result.status ?? 1);
