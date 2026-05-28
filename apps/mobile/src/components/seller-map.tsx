import * as Location from 'expo-location';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import { MapPinSheet } from './map-pin-sheet';
import { StatusPill } from './visual';

const pins = [
  { id: '1', title: 'Padaria Centro', latitude: -31.765, longitude: -52.337 },
  { id: '2', title: 'Lead Avenida', latitude: -31.745, longitude: -52.317 },
];

export function SellerMap() {
  const [region, setRegion] = useState({
    latitude: -31.765,
    longitude: -52.337,
    latitudeDelta: 0.2,
    longitudeDelta: 0.2,
  });

  useEffect(() => {
    Location.requestForegroundPermissionsAsync().then(async (permission) => {
      if (permission.status !== 'granted') return;
      const current = await Location.getCurrentPositionAsync({});
      setRegion((value) => ({
        ...value,
        latitude: current.coords.latitude,
        longitude: current.coords.longitude,
      }));
    });
  }, []);

  return (
    <View className="flex-1 bg-dough">
      <MapView provider={PROVIDER_GOOGLE} className="flex-1" region={region} onRegionChangeComplete={setRegion}>
        {pins.map((pin) => (
          <Marker key={pin.id} coordinate={{ latitude: pin.latitude, longitude: pin.longitude }} title={pin.title} />
        ))}
      </MapView>
      <View className="absolute left-5 right-5 top-14 rounded-[28px] border border-ink/10 bg-surface p-4">
        <View className="flex-row items-start justify-between gap-3">
          <View className="flex-1">
            <Text className="text-xs font-black uppercase tracking-[2px] text-oven">Mapa comercial</Text>
            <Text className="mt-1 text-2xl font-black text-ink">Clientes proximos</Text>
          </View>
          <StatusPill label="Ao vivo" tone="green" />
        </View>
      </View>
      <MapPinSheet />
    </View>
  );
}
