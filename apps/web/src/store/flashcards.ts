import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { isoDate, newCard, review, type CardState } from '@/lib/leitner';
import { hydratedSet } from './hydration';
import { idbStorage } from './idbStorage';

/** Card ids are `${lessonId}:${index}`, so a lesson's cards stay linked to it. */
export function cardId(lessonId: string, index: number): string {
  return `${lessonId}:${index}`;
}

type FlashcardStore = {
  cards: Record<string, CardState>;
  addLessonCards: (lessonId: string, count: number) => number;
  reviewCard: (id: string, knewIt: boolean) => void;
  removeLessonCards: (lessonId: string) => void;
  resetAll: () => void;
};

export function today(): string {
  return isoDate(new Date());
}

export const useFlashcards = create<FlashcardStore>()(
  persist(
    (rawSet, getState, api) => {
      const setState = hydratedSet(api, rawSet);
      return {
        cards: {},
        addLessonCards: (lessonId, count) => {
          const existing = getState().cards;
          const additions: Record<string, CardState> = {};
          for (let i = 0; i < count; i += 1) {
            const id = cardId(lessonId, i);
            if (!existing[id]) additions[id] = newCard(today());
          }
          setState({ cards: { ...existing, ...additions } });
          return Object.keys(additions).length;
        },
        reviewCard: (id, knewIt) =>
          setState((s) => {
            const card = s.cards[id];
            if (!card) return s;
            return { cards: { ...s.cards, [id]: review(card, knewIt, today()) } };
          }),
        removeLessonCards: (lessonId) =>
          setState((s) => ({
            cards: Object.fromEntries(Object.entries(s.cards).filter(([id]) => !id.startsWith(`${lessonId}:`))),
          })),
        resetAll: () => setState({ cards: {} }),
      };
    },
    {
      name: 'flashcards',
      storage: createJSONStorage(() => idbStorage),
      version: 1,
      partialize: (s) => ({ cards: s.cards }),
    },
  ),
);
