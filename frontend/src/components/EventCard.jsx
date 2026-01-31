import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { MapPin, Calendar } from 'lucide-react';

const categoryLabels = {
  music: 'Music',
  tech: 'Tech',
  sports: 'Sports',
  art: 'Art',
  food: 'Food',
  business: 'Business',
  education: 'Education',
  wellness: 'Wellness',
  comedy: 'Comedy',
  other: 'Other',
};

export default function EventCard({ event, showOrganizer = true }) {
  const categoryLabel = categoryLabels[event.category] || event.category;
  const imageUrl = event.poster || event.images?.[0] || `https://placehold.co/400x220/3A4191/F8F9FC?text=${encodeURIComponent(event.title?.slice(0, 20) || 'Event')}`;

  return (
    <Link
      to={`/events/${event._id}`}
      className="block bg-white rounded-xl overflow-hidden shadow-card hover:shadow-card-hover transition-all duration-300 border border-gray-100 hover:border-primary/20"
    >
      <div className="relative aspect-[16/9] overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={event.title}
          className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
        />
        {event.isFeatured && (
          <span className="absolute top-3 left-3 px-2 py-1 bg-secondary text-white text-xs font-semibold rounded-md">
            Featured
          </span>
        )}
        <span className="absolute top-3 right-3 px-2 py-1 bg-primary/90 text-white text-xs font-medium rounded-md">
          {categoryLabel}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-display font-semibold text-charcoal line-clamp-2">{event.title}</h3>
        <div className="mt-2 flex items-center gap-1 text-sm text-gray-500">
          <Calendar className="w-4 h-4 shrink-0" />
          <span>{format(new Date(event.startDate), 'EEE, MMM d, yyyy · h:mm a')}</span>
        </div>
        {event.venue?.name && (
          <div className="mt-1 flex items-center gap-1 text-sm text-gray-500">
            <MapPin className="w-4 h-4 shrink-0" />
            <span className="truncate">{event.venue.name}, {event.venue.city}</span>
          </div>
        )}
        {showOrganizer && event.organizer && (
          <p className="mt-2 text-xs text-gray-400">
            by {event.organizer.name}
          </p>
        )}
      </div>
    </Link>
  );
}
