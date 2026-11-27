import { describe, expect, it } from 'vitest';
import { addDays, dueQueue, intervalFor, isDue, newCard, reachedMasteryInterval, review } from './leitner';

describe('Leitner scheduler', () => {
  const today = '2026-11-20';

  it('starts a new card in box 1, due today', () => {
    const card = newCard(today);
    expect(card.box).toBe(1);
    expect(isDue(card, today)).toBe(true);
  });

  it('moves a known card up one box and spaces the next review', () => {
    const card = review(newCard(today), true, today);
    expect(card.box).toBe(2);
    expect(card.due).toBe('2026-11-22');
    expect(isDue(card, today)).toBe(false);
  });

  it('sends a missed card back to box 1, due tomorrow', () => {
    let card = newCard(today);
    card = review(card, true, today);
    card = review(card, true, '2026-11-22');
    card = review(card, false, '2026-11-26');
    expect(card.box).toBe(1);
    expect(card.due).toBe('2026-11-27');
    expect(card.lapses).toBe(1);
  });

  it('reaches the week-long mastery interval after three good reviews', () => {
    let card = newCard(today);
    card = review(card, true, today); // box 2
    card = review(card, true, card.due); // box 3
    expect(reachedMasteryInterval(card)).toBe(false);
    card = review(card, true, card.due); // box 4: 7 days
    expect(intervalFor(card.box)).toBe(7);
    expect(reachedMasteryInterval(card)).toBe(true);
  });

  it('never goes past the last box', () => {
    let card = newCard(today);
    for (let i = 0; i < 10; i += 1) card = review(card, true, card.due);
    expect(card.box).toBe(6);
    expect(intervalFor(card.box)).toBe(30);
  });

  it('adds days across month boundaries', () => {
    expect(addDays('2026-11-30', 1)).toBe('2026-12-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('queues overdue cards first, then lower boxes', () => {
    const cards = [
      { id: 'a', state: { ...newCard('2026-11-18'), box: 3, due: '2026-11-20' } },
      { id: 'b', state: { ...newCard('2026-11-18'), box: 1, due: '2026-11-19' } },
      { id: 'c', state: { ...newCard('2026-11-18'), box: 1, due: '2026-11-20' } },
      { id: 'd', state: { ...newCard('2026-11-18'), box: 2, due: '2026-11-25' } },
    ];
    expect(dueQueue(cards, today).map((c) => c.id)).toEqual(['b', 'c', 'a']);
  });
});
