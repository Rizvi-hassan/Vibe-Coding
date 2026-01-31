import { useEffect, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix default marker icons in Leaflet with bundlers (e.g. Vite)
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

/**
 * Centers the map when center prop changes (e.g. user location).
 */
function MapCenter({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center?.lat != null && center?.lng != null) {
      map.setView([center.lat, center.lng], map.getZoom());
    }
  }, [center?.lat, center?.lng, map]);
  return null;
}

/**
 * EventMap: shows events on an OpenStreetMap map using Leaflet.
 * No API key required.
 */
export default function EventMap({ events = [], center = null }) {
  const defaultCenter = { lat: 39.8283, lng: -98.5795 };
  const lat = center?.lat ?? events[0]?.location?.coordinates?.[1] ?? defaultCenter.lat;
  const lng = center?.lng ?? events[0]?.location?.coordinates?.[0] ?? defaultCenter.lng;
  const mapCenter = useMemo(() => [Number(lat), Number(lng)], [lat, lng]);

  const validEvents = useMemo(
    () => events.filter((e) => e?.location?.coordinates?.length >= 2),
    [events]
  );

  return (
    <div className="w-full h-full min-h-[400px] rounded-xl overflow-hidden [&_.leaflet-container]:z-0">
      <MapContainer
        center={mapCenter}
        zoom={10}
        className="w-full h-full min-h-[400px]"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapCenter center={center} />
        {validEvents.map((event) => {
          const [lngCoord, latCoord] = event.location.coordinates;
          return (
            <Marker key={event._id} position={[latCoord, lngCoord]} title={event.title}>
              <Popup>
                <Link
                  to={`/events/${event._id}`}
                  className="font-medium text-primary hover:underline"
                >
                  {event.title}
                </Link>
                {event.venue?.name && (
                  <p className="text-sm text-gray-500 mt-1">
                    {event.venue.name}
                    {event.venue.city ? `, ${event.venue.city}` : ''}
                  </p>
                )}
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
