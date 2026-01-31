import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import { Eye, Bookmark, Bell, Star } from 'lucide-react';

export default function EventAnalytics() {
  const { id } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get(`/events/organizer/analytics/${id}`)
      .then((res) => setAnalytics(res.data.analytics))
      .catch(() => setAnalytics(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12 text-center">
        <p className="text-gray-500">Analytics not found.</p>
        <Link to="/organizer" className="text-primary font-medium hover:underline mt-2 inline-block">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const { viewCount, saveCount, reminderCount, reviewCount, averageRating, reviews } = analytics;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6 flex items-center gap-4">
        <Link to="/organizer" className="text-primary font-medium hover:underline">
          ← Dashboard
        </Link>
        <Link to={`/events/${id}`} className="text-primary font-medium hover:underline">
          View event
        </Link>
      </div>
      <h1 className="font-display font-bold text-2xl text-charcoal mb-6">Event analytics</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
            <Eye className="w-5 h-5 text-primary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal">{viewCount ?? 0}</p>
            <p className="text-sm text-gray-500">Views</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-secondary/10 flex items-center justify-center">
            <Bookmark className="w-5 h-5 text-secondary" />
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal">{saveCount ?? 0}</p>
            <p className="text-sm text-gray-500">Saves</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-accent/20 flex items-center justify-center">
            <Bell className="w-5 h-5 text-accent-dark" />
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal">{reminderCount ?? 0}</p>
            <p className="text-sm text-gray-500">Reminders</p>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-card border border-gray-100 p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
            <Star className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-charcoal">{averageRating?.toFixed(1) ?? '0'}</p>
            <p className="text-sm text-gray-500">{reviewCount ?? 0} reviews</p>
          </div>
        </div>
      </div>

      <section>
        <h2 className="font-display font-semibold text-xl text-charcoal mb-4">Reviews</h2>
        {reviews?.length > 0 ? (
          <ul className="space-y-4">
            {reviews.map((r) => (
              <li key={r._id} className="p-4 bg-white rounded-xl shadow-card border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-charcoal">{r.user?.name}</span>
                  <span className="text-amber-500">
                    {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                  </span>
                </div>
                {r.comment && <p className="text-gray-600 text-sm">{r.comment}</p>}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500">No reviews yet.</p>
        )}
      </section>
    </div>
  );
}
