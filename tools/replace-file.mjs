import { renameSync } from 'node:fs';

/**
 * Renames a finished temp file over its target. Windows refuses, for a moment, to rename over a file
 * another process has open (another writer's `npm run content`, an editor, Vite's watcher), so this
 * retries briefly before giving up.
 */
export function replaceFile(temp, path) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      renameSync(temp, path);
      return;
    } catch (error) {
      if (attempt >= 20 || !['EPERM', 'EBUSY', 'EACCES'].includes(error.code)) throw error;
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
    }
  }
}
