/**
 * Spaced repetition with a Leitner box system. A card starts in box 1. Knowing it moves it up one
 * box, which spaces the next review further out; missing it sends it back to box 1.
 */

/** Days until the next review for boxes 1 to 6. */
export const BOX_INTERVALS = [1, 2, 4, 7, 15, 30] as const;

export const MAX_BOX = BOX_INTERVALS.length;

/** Mastery needs every card of a lesson at an interval of a week or more. */
export const MASTERY_INTERVAL_DAYS = 7;

export type CardState = {
  box: number; // 1..MAX_BOX
  due: string; // ISO date, YYYY-MM-DD, in the learner's local time
  addedOn: string;
  lastReviewed: string | null;
  reviews: number;
  lapses: number;
};

/** Formats a Date as a local YYYY-MM-DD string. */
export function isoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Adds whole days to a YYYY-MM-DD date. */
export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

export function intervalFor(box: number): number {
  const index = Math.min(Math.max(box, 1), MAX_BOX) - 1;
  return BOX_INTERVALS[index] as number;
}

export function newCard(today: string): CardState {
  return { box: 1, due: today, addedOn: today, lastReviewed: null, reviews: 0, lapses: 0 };
}

/** Applies one review. `knewIt` is the learner's own judgement after seeing the answer. */
export function review(card: CardState, knewIt: boolean, today: string): CardState {
  if (knewIt) {
    const box = Math.min(card.box + 1, MAX_BOX);
    return { ...card, box, due: addDays(today, intervalFor(box)), lastReviewed: today, reviews: card.reviews + 1 };
  }
  return {
    ...card,
    box: 1,
    due: addDays(today, intervalFor(1)),
    lastReviewed: today,
    reviews: card.reviews + 1,
    lapses: card.lapses + 1,
  };
}

export function isDue(card: CardState, today: string): boolean {
  return card.due <= today;
}

/** True once the card's current review interval is a week or more. */
export function reachedMasteryInterval(card: CardState): boolean {
  return intervalFor(card.box) >= MASTERY_INTERVAL_DAYS;
}

/** Cards due today or earlier, oldest due date first, then lowest box first. */
export function dueQueue<T extends { id: string; state: CardState }>(cards: T[], today: string): T[] {
  return cards
    .filter((c) => isDue(c.state, today))
    .sort((a, b) => (a.state.due === b.state.due ? a.state.box - b.state.box : a.state.due < b.state.due ? -1 : 1));
}
