import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
    'music',
    'tech',
    'sports',
    'art',
    'food',
    'business',
    'education',
    'cultural',
    'comedy',
    'other',
];

const defaultForm = {
    title: '',
    description: '',
    category: 'tech',
    startDate: '',
    endDate: '',
    venue: {
        name: '',
        address: '',
        city: '',
        state: '',
        zip: '',
        country: 'IN',
    },
    location: { coordinates: [] },
    isFeatured: false,
    maxAttendees: '',
    poster: '',
};

export default function CreateEvent() {
    const navigate = useNavigate();
    const [form, setForm] = useState(defaultForm);
    const [loading, setLoading] = useState(false);
    const [geocoding, setGeocoding] = useState(false);

    const updateVenue = (key, value) => {
        setForm((f) => ({ ...f, venue: { ...f.venue, [key]: value } }));
    };

    const handleLocationFromAddress = async () => {
        const v = form.venue;
        const q = [v.address, v.city, v.state, v.zip, v.country].filter(Boolean).join(', ');
        if (!q.trim()) {
            toast.error('Enter venue address first');
            return;
        }
        setGeocoding(true);
        try {
            const url = new URL('https://nominatim.openstreetmap.org/search');
            url.searchParams.set('format', 'json');
            url.searchParams.set('q', q);
            url.searchParams.set('limit', '1');
            const res = await fetch(url.toString(), {
                headers: {
                    'Accept-Language': 'en',
                    'User-Agent': 'AroundU/1.0 (Event discovery; https://github.com/aroundu)',
                },
            });
            if (!res.ok) throw new Error('Geocoding service unavailable');
            const data = await res.json();
            if (Array.isArray(data) && data[0]?.lat != null && data[0]?.lon != null) {
                const lon = parseFloat(data[0].lon);
                const lat = parseFloat(data[0].lat);
                setForm((f) => ({ ...f, location: { coordinates: [lon, lat] } }));
                toast.success('Location set from address');
            } else {
                toast.error('Address not found. Try a more specific address.');
            }
        } catch (err) {
            toast.error(err.message || 'Geocoding failed. Check your connection.');
        } finally {
            setGeocoding(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.location?.coordinates?.length || form.location.coordinates.length < 2) {
            toast.error('Set venue location using "Set location from address"');
            return;
        }
        setLoading(true);
        try {
            const payload = {
                ...form,
                startDate: new Date(form.startDate).toISOString(),
                endDate: new Date(form.endDate).toISOString(),
                location: { type: 'Point', coordinates: form.location.coordinates },
                maxAttendees: form.maxAttendees ? Number(form.maxAttendees) : null,
                poster: form.poster || undefined,
            };
            const { data } = await api.post('/events', payload);
            toast.success('Event created');
            navigate('/events/' + data.event._id);
        } catch (err) {
            const msg = err.response?.data?.message || 'Create failed';
            toast.error(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <h1 className="font-display font-bold text-2xl text-charcoal mb-6">Create event</h1>
            <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-card border border-gray-100 p-6 space-y-6">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Title (required)</label>
                    <input
                        type="text"
                        required
                        value={form.title}
                        onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Event title"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description (required)</label>
                    <textarea
                        required
                        rows={4}
                        value={form.description}
                        onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                        placeholder="Describe your event"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category (required)</label>
                    <select
                        value={form.category}
                        onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                        {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                                {c.charAt(0).toUpperCase() + c.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Start date & time (required)</label>
                        <input
                            type="datetime-local"
                            required
                            value={form.startDate}
                            onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">End date & time (required)</label>
                        <input
                            type="datetime-local"
                            required
                            value={form.endDate}
                            onChange={(e) => setForm((f) => ({ ...f, endDate: e.target.value }))}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                        />
                    </div>
                </div>

                <div className="border-t border-gray-200 pt-6">
                    <h3 className="font-semibold text-charcoal mb-3">Venue</h3>
                    <div className="space-y-3">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Venue name (required)</label>
                            <input
                                type="text"
                                required
                                value={form.venue.name}
                                onChange={(e) => updateVenue('name', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                                placeholder="e.g. City Hall"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Address (required)</label>
                            <input
                                type="text"
                                required
                                value={form.venue.address}
                                onChange={(e) => updateVenue('address', e.target.value)}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                                placeholder="Street address"
                            />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">City (required)</label>
                                <input
                                    type="text"
                                    required
                                    value={form.venue.city}
                                    onChange={(e) => updateVenue('city', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                                    placeholder="City"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                                <input
                                    type="text"
                                    value={form.venue.state}
                                    onChange={(e) => updateVenue('state', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                                    placeholder="State / Province"
                                />
                            </div>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-2">
                            <div className="sm:w-32">
                                <label className="block text-sm font-medium text-gray-700 mb-1">ZIP</label>
                                <input
                                    type="text"
                                    value={form.venue.zip}
                                    onChange={(e) => updateVenue('zip', e.target.value)}
                                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                                    placeholder="ZIP"
                                />
                            </div>
                            <div className="flex-1 flex items-end">
                                <button
                                    type="button"
                                    onClick={handleLocationFromAddress}
                                    disabled={geocoding}
                                    className="w-full sm:w-auto px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark disabled:opacity-50 transition"
                                >
                                    {geocoding ? 'Looking up...' : 'Set location from address'}
                                </button>
                            </div>
                        </div>
                        <p className="text-sm text-gray-500">
                            Coordinates:{' '}
                            {form.location.coordinates.length === 2 ? (
                                <span className="font-mono">
                                    {form.location.coordinates[0].toFixed(4)}, {form.location.coordinates[1].toFixed(4)}
                                </span>
                            ) : (
                                'Not set (required for map)'
                            )}
                        </p>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Poster image URL (optional)</label>
                    <input
                        type="url"
                        value={form.poster}
                        onChange={(e) => setForm((f) => ({ ...f, poster: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                        placeholder="https://example.com/poster.jpg"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Max attendees (optional)</label>
                    <input
                        type="number"
                        min={1}
                        value={form.maxAttendees}
                        onChange={(e) => setForm((f) => ({ ...f, maxAttendees: e.target.value }))}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary"
                        placeholder="Leave empty for unlimited"
                    />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={form.isFeatured}
                        onChange={(e) => setForm((f) => ({ ...f, isFeatured: e.target.checked }))}
                        className="rounded border-gray-300 text-primary focus:ring-primary"
                    />
                    <span className="text-sm font-medium text-gray-700">Mark as featured event</span>
                </label>

                <div className="flex gap-3 pt-2">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50 transition"
                    >
                        {loading ? 'Creating...' : 'Create event'}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/organizer')}
                        className="px-4 py-3 border border-gray-300 text-charcoal font-medium rounded-lg hover:bg-gray-50 transition"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}
