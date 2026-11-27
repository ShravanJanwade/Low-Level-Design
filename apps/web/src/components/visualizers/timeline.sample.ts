import type { ThreadTimelinePreset } from '@content/types';

/**
 * Two small timelines used by the timeline tests and as the reference examples in
 * docs/CONTENT-GUIDE.md. Lessons write their own, matching their own Java.
 */
export const sampleInterleaving: ThreadTimelinePreset = {
  title: 'Two threads, one count++ each',
  threads: [
    { id: 'a', label: 'Thread A' },
    { id: 'b', label: 'Thread B' },
  ],
  shared: [{ id: 'count', label: 'count', value: '5' }],
  steps: [
    { thread: 'a', action: 'read count → 5', caption: 'count++ is three steps. Thread A does the first: it reads count into a register of its own.' },
    { thread: 'b', action: 'read count → 5', caption: 'Before A writes anything, the scheduler switches to B, which reads the same 5.' },
    { thread: 'a', action: '5 + 1 = 6', caption: 'A adds one in its register.' },
    { thread: 'a', action: 'write 6', shared: { count: '6' }, caption: 'A writes 6 back to count.' },
    { thread: 'b', action: '5 + 1 = 6', caption: 'B adds one to the 5 it read earlier, not to the 6 that A wrote.' },
    { thread: 'b', action: 'write 6', shared: { count: '6' }, note: 'lost update', caption: 'B writes 6 over the 6. Two increments ran, and count went up by one.' },
  ],
};

export const sampleLockTimeline: ThreadTimelinePreset = {
  title: 'Two deposits, one lock',
  threads: [
    { id: 'a', label: 'Thread A' },
    { id: 'b', label: 'Thread B' },
  ],
  locks: [{ id: 'account', label: 'account' }],
  shared: [{ id: 'balance', label: 'balance', value: '100' }],
  steps: [
    { thread: 'a', action: 'lock(account)', owner: { account: 'a' }, caption: 'Thread A enters the synchronized method and takes the account lock.' },
    { thread: 'b', action: 'lock(account)', states: { b: 'blocked' }, caption: 'B asks for the same lock and blocks, because A holds it.' },
    { thread: 'a', action: 'balance += 50', shared: { balance: '150' }, caption: 'A deposits while it holds the lock. B is still waiting.' },
    { thread: 'a', action: 'unlock', owner: { account: null }, caption: 'A leaves the method, which releases the lock.' },
    { thread: 'b', action: 'balance += 20', owner: { account: 'b' }, shared: { balance: '170' }, caption: 'B wakes up, takes the lock and adds to the balance A left: 170.' },
    { thread: 'b', action: 'unlock', owner: { account: null }, states: { a: 'done' }, note: 'no update lost', caption: 'B releases the lock. Both deposits count, because they could not overlap.' },
  ],
};
