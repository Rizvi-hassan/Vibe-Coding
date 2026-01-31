import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import EventCard from '../components/EventCard';
import EventMap from '../components/EventMap';

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'music', label: 'Music' },
  { value: 'tech', label: 'Tech' },
  { value: 'sports', label: 'Sports' },
  { value: 'art', label: 'Art' },
  { value: 'food', label: 'Food' },
  { value: 'business', label: 'Business' },
  { value: 'education', label: 'Education' },
  { value: 'wellness', label: 'Wellness' },
  { value: 'comedy', label: 'Comedy' },
  { value: 'other', label: 'Other' },
];

export default function Explore() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total: 0, pages: 0 });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('list'); // list | map
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    featured: searchParams.get('featured') === 'true',
    search: searchParams.get('search') || '',
    lat: searchParams.get('lat') || '',
    lng: searchParams.get('lng') || '',
  });
  const [page, setPage] = useState(1);
  const [userLocation, setUserLocation] = useState(null);

  const fetchEvents = useCallback(() => {
    setLoading(true);
    const params = new URLSearchParams();
    params.set('page', page);
    params.set('limit', 12);
    if (filters.category) params.set('category', filters.category);
    if (filters.featured) params.set('featured', 'true');
    if (filters.search) params.set('search', filters.search);
    // Use user location or manual override for $near query
    const lng = filters.lng || userLocation?.lng;
    const lat = filters.lat || userLocation?.lat;
    if (lng != null && lat != null) {
      params.set('lng', lng);
      params.set('lat', lat);
      params.set('maxDistance', 50000);
    }

    api
      .get(`/events?${params.toString()}`)
      .then((res) => {
        setEvents(res.data.events);
        setPagination(res.data.pagination);
      })
      .catch(() => setEvents([]))
      .finally(() => setLoading(false));
  }, [page, filters.category, filters.featured, filters.search, filters.lat, filters.lng, userLocation]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  useEffect(() => {
    const cat = searchParams.get('category');
    const feat = searchParams.get('featured');
    const q = searchParams.get('search');
    setFilters((f) => ({
      ...f,
      category: cat || '',
      featured: feat === 'true',
      search: q || '',
    }));
  }, [searchParams]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setUserLocation({ lat, lng });
        setFilters((f) => ({ ...f, lat: String(lat), lng: String(lng) }));
        setSearchParams((sp) => {
          sp.set('lat', lat);
          sp.set('lng', lng);
          return sp;
        });
        setPage(1);
      },
      () => alert('Could not get your location.')
    );
  };

  const handleSearch = (e) => {
    e?.preventDefault();
    setSearchParams((sp) => {
      if (filters.search) sp.set('search', filters.search);
      else sp.delete('search');
      if (filters.category) sp.set('category', filters.category);
      else sp.delete('category');
      if (filters.featured) sp.set('featured', 'true');
      else sp.delete('featured');
      return sp;
    });
    setPage(1);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display font-bold text-2xl md:text-3xl text-charcoal mb-6">
        Explore events
      </h1>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-card border border-gray-100 p-4 mb-8">
        <form onSubmit={handleSearch} className="flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
            <input
              type="text"
              value={filters.search}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
              placeholder="Event name, venue..."
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <div className="w-40">
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={filters.category}
              onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {CATEGORIES.map((c) => (
                <option key={c.value || 'all'} value={c.value}>{c.label}</option>
              ))}
            </select>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={filters.featured}
              onChange={(e) => setFilters((f) => ({ ...f, featured: e.target.checked }))}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm text-gray-700">Featured only</span>
          </label>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="px-4 py-2 bg-pearl border border-gray-200 rounded-lg text-sm font-medium text-charcoal hover:bg-gray-100"
          >
            Use my location
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark"
          >
            Search
          </button>
        </form>
      </div>

      {/* View toggle */}
      <div className="flex justify-end gap-2 mb-4">
        <button
          onClick={() => setView('list')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'list' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
        >
          List
        </button>
        <button
          onClick={() => setView('map')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium ${view === 'map' ? 'bg-primary text-white' : 'bg-gray-100 text-gray-600'}`}
        >
          Map
        </button>
      </div>

      {view === 'list' ? (
        <>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : events.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {events.map((event) => (
                  <EventCard key={event._id} event={event} />
                ))}
              </div>
              {pagination.pages > 1 && (
                <div className="mt-8 flex justify-center gap-2">
                  <button
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <span className="px-4 py-2 text-gray-600">
                    Page {page} of {pagination.pages}
                  </span>
                  <button
                    disabled={page >= pagination.pages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 border border-gray-300 rounded-lg disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          ) : (
            <p className="text-gray-500 text-center py-12">No events found. Try different filters.</p>
          )}
        </>
      ) : (
        <div className="h-[600px] rounded-xl overflow-hidden border border-gray-200">
          <EventMap events={events} center={userLocation} />
        </div>
      )}
    </div>
  );
}
