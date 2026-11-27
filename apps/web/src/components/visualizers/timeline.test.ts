import { describe, expect, it } from 'vitest';
import type { ThreadTimelinePreset } from '@content/types';
import { checkTimeline, describeTimeline, timelineColumns, timelineRows, timelineSize } from './timeline';
import { sampleInterleaving, sampleLockTimeline } from './timeline.sample';

const clone = (preset: ThreadTimelinePreset): ThreadTimelinePreset => structuredClone(preset);

describe('thread timelines', () => {
  it('accept both samples', () => {
    expect(checkTimeline(sampleInterleaving)).toEqual([]);
    expect(checkTimeline(sampleLockTimeline)).toEqual([]);
  });

  it('keep blocked and done states until they change, and run the acting thread', () => {
    const rows = timelineRows(sampleLockTimeline);
    expect(rows[1]?.states).toEqual({ a: 'idle', b: 'blocked' });
    expect(rows[2]?.states).toEqual({ a: 'running', b: 'blocked' });
    expect(rows[4]?.states).toEqual({ a: 'idle', b: 'running' });
    expect(rows[5]?.states).toEqual({ a: 'done', b: 'running' });
  });

  it('track lock owners and shared values, marking every write, even of the same value', () => {
    const rows = timelineRows(sampleInterleaving);
    expect(rows[3]?.shared.count).toBe('6');
    expect(rows[5]?.written.has('count')).toBe(true);
    expect(rows[4]?.written.size).toBe(0);
    const locks = timelineRows(sampleLockTimeline);
    expect(locks[0]?.owner.account).toBe('a');
    expect(locks[0]?.handedOver.has('account')).toBe(true);
    expect(locks[2]?.handedOver.size).toBe(0);
    expect(locks[3]?.owner.account).toBeNull();
  });

  it('lay out one column per thread, lock and variable, plus a note column when needed', () => {
    expect(timelineColumns(sampleLockTimeline).map((c) => c.kind)).toEqual(['thread', 'thread', 'lock', 'shared', 'note']);
    const { w, h } = timelineSize(sampleInterleaving);
    expect(w).toBeLessThanOrEqual(880);
    expect(h).toBe(16 * 2 + 52 + 6 * 36);
  });

  it('describe the columns and every step', () => {
    const lines = describeTimeline(sampleLockTimeline);
    expect(lines[0]).toBe('Threads: Thread A, Thread B.');
    expect(lines).toContain('Shared variables: balance, starting at 100.');
    expect(lines.filter((l) => l.startsWith('Step '))).toHaveLength(6);
  });

  describe('report problems', () => {
    it('when a lock passes between threads without being released', () => {
      const t = clone(sampleLockTimeline);
      t.steps[1] = { thread: 'b', action: 'lock(account)', owner: { account: 'b' }, caption: 'B takes the lock it never got.' };
      expect(checkTimeline(t)).toContain('step 2: lock "account" passes from "a" to "b" without being released');
    });

    it('when a finished thread acts or holds a lock', () => {
      const t = clone(sampleLockTimeline);
      t.steps[0] = { ...(t.steps[0] as ThreadTimelinePreset['steps'][number]), states: { a: 'done' } };
      const problems = checkTimeline(t);
      expect(problems.some((p) => p.includes('"a" is done but still holds "account"'))).toBe(true);
      expect(problems.some((p) => p.includes('"a" acts after it is done'))).toBe(true);
    });

    it('with unknown ids, long text or a step that changes nothing', () => {
      const t = clone(sampleInterleaving);
      t.steps.push({ thread: 'c', action: 'a very long action label here', caption: 'Too long.' });
      t.steps.push({ caption: 'Nothing happens.' });
      const problems = checkTimeline(t);
      expect(problems).toContain('step 7 names an unknown thread "c"');
      expect(problems).toContain('step 7: the action is longer than 20 characters');
      expect(problems).toContain('step 8 changes nothing on the timeline');
    });

    it('when the timeline is too wide', () => {
      const t = clone(sampleLockTimeline);
      t.threads.push({ id: 'c', label: 'Thread C' });
      t.locks?.push({ id: 'second', label: 'second' });
      t.shared?.push({ id: 'x', label: 'x', value: '0' }, { id: 'y', label: 'y', value: '0' });
      expect(checkTimeline(t).some((p) => p.startsWith('the timeline is'))).toBe(true);
    });
  });
});
