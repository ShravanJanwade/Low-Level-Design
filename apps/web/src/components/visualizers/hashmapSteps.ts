/**
 * Step logic for the HashMap bucket visualizer. It follows what java.util.HashMap really does:
 * hash the key, spread the bits, pick a bucket with the low bits, then walk the bucket comparing
 * the stored hash first and calling equals only when the hashes match.
 */

export type KeyBehavior = 'correct' | 'noHashCode' | 'noEquals' | 'constantHashCode';

export type HashOp = { op: 'put'; key: string; value: number } | { op: 'get'; key: string };

export type HashEntry = { objectId: number; key: string; value: number; hash: number };

export type HashPhase = 'hash' | 'index' | 'compare' | 'result';

export type CompareResult = 'match' | 'hashDiffers' | 'notEqual';

export type HashStep = {
  opIndex: number;
  op: HashOp;
  phase: HashPhase;
  objectId: number;
  hash: number;
  bucket: number;
  buckets: HashEntry[][];
  compareIndex: number | null;
  compareResult: CompareResult | null;
  result: string | null;
  outcome: 'good' | 'bad' | null;
  caption: string;
};

/** java.lang.String.hashCode: s[0]*31^(n-1) + ... + s[n-1], in 32-bit int arithmetic. */
export function javaStringHash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i += 1) h = (Math.imul(31, h) + text.charCodeAt(i)) | 0;
  return h;
}

/** HashMap.hash(): mixes the high bits into the low bits before indexing. */
export function spread(h: number): number {
  return (h ^ (h >>> 16)) | 0;
}

export function bucketIndex(hash: number, bucketCount: number): number {
  return spread(hash) & (bucketCount - 1);
}

/** A stand-in for Object.hashCode(): different for every object, and different on every run. */
export function identityHash(objectId: number): number {
  return (Math.imul(objectId * 7919 + 104729, 0x9e3779b1) >>> 1) & 0x7fffffff;
}

function hashFor(behavior: KeyBehavior, key: string, objectId: number): number {
  if (behavior === 'noHashCode') return identityHash(objectId);
  if (behavior === 'constantHashCode') return 42;
  return javaStringHash(key);
}

function keysEqual(behavior: KeyBehavior, stored: HashEntry, objectId: number, key: string): boolean {
  if (stored.objectId === objectId) return true;
  return behavior === 'noEquals' ? false : stored.key === key;
}

function hashCaption(behavior: KeyBehavior, key: string, hash: number): string {
  switch (behavior) {
    case 'noHashCode':
      return `CustomerId doesn't override hashCode, so this new object gets an identity hash: ${hash}. Another object with the text "${key}" would get a different number.`;
    case 'constantHashCode':
      return `hashCode() returns 42 for every id. That is legal, because equal ids still get equal hashes, but every key now lands in the same bucket.`;
    default:
      return `hashCode() returns ${hash}, computed from the text "${key}". Any CustomerId with that text gets the same number.`;
  }
}

function compareCaption(result: CompareResult, behavior: KeyBehavior, stored: HashEntry, key: string): string {
  if (result === 'hashDiffers') return `The entry for "${stored.key}" has a different hash, so HashMap skips it without calling equals.`;
  if (result === 'match') return `Same hash, and equals returns true: this is the same key.`;
  if (behavior === 'noEquals') {
    return `Same hash, so HashMap calls equals. CustomerId doesn't override equals, so it compares references: two different objects, so false.`;
  }
  return `Same hash, so HashMap calls equals: "${stored.key}" isn't "${key}", so false.`;
}

export function buildHashSteps(ops: HashOp[], behavior: KeyBehavior, bucketCount = 8): HashStep[] {
  const buckets: HashEntry[][] = Array.from({ length: bucketCount }, () => []);
  const snapshot = () => buckets.map((chain) => chain.map((e) => ({ ...e })));
  const steps: HashStep[] = [];
  const bits = Math.log2(bucketCount);

  ops.forEach((op, opIndex) => {
    const objectId = opIndex + 1;
    const hash = hashFor(behavior, op.key, objectId);
    const bucket = bucketIndex(hash, bucketCount);
    const base = { opIndex, op, objectId, hash, bucket, compareIndex: null, compareResult: null, result: null, outcome: null };
    steps.push({ ...base, phase: 'hash', buckets: snapshot(), caption: hashCaption(behavior, op.key, hash) });
    steps.push({
      ...base,
      phase: 'index',
      buckets: snapshot(),
      caption: `HashMap spreads the hash, h ^ (h >>> 16), and keeps the lowest ${bits} bits: bucket ${bucket}.`,
    });

    const chain = buckets[bucket] as HashEntry[];
    let found = -1;
    for (let i = 0; i < chain.length; i += 1) {
      const stored = chain[i] as HashEntry;
      const sameHash = stored.hash === hash;
      const equal = sameHash && keysEqual(behavior, stored, objectId, op.key);
      const compareResult: CompareResult = !sameHash ? 'hashDiffers' : equal ? 'match' : 'notEqual';
      steps.push({ ...base, phase: 'compare', buckets: snapshot(), compareIndex: i, compareResult, caption: compareCaption(compareResult, behavior, stored, op.key) });
      if (equal) {
        found = i;
        break;
      }
    }

    const sameTextElsewhere = buckets.some((c) => c.some((e) => e.key === op.key));
    const sameTextHere = chain.some((e) => e.key === op.key);
    let result: string;
    let outcome: 'good' | 'bad';
    let caption: string;
    if (op.op === 'put') {
      if (found >= 0) {
        (chain[found] as HashEntry).value = op.value;
        result = `replaced the value with ${op.value}`;
        outcome = 'good';
        caption = `An equal key is already stored, so put replaces its value with ${op.value}. One customer, one entry.`;
      } else {
        chain.push({ objectId, key: op.key, value: op.value, hash });
        result = 'added a new entry';
        outcome = sameTextElsewhere ? 'bad' : 'good';
        caption = sameTextElsewhere
          ? `No equal key was found, so put adds a second entry for "${op.key}". The same customer now has two entries.`
          : `No equal key in bucket ${bucket}, so put adds the entry there.`;
      }
    } else if (found >= 0) {
      result = `returned ${(chain[found] as HashEntry).value}`;
      outcome = 'good';
      caption = `get returns ${(chain[found] as HashEntry).value}.`;
    } else {
      result = 'returned null';
      outcome = sameTextElsewhere ? 'bad' : 'good';
      caption = !sameTextElsewhere
        ? 'No entry for that key, so get returns null.'
        : behavior === 'noHashCode'
          ? sameTextHere
            ? `The stored "${op.key}" happens to share bucket ${bucket}, but its hash is different, so HashMap skips it without calling equals and returns null.`
            : `The stored "${op.key}" sits in a different bucket, so get never even looks at it and returns null.`
          : `equals never matched, so get returns null even though "${op.key}" is right there.`;
    }
    steps.push({ ...base, phase: 'result', buckets: snapshot(), result, outcome, caption });
  });
  return steps;
}
