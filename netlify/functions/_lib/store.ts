import { getStore } from "@netlify/blobs";
import type { CommunityStore } from "./types.ts";

const STORE_NAME = "positronic-community";

export function createNetlifyStore(): CommunityStore {
  const store = getStore(STORE_NAME);
  return {
    async getJson<T>(key: string): Promise<T | null> {
      const val = await store.get(key, { type: "json" });
      return (val as T | null) ?? null;
    },
    async setJson<T>(key: string, value: T): Promise<void> {
      await store.setJSON(key, value);
    },
    async deleteKey(key: string): Promise<void> {
      await store.delete(key);
    },
    async listKeys(prefix: string): Promise<string[]> {
      const keys: string[] = [];
      for await (const page of store.list({ prefix, paginate: true })) {
        for (const blob of page.blobs) keys.push(blob.key);
      }
      return keys;
    },
  };
}

export function createMemoryStore(): CommunityStore {
  const map = new Map<string, string>();
  return {
    async getJson<T>(key: string): Promise<T | null> {
      const raw = map.get(key);
      return raw ? (JSON.parse(raw) as T) : null;
    },
    async setJson<T>(key: string, value: T): Promise<void> {
      map.set(key, JSON.stringify(value));
    },
    async deleteKey(key: string): Promise<void> {
      map.delete(key);
    },
    async listKeys(prefix: string): Promise<string[]> {
      return [...map.keys()].filter((k) => k.startsWith(prefix)).sort();
    },
  };
}
