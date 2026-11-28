#!/usr/bin/env node
// Turns what failed in the Java job into GitHub annotations: failed runner tests (JUnit XML reports)
// and failed java-content items (the verification report). Annotations show on the run's summary
// page and through the API to anyone who can see the repository, signed in or not, unlike the
// job's log. CI runs this only when the job has failed. Usage: node tools/ci-annotate.mjs
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const MAX_ANNOTATIONS = 20; // GitHub keeps 10 errors per step and 50 per job
const MAX_MESSAGE = 1200;

// Workflow commands need %, CR and LF escaped in the message, and also : and , in properties.
const escapeData = (text) => text.replace(/%/g, '%25').replace(/\r/g, '%0D').replace(/\n/g, '%0A');
const escapeProperty = (text) => escapeData(text).replace(/:/g, '%3A').replace(/,/g, '%2C');
const clip = (text) => (text.length > MAX_MESSAGE ? `${text.slice(0, MAX_MESSAGE)}…` : text);

const problems = [];

// 1. JUnit XML reports from Gradle's test tasks.
function* xmlReports(dir) {
  if (!existsSync(dir)) return;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* xmlReports(path);
    else if (entry.name.startsWith('TEST-') && entry.name.endsWith('.xml')) yield path;
  }
}
const decode = (text) =>
  text
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&amp;/g, '&');
const attribute = (tag, name) => decode(tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '');

for (const base of ['apps/runner/build/test-results', 'java-content/build/test-results']) {
  for (const file of xmlReports(join(root, base))) {
    const xml = readFileSync(file, 'utf8');
    // A passing test is usually self-closing (<testcase .../>); attribute values may hold ">".
    for (const match of xml.matchAll(/<testcase\b((?:[^>"]|"[^"]*")*?)(?:\/>|>([\s\S]*?)<\/testcase>)/g)) {
      if (match[2] === undefined) continue;
      const failure = match[2].match(/<(failure|error)\b([^>]*)>([\s\S]*?)<\/\1>|<(failure|error)\b([^>]*)\/>/);
      if (!failure) continue;
      const tag = failure[2] ?? failure[5] ?? '';
      const body = decode(failure[3] ?? '').trim();
      const message = attribute(tag, 'message') || body.split('\n')[0] || 'failed';
      const where = body.split('\n').find((line) => /^\s*at dev\.blueprintlld\./.test(line))?.trim();
      problems.push({
        title: `Test ${attribute(match[1], 'classname').replace(/^dev\.blueprintlld\./, '')} > ${attribute(match[1], 'name')}`,
        message: clip([message, where].filter(Boolean).join('\n')),
      });
    }
  }
}

// 2. The java-content verification report.
const reportPath = join(root, 'java-content/build/verification/report.json');
if (existsSync(reportPath)) {
  const report = JSON.parse(readFileSync(reportPath, 'utf8'));
  for (const kind of ['units', 'exercises', 'snippets']) {
    for (const item of report[kind] ?? []) {
      if (item.ok !== false) continue;
      problems.push({
        title: `Content ${kind.replace(/s$/, '')} ${item.id}`,
        message: clip((item.problems ?? []).join('\n') || 'failed verification'),
      });
    }
  }
}

for (const problem of problems.slice(0, MAX_ANNOTATIONS)) {
  console.log(`::error title=${escapeProperty(problem.title)}::${escapeData(problem.message)}`);
}
const shown = Math.min(problems.length, MAX_ANNOTATIONS);
console.log(
  problems.length
    ? `${problems.length} failure(s) found; ${shown} shown as annotations.`
    : `No failed tests or content items found under ${relative(process.cwd(), root) || '.'}; the log has the error.`,
);
if (problems.length) {
  console.log(`::notice title=Java job failures::${escapeData(problems.map((p) => p.title).join('\n'))}`);
}
