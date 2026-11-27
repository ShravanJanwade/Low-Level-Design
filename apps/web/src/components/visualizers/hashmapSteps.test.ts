import { describe, expect, it } from 'vitest';
import { bucketIndex, buildHashSteps, javaStringHash, type HashOp } from './hashmapSteps';

const ops: HashOp[] = [
  { op: 'put', key: 'C-42', value: 1 },
  { op: 'put', key: 'C-18', value: 1 },
  { op: 'get', key: 'C-42' },
];

const results = (steps: ReturnType<typeof buildHashSteps>) => steps.filter((s) => s.phase === 'result').map((s) => s.result);

describe('HashMap visualizer steps', () => {
  it('computes String.hashCode exactly like Java', () => {
    expect(javaStringHash('hello')).toBe(99162322);
    expect(javaStringHash('C-42')).toBe(2040904);
    expect(javaStringHash('')).toBe(0);
    expect(javaStringHash('polygenelubricants')).toBe(-2147483648);
  });

  it('indexes with the spread hash and the low bits', () => {
    expect(bucketIndex(javaStringHash('C-42'), 8)).toBe(7);
    expect(bucketIndex(javaStringHash('C-42'), 16)).toBe(7);
  });

  it('finds an equal key when equals and hashCode are both overridden', () => {
    expect(results(buildHashSteps(ops, 'correct'))).toEqual(['added a new entry', 'added a new entry', 'returned 1']);
  });

  it('loses the key when hashCode is missing', () => {
    const steps = buildHashSteps(ops, 'noHashCode');
    expect(results(steps)).toEqual(['added a new entry', 'added a new entry', 'returned null']);
    const stored = steps.find((s) => s.opIndex === 0 && s.phase === 'result')?.bucket;
    const probe = steps.find((s) => s.opIndex === 2 && s.phase === 'result')?.bucket;
    expect(probe).not.toBe(stored);
    expect(steps[steps.length - 1]?.caption).toContain('different bucket');
  });

  it('explains a lucky shared bucket without blaming the wrong cause', () => {
    const lucky = buildHashSteps(
      [
        { op: 'put', key: 'C-42', value: 1 },
        { op: 'put', key: 'X', value: 1 },
        { op: 'put', key: 'Y', value: 1 },
        { op: 'put', key: 'Z', value: 1 },
        { op: 'put', key: 'W', value: 1 },
        { op: 'put', key: 'V', value: 1 },
        { op: 'put', key: 'U', value: 1 },
        { op: 'put', key: 'T', value: 1 },
        { op: 'get', key: 'C-42' },
      ],
      'noHashCode',
      2,
    );
    const last = lucky[lucky.length - 1];
    expect(last?.result).toBe('returned null');
    expect(last?.caption).toMatch(/different bucket|share bucket/);
  });

  it('compares references when equals is missing, even in the right bucket', () => {
    const steps = buildHashSteps(ops, 'noEquals');
    expect(results(steps)).toEqual(['added a new entry', 'added a new entry', 'returned null']);
    expect(steps.some((s) => s.compareResult === 'notEqual')).toBe(true);
  });

  it('stays correct but piles every key into one bucket with a constant hash', () => {
    const steps = buildHashSteps(ops, 'constantHashCode');
    expect(results(steps)).toEqual(['added a new entry', 'added a new entry', 'returned 1']);
    const last = steps[steps.length - 1];
    expect(last?.buckets.filter((chain) => chain.length > 0)).toHaveLength(1);
  });

  it('replaces the value for an equal key instead of adding a duplicate', () => {
    const steps = buildHashSteps(
      [
        { op: 'put', key: 'C-42', value: 1 },
        { op: 'put', key: 'C-42', value: 2 },
      ],
      'correct',
    );
    const last = steps[steps.length - 1];
    expect(last?.result).toBe('replaced the value with 2');
    expect(last?.buckets.flat()).toHaveLength(1);
  });
});
