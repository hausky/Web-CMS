import { Link } from 'react-router';
import { useData } from '../../context/DataContext';
import { Plus, Edit, Trash2, Video } from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { getYouTubeThumbnailUrl } from '../../lib/mediaUrls';

export function MediaList() {
  const { media, deleteMedia } = useData();

  const handleDelete = (id: string, title: string) => {
    if (window.confirm(`Er du sikker på at du vil slette "${title}"?`)) {
      deleteMedia(id);
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl mb-2">Media</h1>
          <p className="text-muted-foreground">Administrer alt media</p>
        </div>
        <Link
          to="/admin/media/new"
          className="inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Legg til media
        </Link>
      </div>

      {media.length === 0 ? (
        <div className="bg-card rounded-xl p-12 text-center shadow-sm">
          <Video className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl mb-2">Ingen media ennå</h2>
          <p className="text-muted-foreground mb-6">Kom i gang ved å legge til ditt første media</p>
          <Link
            to="/admin/media/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <Plus className="w-5 h-5" />
            Legg til media
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {media
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .map((item) => (
              <div key={item.id} className="bg-card rounded-xl shadow-sm overflow-hidden">
                <div className="aspect-video bg-gradient-to-br from-gray-900 to-gray-700">
                  {(() => {
                    const primary = item.primarySource ?? (item.spotifyUrl && !item.videoUrl ? 'spotify' : 'youtube');
                    const thumb =
                      item.thumbnail?.trim() ||
                      (primary === 'youtube' ? getYouTubeThumbnailUrl(item.videoUrl || '') : null);
                    if (!thumb) {
                      return (
                        <div className="w-full h-full flex items-center justify-center" aria-hidden="true">
                          <Video className="w-10 h-10 text-white/70" />
                        </div>
                      );
                    }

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
                </div>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                      <h3 className="text-xl mb-2">{item.title}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
                        <span className="px-2 py-1 bg-gray-100 rounded">{item.theme}</span>
                        <span>•</span>
                        <span>{item.pastor}</span>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(item.date), 'd. MMM yyyy', { locale: nb })}
                      </p>
                    </div>
                    <span
                      className={`px-3 py-1 rounded-full text-sm whitespace-nowrap ${
                        item.status === 'published'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-yellow-100 text-yellow-700'
                      }`}
                    >
                      {item.status === 'published' ? 'Publisert' : 'Utkast'}
                    </span>
                    </div>
                    <p className="text-gray-700 text-sm line-clamp-2 mb-4">
                      {item.description}
                    </p>
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <Link
                        to={`/admin/media/${item.id}`}
                        className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                        Rediger
                      </Link>
                      <button
                        onClick={() => handleDelete(item.id, item.title)}
                        className="px-4 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
