import type { SyncQueueItem } from '@op/types';

const queueKey = 'op-sync-queue';

export async function initOfflineDatabase() {
  if (!globalThis.localStorage.getItem(queueKey)) {
    globalThis.localStorage.setItem(queueKey, '[]');
  }
}

export async function enqueueSync(item: SyncQueueItem) {
  const current = await listQueue();
  const next = [...current.filter((queueItem) => queueItem.id !== item.id), item];
  globalThis.localStorage.setItem(queueKey, JSON.stringify(next));
}

export async function listQueue(): Promise<SyncQueueItem[]> {
  const raw = globalThis.localStorage.getItem(queueKey);
  return raw ? JSON.parse(raw) : [];
}

export async function removeQueueItem(id: string) {
  const current = await listQueue();
  globalThis.localStorage.setItem(queueKey, JSON.stringify(current.filter((item) => item.id !== id)));
}
