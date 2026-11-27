#!/usr/bin/env node
/**
 * Packages every Java file under java-content/ (lessons, exercises, snippets) and the outputs the
 * ContentVerifier captured into content/generated/java/, which the web app loads in pieces:
 *
 *   java/index.json                      the report summary and every snippet (small, always loaded)
 *   java/units/lessons/<folder>.json      one lesson folder's units, loaded with that lesson
 *   java/exercises/<id>.json             one exercise, loaded when its workspace opens
 *
 *   node tools/extract-content/extract.mjs           write the bundle
 *   node tools/extract-content/extract.mjs --check   fail if any entry is unverified, stale or
 *                                                    failing, or if the bundle on disk is out of date
 *
 * The code on screen is exactly the code that compiled: a unit's captured output is only used when
 * the sha256 of every source file matches what the verifier recorded. Verifier results come from the
 * full report (npm run verify:java) and from partial reports (node tools/verify-content.mjs <filter>).
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { replaceFile } from '../replace-file.mjs';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const javaRoot = join(repoRoot, 'java-content');
const reportPath = join(javaRoot, 'build', 'verification', 'report.json');
const partsDir = join(javaRoot, 'build', 'verification', 'parts');
const generatedDir = join(repoRoot, 'content', 'generated');
const outDir = join(generatedDir, 'java');
/** The single-file bundle used before phase 3; removed when the chunks are written. */
const legacyPath = join(generatedDir, 'java-content.json');
const checkMode = process.argv.includes('--check');

const EXERCISE_FOLDERS = {
  starter: 'starter',
  solution: 'solution',
  visibleTests: 'test-visible',
  hiddenTests: 'test-hidden',
  designChecks: 'design-checks',
};

function normalize(text) {
  return text.replace(/\r\n?/g, '\n');
}

function sha256(text) {
  return createHash('sha256').update(normalize(text), 'utf8').digest('hex');
}

function listDirs(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => statSync(join(dir, name)).isDirectory())
    .sort();
}

function javaFiles(dir) {
  if (!existsSync(dir)) return [];
  const found = [];
  const walk = (current) => {
    for (const name of readdirSync(current).sort()) {
      const full = join(current, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.java')) {
        found.push({ path: relative(dir, full).split(sep).join('/'), source: normalize(readFileSync(full, 'utf8')) });
      }
    }
  };
  walk(dir);
  return found.sort((a, b) => a.path.localeCompare(b.path));
}

/**
 * The full report plus every partial report. Newer partial runs come first; stale entries are
 * skipped anyway, because each entry is checked against the sha256 of the current sources.
 */
/** Every .json file under a directory, recursively. */
function listJson(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return listJson(path);
    return name.endsWith('.json') ? [path] : [];
  });
}

function loadReports() {
  const full = existsSync(reportPath) ? JSON.parse(readFileSync(reportPath, 'utf8')) : null;
  const parts = existsSync(partsDir)
    ? readdirSync(partsDir)
        .filter((name) => name.endsWith('.json'))
        .map((name) => JSON.parse(readFileSync(join(partsDir, name), 'utf8')))
        .sort((a, b) => (a.generatedAt < b.generatedAt ? 1 : -1))
    : [];
  const all = [...parts, ...(full ? [full] : [])];
  if (all.length === 0) return null;
  const head = full ?? parts[0];
  return {
    generatedAt: head.generatedAt,
    javaVersion: head.javaVersion,
    release: head.release,
    units: all.flatMap((r) => r.units ?? []),
    exercises: all.flatMap((r) => r.exercises ?? []),
    snippets: all.flatMap((r) => r.snippets ?? []),
  };
}

/** True when every file the verifier saw matches the source on disk, and no file was added. */
function isFresh(files, recorded) {
  if (!recorded) return false;
  if (recorded.length !== files.length) return false;
  const byPath = new Map(recorded.map((f) => [f.path, f.sha256]));
  return files.every((f) => byPath.get(f.path) === sha256(f.source));
}

/** The first entry for an id that matches the current sources, or else the first entry at all. */
function pick(entries, id, fresh) {
  const matching = entries.filter((e) => e.id === id);
  return matching.find(fresh) ?? matching[0];
}

function summarizeTests(tests = []) {
  const passed = tests.filter((t) => t.status === 'passed').length;
  return { total: tests.length, passed };
}

function judge(label, entry, fresh, problems) {
  if (!entry) problems.push(`${label}: not verified yet`);
  else if (!fresh) problems.push(`${label}: sources changed since it was verified`);
  else if (!entry.ok) problems.push(`${label}: failed verification (${(entry.problems ?? []).join('; ')})`);
}

/** Problem folders hold parts (folders with an exercise.json) and units (everything else). */
const isPart = (dir) => existsSync(join(dir, 'exercise.json'));

/** Every unit folder: lesson units, then the problem bank's units, with their ids. */
function unitFolders() {
  const found = [];
  for (const root of ['lessons', 'problems']) {
    for (const group of listDirs(join(javaRoot, root))) {
      for (const unit of listDirs(join(javaRoot, root, group))) {
        const dir = join(javaRoot, root, group, unit);
        if (root === 'problems' && isPart(dir)) continue;
        found.push({ id: `${root}/${group}/${unit}`, dir });
      }
    }
  }
  return found;
}

/** Every exercise folder: the exercises, then each problem's parts, as "<problem>-<part>". */
function exerciseFolders() {
  const found = listDirs(join(javaRoot, 'exercises')).map((id) => ({ id, dir: join(javaRoot, 'exercises', id) }));
  for (const problem of listDirs(join(javaRoot, 'problems'))) {
    for (const part of listDirs(join(javaRoot, 'problems', problem))) {
      const dir = join(javaRoot, 'problems', problem, part);
      if (isPart(dir)) found.push({ id: `${problem}-${part}`, dir });
    }
  }
  return found;
}

function buildUnits(report, problems) {
  const units = {};
  for (const { id, dir } of unitFolders()) {
    const files = javaFiles(dir);
    const entry = pick(report?.units ?? [], id, (e) => isFresh(files, e.files));
    const fresh = Boolean(entry) && isFresh(files, entry.files);
    judge(id, entry, fresh, problems);
    units[id] = {
      files,
      mainClass: entry?.mainClass ?? null,
      stdout: fresh ? (entry?.stdout ?? null) : null,
      tests: summarizeTests(fresh ? entry?.tests : []),
    };
  }
  return units;
}

function buildExercises(report, problems) {
  const exercises = {};
  for (const { id, dir } of exerciseFolders()) {
    const metaPath = join(dir, 'exercise.json');
    const meta = existsSync(metaPath) ? JSON.parse(readFileSync(metaPath, 'utf8')) : {};
    const sets = {};
    for (const [key, folder] of Object.entries(EXERCISE_FOLDERS)) sets[key] = javaFiles(join(dir, folder));
    const freshEntry = (e) => Object.entries(EXERCISE_FOLDERS).every(([key, folder]) => isFresh(sets[key], e.files?.[folder] ?? []));
    const entry = pick(report?.exercises ?? [], id, freshEntry);
    const fresh = Boolean(entry) && freshEntry(entry);
    judge(`exercises/${id}`, entry, fresh, problems);
    exercises[id] = {
      meta,
      ...sets,
      solutionMainClass: entry?.solution?.mainClass ?? meta.mainClass ?? null,
      solutionStdout: fresh ? (entry?.solution?.stdout ?? null) : null,
      verified: fresh && Boolean(entry?.ok),
      starterFailures: fresh ? (entry?.starter?.failed ?? null) : null,
      solutionTests: summarizeTests(fresh ? entry?.solution?.tests : []),
    };
  }
  return exercises;
}

function buildSnippets(report, problems) {
  const snippets = {};
  for (const id of listDirs(join(javaRoot, 'snippets'))) {
    const files = javaFiles(join(javaRoot, 'snippets', id));
    const entry = pick(report?.snippets ?? [], id, (e) => isFresh(files, e.files));
    const fresh = Boolean(entry) && isFresh(files, entry.files);
    judge(`snippets/${id}`, entry, fresh, problems);
    snippets[id] = { files, stdout: fresh ? (entry?.stdout ?? null) : null };
  }
  return snippets;
}

function main() {
  const report = loadReports();
  const problems = [];
  if (!report) problems.push(`no verifier report at ${relative(repoRoot, reportPath)}; run "npm run verify:java" first`);

  const units = buildUnits(report, problems);
  const exercises = buildExercises(report, problems);
  const snippets = buildSnippets(report, problems);

  // One file per piece the app loads separately, keyed by its path under content/generated/java.
  const files = new Map();
  const toJson = (value) => `${JSON.stringify(value, null, 2)}\n`;
  files.set(
    'index.json',
    toJson({
      report: report ? { generatedAt: report.generatedAt, javaVersion: report.javaVersion, release: report.release, ok: problems.length === 0 } : null,
      snippets,
    }),
  );
  const unitGroups = new Map();
  for (const [id, unit] of Object.entries(units)) {
    const segments = id.split('/');
    const group = segments.length >= 3 ? `${segments[0]}/${segments[1]}` : 'misc';
    if (!unitGroups.has(group)) unitGroups.set(group, {});
    unitGroups.get(group)[id] = unit;
  }
  for (const [group, groupUnits] of unitGroups) files.set(`units/${group}.json`, toJson({ units: groupUnits }));
  for (const [id, exercise] of Object.entries(exercises)) files.set(`exercises/${id}.json`, toJson({ exercises: { [id]: exercise } }));

  const onDiskFiles = existsSync(outDir) ? listJson(outDir).map((f) => relative(outDir, f).split(sep).join('/')) : [];
  const stale = onDiskFiles.filter((f) => !files.has(f));

  if (checkMode) {
    const withoutTime = (text) => text.replace(/"generatedAt": "[^"]*"/, '');
    for (const [name, json] of files) {
      const path = join(outDir, name);
      const onDisk = existsSync(path) ? normalize(readFileSync(path, 'utf8')) : '';
      if (withoutTime(onDisk) !== withoutTime(json)) problems.push(`content/generated/java/${name} is out of date; run "npm run content"`);
    }
    for (const name of stale) problems.push(`content/generated/java/${name} no longer matches any Java; run "npm run content"`);
    if (existsSync(legacyPath)) problems.push(`${relative(repoRoot, legacyPath)} is the old single-file bundle; run "npm run content" to remove it`);
    if (problems.length > 0) {
      console.error(`Content check failed:\n- ${problems.join('\n- ')}`);
      process.exit(1);
    }
    console.log('Content check passed: the Java bundle matches the verified sources.');
    return;
  }

  for (const [name, json] of files) {
    const path = join(outDir, name);
    if (existsSync(path) && normalize(readFileSync(path, 'utf8')) === json) continue;
    mkdirSync(dirname(path), { recursive: true });
    // Write, then rename, so a test run reading the bundle never sees a half-written file.
    const temp = `${path}.${process.pid}.tmp`;
    writeFileSync(temp, json);
    replaceFile(temp, path);
  }
  // Two writers can run this at once: whichever deletes a stale file second must not fail.
  for (const name of stale) rmSync(join(outDir, name), { force: true });
  rmSync(legacyPath, { force: true });
  const counts = `${Object.keys(units).length} units in ${unitGroups.size} lesson files, ${Object.keys(exercises).length} exercises, ${Object.keys(snippets).length} snippets`;
  console.log(`Wrote content/generated/java/ (${counts}).`);
  if (problems.length > 0) {
    console.warn(`Not yet verified (their captured outputs stay empty until fixed):\n- ${problems.join('\n- ')}`);
  }
}

main();
