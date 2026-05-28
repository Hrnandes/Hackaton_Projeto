import { useState } from 'react';
import { Text, TouchableOpacity } from 'react-native';
import { syncPendingQueue } from '@/offline/sync';

export function SyncStatus() {
  const [label, setLabel] = useState('Sync');
  return (
    <TouchableOpacity
      className="rounded-2xl bg-ink px-4 py-3"
      onPress={async () => {
        const result = await syncPendingQueue();
        setLabel(result.offline ? 'Offline' : `${result.synced} sync`);
      }}
    >
      <Text className="font-black text-dough">{label}</Text>
    </TouchableOpacity>
  );
}
