/**
 * Loads the pieces of the Java bundle on demand. Each lesson folder and each exercise is its own
 * file, so opening a lesson downloads only that lesson's Java.
 */
import { registerJava, type JavaChunk, type JavaDeps } from './java';

const unitChunks = import.meta.glob<JavaChunk>('./generated/java/units/**/*.json', { import: 'default' });
const exerciseChunks = import.meta.glob<JavaChunk>('./generated/java/exercises/*.json', { import: 'default' });

const loading = new Map<string, Promise<void>>();

function loadOnce(key: string, load: (() => Promise<JavaChunk>) | undefined): Promise<void> {
  if (!load) return Promise.resolve();
  let pending = loading.get(key);
  if (!pending) {
    pending = load().then(registerJava);
    loading.set(key, pending);
  }
  return pending;
}

/** Registers every piece in `deps` before the content that needs them is imported. */
export async function loadJava(deps: JavaDeps): Promise<void> {
  await Promise.all([
    ...deps.units.map((group) => {
      const key = `./generated/java/units/${group}.json`;
      return loadOnce(key, unitChunks[key]);
    }),
    ...deps.exercises.map((id) => {
      const key = `./generated/java/exercises/${id}.json`;
      return loadOnce(key, exerciseChunks[key]);
    }),
  ]);
}
