import { useState } from 'react';
import { Link } from 'react-router';
import { useData } from '../context/DataContext';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Music, Play } from 'lucide-react';
import { getYouTubeThumbnailUrl } from '../lib/mediaUrls';

export function Media() {
  const { media } = useData();
  const [selectedTheme, setSelectedTheme] = useState<string>('all');
  const [selectedPastor, setSelectedPastor] = useState<string>('all');
  
  const publishedMedia = media.filter(m => m.status === 'published');
  
  const themes = ['all', ...Array.from(new Set(publishedMedia.map(m => m.theme)))];
  const pastors = ['all', ...Array.from(new Set(publishedMedia.map(m => m.pastor)))];
  
  const filteredMedia = publishedMedia.filter(m => {
    if (selectedTheme !== 'all' && m.theme !== selectedTheme) return false;
    if (selectedPastor !== 'all' && m.pastor !== selectedPastor) return false;
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-12">
        <h1 className="text-3xl md:text-5xl mb-4">Media</h1>
        <p className="text-lg md:text-xl text-gray-700">
          Videoer, lyd og mer
        </p>
      </div>

      {/* Filters */}
      <div className="bg-card rounded-xl p-6 shadow-md mb-8">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrer på tema
            </label>
            <select
              value={selectedTheme}
              onChange={(e) => setSelectedTheme(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {themes.map(theme => (
                <option key={theme} value={theme}>
                  {theme === 'all' ? 'Alle temaer' : theme}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filtrer på taler
            </label>
            <select
              value={selectedPastor}
              onChange={(e) => setSelectedPastor(e.target.value)}
              className="w-full px-4 py-2 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              {pastors.map(pastor => (
                <option key={pastor} value={pastor}>
                  {pastor === 'all' ? 'Alle talere' : pastor}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Media Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredMedia.map((item) => (
          <Link
            key={item.id}
            to={`/media/${item.id}`}
            className="group bg-card rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow"
          >
            <div className="relative aspect-video bg-gradient-to-br from-gray-900 to-gray-700">
              {(() => {
                const primary = item.primarySource ?? (item.spotifyUrl && !item.videoUrl ? 'spotify' : 'youtube');
                const thumb =
                  item.thumbnail?.trim() ||
                  (primary === 'youtube' ? getYouTubeThumbnailUrl(item.videoUrl || '') : null);
                if (!thumb) return null;

                return (
                  <img
                    src={thumb}
                    alt={item.title}
                    className="w-full h-full object-cover opacity-80"
                    onError={(e) => {
                      const img = e.currentTarget;
                      const alreadyFallback = img.dataset.fallback === '1';
                      if (!alreadyFallback && img.src.includes('/maxresdefault.jpg')) {
                        img.dataset.fallback = '1';
                        img.src = img.src.replace('/maxresdefault.jpg', '/hqdefault.jpg');
                        return;
                      }
                      img.style.display = 'none';
                    }}
                  />
                );
              })()}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-16 bg-card/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                  {(() => {
                    const primary = item.primarySource ?? (item.spotifyUrl && !item.videoUrl ? 'spotify' : 'youtube');
                    return primary === 'spotify' ? (
                      <Music className="w-8 h-8 text-primary" />
                    ) : (
                      <Play className="w-8 h-8 text-primary" />
                    );
                  })()}
                </div>
              </div>
            </div>
            <div className="p-6">
              <div className="text-sm text-muted-foreground mb-2">
                {format(new Date(item.date), 'd. MMMM yyyy', { locale: nb })}
              </div>
              <h3 className="text-xl mb-2 group-hover:text-primary transition-colors">
                {item.title}
              </h3>
              <p className="text-gray-700 text-sm mb-3 line-clamp-2">
                {item.description}
              </p>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="px-2 py-1 bg-gray-100 rounded">{item.theme}</span>
                <span>•</span>
                <span>{item.pastor}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filteredMedia.length === 0 && (
        <div className="text-center py-16">
          <p className="text-xl text-muted-foreground">Ingen media funnet med de valgte filtrene.</p>
        </div>
      )}
    </div>
  );
}
