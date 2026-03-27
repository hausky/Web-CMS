import { useData } from '../context/DataContext';
import { Link } from 'react-router';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Calendar, MapPin, Clock, Download } from 'lucide-react';
import { LocationMap } from '../components/LocationMap';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export function Events() {
  const { events } = useData();

  const htmlToPlainText = (html: string) => {
    if (typeof window === 'undefined') {
      return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    }

    const document = new DOMParser().parseFromString(html, 'text/html');
    return (document.body.textContent ?? '').replace(/\s+/g, ' ').trim();
  };

  const publishedEvents = events
    .filter(e => e.status === 'published')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const upcomingEvents = publishedEvents.filter(e => new Date(e.date) >= new Date());
  const pastEvents = publishedEvents.filter(e => new Date(e.date) < new Date());

  const handleAddToCalendar = (event: any) => {
    // Create ICS file content
    const startDate = new Date(`${event.date}T${event.time}`);
    const endDate = new Date(startDate.getTime() + 2 * 60 * 60 * 1000); // 2 hours later
    
    const formatDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    };

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'BEGIN:VEVENT',
      `DTSTART:${formatDate(startDate)}`,
      `DTEND:${formatDate(endDate)}`,
      `SUMMARY:${event.title}`,
      `DESCRIPTION:${htmlToPlainText(event.description)}`,
      `LOCATION:${event.location}`,
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\n');

    const blob = new Blob([icsContent], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${event.title.replace(/\s+/g, '-')}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-3xl md:text-5xl mb-4">Kalender og arrangementer</h1>
        <p className="text-lg md:text-xl text-gray-700">
          Se hva som skjer i menigheten
        </p>
      </div>

      {/* Kommende arrangementer */}
      {upcomingEvents.length > 0 && (
        <section className="mb-12">
          <h2 className="text-3xl mb-6">Kommende arrangementer</h2>
          <div className="space-y-6">
            {upcomingEvents.map((event) => (
              <div
                key={event.id}
                className="bg-card rounded-xl p-6 shadow-md hover:shadow-lg transition-shadow"
              >
                {event.image && (
                  <ImageWithFallback
                    src={event.image}
                    alt={event.title}
                    className="w-full h-56 object-contain bg-gray-100 rounded-lg mb-5"
                  />
                )}
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-2xl mb-3">{event.title}</h3>
                    <div className="flex flex-wrap gap-4 mb-4 text-gray-700">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        <span>
                          {format(new Date(event.date), 'd. MMMM yyyy', { locale: nb })}
                        </span>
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
                      className="prose prose-sm max-w-none text-gray-700 line-clamp-3 [&>*]:!my-0"
                      dangerouslySetInnerHTML={{ __html: event.description }}
                    />
                    <LocationMap location={event.location} className="mt-4" />
                  </div>
                  <div className="flex flex-col gap-2 md:min-w-[190px]">
                    <Link
                      to={`/kalender/${event.id}`}
                      className="text-center px-4 py-2 border border-primary text-primary rounded-lg hover:bg-primary/5 transition-colors whitespace-nowrap"
                    >
                      Åpne arrangement
                    </Link>
                    <button
                      onClick={() => handleAddToCalendar(event)}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap"
                    >
                      <Download className="w-5 h-5" />
                      Legg til i kalender
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tidligere arrangementer */}
      {pastEvents.length > 0 && (
        <section>
          <h2 className="text-3xl mb-6">Tidligere arrangementer</h2>
          <div className="space-y-4">
            {pastEvents.map((event) => (
              <div
                key={event.id}
                className="bg-gray-50 rounded-xl p-6 opacity-75"
              >
                {event.image && (
                  <ImageWithFallback
                    src={event.image}
                    alt={event.title}
                    className="w-full h-40 object-contain bg-gray-100 rounded-lg mb-4"
                  />
                )}
                <h3 className="text-xl mb-2">{event.title}</h3>
                <div className="flex flex-wrap gap-4 text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>
                      {format(new Date(event.date), 'd. MMMM yyyy', { locale: nb })}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{event.time}</span>
                  </div>
                </div>
                <div className="mt-3">
                  <Link to={`/kalender/${event.id}`} className="text-primary hover:underline">
                    Se arrangement
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {publishedEvents.length === 0 && (
        <div className="text-center py-16">
          <p className="text-xl text-muted-foreground">Ingen arrangementer planlagt for øyeblikket.</p>
        </div>
      )}
    </div>
  );
}
