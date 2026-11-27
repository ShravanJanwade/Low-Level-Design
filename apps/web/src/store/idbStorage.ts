import { createStore, del, entries, get, set } from 'idb-keyval';
import type { StateStorage } from 'zustand/middleware';

/** One IndexedDB database for everything the app remembers. */
export const db = createStore('blueprint-lld', 'state');

export const idbStorage: StateStorage = {
  getItem: async (name) => (await get<string>(name, db)) ?? null,
  setItem: async (name, value) => {
    await set(name, value, db);
  },
  removeItem: async (name) => {
    await del(name, db);
  },
};

export async function readKey<T>(key: string): Promise<T | undefined> {
  return get<T>(key, db);
}

export async function writeKey<T>(key: string, value: T): Promise<void> {
  await set(key, value, db);
}

export async function deleteKey(key: string): Promise<void> {
  await del(key, db);
}

export async function allEntries(): Promise<[string, unknown][]> {
  const rows = await entries(db);
  return rows.map(([key, value]) => [String(key), value]);
}
