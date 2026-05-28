import type { HeatmapPoint } from '@op/types';

export type MapsConfig = {
  apiKey?: string | undefined;
  mock?: boolean;
};

export type GeocodeResult = {
  latitude: number;
  longitude: number;
  formattedAddress: string;
  placeId?: string;
};

export type RoutePoint = {
  latitude: number;
  longitude: number;
};

export class GoogleMapsService {
  constructor(private readonly config: MapsConfig) {}

  async geocode(address: string): Promise<GeocodeResult> {
    if (this.config.mock || !this.config.apiKey) {
      return {
        latitude: -31.7427,
        longitude: -52.3444,
        formattedAddress: address || 'Endereco mockado - Pelotas/RS',
        placeId: 'mock-place-id',
      };
    }

    const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
    url.searchParams.set('address', address);
    url.searchParams.set('key', this.config.apiKey);
    url.searchParams.set('language', 'pt-BR');
    url.searchParams.set('region', 'br');
    const response = await fetch(url);
    const payload = await response.json();
    if (!response.ok || payload.status !== 'OK') {
      throw new Error(`Geocoding falhou: ${payload.status ?? response.status}`);
    }
    const first = payload.results[0];
    return {
      latitude: first.geometry.location.lat,
      longitude: first.geometry.location.lng,
      formattedAddress: first.formatted_address,
      placeId: first.place_id,
    };
  }

  async reverseGeocode(latitude: number, longitude: number): Promise<GeocodeResult> {
    if (this.config.mock || !this.config.apiKey) {
      return {
        latitude,
        longitude,
        formattedAddress: `Coordenadas ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
        placeId: 'mock-reverse-place-id',
      };
    }

    const url = new URL('https://maps.googleapis.com/maps/api/geocode/json');
    url.searchParams.set('latlng', `${latitude},${longitude}`);
    url.searchParams.set('key', this.config.apiKey);
    url.searchParams.set('language', 'pt-BR');
    const response = await fetch(url);
    const payload = await response.json();
    if (!response.ok || payload.status !== 'OK') {
      throw new Error(`Reverse geocoding falhou: ${payload.status ?? response.status}`);
    }
    const first = payload.results[0];
    return {
      latitude,
      longitude,
      formattedAddress: first.formatted_address,
      placeId: first.place_id,
    };
  }
}

export function calculateHeatmapWeight(input: {
  totalPurchased: number;
  orderCount: number;
  visitCount: number;
  lastPurchaseAt?: Date | string | null;
}) {
  const recencyDays = input.lastPurchaseAt
    ? Math.max(1, (Date.now() - new Date(input.lastPurchaseAt).getTime()) / 86_400_000)
    : 120;
  const recencyScore = Math.max(0, 30 - recencyDays) / 30;
  return Number(
    (
      Math.log10(input.totalPurchased + 10) * 2 +
      input.orderCount * 1.8 +
      input.visitCount * 0.8 +
      recencyScore * 5
    ).toFixed(2),
  );
}

export function toDeckHeatmapData(points: HeatmapPoint[]) {
  return points.map((point) => ({
    position: [point.longitude, point.latitude],
    weight: point.weight,
  }));
}

export function distanceInKm(a: RoutePoint, b: RoutePoint) {
  const earthRadius = 6371;
  const dLat = degreesToRadians(b.latitude - a.latitude);
  const dLon = degreesToRadians(b.longitude - a.longitude);
  const lat1 = degreesToRadians(a.latitude);
  const lat2 = degreesToRadians(b.latitude);
  const haversine =
    Math.sin(dLat / 2) ** 2 + Math.sin(dLon / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return earthRadius * 2 * Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine));
}

function degreesToRadians(value: number) {
  return (value * Math.PI) / 180;
}
