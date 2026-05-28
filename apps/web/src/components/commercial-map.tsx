'use client';

import { useEffect, useRef, useState } from 'react';
import { Loader } from '@googlemaps/js-api-loader';
import { MarkerClusterer } from '@googlemaps/markerclusterer';
import { GoogleMapsOverlay } from '@deck.gl/google-maps';
import { HeatmapLayer } from '@deck.gl/aggregation-layers';
import { Card } from '@op/ui';
import { HeatmapToggle } from './heatmap-toggle';
import { MapPinModal } from './map-pin-modal';

type Pin = {
  id: string;
  title: string;
  type: string;
  latitude: number | string;
  longitude: number | string;
  description?: string;
};

type HeatPoint = {
  latitude: number;
  longitude: number;
  weight: number;
};

export function CommercialMap({ pins, heatmap }: { pins: Pin[]; heatmap: HeatPoint[] }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const overlayRef = useRef<GoogleMapsOverlay | null>(null);
  const [selected, setSelected] = useState<Pin | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(true);

  useEffect(() => {
    let clusterer: MarkerClusterer | null = null;
    if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) return;
    const loader = new Loader({
      apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? '',
      version: 'weekly',
      libraries: ['marker'],
    });

    async function boot() {
      if (!ref.current) return;
      const google = await loader.load();
      const map = new google.maps.Map(ref.current, {
        center: { lat: -31.765, lng: -52.337 },
        zoom: 9,
        mapId: 'op-commercial-map',
        disableDefaultUI: true,
        zoomControl: true,
      });
      const { AdvancedMarkerElement } = (await google.maps.importLibrary('marker')) as google.maps.MarkerLibrary;
      const markers = pins.map((pin) => {
        const marker = new AdvancedMarkerElement({
          map,
          position: { lat: Number(pin.latitude), lng: Number(pin.longitude) },
          title: pin.title,
        });
        marker.addListener('click', () => setSelected(pin));
        return marker;
      });
      clusterer = new MarkerClusterer({ map, markers: markers as any });
      overlayRef.current = new GoogleMapsOverlay({
        layers: [
          new HeatmapLayer({
            id: 'commercial-heatmap',
            data: heatmap,
            getPosition: (point: HeatPoint) => [point.longitude, point.latitude],
            getWeight: (point: HeatPoint) => point.weight,
            radiusPixels: 54,
            intensity: 1.25,
            threshold: 0.03,
          }),
        ],
      });
      overlayRef.current.setMap(showHeatmap ? map : null);
    }

    boot();
    return () => {
      clusterer?.clearMarkers();
      overlayRef.current?.finalize();
    };
  }, [pins, heatmap, showHeatmap]);

  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <div className="relative h-[70vh] overflow-hidden rounded-[2rem] border border-oven/20 bg-surface shadow-soft">
        {process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ? (
          <div ref={ref} className="h-full w-full" />
        ) : (
          <div className="grid h-full place-items-center p-8 text-center">
            <div>
              <p className="text-2xl font-black text-slate-950">Google Maps em modo mock</p>
              <p className="mt-2 text-sm text-slate-600">
                Defina NEXT_PUBLIC_GOOGLE_MAPS_API_KEY para carregar o mapa real com Advanced Markers,
                clusterizacao e deck.gl HeatmapLayer.
              </p>
            </div>
          </div>
        )}
        <div className="absolute left-4 top-4 flex gap-3">
          <HeatmapToggle onChange={setShowHeatmap} />
          <MapPinModal />
        </div>
      </div>
      <Card>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-oven">Ponto selecionado</p>
        {selected ? (
          <div className="mt-4">
            <h2 className="text-2xl font-black text-slate-950">{selected.title}</h2>
            <p className="mt-2 text-sm text-slate-500">{selected.description ?? 'Sem descricao.'}</p>
            <p className="mt-4 rounded-2xl bg-freezer px-3 py-2 text-sm font-semibold text-oven">{selected.type}</p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-slate-500">Clique em um marcador para ver detalhes, converter lead ou abrir a ficha do cliente.</p>
        )}
      </Card>
    </div>
  );
}
