import { Link, useParams } from 'react-router';
import { useData } from '../context/DataContext';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import { LocationMap } from '../components/LocationMap';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export function EventDetail() {
  const { id } = useParams();
  const { events } = useData();

  const event = events.find((item) => item.id === id && item.status === 'published');

  if (!event) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl mb-4">Arrangement ikke funnet</h1>
          <Link to="/kalender" className="text-primary hover:underline">
            Tilbake til kalender
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        to="/kalender"
        className="inline-flex items-center gap-2 text-primary hover:underline mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Tilbake til kalender
      </Link>

      <article className="bg-card rounded-2xl shadow-lg p-5 sm:p-8 md:p-10">
        {event.image && (
          <ImageWithFallback
            src={event.image}
            alt={event.title}
            className="w-full h-72 md:h-96 object-contain bg-gray-100 rounded-xl mb-8"
          />
        )}
        <h1 className="text-3xl md:text-4xl mb-6">{event.title}</h1>
        <div className="flex flex-wrap gap-6 mb-6 text-gray-700">
          <div className="flex items-center gap-2">
            <Calendar className="w-5 h-5 text-primary" />
            <span>{format(new Date(event.date), 'd. MMMM yyyy', { locale: nb })}</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-5 h-5 text-primary" />
            <span>{event.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-primary" />
            <span>{event.location}</span>
          </div>
        </div>
        <div
          className="prose prose-lg max-w-none mb-8"
          dangerouslySetInnerHTML={{ __html: event.description }}
        />

        <div>
          <h2 className="text-2xl mb-4">Kart</h2>
          <LocationMap
            location={event.location}
            showToggle={false}
            emptyStateText="Ingen gyldig adresse lagt inn for dette arrangementet ennå."
            mapHeightClassName="h-[340px]"
          />
        </div>
      </article>
    </div>
  );
}
