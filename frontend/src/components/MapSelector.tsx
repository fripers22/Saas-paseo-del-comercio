import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { memo } from 'react';
import L from 'leaflet';

// Configurar iconos de Leaflet para que funcionen en Vite
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  });
}

interface LocationMarkerProps {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
}

function LocationMarker({ position, setPosition }: LocationMarkerProps) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? <Marker position={position} /> : null;
}

interface MapSelectorProps {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
  defaultCenter: [number, number];
}

export const MapSelector = memo(function MapSelector({ position, setPosition, defaultCenter }: MapSelectorProps) {
  return (
    <div className="mt-3 border rounded-lg overflow-hidden">
      <MapContainer
        center={position || defaultCenter}
        zoom={13}
        style={{ height: '300px', width: '100%' }}
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <LocationMarker position={position} setPosition={setPosition} />
      </MapContainer>
      <div className="p-3 bg-gray-50 text-sm text-gray-600">
        <p className="font-medium mb-1">📍 Haz clic en el mapa para marcar la ubicación de tu tienda</p>
        {position && (
          <p className="text-xs">
            Coordenadas: {position[0].toFixed(6)}, {position[1].toFixed(6)}
          </p>
        )}
      </div>
    </div>
  );
});
