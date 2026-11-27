#!/usr/bin/env node
/**
 * Writes content/generated/content-meta.json: what the app needs about every lesson, exercise and
 * drill before loading it (titles, minutes, flashcards, the Java pieces it uses). The app's main
 * bundle carries only this file; each lesson's body and Java load when the lesson opens.
 *
 * Each module is evaluated through Vite with Java recording on, so the list of Java pieces is exactly
 * what the module asked for, including through modules it imports (a drill that reuses a lesson).
 *
 *   node tools/content-meta.mjs           write the file
 *   node tools/content-meta.mjs --check   fail if the file on disk is out of date
 */
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { replaceFile } from './replace-file.mjs';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const webRoot = join(repoRoot, 'apps', 'web');
const contentDir = join(repoRoot, 'content');
const outPath = join(contentDir, 'generated', 'content-meta.json');
const deckPath = join(contentDir, 'generated', 'flashcards.json');
const checkMode = process.argv.includes('--check');

/** Each kind of content module and the folder under content/ that holds one per item. */
const KINDS = [
  { kind: 'lessons', dir: 'lessons' },
  { kind: 'exercises', dir: 'exercises' },
  { kind: 'drills', dir: 'drills' },
  { kind: 'patterns', dir: 'patterns' },
  { kind: 'problems', dir: 'problems/bank' },
  { kind: 'references', dir: 'cheatsheets' },
];
const contentModule = /[\\/]content[\\/](lessons|exercises|drills|patterns|decisions|problems|cheatsheets|practice)[\\/]/;
const practicePath = join(contentDir, 'generated', 'practice.json');
const searchPath = join(contentDir, 'generated', 'search.json');

const cacheDir = join(repoRoot, 'node_modules', '.vite-content-meta', String(process.pid));

const server = await createServer({
  root: webRoot,
  configFile: join(webRoot, 'vite.config.ts'),
  logLevel: 'error',
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
  // A cache of its own: sharing the dev server's would make a running `npm run dev` re-bundle its
  // dependencies and break the modules already loaded in the browser. One per run, too, because
  // several writers may run this at the same moment.
  cacheDir,
});

const toUrl = (file) => `/@fs/${file.split(sep).join('/')}`;

try {
  await server.ssrLoadModule(toUrl(join(contentDir, 'java-all.ts')));
  const java = await server.ssrLoadModule(toUrl(join(contentDir, 'java.ts')));
  const build = await server.ssrLoadModule(toUrl(join(contentDir, 'meta-build.ts')));
  const graph = server.environments?.ssr?.moduleGraph ?? server.moduleGraph;

  const meta = { lessons: [], exercises: [], drills: [], patterns: [], problems: [], references: [] };
  const lessonItems = [];
  const sequenceDrills = [];
  const searchDocs = [];
  // Several writers work at once, so one module that is still half written must not stop everyone
  // else's metadata. It is skipped with a warning, and --check (CI) fails on it.
  const skipped = [];
  for (const { kind, dir: folder } of KINDS) {
    const dir = join(contentDir, folder);
    const files = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.ts')).sort() : [];
    for (const name of files) {
      // Re-evaluate every content module, so whatever this one imports is recorded for it too.
      for (const mod of graph.idToModuleMap.values()) if (mod.file && contentModule.test(mod.file)) graph.invalidateModule(mod);
      java.startJavaRecording();
      let loaded;
      try {
        loaded = await server.ssrLoadModule(toUrl(join(dir, name)));
      } catch (error) {
        java.stopJavaRecording();
        skipped.push(`content/${folder}/${name}: ${String(error?.message ?? error).split('\n')[0]}`);
        continue;
      }
      const deps = java.stopJavaRecording();
      const item = loaded.default;
      if (!item) {
        skipped.push(`content/${folder}/${name}: no default export yet`);
        continue;
      }
      const file = `./${folder}/${name}`;
      if (kind === 'lessons') {
        meta.lessons.push(build.lessonMeta(item, file, deps));
        lessonItems.push(item);
        searchDocs.push(...build.lessonSearchDocs(item));
      }
      if (kind === 'exercises') {
        meta.exercises.push(build.exerciseMeta(item, file, deps));
        searchDocs.push(...build.exerciseSearchDocs(item));
      }
      if (kind === 'drills') meta.drills.push(build.drillMeta(item, file, deps));
      if (kind === 'patterns') {
        meta.patterns.push(build.patternMeta(item, file, deps));
        searchDocs.push(...build.patternSearchDocs(item));
      }
      if (kind === 'problems') {
        meta.problems.push(build.problemMeta(item, file, deps));
        sequenceDrills.push(build.sequenceDrill(item));
        searchDocs.push(...build.problemSearchDocs(item));
      }
      if (kind === 'references') {
        meta.references.push(build.referenceMeta(item, file, deps));
        searchDocs.push(...build.referenceSearchDocs(item));
      }
    }
  }
  sequenceDrills.sort((a, b) => a.problemId.localeCompare(b.problemId));
  const missing = [...java.missingJava];
  if (missing.length > 0) console.warn(`Java that content refers to but the bundle lacks (run "npm run content" after verifying):\n- ${missing.join('\n- ')}`);
  if (skipped.length > 0) {
    console.warn(`Skipped modules that don't load yet (their metadata is left out until they do):\n- ${skipped.join('\n- ')}`);
    if (checkMode) process.exitCode = 1;
  }

  const outputs = [
    {
      path: outPath,
      json: `${JSON.stringify(meta, null, 2)}\n`,
      summary: `${meta.lessons.length} lessons, ${meta.exercises.length} exercises, ${meta.drills.length} drills, ${meta.patterns.length} patterns, ${meta.problems.length} problems, ${meta.references.length} reference sheets`,
    },
    { path: deckPath, json: `${JSON.stringify(build.flashcardDeck(lessonItems), null, 2)}\n`, summary: `${lessonItems.reduce((n, l) => n + l.flashcards.length, 0)} flashcards` },
    { path: practicePath, json: `${JSON.stringify({ sequences: sequenceDrills }, null, 2)}\n`, summary: `${sequenceDrills.length} sequence drills` },
    // One line per document keeps the file diffable without doubling its size.
    { path: searchPath, json: `[\n${searchDocs.map((d) => JSON.stringify(d)).join(',\n')}\n]\n`, summary: `${searchDocs.length} search documents` },
  ];
  for (const { path, json, summary } of outputs) {
    const rel = relative(repoRoot, path);
    if (checkMode) {
      const onDisk = existsSync(path) ? readFileSync(path, 'utf8').replace(/\r\n/g, '\n') : '';
      if (onDisk !== json) {
        console.error(`Content check failed: ${rel} is out of date; run "npm run content".`);
        process.exitCode = 1;
      } else {
        console.log(`Content check passed: ${rel} matches the content.`);
      }
    } else {
      const temp = `${path}.${process.pid}.tmp`;
      writeFileSync(temp, json);
      replaceFile(temp, path);
      console.log(`Wrote ${rel} (${summary}).`);
    }
  }
} finally {
  await server.close();
  rmSync(cacheDir, { recursive: true, force: true });
}
