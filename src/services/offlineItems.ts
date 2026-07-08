import AsyncStorage from '@react-native-async-storage/async-storage';

import { addItem, getItems } from '@/services/items';
import type { Item, ItemInput } from '@/types/item';

const CACHE_VERSION = 1;

type OfflineCreate = {
  clientId: string;
  input: ItemInput;
  createdAt: string;
};

function cacheKey(userId: string) {
  return `items_cache_v${CACHE_VERSION}_${userId}`;
}

function queueKey(userId: string) {
  return `items_create_queue_v${CACHE_VERSION}_${userId}`;
}

async function readJson<T>(key: string): Promise<T | null> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

async function writeJson<T>(key: string, value: T) {
  await AsyncStorage.setItem(key, JSON.stringify(value));
}

export async function readItemsCache(userId: string): Promise<Item[]> {
  return (await readJson<Item[]>(cacheKey(userId))) ?? [];
}

export async function writeItemsCache(userId: string, items: Item[]) {
  await writeJson(cacheKey(userId), items);
}

export async function enqueueOfflineCreate(userId: string, clientId: string, input: ItemInput, createdAt: string) {
  const optimistic: Item = {
    id: clientId,
    user_id: userId,
    title: input.title.trim(),
    amount: input.amount,
    status: input.status,
    created_at: createdAt,
  };

  const current = await readItemsCache(userId);
  const next = [optimistic, ...current.filter((i) => i.id !== clientId)];
  await writeItemsCache(userId, next);

  const queue = (await readJson<OfflineCreate[]>(queueKey(userId))) ?? [];
  const updated = [...queue, { clientId, input, createdAt }];
  await writeJson(queueKey(userId), updated);
}

export async function flushOfflineCreates(userId: string) {
  const queue = (await readJson<OfflineCreate[]>(queueKey(userId))) ?? [];
  if (!queue.length) {
    const serverItems = await getItems();
    await writeItemsCache(userId, serverItems);
    return;
  }

  const remaining: OfflineCreate[] = [];
  for (const op of queue) {
    try {
      await addItem(userId, op.input);
    } catch {
      remaining.push(op);
      break;
    }
  }

  if (remaining.length) {
    await writeJson(queueKey(userId), remaining);
  } else {
    await AsyncStorage.removeItem(queueKey(userId));
  }

  const serverItems = await getItems();
  await writeItemsCache(userId, serverItems);
}

