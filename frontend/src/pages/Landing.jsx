import { Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';
import api from '../services/api';
import EventCard from '../components/EventCard';

export default function Landing() {
  const [featured, setFeatured] = useState([]);
  const [popular, setPopular] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/events/featured').then((r) => r.data.events),
      api.get('/events/popular').then((r) => r.data.events),
    ])
      .then(([feat, pop]) => {
        setFeatured(feat);
        setPopular(pop);
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-primary via-primary-dark to-secondary text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-20 w-72 h-72 bg-accent rounded-full blur-3xl" />
          <div className="absolute bottom-20 right-20 w-96 h-96 bg-secondary rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center min-h-[400px]">
            <div className="text-left order-2 lg:order-1">
              <h1 className="font-display font-bold text-4xl md:text-5xl lg:text-6xl leading-tight">
                Discover events near you
              </h1>
              <p className="mt-6 text-lg md:text-xl text-white/90 max-w-xl">
                Music, tech, sports, art, and more. Find what’s happening around you and connect with your community.
              </p>
              <div className="mt-10 flex flex-wrap gap-4">
                <Link
                  to="/explore"
                  className="inline-flex items-center px-6 py-3 bg-accent text-charcoal font-semibold rounded-xl hover:bg-accent-light transition shadow-lg"
                >
                  Explore events
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center px-6 py-3 bg-white/20 backdrop-blur border border-white/40 text-white font-semibold rounded-xl hover:bg-white/30 transition"
                >
                  Sign up free
                </Link>
              </div>
            </div>
            {/* Right: Lottie animation */}
            <div className="order-1 lg:order-2 flex justify-center items-center lg:justify-end">
              <div className="w-full max-w-md lg:max-w-lg aspect-square">
                <DotLottieReact
                  src="/animation/Location.lottie"
                  loop
                  autoplay
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="py-16 md:py-24 bg-pearl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-display font-bold text-3xl md:text-4xl text-charcoal">
              About AroundU
            </h2>
            <p className="mt-4 text-lg text-gray-600">
              AroundU is a location-based event discovery platform. Browse events without signing in, or create an account to save events, get reminders, and leave reviews. Organizers can list and promote events and see simple analytics.
            </p>
          </div>
        </div>
      </section>

      {/* Featured events */}
      <section className="py-16 md:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <h2 className="font-display font-bold text-2xl md:text-3xl text-charcoal">
              Featured events
            </h2>
            <Link to="/explore?featured=true" className="text-primary font-medium hover:underline">
              View all
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 bg-gray-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : featured.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featured.slice(0, 4).map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No featured events yet. Check back soon!</p>
          )}
        </div>
      </section>

      {/* Popular events */}
      <section className="py-16 md:py-24 bg-pearl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-8">
            <h2 className="font-display font-bold text-2xl md:text-3xl text-charcoal">
              Popular events
            </h2>
            <Link to="/explore" className="text-primary font-medium hover:underline">
              Explore all
            </Link>
          </div>
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-80 bg-gray-200 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : popular.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popular.slice(0, 4).map((event) => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No events yet. Be the first to add one!</p>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-20 bg-primary text-white">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="font-display font-bold text-2xl md:text-3xl">
            Ready to discover?
          </h2>
          <p className="mt-3 text-white/90">
            Explore events near you or register to save and get reminders.
          </p>
          <Link
            to="/explore"
            className="inline-block mt-6 px-6 py-3 bg-accent text-charcoal font-semibold rounded-xl hover:bg-accent-light transition"
          >
            Explore events
          </Link>
        </div>
      </section>
    </div>
  );
}
