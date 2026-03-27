import { useParams, Link } from 'react-router';
import { useData } from '../context/DataContext';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { ArrowLeft, BookOpen, Music } from 'lucide-react';
import { getSpotifyEmbedUrl, getYouTubeEmbedUrl } from '../lib/mediaUrls';

export function MediaDetail() {
  const { id } = useParams();
  const { media } = useData();
  const item = media.find(m => m.id === id);

  if (!item) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center">
          <h1 className="text-2xl mb-4">Media ikke funnet</h1>
          <Link to="/media" className="text-primary hover:underline">
            Tilbake til media
          </Link>
        </div>
      </div>
    );
  }

  const primary = item.primarySource ?? (item.spotifyUrl && !item.videoUrl ? 'spotify' : 'youtube');
  const youtubeEmbedUrl = item.videoUrl ? (getYouTubeEmbedUrl(item.videoUrl) ?? item.videoUrl) : null;
  const spotifyEmbedUrl = item.spotifyUrl ? getSpotifyEmbedUrl(item.spotifyUrl) : null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link
        to="/media"
        className="inline-flex items-center gap-2 text-primary hover:underline mb-8"
      >
        <ArrowLeft className="w-5 h-5" />
        Tilbake til media
      </Link>

      <div className="bg-card rounded-2xl overflow-hidden shadow-lg">
        {/* Player */}
        {primary === 'youtube' ? (
          <div className="aspect-video bg-gray-900">
            {youtubeEmbedUrl ? (
              <iframe
                src={youtubeEmbedUrl}
                title={item.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-white/80">
                Video mangler
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[color:var(--media-embed-bg)] p-6">
            {spotifyEmbedUrl ? (
              <iframe
                src={spotifyEmbedUrl}
                title="Spotify"
                className="w-full h-[352px] rounded-xl"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
              />
            ) : (
              <div className="w-full h-[352px] rounded-xl flex items-center justify-center text-white/80 border border-white/10">
                Spotify-lenke mangler
              </div>
            )}
          </div>
        )}

        <div className="p-5 sm:p-8 md:p-12">
          <div className="mb-6">
            <div className="flex flex-wrap items-center gap-3 text-muted-foreground mb-4">
              <span className="px-3 py-1 bg-primary/10 text-primary rounded-full">
                {item.theme}
              </span>
              <span>•</span>
              <span>{item.pastor}</span>
              <span>•</span>
              <span>{format(new Date(item.date), 'd. MMMM yyyy', { locale: nb })}</span>
            </div>
            <h1 className="text-3xl md:text-4xl">{item.title}</h1>
          </div>

          <div className="prose prose-lg max-w-none mb-8">
            <p className="text-gray-700">{item.description}</p>
          </div>

          {/* Secondary link (if present) */}
          {primary === 'youtube' && item.spotifyUrl?.trim() && (
            <div className="mb-8">
              <div className="flex flex-wrap items-center gap-3 mb-3">
                <a
                  href={item.spotifyUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition-colors"
                >
                  <Music className="w-5 h-5" />
                  Spill av på Spotify
                </a>
              </div>
              {spotifyEmbedUrl && (
                <div className="rounded-xl overflow-hidden border border-border">
                  <iframe
                    src={spotifyEmbedUrl}
                    title="Spotify"
                    className="w-full h-[152px]"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                  />
                </div>
              )}
            </div>
          )}

          {primary === 'spotify' && item.videoUrl?.trim() && youtubeEmbedUrl && (
            <div className="mb-8">
              <div className="rounded-xl overflow-hidden border border-border">
                <iframe
                  src={youtubeEmbedUrl}
                  title={item.title}
                  className="w-full aspect-video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                />
              </div>
            </div>
          )}

          {item.verse && (
            <div className="bg-secondary rounded-xl p-6 border-l-4 border-primary">
              <div className="flex items-center gap-2 text-primary mb-2">
                <BookOpen className="w-5 h-5" />
                <span className="font-medium">Bibelvers</span>
              </div>
              <p className="text-gray-800">{item.verse}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
