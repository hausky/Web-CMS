import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router';
import { useData } from '../../context/DataContext';
import { ArrowLeft, Save, Eye, Upload, Loader, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { publicAnonKey } from '/utils/supabase/info';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import { fetchFunctionApi } from '../../lib/functionApi';
import { getSpotifyEmbedUrl, getYouTubeEmbedUrl } from '../../lib/mediaUrls';

export function MediaEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { media, addMedia, updateMedia } = useData();
  const { accessToken } = useAuth();
  
  const existingMedia = id ? media.find(m => m.id === id) : null;
  
  const [title, setTitle] = useState(existingMedia?.title || '');
  const [videoUrl, setVideoUrl] = useState(existingMedia?.videoUrl || '');
  const [spotifyUrl, setSpotifyUrl] = useState(existingMedia?.spotifyUrl || '');
  const [primarySource, setPrimarySource] = useState<'youtube' | 'spotify'>(
    existingMedia?.primarySource ||
      ((existingMedia?.spotifyUrl && !existingMedia?.videoUrl) ? 'spotify' : 'youtube')
  );
  const [description, setDescription] = useState(existingMedia?.description || '');
  const [theme, setTheme] = useState(existingMedia?.theme || '');
  const [pastor, setPastor] = useState(existingMedia?.pastor || '');
  const [verse, setVerse] = useState(existingMedia?.verse || '');
  const [date, setDate] = useState(existingMedia?.date || new Date().toISOString().split('T')[0]);
  const [thumbnail, setThumbnail] = useState(existingMedia?.thumbnail || '');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const statusLabel = (() => {
    if (!id) return 'Ikke lagret';
    if (!existingMedia) return 'Laster...';
    return existingMedia.status === 'published' ? 'Publisert' : 'Lagret som utkast';
  })();

  const statusPillClass = (() => {
    if (!id) return 'bg-gray-100 text-gray-700';
    if (!existingMedia) return 'bg-gray-100 text-gray-700';
    return existingMedia.status === 'published'
      ? 'bg-green-100 text-green-700'
      : 'bg-yellow-100 text-yellow-700';
  })();

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0 || !accessToken) {
      return;
    }

    const file = e.target.files[0];

    try {
      setUploading(true);
      
      const formData = new FormData();
      formData.append('file', file);

      const response = await fetchFunctionApi('/upload/image', {
        method: 'POST',
        headers: {
          'apikey': publicAnonKey,
          'Authorization': `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Kunne ikke laste opp bilde');
      }

      const data = await response.json();
      setThumbnail(data.url);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert(`Kunne ikke laste opp bilde: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (publishStatus: 'published' | 'draft') => {
    if (!title || !description || !theme || !pastor) {
      alert('Vennligst fyll ut alle obligatoriske felt');
      return;
    }

    const trimmedYoutube = videoUrl.trim();
    const trimmedSpotify = spotifyUrl.trim();

    const youtubeEmbed = trimmedYoutube ? getYouTubeEmbedUrl(trimmedYoutube) : null;
    const spotifyEmbed = trimmedSpotify ? getSpotifyEmbedUrl(trimmedSpotify) : null;

    if (primarySource === 'youtube') {
      if (!trimmedYoutube || !youtubeEmbed) {
        alert('Velg en gyldig YouTube-lenke (watch, youtu.be, embed, shorts) eller video-ID.');
        return;
      }
    }

    if (primarySource === 'spotify') {
      if (!trimmedSpotify || !spotifyEmbed) {
        alert('Velg en gyldig Spotify-lenke fra open.spotify.com (episode/track/show/playlist/album).');
        return;
      }
    }

    // If user filled the secondary link, validate it too.
    if (trimmedYoutube && !youtubeEmbed) {
      alert('YouTube-lenken ser ikke gyldig ut.');
      return;
    }
    if (trimmedSpotify && !spotifyEmbed) {
      alert('Spotify-lenken ser ikke gyldig ut.');
      return;
    }

    const mediaData = {
      title,
      primarySource,
      videoUrl: youtubeEmbed || '',
      spotifyUrl: trimmedSpotify,
      description,
      theme,
      pastor,
      verse,
      date,
      status: publishStatus,
      thumbnail: thumbnail.trim(),
    };

    try {
      setSaving(true);
      if (id) {
        await updateMedia(id, mediaData);
      } else {
        await addMedia(mediaData);
      }
      navigate('/admin/media');
    } catch (error) {
      console.error('Error saving media:', error);
      alert(`Kunne ikke lagre media: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Link
        to="/admin/media"
        className="inline-flex items-center gap-2 text-primary hover:underline mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Tilbake til media
      </Link>

      <div className="bg-card rounded-xl shadow-sm p-5 sm:p-8">
        <h1 className="text-2xl sm:text-3xl mb-8">
          {id ? 'Rediger media' : 'Ny media'}
        </h1>

        <div className="space-y-6">
          {/* Tittel */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tittel *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="F.eks. Guds kjærlighet i hverdagen"
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
            />
          </div>

          {/* Primary Source */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Media type *
            </label>
            <select
              value={primarySource}
              onChange={(e) => setPrimarySource(e.target.value as 'youtube' | 'spotify')}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="youtube">YouTube</option>
              <option value="spotify">Spotify</option>
            </select>
          </div>

          {/* YouTube URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              YouTube lenke {primarySource === 'youtube' ? '*' : '(valgfritt)'}
            </label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=... (eller youtu.be/...)"
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
            <p className="text-sm text-muted-foreground mt-1">
              Du kan lime inn vanlig YouTube-lenke, youtu.be-lenke eller embed-lenke.
            </p>
          </div>

          {/* Spotify URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Spotify lenke {primarySource === 'spotify' ? '*' : '(valgfritt)'}
            </label>
            <input
              type="url"
              value={spotifyUrl}
              onChange={(e) => setSpotifyUrl(e.target.value)}
              placeholder="https://open.spotify.com/episode/... (eller track/show/playlist/album)"
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Beskrivelse */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse *
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Beskriv innholdet i talen..."
              rows={5}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Tema og pastor */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Tema *
              </label>
              <input
                type="text"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="F.eks. Kjærlighet, Tro, Håp"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Taler *
              </label>
              <input
                type="text"
                value={pastor}
                onChange={(e) => setPastor(e.target.value)}
                placeholder="F.eks. Pastor Johannes Hansen"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {/* Bibelvers */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bibelvers (valgfritt)
            </label>
            <input
              type="text"
              value={verse}
              onChange={(e) => setVerse(e.target.value)}
              placeholder="F.eks. Johannes 3:16"
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Dato */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Dato
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <span className={`inline-flex px-3 py-1 rounded-full text-sm ${statusPillClass}`}>
              {statusLabel}
            </span>
          </div>

          {/* Thumbnail */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Thumbnail / Forsidebilde (valgfritt)
            </label>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="thumbnail-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="thumbnail-upload"
                  className={`px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 cursor-pointer ${
                    uploading ? 'bg-gray-300 text-white cursor-not-allowed' : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  {uploading ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                  {uploading ? 'Laster opp...' : 'Last opp bilde'}
                </label>
                {thumbnail && (
                  <button
                    type="button"
                    onClick={() => setThumbnail('')}
                    className="px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 bg-red-500 text-white hover:bg-red-600"
                  >
                    <X className="w-5 h-5" />
                    Fjern bilde
                  </button>
                )}
              </div>
              <input
                type="url"
                value={thumbnail}
                onChange={(e) => setThumbnail(e.target.value)}
                placeholder="Eller lim inn bilde URL (https://example.com/image.jpg)"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              {thumbnail && (
                <div className="mt-3">
                  <ImageWithFallback
                    src={thumbnail}
                    alt="Forhåndsvisning"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6 border-t border-border">
            <button
              onClick={() => handleSave('draft')}
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Lagrer...' : 'Lagre som utkast'}
            </button>
            <button
              onClick={() => handleSave('published')}
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Eye className="w-5 h-5" />
              {saving ? 'Lagrer...' : 'Publiser'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
