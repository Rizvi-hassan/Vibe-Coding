import { useState, useEffect } from 'react';
import api from '../services/api';
import EventCard from '../components/EventCard';

export default function SavedEvents() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/profile').then((res) => {
      const saved = res.data.user?.savedEvents || [];
      setEvents(Array.isArray(saved) ? saved : []);
    }).catch(() => setEvents([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display font-bold text-2xl text-charcoal mb-6">Saved events</h1>
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="h-80 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.map((event) => <EventCard key={event._id} event={event} />)}
        </div>
      ) : (
        <p className="text-gray-500 py-12">No saved events. Explore and save events you like.</p>
      )}
    </div>
  );
}
