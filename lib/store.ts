import { kv as vercelKV } from "@vercel/kv";

type KVValue = string | string[] | null;

interface KVLike {
  get<T = KVValue>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  del(key: string): Promise<void>;
  lpush(key: string, value: string | string[]): Promise<void>;
  ltrim(key: string, start: number, stop: number): Promise<void>;
  lrange<T = string>(key: string, start: number, stop: number): Promise<T[]>;
  rpush(key: string, value: string | string[]): Promise<void>;
}

class MemoryKV implements KVLike {
  private store = new Map<string, string | string[]>();

  async get<T = KVValue>(key: string): Promise<T | null> {
    return (this.store.get(key) as T) ?? null;
  }

  async set(key: string, value: unknown): Promise<void> {
    this.store.set(key, value as string);
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async lpush(key: string, value: string | string[]): Promise<void> {
    const values = Array.isArray(value) ? value : [value];
    const existing = (this.store.get(key) as string[]) ?? [];
    this.store.set(key, [...values, ...existing]);
  }

  async ltrim(key: string, start: number, stop: number): Promise<void> {
    const entries = (this.store.get(key) as string[]) ?? [];
    const trimmed = entries.slice(start, stop + 1);
    this.store.set(key, trimmed);
  }

  async lrange<T = string>(key: string, start: number, stop: number): Promise<T[]> {
    const entries = (this.store.get(key) as T[]) ?? [];
    return entries.slice(start, stop + 1);
  }

  async rpush(key: string, value: string | string[]): Promise<void> {
    const values = Array.isArray(value) ? value : [value];
    const existing = (this.store.get(key) as string[]) ?? [];
    this.store.set(key, [...existing, ...values]);
  }
}

function hasVercelKV() {
  return Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

let client: KVLike | null = null;

function getClient(): KVLike {
  if (client) return client;
  if (hasVercelKV()) {
    client = vercelKV as unknown as KVLike;
  } else {
    client = new MemoryKV();
  }
  return client;
}

export const kvClient = getClient();
