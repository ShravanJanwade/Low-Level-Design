#!/usr/bin/env node
// Runs the repository's Gradle wrapper on any OS, e.g. `node tools/gradlew.mjs -p java-content verifyContent`.
import { spawn } from 'node:child_process';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);

function start() {
  if (process.platform !== 'win32') {
    return spawn(join(root, 'gradlew'), args, { cwd: root, stdio: 'inherit' });
  }
  // A .bat file runs through cmd.exe. Pass one quoted command string: the wrapper's absolute path
  // (cmd may be set not to search the current folder) followed by the quoted arguments.
  const quote = (text) => `"${text.replace(/"/g, '""')}"`;
  const command = [quote(join(root, 'gradlew.bat')), ...args.map(quote)].join(' ');
  return spawn(command, { cwd: root, stdio: 'inherit', shell: true });
}

const child = start();
child.on('error', (error) => {
  console.error(`Could not start the Gradle wrapper: ${error.message}`);
  process.exit(1);
});
child.on('exit', (code, signal) => process.exit(code ?? (signal ? 1 : 0)));
