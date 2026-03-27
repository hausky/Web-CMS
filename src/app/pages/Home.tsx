import { Link } from 'react-router';
import { Calendar, Heart, Video, ArrowRight, MapPin } from 'lucide-react';
import { useData } from '../context/DataContext';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { PageRenderer } from '../components/pagebuilder/PageRenderer';
import { ImageWithFallback } from '../components/figma/ImageWithFallback';

export function Home() {
  const { articles, events, settings, pages, loading } = useData();
  const page = pages.home;

  if (page) {
    return <PageRenderer page={page} articles={articles} events={events} />;
  }

  // Avoid flashing legacy static sections while the page-builder layout is still loading.
  if (loading) {
    return <div className="min-h-[50vh]" />;
  }
  
  const publishedArticles = articles.filter(a => a.status === 'published').slice(0, 3);
  const upcomingEvents = events
    .filter(e => e.status === 'published' && new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 3);

  const heroImageUrl = settings?.heroImageUrl || 'https://images.unsplash.com/photo-1636077350194-2f86d7a859a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lJTIwZmVsbG93c2hpcCUyMGxpdmluZyUyMHJvb20lMjBiaWJsZXxlbnwxfHx8fDE3NzA4OTczNTd8MA&ixlib=rb-4.1.0&q=80&w=1080';
  const welcomeImageUrl = settings?.welcomeImageUrl || 'https://images.unsplash.com/photo-1758599543114-248f7211fddd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmllbmRseSUyMHBlb3BsZSUyMGNvZmZlZSUyMG1lZXRpbmd8ZW58MXx8fHwxNzcwODk3MzU4fDA&ixlib=rb-4.1.0&q=80&w=1080';

  return (
    <div>
      {/* Hero Section */}
      <section className="relative h-[520px] sm:h-[600px] flex items-center justify-center text-white">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${heroImageUrl})`,
          }}
        >
          <div className="absolute inset-0 bg-black/50" />
        </div>
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <h1 className="text-4xl md:text-6xl mb-6">
            {settings?.heroTitle || 'Velkommen til Stange for Jesus'}
          </h1>
          <p className="text-lg md:text-2xl mb-8">
            {settings?.heroSubtitle || 'En liten menighet med stort hjerte. Vi møtes i hjem for fellesskap, bønn og bibelstudium.'}
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/om-oss"
              className="px-8 py-3 bg-card text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors inline-flex items-center gap-2"
            >
              Bli kjent med oss
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/media"
              className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors inline-flex items-center gap-2"
            >
              <Video className="w-5 h-5" />
              Se media
            </Link>
          </div>
        </div>
      </section>

      {/* Velkomst */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <img
              src={welcomeImageUrl}
              alt="Fellesskap"
              className="rounded-2xl w-full h-[400px] object-cover"
            />
          </div>
          <div>
            <h2 className="text-3xl md:text-4xl mb-6">
              {settings?.welcomeTitle || 'Hjertelig velkommen!'}
            </h2>
            <p className="text-gray-700 text-lg mb-4">
              {settings?.welcomeText1 || 'Vi er en husmenighet på Stange som møtes i hjemmelige omgivelser for å dele livet sammen i Jesus. Her er det enkelt, varmt og personlig.'}
            </p>
            <p className="text-gray-700 text-lg mb-6">
              {settings?.welcomeText2 || 'Vi tror at kirke handler om relasjoner, ikke bygninger. Om du leter etter et sted hvor du kan være deg selv, vokse i troen, og oppleve ekte fellesskap - så er du velkommen hos oss!'}
            </p>
            <p className="text-gray-900 font-medium">
              Vi gleder oss til å møte deg! 🙏
            </p>
          </div>
        </div>
      </section>

      {/* Neste arrangement */}
      {upcomingEvents.length > 0 && (
        <section className="bg-secondary py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-8">
              <h2 className="text-3xl md:text-4xl mb-4">
                {upcomingEvents.length === 1 ? 'Neste arrangement' : 'Neste arrangementer'}
              </h2>
              <p className="text-gray-700 text-lg">Bli med oss!</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {upcomingEvents.map((event) => (
                <Link
                  key={event.id}
                  to={`/kalender/${event.id}`}
                  className="group block bg-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                >
                  {event.image && (
                    <ImageWithFallback
                      src={event.image}
                      alt={event.title}
                      className="w-full h-48 object-contain bg-gray-100 rounded-xl mb-4"
                    />
                  )}
                  <h3 className="text-2xl mb-3">{event.title}</h3>
                  <div className="flex flex-wrap gap-4 mb-4 text-gray-700">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-5 h-5 text-primary" />
                      <span>
                        {format(new Date(event.date), 'd. MMMM yyyy', { locale: nb })}
                        {' kl. '}{event.time}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-5 h-5 text-primary" />
                      <span>{event.location}</span>
                    </div>
                  </div>
                  <div
                    className="prose prose-sm max-w-none text-gray-700 mb-6 line-clamp-3 [&>*]:!my-0"
                    dangerouslySetInnerHTML={{ __html: event.description }}
                  />
                  <p className="text-primary font-medium group-hover:underline">Se detaljer</p>
                </Link>
              ))}
            </div>
            <div className="text-center mt-8">
              <Link
                to="/kalender"
                className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
              >
                Se alle arrangementer
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Siste nyheter */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl mb-4">Siste nyheter</h2>
          <p className="text-gray-700 text-lg">Hold deg oppdatert på hva som skjer</p>
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {publishedArticles.map((article) => (
            <Link
              key={article.id}
              to={`/nyheter/${article.id}`}
              className="group bg-card rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow"
            >
              {article.image ? (
                <img
                  src={article.image}
                  alt={article.title}
                  className="w-full h-48 object-contain bg-gray-100"
                />
              ) : (
                <div
                  className="w-full h-48 bg-gradient-to-br from-gray-100 to-gray-200"
                  aria-hidden="true"
                />
              )}
              <div className="p-6">
                <p className="text-sm text-muted-foreground mb-2">
                  {format(new Date(article.date), 'd. MMMM yyyy', { locale: nb })}
                </p>
                <h3 className="text-xl mb-2 group-hover:text-primary transition-colors">
                  {article.title}
                </h3>
                <div
                  className="text-gray-700 line-clamp-2"
                  dangerouslySetInnerHTML={{ __html: article.content }}
                />
              </div>
            </Link>
          ))}
        </div>
        <div className="text-center mt-12">
          <Link
            to="/nyheter"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            Se alle nyheter
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-primary-foreground py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl mb-6">Har du spørsmål?</h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Ta gjerne kontakt med oss! Vi elsker å møte nye mennesker og dele livet sammen.
          </p>
          <Link 
            to="/om-oss"
            className="px-8 py-3 bg-card text-primary rounded-lg font-medium hover:bg-gray-100 transition-colors inline-flex items-center gap-2"
          >
            <Heart className="w-5 h-5" />
            Kontakt oss
          </Link>
        </div>
      </section>
    </div>
  );
}
