import * as Location from 'expo-location';
import { Text, TouchableOpacity } from 'react-native';

export function LocationButton({ onLocation }: { onLocation: (location: { latitude: number; longitude: number }) => void }) {
  return (
    <TouchableOpacity
      className="mt-4 rounded-2xl border border-oven bg-oven px-4 py-3"
      onPress={async () => {
        const permission = await Location.requestForegroundPermissionsAsync();
        if (permission.status !== 'granted') return;
        const current = await Location.getCurrentPositionAsync({});
        onLocation({ latitude: current.coords.latitude, longitude: current.coords.longitude });
      }}
    >
      <Text className="text-center font-black text-white">Usar minha localizacao atual</Text>
    </TouchableOpacity>
  );
}
