import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { initOfflineDatabase } from '@/offline/db';
import '../global.css';

const queryClient = new QueryClient();

export default function RootLayout() {
  useEffect(() => {
    initOfflineDatabase();
  }, []);
  return (
    <QueryClientProvider client={queryClient}>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false }} />
    </QueryClientProvider>
  );
}
