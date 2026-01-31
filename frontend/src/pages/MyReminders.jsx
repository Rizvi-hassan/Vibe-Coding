import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import api from '../services/api';

export default function MyReminders() {
  const [reminders, setReminders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reminders')
      .then((res) => setReminders(res.data.reminders || []))
      .catch(() => setReminders([]))
      .finally(() => setLoading(false));
  }, []);

  const removeReminder = async (eventId) => {
    try {
      await api.delete(`/events/${eventId}/reminders`);
      setReminders((prev) => prev.filter((r) => r.event?._id !== eventId));
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display font-bold text-2xl text-charcoal mb-6">My reminders</h1>
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : reminders.length > 0 ? (
        <ul className="space-y-4">
          {reminders.map((r) => (
            <li key={r._id} className="flex items-center justify-between p-4 bg-white rounded-xl shadow-card border border-gray-100">
              <Link to={`/events/${r.event?._id}`} className="flex-1 min-w-0">
                <h3 className="font-semibold text-charcoal truncate">{r.event?.title}</h3>
                <p className="text-sm text-gray-500">
                  {r.event?.venue?.name} · {format(new Date(r.event?.startDate), 'MMM d, yyyy h:mm a')}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Remind at: {format(new Date(r.remindAt), 'MMM d, h:mm a')}
                </p>
              </Link>
              <button onClick={() => removeReminder(r.event?._id)} className="ml-4 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 rounded-lg">
                Remove
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-gray-500 py-12">No reminders. Set reminders on event pages.</p>
      )}
    </div>
  );
}
