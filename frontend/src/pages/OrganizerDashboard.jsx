import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import api from '../services/api';
import { BarChart3, Plus, Edit, Trash2, Eye } from 'lucide-react';
import toast from 'react-hot-toast';

export default function OrganizerDashboard() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/events/organizer/my-events').then((res) => setEvents(res.data.events || [])).catch(() => setEvents([])).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id, title) => {
    if (!window.confirm('Delete "' + title + '"?')) return;
    try {
      await api.delete('/events/' + id);
      setEvents((prev) => prev.filter((e) => e._id !== id));
      toast.success('Event deleted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">
        <h1 className="font-display font-bold text-2xl text-charcoal">Organizer dashboard</h1>
        <Link to="/organizer/events/new" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark">
          <Plus className="w-5 h-5" /> Create event
        </Link>
      </div>
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <div key={i} className="h-28 bg-gray-100 rounded-xl animate-pulse" />)}
        </div>
      ) : events.length > 0 ? (
        <div className="bg-white rounded-xl shadow-card border border-gray-100 overflow-hidden">
          <table className="w-full">
            <thead className="bg-pearl border-b border-gray-200">
              <tr>
                <th className="text-left py-3 px-4 font-semibold text-charcoal">Event</th>
                <th className="text-left py-3 px-4 font-semibold text-charcoal">Date</th>
                <th className="text-left py-3 px-4 font-semibold text-charcoal">Views / Saves</th>
                <th className="text-right py-3 px-4 font-semibold text-charcoal">Actions</th>
              </tr>
            </thead>
            <tbody>
              {events.map((event) => (
                <tr key={event._id} className="border-b border-gray-100 hover:bg-pearl/50">
                  <td className="py-3 px-4">
                    <Link to={'/events/' + event._id} className="font-medium text-primary hover:underline">{event.title}</Link>
                    {event.isFeatured && <span className="ml-2 text-xs bg-secondary text-white px-1.5 py-0.5 rounded">Featured</span>}
                  </td>
                  <td className="py-3 px-4 text-gray-600">{format(new Date(event.startDate), 'MMM d, yyyy')}</td>
                  <td className="py-3 px-4 text-gray-600">
                    <span className="inline-flex items-center gap-1"><Eye className="w-4 h-4" /> {event.viewCount ?? 0}</span> · <span>{event.saveCount ?? 0} saves</span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link to={'/organizer/events/' + event._id + '/analytics'} className="inline-flex items-center gap-1 px-2 py-1 text-sm text-secondary hover:bg-secondary/10 rounded"><BarChart3 className="w-4 h-4" /> Analytics</Link>
                    <Link to={'/organizer/events/' + event._id + '/edit'} className="inline-flex items-center gap-1 px-2 py-1 text-sm text-primary hover:bg-primary/10 rounded ml-1"><Edit className="w-4 h-4" /> Edit</Link>
                    <button onClick={() => handleDelete(event._id, event.title)} className="inline-flex items-center gap-1 px-2 py-1 text-sm text-red-600 hover:bg-red-50 rounded ml-1"><Trash2 className="w-4 h-4" /> Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-12 text-center">
          <p className="text-gray-500 mb-4">You have not created any events yet.</p>
          <Link to="/organizer/events/new" className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark">
            <Plus className="w-5 h-5" /> Create your first event
          </Link>
        </div>
      )}
    </div>
  );
}
