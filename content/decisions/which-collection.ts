import type { DecisionNode } from '../types';

/** The "Which collection?" flowchart (at most 3 levels and 8 leaves, short labels). Lesson 1.10 uses it, and so does the collections cheat sheet. */
export const whichCollectionTree: DecisionNode = {
  id: 'root',
  question: 'What does your code ask most?',
  options: [
    {
      label: 'Find by key',
      next: {
        id: 'map-q',
        question: 'Do the keys need an order?',
        options: [
          {
            label: 'No order',
            next: {
              id: 'hashmap',
              recommendation: 'HashMap',
              reason: 'get, put and remove are O(1) on average. The keys need good equals and hashCode, and the iteration order is not guaranteed.',
            },
          },
          {
            label: 'Sorted',
            next: {
              id: 'treemap',
              recommendation: 'TreeMap',
              reason: 'Keeps keys sorted. get and put are O(log n), and firstKey, floorKey and headMap answer range questions directly.',
            },
          },
          {
            label: 'Insertion order',
            next: {
              id: 'linkedhashmap',
              recommendation: 'LinkedHashMap',
              reason: 'HashMap speed plus a predictable order: the order keys were inserted, or the order they were last used.',
            },
          },
        ],
      },
    },
    {
      label: 'Is it here?',
      next: {
        id: 'hashset',
        recommendation: 'HashSet',
        reason: 'contains, add and remove are O(1) on average, and duplicates are dropped. Use a TreeSet if you also need the items sorted.',
      },
    },
    {
      label: 'By position',
      next: {
        id: 'arraylist',
        recommendation: 'ArrayList',
        reason: 'get(i) is O(1) and adding at the end is amortized O(1). Inserting or removing in the middle is O(n), and so is contains.',
      },
    },
    {
      label: 'What comes next?',
      next: {
        id: 'queue-q',
        question: 'Which item should come next?',
        options: [
          {
            label: 'Oldest first',
            next: {
              id: 'deque-queue',
              recommendation: 'ArrayDeque (queue)',
              reason: 'offer adds at the tail and poll takes from the head, both O(1). Faster than LinkedList for the same job.',
            },
          },
          {
            label: 'Newest first',
            next: {
              id: 'deque-stack',
              recommendation: 'ArrayDeque (stack)',
              reason: 'push and pop both work at the head in O(1). Prefer it to the old Stack class.',
            },
          },
          {
            label: 'Most urgent',
            next: {
              id: 'priorityqueue',
              recommendation: 'PriorityQueue',
              reason: 'offer and poll are O(log n) and peek is O(1). A Comparator defines most urgent; iterating it is not in priority order.',
            },
          },
        ],
      },
    },
  ],
};
