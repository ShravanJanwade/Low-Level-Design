import type { PartState } from '@/lib/problemParts';

export const TIER_NAMES = { 1: 'Foundations', 2: 'Core interview problems', 3: 'Hard and senior-level' } as const;

export const PART_STATE_LABEL: Record<PartState, string> = {
  locked: 'Not arrived yet',
  open: 'Open',
  visible: 'Visible tests pass',
  passed: 'All tests pass',
};
