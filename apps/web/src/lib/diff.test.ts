import { describe, expect, it } from 'vitest';
import { compareSnapshots, filesTouched, lineStats } from './diff';

const file = (path: string, source: string) => ({ path, source });

describe('change impact', () => {
  it('counts the lines a change added and removed', () => {
    expect(lineStats('a\nb\nc\n', 'a\nB\nc\nd\n')).toEqual({ added: 2, removed: 1 });
    expect(lineStats('', 'x\ny\n')).toEqual({ added: 2, removed: 0 });
    expect(lineStats('same\n', 'same\n')).toEqual({ added: 0, removed: 0 });
  });

  it('ignores Windows line endings', () => {
    expect(lineStats('a\r\nb\r\n', 'a\nb\n')).toEqual({ added: 0, removed: 0 });
  });

  it('treats added files separately from edited and deleted ones', () => {
    const before = [file('A.java', 'class A {}'), file('B.java', 'class B {}'), file('C.java', 'class C {}')];
    const after = [file('A.java', 'class A { int x; }'), file('C.java', 'class C {}'), file('D.java', 'class D {}')];
    expect(compareSnapshots(before, after).map((c) => [c.path, c.status])).toEqual([
      ['A.java', 'modified'],
      ['B.java', 'removed'],
      ['C.java', 'unchanged'],
      ['D.java', 'added'],
    ]);
    expect(filesTouched(before, after)).toEqual({ edited: ['A.java', 'B.java'], added: ['D.java'] });
  });
});
