import { useState, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { Save, Settings, Loader, Upload, X, Image as ImageIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { publicAnonKey } from '/utils/supabase/info';
import { fetchFunctionApi } from '../../lib/functionApi';
import { DEFAULT_THEME_VARS, THEME_VAR_DEFS } from '../../lib/themeVars';

export function SiteSettings() {
  const { settings, updateSettings } = useData();
  const { getAccessToken } = useAuth();
  const [formData, setFormData] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [logoUploading, setLogoUploading] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [faviconUploading, setFaviconUploading] = useState(false);
  const [faviconPreview, setFaviconPreview] = useState<string | null>(null);

  useEffect(() => {
    if (settings) {
      setFormData(settings);
      setLogoPreview(settings.logoUrl || null);
      setFaviconPreview(settings.faviconUrl || null);
    }
  }, [settings]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData) return;

    try {
      setSaving(true);
      await updateSettings(formData);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to save settings:', error);
      alert('Kunne ikke lagre innstillinger. Vennligst prøv igjen.');
    } finally {
      setSaving(false);
    }
  };

  const uploadImageAsset = async (file: File, endpoint: string, label: string) => {
    try {
      const token = await getAccessToken();

      if (!token) {
        throw new Error('Innloggingen har utløpt. Logg inn på nytt og prøv igjen.');
      }

      const uploadData = new FormData();
      uploadData.append('file', file);

      const response = await fetchFunctionApi(endpoint, {
        method: 'POST',
        headers: {
          apikey: publicAnonKey,
          Authorization: `Bearer ${token}`,
        },
        body: uploadData,
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('Innloggingen har utløpt. Logg inn på nytt.');
        }
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `Kunne ikke laste opp ${label} (${response.status})`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error uploading ${label}:`, error);
      throw error;
    }
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }

    const file = e.target.files[0];

    try {
      setLogoUploading(true);
      const data = await uploadImageAsset(file, '/upload/logo', 'logo');
      setLogoPreview(data.url);
      setFormData((prev) => (prev ? { ...prev, logoUrl: data.url } : null));
      setSaved(false);
    } catch (error) {
      alert(`Kunne ikke laste opp logo: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    } finally {
      setLogoUploading(false);
    }
  };

  const handleLogoRemove = () => {
    setLogoPreview(null);
    setFormData((prev) => (prev ? { ...prev, logoUrl: null } : null));
    setSaved(false);
  };

  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) {
      return;
    }

    const file = e.target.files[0];

    try {
      setFaviconUploading(true);
      const data = await uploadImageAsset(file, '/upload/favicon', 'favicon');
      setFaviconPreview(data.url);
      setFormData((prev) => (prev ? { ...prev, faviconUrl: data.url } : null));
      setSaved(false);
    } catch (error) {
      alert(`Kunne ikke laste opp favicon: ${error instanceof Error ? error.message : 'Ukjent feil'}`);
    } finally {
      setFaviconUploading(false);
    }
  };

  const handleFaviconRemove = () => {
    setFaviconPreview(null);
    setFormData((prev) => (prev ? { ...prev, faviconUrl: null } : null));
    setSaved(false);
  };

  const toColorInputValue = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed.startsWith('#')) return null;
    const hex = trimmed.slice(1);
    if (/^[0-9a-fA-F]{6}$/.test(hex)) return `#${hex.toLowerCase()}`;
    if (/^[0-9a-fA-F]{3}$/.test(hex)) {
      const expanded = hex
        .split('')
        .map((c) => `${c}${c}`)
        .join('')
        .toLowerCase();
      return `#${expanded}`;
    }
    return null;
  };

  const handleThemeVarChange = (key: string, value: string) => {
    setFormData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        themeVars: {
          ...(prev.themeVars || {}),
          [key]: value,
        },
      };
    });
    setSaved(false);
  };

  const handleThemeReset = () => {
    setFormData((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        themeVars: {
          ...DEFAULT_THEME_VARS,
        },
      };
    });
    setSaved(false);
  };

  if (!formData) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl mb-2 flex items-center gap-3">
            <Settings className="w-8 h-8 text-primary" />
            Nettside Innstillinger
          </h1>
          <p className="text-muted-foreground">
            Header, footer og sideinnhold redigeres i Sidebygger. Her styrer du navn, logo, favicon og farger.
          </p>
        </div>
        <button
          onClick={handleSubmit}
          disabled={saving}
          className={`w-full sm:w-auto px-6 py-3 rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2 ${
            saved
              ? 'bg-green-500 text-white'
              : 'bg-primary text-primary-foreground hover:bg-primary/90'
          } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {saving ? <Loader className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {saved ? 'Lagret!' : saving ? 'Lagrer...' : 'Lagre endringer'}
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl mb-6">Nettsidenavn</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Navn</label>
              <input
                type="text"
                value={formData.siteName || ''}
                onChange={(e) => {
                  setFormData((prev) => (prev ? { ...prev, siteName: e.target.value } : prev));
                  setSaved(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Stange for Jesus"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">Undertittel</label>
              <input
                type="text"
                value={formData.siteSubtitle || ''}
                onChange={(e) => {
                  setFormData((prev) => (prev ? { ...prev, siteSubtitle: e.target.value } : prev));
                  setSaved(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="Husmenighet"
              />
            </div>
          </div>
          <p className="text-sm text-muted-foreground mt-4">
            Tips: I Sidebygger kan du overstyre navn/undertittel for Header (Topp header) om du vil.
          </p>
        </div>

        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl mb-2">Deling (Facebook, Messenger osv.)</h2>
          <p className="text-sm text-muted-foreground mb-6">
            Dette er teksten som brukes i link-forhåndsvisning når noen limer inn URLen til nettsiden.
            Merk: Facebook kan cache forhåndsvisningen, så endringer kan ta litt tid å vises.
          </p>

          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium mb-2">Tittel i forhåndsvisning</label>
              <input
                type="text"
                value={formData.sharePreviewTitle || ''}
                onChange={(e) => {
                  setFormData((prev) => (prev ? { ...prev, sharePreviewTitle: e.target.value } : prev));
                  setSaved(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder={formData.siteName || 'Stange for Jesus'}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Beskrivelse i forhåndsvisning</label>
              <textarea
                value={formData.sharePreviewDescription || ''}
                onChange={(e) => {
                  setFormData((prev) => (prev ? { ...prev, sharePreviewDescription: e.target.value } : prev));
                  setSaved(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent min-h-24"
                placeholder="Kort beskrivelse (1-2 setninger)"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Bilde-URL (valgfritt)</label>
              <input
                type="url"
                value={formData.sharePreviewImageUrl || ''}
                onChange={(e) => {
                  setFormData((prev) => (prev ? { ...prev, sharePreviewImageUrl: e.target.value } : prev));
                  setSaved(false);
                }}
                className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                placeholder="https://..."
              />
              <p className="text-xs text-muted-foreground mt-2">
                Hvis tomt brukes logo/hero-bilde automatisk. Anbefalt størrelse: 1200x630.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl mb-6">Logo</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Last opp logo</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  className="hidden"
                  id="logo-upload"
                  disabled={logoUploading}
                />
                <label
                  htmlFor="logo-upload"
                  className={`px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 cursor-pointer ${
                    logoUploading ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  } ${logoUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {logoUploading ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                  {logoUploading ? 'Laster opp...' : 'Last opp logo'}
                </label>
                {logoPreview && (
                  <button
                    type="button"
                    onClick={handleLogoRemove}
                    className="px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 bg-red-500 text-white hover:bg-red-600"
                  >
                    <X className="w-5 h-5" />
                    Fjern logo
                  </button>
                )}
              </div>
            </div>

            {logoPreview && (
              <div className="mt-4">
                <ImageIcon className="w-10 h-10 text-primary" />
                <img src={logoPreview} alt="Logo preview" className="w-40 h-40 object-contain mt-2" />
              </div>
            )}
          </div>
        </div>

        <div className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <h2 className="text-2xl mb-6">Favicon</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Last opp favicon (ICO, PNG, SVG)</label>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="file"
                  accept=".ico,image/x-icon,image/vnd.microsoft.icon,image/png,image/svg+xml,image/webp,image/jpeg"
                  onChange={handleFaviconUpload}
                  className="hidden"
                  id="favicon-upload"
                  disabled={faviconUploading}
                />
                <label
                  htmlFor="favicon-upload"
                  className={`px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 cursor-pointer ${
                    faviconUploading ? 'bg-muted text-muted-foreground' : 'bg-primary text-primary-foreground hover:bg-primary/90'
                  } ${faviconUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {faviconUploading ? (
                    <Loader className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                  {faviconUploading ? 'Laster opp...' : 'Last opp favicon'}
                </label>
                {faviconPreview && (
                  <button
                    type="button"
                    onClick={handleFaviconRemove}
                    className="px-4 py-2 rounded-lg font-medium transition-colors inline-flex items-center gap-2 bg-red-500 text-white hover:bg-red-600"
                  >
                    <X className="w-5 h-5" />
                    Fjern favicon
                  </button>
                )}
              </div>
            </div>

            {faviconPreview && (
              <div className="mt-4 flex items-center gap-3">
                <ImageIcon className="w-6 h-6 text-primary" />
                <img src={faviconPreview} alt="Favicon preview" className="w-10 h-10 object-contain rounded" />
                <span className="text-sm text-muted-foreground">Favicon oppdateres etter lagring.</span>
              </div>
            )}
          </div>
        </div>

        <details className="bg-card rounded-xl p-6 shadow-sm border border-border">
          <summary className="cursor-pointer select-none">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl">Farger (avansert)</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Endrer CSS-variabler som brukes på hele nettsiden.
                </p>
              </div>
              <button
                type="button"
                onClick={(event) => {
                  event.preventDefault();
                  handleThemeReset();
                }}
                className="px-4 py-2 rounded-lg font-medium transition-colors bg-secondary text-secondary-foreground hover:bg-secondary/80"
              >
                Tilbakestill farger
              </button>
            </div>
          </summary>

          <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            {THEME_VAR_DEFS.map((def) => {
              const value = formData.themeVars?.[def.key] ?? '';
              const colorValue =
                toColorInputValue(value) ||
                toColorInputValue(DEFAULT_THEME_VARS[def.key] || '') ||
                '#000000';
              return (
                <div key={def.key} className="rounded-lg border border-border bg-background p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{def.label}</div>
                      {def.description ? (
                        <div className="text-xs text-muted-foreground mt-1">{def.description}</div>
                      ) : null}
                      <div className="text-xs text-muted-foreground mt-1 font-mono">{def.key}</div>
                    </div>
                    <input
                      type="color"
                      value={colorValue}
                      onChange={(e) => handleThemeVarChange(def.key, e.target.value)}
                      className="h-10 w-14 rounded-md border border-border bg-background"
                      aria-label={`Velg farge for ${def.label}`}
                      title="Velg farge (setter hex-verdi)"
                    />
                  </div>
                  <input
                    type="text"
                    value={value}
                    onChange={(e) => handleThemeVarChange(def.key, e.target.value)}
                    className="mt-3 w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground focus:ring-2 focus:ring-primary focus:border-transparent"
                    placeholder="For eksempel: #ffffff, rgba(...), oklch(...), var(--primary)"
                  />
                </div>
              );
            })}
          </div>
        </details>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className={`w-full sm:w-auto px-8 py-3 rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2 ${
              saved
                ? 'bg-green-500 text-white'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            } ${saving ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {saving ? <Loader className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
            {saved ? 'Lagret!' : saving ? 'Lagrer...' : 'Lagre endringer'}
          </button>
        </div>
      </form>
    </div>
  );
}
