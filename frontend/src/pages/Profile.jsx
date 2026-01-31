import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import toast from 'react-hot-toast';

const INTERESTS = ['music', 'tech', 'sports', 'art', 'food', 'business', 'education', 'wellness', 'comedy', 'other'];

export default function Profile() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: '', interests: [], reminderPreference: 'in-app' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/users/profile')
      .then((res) => {
        const u = res.data.user;
        setProfile({ name: u.name || '', interests: u.interests || [], reminderPreference: u.reminderPreference || 'in-app' });
      })
      .catch(() => toast.error('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const toggleInterest = (interest) => {
    setProfile((p) => ({
      ...p,
      interests: p.interests.includes(interest) ? p.interests.filter((i) => i !== interest) : [...p.interests, interest],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/users/profile', profile);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="font-display font-bold text-2xl text-charcoal mb-6">Profile</h1>
      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-card border border-gray-100 p-6 space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
          <input type="text" value={profile.name} onChange={(e) => setProfile((p) => ({ ...p, name: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Interests</label>
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((i) => (
              <button key={i} type="button" onClick={() => toggleInterest(i)} className={profile.interests.includes(i) ? 'px-3 py-1.5 rounded-full text-sm font-medium bg-primary text-white' : 'px-3 py-1.5 rounded-full text-sm font-medium bg-gray-100 text-gray-600'}>
                {i}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Reminder preference</label>
          <select value={profile.reminderPreference} onChange={(e) => setProfile((p) => ({ ...p, reminderPreference: e.target.value }))} className="w-full px-4 py-2 border border-gray-300 rounded-lg">
            <option value="in-app">In-app only</option>
            <option value="email">Email only</option>
            <option value="both">Both</option>
          </select>
        </div>
        <button type="submit" disabled={saving} className="w-full py-3 bg-primary text-white font-semibold rounded-lg hover:bg-primary-dark disabled:opacity-50">{saving ? 'Saving...' : 'Save changes'}</button>
      </form>
    </div>
  );
}
