import { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router';
import { useData } from '../../context/DataContext';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { ArrowLeft, Save, Eye, Upload, Loader, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { publicAnonKey } from '/utils/supabase/info';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import { fetchFunctionApi } from '../../lib/functionApi';

export function EventEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { events, addEvent, updateEvent } = useData();
  const { accessToken } = useAuth();
  
  const existingEvent = id ? events.find(e => e.id === id) : null;
  
  const [title, setTitle] = useState(existingEvent?.title || '');
  const [date, setDate] = useState(existingEvent?.date || new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(existingEvent?.time || '11:00');
  const [description, setDescription] = useState(existingEvent?.description || '');
  const [location, setLocation] = useState(existingEvent?.location || '');
  const [image, setImage] = useState(existingEvent?.image || '');
  const [status, setStatus] = useState<'published' | 'draft'>(existingEvent?.status || 'draft');
  const [uploading, setUploading] = useState(false);

  const modules = {
    toolbar: [
      [{ header: [1, 2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['link'],
      ['clean'],
    ],
  };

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
          apikey: publicAnonKey,
          Authorization: `Bearer ${accessToken}`,
        },
        body: formData,
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Kunne ikke laste opp bilde');
      }

      const data = await response.json();
      setImage(data.url);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert(`Kunne ikke laste opp bilde: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = (publishStatus: 'published' | 'draft') => {
    if (!title || !date || !time || !description || !location) {
      alert('Vennligst fyll ut alle obligatoriske felt');
      return;
    }

    const eventData = {
      title,
      date,
      time,
      description,
      location,
      image,
      status: publishStatus,
    };

    if (id) {
      updateEvent(id, eventData);
    } else {
      addEvent(eventData);
    }

    navigate('/admin/events');
  };

  return (
    <div>
      <Link
        to="/admin/events"
        className="inline-flex items-center gap-2 text-primary hover:underline mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Tilbake til arrangementer
      </Link>

      <div className="bg-card rounded-xl shadow-sm p-5 sm:p-8">
        <h1 className="text-2xl sm:text-3xl mb-8">
          {id ? 'Rediger arrangement' : 'Nytt arrangement'}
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
              placeholder="F.eks. Søndagsgudstjeneste"
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
            />
          </div>

          {/* Dato og tid */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Dato *
              </label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Klokkeslett *
              </label>
              <input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
          </div>

          {/* Lokasjon */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Lokasjon *
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="F.eks. Hovedsalen, Kirkegata 12"
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>

          {/* Beskrivelse */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Beskrivelse *
            </label>
            <div className="border border-border rounded-lg overflow-hidden">
              <ReactQuill
                theme="snow"
                value={description}
                onChange={setDescription}
                modules={modules}
                placeholder="Beskriv arrangementet..."
                className="bg-card"
              />
            </div>
          </div>

          {/* Bilde */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bilde (valgfritt)
            </label>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="event-image-upload"
                  disabled={uploading || !accessToken}
                />
                <label
                  htmlFor="event-image-upload"
                  className={`px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 cursor-pointer ${
                    uploading || !accessToken
                      ? 'bg-gray-300 text-white cursor-not-allowed'
                      : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  }`}
                >
                  {uploading ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                  {uploading ? 'Laster opp...' : 'Last opp bilde'}
                </label>
                {image && (
                  <button
                    type="button"
                    onClick={() => setImage('')}
                    className="px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 bg-red-500 text-white hover:bg-red-600"
                  >
                    <X className="w-5 h-5" />
                    Fjern bilde
                  </button>
                )}
              </div>
              {!accessToken && (
                <p className="text-sm text-amber-700">
                  Du må være innlogget for å laste opp bilder.
                </p>
              )}
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Eller lim inn bilde URL (https://example.com/image.jpg)"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
              {image && (
                <div className="mt-3">
                  <ImageWithFallback
                    src={image}
                    alt="Forhåndsvisning"
                    className="w-full h-48 object-cover rounded-lg"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <div className="flex flex-wrap gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="draft"
                  checked={status === 'draft'}
                  onChange={(e) => setStatus(e.target.value as 'draft')}
                  className="w-4 h-4 text-primary"
                />
                <span>Utkast</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  value="published"
                  checked={status === 'published'}
                  onChange={(e) => setStatus(e.target.value as 'published')}
                  className="w-4 h-4 text-primary"
                />
                <span>Publisert</span>
              </label>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6 border-t border-border">
            <button
              onClick={() => handleSave('draft')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              <Save className="w-5 h-5" />
              Lagre som utkast
            </button>
            <button
              onClick={() => handleSave('published')}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
            >
              <Eye className="w-5 h-5" />
              Publiser
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
