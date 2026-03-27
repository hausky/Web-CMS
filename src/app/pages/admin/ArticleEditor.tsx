import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router';
import { useData } from '../../context/DataContext';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { ArrowLeft, Save, Eye, Upload, Loader, X } from 'lucide-react';
import { ImageWithFallback } from '../../components/figma/ImageWithFallback';
import { useAuth } from '../../context/AuthContext';
import { publicAnonKey } from '/utils/supabase/info';
import { fetchFunctionApi } from '../../lib/functionApi';

export function ArticleEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { articles, addArticle, updateArticle } = useData();
  const { accessToken, user } = useAuth();
  
  const existingArticle = id ? articles.find(a => a.id === id) : null;
  
  const [title, setTitle] = useState(existingArticle?.title || '');
  const [content, setContent] = useState(existingArticle?.content || '');
  const [image, setImage] = useState(existingArticle?.image || '');
  const [author, setAuthor] = useState(existingArticle?.author || '');
  const [date, setDate] = useState(existingArticle?.date || new Date().toISOString().split('T')[0]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Default new articles to the currently logged-in user as author, but keep it editable.
  useEffect(() => {
    if (id) return;
    if (author.trim()) return;
    const nextAuthor = (user?.name ?? '').trim();
    if (nextAuthor) setAuthor(nextAuthor);
  }, [id, author, user?.name, user?.email]);

  const statusLabel = (() => {
    if (!id) return 'Ikke lagret';
    if (!existingArticle) return 'Laster...';
    return existingArticle.status === 'published' ? 'Publisert' : 'Lagret som utkast';
  })();

  const statusPillClass = (() => {
    if (!id) return 'bg-gray-100 text-gray-700';
    if (!existingArticle) return 'bg-gray-100 text-gray-700';
    return existingArticle.status === 'published'
      ? 'bg-green-100 text-green-700'
      : 'bg-yellow-100 text-yellow-700';
  })();

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      ['link'],
      ['clean']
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
      setImage(data.url);
    } catch (error) {
      console.error('Error uploading image:', error);
      alert(`Kunne ikke laste opp bilde: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (publishStatus: 'published' | 'draft') => {
    if (!title || !content || !author) {
      alert('Vennligst fyll ut alle obligatoriske felt');
      return;
    }

    const articleData = {
      title,
      content,
      // Keep empty when not provided; callers should render conditionally.
      image: image.trim(),
      author,
      date,
      status: publishStatus,
    };

    try {
      setSaving(true);
      if (id) {
        await updateArticle(id, articleData);
      } else {
        await addArticle(articleData);
      }
      navigate('/admin/articles');
    } catch (error) {
      console.error('Error saving article:', error);
      alert(`Kunne ikke lagre artikkel: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Link
        to="/admin/articles"
        className="inline-flex items-center gap-2 text-primary hover:underline mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Tilbake til artikler
      </Link>

      <div className="bg-card rounded-xl shadow-sm p-5 sm:p-8">
        <h1 className="text-2xl sm:text-3xl mb-8">
          {id ? 'Rediger artikkel' : 'Ny artikkel'}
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
              placeholder="Skriv en engasjerende tittel..."
              className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent text-lg"
            />
          </div>

          {/* Bilde URL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bilde
            </label>
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                  id="image-upload"
                  disabled={uploading}
                />
                <label
                  htmlFor="image-upload"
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

          {/* Innhold */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Innhold *
            </label>
            <div className="border border-border rounded-lg overflow-hidden">
              <ReactQuill
                theme="snow"
                value={content}
                onChange={setContent}
                modules={modules}
                placeholder="Skriv artikkelinnholdet her..."
                className="bg-card"
              />
            </div>
          </div>

          {/* Forfatter og dato */}
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Forfatter *
              </label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Navn på forfatter"
                className="w-full px-4 py-3 border border-border rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent"
              />
            </div>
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

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 pt-6 border-t border-border">
            <button
              onClick={() => handleSave('draft')}
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              <Save className="w-5 h-5" />
              {saving ? 'Lagrer...' : 'Lagre som utkast'}
            </button>
            <button
              onClick={() => handleSave('published')}
              disabled={saving}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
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
