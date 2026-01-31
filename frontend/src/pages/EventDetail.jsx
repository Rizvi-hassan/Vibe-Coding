import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { format } from 'date-fns';
import { MapPin, Calendar, User, Star, Bookmark, Bell } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import EventMap from '../components/EventMap';

const categoryLabels = {
  music: 'Music', tech: 'Tech', sports: 'Sports', art: 'Art', food: 'Food',
  business: 'Business', education: 'Education', wellness: 'Wellness', comedy: 'Comedy', other: 'Other',
};

export default function EventDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [saved, setSaved] = useState(false);
  const [reminderSet, setReminderSet] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    api.get(`/events/${id}`, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
      .then((res) => setEvent(res.data.event))
      .catch(() => setEvent(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    api.get(`/events/${id}/reviews`)
      .then((res) => {
        setReviews(res.data.reviews);
        setAverageRating(res.data.averageRating ?? 0);
      })
      .catch(() => { });
  }, [id]);

  useEffect(() => {
    if (!user || !event) return;
    const savedIds = user.savedEvents?.map((e) => (typeof e === 'object' ? e._id : e)) || [];
    setSaved(savedIds.includes(event._id));
  }, [user, event]);

  const handleSave = async () => {
    if (!user) {
      toast.error('Log in to save events');
      return;
    }
    try {
      if (saved) {
        await api.delete(`/users/saved-events/${id}`);
        setSaved(false);
        toast.success('Removed from saved');
      } else {
        await api.post(`/users/saved-events/${id}`);
        setSaved(true);
        toast.success('Event saved');
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const handleReminder = async () => {
    if (!user) {
      toast.error('Log in to set reminders');
      return;
    }
    try {
      if (reminderSet) {
        await api.delete(`/events/${id}/reminders`);
        setReminderSet(false);
        toast.success('Reminder removed');
      } else {
        await api.post(`/events/${id}/reminders`);
        setReminderSet(true);
        toast.success('Reminder set');
      }
    } catch (e) {
      toast.error(e.response?.data?.message || 'Failed');
    }
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Log in to leave a review');
      return;
    }
    setSubmittingReview(true);
    try {
      await api.post(`/events/${id}/reviews`, reviewForm);
      const res = await api.get(`/events/${id}/reviews`);
      setReviews(res.data.reviews);
      setAverageRating(res.data.averageRating ?? 0);
      setReviewForm({ rating: 5, comment: '' });
      toast.success('Review posted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to post review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading || !event) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  const imageUrl = event.poster || event.images?.[0] || `https://placehold.co/800x400/3A4191/F8F9FC?text=${encodeURIComponent(event.title)}`;
  const categoryLabel = categoryLabels[event.category] || event.category;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-2xl shadow-card border border-gray-100 overflow-hidden">
        <div className="relative h-64 md:h-80 bg-gray-100">
          <img src={imageUrl} alt={event.title} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-2">
            <div>
              <span className="inline-block px-2 py-1 bg-primary/90 text-white text-sm font-medium rounded-md">
                {categoryLabel}
              </span>
              {event.isFeatured && (
                <span className="ml-2 inline-block px-2 py-1 bg-secondary text-white text-sm font-medium rounded-md">
                  Featured
                </span>
              )}
            </div>
            {user && (
              <div className="flex gap-2">
                <button
                  onClick={handleSave}
                  className={`p-2 rounded-lg ${saved ? 'bg-primary text-white' : 'bg-white/90 text-charcoal'} hover:bg-primary hover:text-white transition`}
                  title={saved ? 'Unsave' : 'Save'}
                >
                  <Bookmark className="w-5 h-5" fill={saved ? 'currentColor' : 'none'} />
                </button>
                <button
                  onClick={handleReminder}
                  className={`p-2 rounded-lg ${reminderSet ? 'bg-accent text-charcoal' : 'bg-white/90 text-charcoal'} hover:bg-accent transition`}
                  title={reminderSet ? 'Remove reminder' : 'Set reminder'}
                >
                  <Bell className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
          <h1 className="absolute bottom-4 left-4 right-4 text-2xl md:text-3xl font-display font-bold text-white drop-shadow-lg">
            {event.title}
          </h1>
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap gap-4 text-gray-600 mb-6">
            <span className="flex items-center gap-1">
              <Calendar className="w-5 h-5" />
              {format(new Date(event.startDate), 'EEEE, MMMM d, yyyy · h:mm a')} – {format(new Date(event.endDate), 'h:mm a')}
            </span>
            {event.venue?.name && (
              <span className="flex items-center gap-1">
                <MapPin className="w-5 h-5" />
                {event.venue.name}, {event.venue.address}, {event.venue.city}
              </span>
            )}
            {event.organizer && (
              <span className="flex items-center gap-1">
                <User className="w-5 h-5" />
                {event.organizer.name}
              </span>
            )}
          </div>

          <div className="prose prose-charcoal max-w-none mb-8">
            <p className="whitespace-pre-wrap text-gray-700">{event.description}</p>
          </div>

          {event.location?.coordinates?.length >= 2 && (
            <div className="mb-8 rounded-xl overflow-hidden border border-gray-200 h-64">
              <EventMap events={[event]} />
            </div>
          )}

          {/* Reviews */}
          <section>
            <h2 className="font-display font-bold text-xl text-charcoal mb-4 flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" />
              Reviews {reviews.length > 0 && `(${averageRating.toFixed(1)})`}
            </h2>
            {user && (
              <form onSubmit={handleSubmitReview} className="mb-6 p-4 bg-pearl rounded-xl">
                <label className="block text-sm font-medium text-gray-700 mb-2">Your rating</label>
                <select
                  value={reviewForm.rating}
                  onChange={(e) => setReviewForm((f) => ({ ...f, rating: Number(e.target.value) }))}
                  className="mb-2 px-3 py-2 border border-gray-300 rounded-lg"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>{n} star{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
                <textarea
                  value={reviewForm.comment}
                  onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                  placeholder="Share your experience (optional)"
                  rows={3}
                  className="w-full mb-2 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                />
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark disabled:opacity-50"
                >
                  Post review
                </button>
              </form>
            )}
            <ul className="space-y-4">
              {reviews.map((r) => (
                <li key={r._id} className="p-4 bg-pearl rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-charcoal">{r.user?.name}</span>
                    <span className="text-amber-500 flex">
                      {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                    </span>
                  </div>
                  {r.comment && <p className="text-gray-600 text-sm">{r.comment}</p>}
                </li>
              ))}
            </ul>
            {reviews.length === 0 && !user && (
              <p className="text-gray-500">No reviews yet. Log in to leave one.</p>
            )}
          </section>
        </div>
      </div>

      {user?.role === 'organizer' && event.organizer?._id === user.id && (
        <div className="mt-6 flex gap-4">
          <Link
            to={`/organizer/events/${id}/edit`}
            className="px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark"
          >
            Edit event
          </Link>
          <Link
            to={`/organizer/events/${id}/analytics`}
            className="px-4 py-2 bg-secondary text-white rounded-lg font-medium hover:bg-secondary-dark"
          >
            View analytics
          </Link>
        </div>
      )}
    </div>
  );
}
