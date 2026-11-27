/**
 * Thread timelines, the pure half: the state of every thread, lock and shared variable at each step,
 * the layout, validation and the text description. The content tests run the same code the browser
 * draws with.
 */
import type { ThreadState, ThreadTimelinePreset, TimelineId } from '@content/types';

export const TIMELINES: { id: TimelineId; title: string; summary: string; lessonId: string }[] = [
  {
    id: 'thread-interleaving',
    title: 'Interleaving stepper',
    summary: 'Two threads take turns one small step at a time, and count++ loses an update.',
    lessonId: 'race-conditions',
  },
  {
    id: 'lock-timeline',
    title: 'Lock timeline',
    summary: 'One column per thread: who holds each lock, who is blocked waiting for it, and for how long.',
    lessonId: 'synchronized',
  },
];

const TIMELINE_IDS = new Set<string>(TIMELINES.map((t) => t.id));

export function isTimelineId(id: string): id is TimelineId {
  return TIMELINE_IDS.has(id);
}

export type TimelineRow = {
  states: Record<string, ThreadState>;
  owner: Record<string, string | null>;
  shared: Record<string, string>;
  /** Shared variables written at this step, even with the value they already had (a lost update). */
  written: Set<string>;
  /** Locks taken or released at this step. */
  handedOver: Set<string>;
};

const STATES: ThreadState[] = ['running', 'blocked', 'waiting', 'idle', 'done'];
const STICKY = new Set<ThreadState>(['blocked', 'waiting', 'done']);

/** Every step's full state, each built on the one before. */
export function timelineRows(preset: ThreadTimelinePreset): TimelineRow[] {
  const sticky = new Map<string, ThreadState>();
  const owner: Record<string, string | null> = Object.fromEntries((preset.locks ?? []).map((l) => [l.id, null]));
  const shared: Record<string, string> = Object.fromEntries((preset.shared ?? []).map((s) => [s.id, s.value]));
  return preset.steps.map((step) => {
    const states: Record<string, ThreadState> = {};
    for (const t of preset.threads) {
      const explicit = step.states?.[t.id];
      if (explicit) {
        if (STICKY.has(explicit)) sticky.set(t.id, explicit);
        else sticky.delete(t.id);
        states[t.id] = explicit;
      } else if (step.thread === t.id) {
        sticky.delete(t.id); // a thread that acts is running again
        states[t.id] = 'running';
      } else {
        states[t.id] = sticky.get(t.id) ?? 'idle';
      }
    }
    const handedOver = new Set<string>();
    for (const [lock, who] of Object.entries(step.owner ?? {})) {
      if (owner[lock] !== who) handedOver.add(lock);
      owner[lock] = who;
    }
    const written = new Set(Object.keys(step.shared ?? {}));
    for (const [id, value] of Object.entries(step.shared ?? {})) shared[id] = value;
    return { states, owner: { ...owner }, shared: { ...shared }, written, handedOver };
  });
}

/** Column widths and row height, in pixels. */
export const TL = { pad: 16, stepCol: 40, threadCol: 176, lockCol: 140, sharedCol: 112, noteCol: 132, header: 52, row: 36 } as const;

export type TimelineColumn = { kind: 'thread' | 'lock' | 'shared' | 'note'; id: string; label: string; x: number; w: number };

export function timelineColumns(preset: ThreadTimelinePreset): TimelineColumn[] {
  const columns: TimelineColumn[] = [];
  let x = TL.pad + TL.stepCol;
  const add = (kind: TimelineColumn['kind'], id: string, label: string, w: number) => {
    columns.push({ kind, id, label, x, w });
    x += w;
  };
  for (const t of preset.threads) add('thread', t.id, t.label, TL.threadCol);
  for (const l of preset.locks ?? []) add('lock', l.id, l.label, TL.lockCol);
  for (const s of preset.shared ?? []) add('shared', s.id, s.label, TL.sharedCol);
  if (preset.steps.some((s) => s.note)) add('note', 'note', '', TL.noteCol);
  return columns;
}

export function timelineSize(preset: ThreadTimelinePreset): { w: number; h: number } {
  const columns = timelineColumns(preset);
  const last = columns[columns.length - 1];
  return { w: (last ? last.x + last.w : TL.pad + TL.stepCol) + TL.pad, h: TL.pad * 2 + TL.header + preset.steps.length * TL.row };
}

function sentences(text: string): number {
  return (text.trim().match(/[.?!](?=\s|$)/g) ?? []).length;
}

/** Everything that would make a timeline draw wrongly or tell an impossible story; empty when fine. */
export function checkTimeline(preset: ThreadTimelinePreset): string[] {
  const problems: string[] = [];
  const say = (p: string) => problems.push(p);
  const threads = new Set(preset.threads.map((t) => t.id));
  const locks = new Set((preset.locks ?? []).map((l) => l.id));
  const shared = new Set((preset.shared ?? []).map((s) => s.id));
  if (!preset.title?.trim()) say('the timeline needs a title');
  if (preset.threads.length < 1 || preset.threads.length > 3) say('a timeline has 1 to 3 threads');
  if ((preset.locks ?? []).length > 2) say('a timeline has at most 2 locks');
  if ((preset.shared ?? []).length > 3) say('a timeline has at most 3 shared variables');
  if (preset.steps.length < 3 || preset.steps.length > 14) say(`a timeline has 3 to 14 steps; this one has ${preset.steps.length}`);
  const seen = new Set<string>();
  for (const id of [...threads, ...locks, ...shared]) {
    if (seen.has(id)) say(`the id "${id}" is used twice`);
    seen.add(id);
  }
  if (seen.size !== preset.threads.length + (preset.locks ?? []).length + (preset.shared ?? []).length) say('thread, lock and variable ids must all differ');
  for (const t of preset.threads) if (!t.label.trim() || t.label.length > 18) say(`thread "${t.id}" needs a label of 1 to 18 characters`);
  for (const l of preset.locks ?? []) if (!l.label.trim() || l.label.length > 14) say(`lock "${l.id}" needs a label of 1 to 14 characters`);
  for (const s of preset.shared ?? []) {
    if (!s.label.trim() || s.label.length > 12) say(`variable "${s.id}" needs a label of 1 to 12 characters`);
    if (s.value.length > 10) say(`variable "${s.id}" starts with a value longer than 10 characters`);
  }
  preset.steps.forEach((step, i) => {
    const at = `step ${i + 1}`;
    if (!step.caption?.trim()) say(`${at} needs a caption`);
    else if (sentences(step.caption) > 3) say(`${at}: keep the caption to three sentences`);
    if (step.thread !== undefined && !threads.has(step.thread)) say(`${at} names an unknown thread "${step.thread}"`);
    if (step.action !== undefined && step.thread === undefined) say(`${at} has an action but no thread doing it`);
    if (step.action && step.action.length > 20) say(`${at}: the action is longer than 20 characters`);
    for (const [id, state] of Object.entries(step.states ?? {})) {
      if (!threads.has(id)) say(`${at} sets the state of an unknown thread "${id}"`);
      if (!STATES.includes(state)) say(`${at}: "${state}" is not a thread state`);
    }
    for (const [lock, who] of Object.entries(step.owner ?? {})) {
      if (!locks.has(lock)) say(`${at} names an unknown lock "${lock}"`);
      if (who !== null && !threads.has(who)) say(`${at} gives lock "${lock}" to an unknown thread "${who}"`);
    }
    for (const [id, value] of Object.entries(step.shared ?? {})) {
      if (!shared.has(id)) say(`${at} sets an unknown variable "${id}"`);
      if (value.length > 10) say(`${at}: the value of "${id}" is longer than 10 characters`);
    }
    if (step.note && step.note.length > 18) say(`${at}: the note is longer than 18 characters`);
    const changes = (step.thread ? 1 : 0) + Object.keys(step.states ?? {}).length + Object.keys(step.owner ?? {}).length + Object.keys(step.shared ?? {}).length + (step.note ? 1 : 0);
    if (changes === 0) say(`${at} changes nothing on the timeline`);
  });
  if (problems.length > 0) return [...new Set(problems)];

  // The story must be possible: a lock is released before someone else takes it, and a finished
  // thread neither acts nor holds a lock.
  const held: Record<string, string | null> = Object.fromEntries([...locks].map((l) => [l, null]));
  const rows = timelineRows(preset);
  preset.steps.forEach((step, i) => {
    const at = `step ${i + 1}`;
    for (const [lock, who] of Object.entries(step.owner ?? {})) {
      const before = held[lock];
      if (before && who && before !== who) say(`${at}: lock "${lock}" passes from "${before}" to "${who}" without being released`);
      held[lock] = who;
    }
    const row = rows[i] as TimelineRow;
    for (const [lock, who] of Object.entries(row.owner)) if (who && row.states[who] === 'done') say(`${at}: "${who}" is done but still holds "${lock}"`);
    if (i > 0 && step.thread && (rows[i - 1] as TimelineRow).states[step.thread] === 'done') say(`${at}: "${step.thread}" acts after it is done`);
  });
  const { w } = timelineSize(preset);
  if (w > 880) say(`the timeline is ${w} px wide; keep it within 880 px by using fewer columns`);
  return [...new Set(problems)];
}

/** "Describe this diagram": the columns, then every step as text. */
export function describeTimeline(preset: ThreadTimelinePreset): string[] {
  const label = new Map([...preset.threads, ...(preset.locks ?? []), ...(preset.shared ?? [])].map((x) => [x.id, x.label]));
  const lines = [`Threads: ${preset.threads.map((t) => t.label).join(', ')}.`];
  if (preset.locks?.length) lines.push(`Locks: ${preset.locks.map((l) => l.label).join(', ')}.`);
  if (preset.shared?.length) lines.push(`Shared variables: ${preset.shared.map((s) => `${s.label}, starting at ${s.value}`).join('; ')}.`);
  preset.steps.forEach((s, i) => {
    const who = s.thread ? `${label.get(s.thread) ?? s.thread}: ${s.action ?? 'acts'}. ` : '';
    lines.push(`Step ${i + 1}: ${who}${s.caption}`);
  });
  return lines;
}
