/**
 * Registers every piece of the Java bundle at once. For tests and the metadata generator only; the
 * app loads pieces on demand through java-chunks.ts.
 */
import { registerJava, type JavaChunk } from './java';

const chunks = import.meta.glob<JavaChunk>(['./generated/java/units/**/*.json', './generated/java/exercises/*.json'], { import: 'default', eager: true });

for (const chunk of Object.values(chunks)) registerJava(chunk);

export {};
