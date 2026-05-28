import NetInfo from '@react-native-community/netinfo';
import { api } from '@/api/client';
import { listQueue, removeQueueItem } from './db';

const endpointByEntity = {
  customer: '/customers',
  order: '/orders',
  visit: '/visits',
  map_pin: '/map/pins',
} as const;

export async function syncPendingQueue() {
  const state = await NetInfo.fetch();
  if (!state.isConnected) return { synced: 0, offline: true };
  const queue = await listQueue();
  let synced = 0;
  for (const item of queue) {
    const endpoint = endpointByEntity[item.entity];
    await api(endpoint, {
      method: item.action === 'create' ? 'POST' : item.action === 'update' ? 'PATCH' : 'DELETE',
      body: JSON.stringify(item.payload),
    });
    await removeQueueItem(item.id);
    synced += 1;
  }
  return { synced, offline: false };
}
