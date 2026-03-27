import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { GripVertical, Save, Loader, RefreshCw, Plus } from 'lucide-react';
import { useData, PageId, PageLayout, PageSection, PageSectionType } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import { SectionContent } from '../../components/pagebuilder/SectionContent';
import { Switch } from '../../components/ui/switch';
import { publicAnonKey } from '/utils/supabase/info';
import { fetchFunctionApi } from '../../lib/functionApi';

type DragItem = { id: string; index: number };

const pageOptions: Array<{ id: PageId; label: string }> = [
  { id: 'home', label: 'Forside' },
  { id: 'about', label: 'Om oss' },
  { id: 'layout', label: 'Header/Footer' },
];

const sectionLabels: Record<string, string> = {
  slideshow: 'Slideshow',
  'site-header': 'Topp header',
  'site-footer': 'Footer',
  hero: 'Hero',
  welcome: 'Velkomst',
  events: 'Arrangementer',
  news: 'Nyheter',
  cta: 'Kontakt',
  'about-hero': 'Om oss - hero',
  'about-intro': 'Om oss - intro',
  values: 'Verdier',
  leaders: 'Ledere',
  contact: 'Kontakt',
};

const clonePage = (page: PageLayout) => JSON.parse(JSON.stringify(page)) as PageLayout;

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

const sectionOptionsByPage: Record<PageId, Array<{ type: PageSectionType; label: string }>> = {
  home: [{ type: 'slideshow', label: 'Slideshow' }],
  about: [{ type: 'slideshow', label: 'Slideshow' }],
  layout: [
    { type: 'site-header', label: 'Topp header' },
    { type: 'site-footer', label: 'Footer' },
  ],
};

const createSlideshowSection = (): PageSection => ({
  id: `slideshow-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  type: 'slideshow',
  enabled: true,
  data: {
    autoplayMs: 5000,
    slideDurationSeconds: 5,
    slides: [
      {
        id: `slide-${Date.now()}-1`,
        title: 'Velkommen til fellesskap',
        subtitle: 'Et varmt sted for tro, bønn og fellesskap.',
        imageUrl:
          'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1600&q=80',
      },
      {
        id: `slide-${Date.now()}-2`,
        title: 'Sammen i lovsang',
        subtitle: 'Vi samles for å tilbe og oppmuntre hverandre.',
        imageUrl:
          'https://images.unsplash.com/photo-1516280440614-37939bbacd81?auto=format&fit=crop&w=1600&q=80',
      },
      {
        id: `slide-${Date.now()}-3`,
        title: 'Plass for alle',
        subtitle: 'Bli med i et inkluderende kristent fellesskap.',
        imageUrl:
          'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1600&q=80',
      },
    ],
  },
});

const createSiteHeaderSection = (): PageSection => ({
  id: `site-header-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  type: 'site-header',
  enabled: true,
  data: {
    siteName: 'Stange for Jesus',
    siteSubtitle: 'Husmenighet',
    links: [
      { id: 'nav-home', label: 'Hjem', path: '/', enabled: true },
      { id: 'nav-news', label: 'Nyheter', path: '/nyheter', enabled: true },
      { id: 'nav-events', label: 'Kalender', path: '/kalender', enabled: true },
      { id: 'nav-media', label: 'Media', path: '/media', enabled: true },
      { id: 'nav-about', label: 'Om oss', path: '/om-oss', enabled: true },
    ],
  },
});

const createSiteFooterSection = (): PageSection => ({
  id: `site-footer-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  type: 'site-footer',
  enabled: true,
  data: {
    brandTitle: 'Stange for Jesus',
    aboutText: 'En husmenighet som tror på kjærlighet, fellesskap og enkelhet i Jesus.',
    contactTitle: 'Kontakt',
    showContactEmail: true,
    showContactPhone: true,
    contactEmail: 'kontakt@stangeforjesus.no',
    contactPhone: '+47 XXX XX XXX',
    bottomSuffix: 'Med kjærlighet til vår Herre.',
  },
});

const createSectionByType = (type: PageSectionType): PageSection | null => {
  if (type === 'slideshow') {
    return createSlideshowSection();
  }
  if (type === 'site-header') {
    return createSiteHeaderSection();
  }
  if (type === 'site-footer') {
    return createSiteFooterSection();
  }
  return null;
};

function SectionFrame({
  section,
  index,
  moveSection,
  toggleSection,
  children,
}: {
  section: PageSection;
  index: number;
  moveSection: (from: number, to: number) => void;
  toggleSection: (id: string, enabled: boolean) => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const handleRef = useRef<HTMLDivElement | null>(null);

  const [{ isDragging }, drag] = useDrag({
    type: 'SECTION',
    item: () => ({ id: section.id, index }),
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  });

  const [, drop] = useDrop({
    accept: 'SECTION',
    hover: (item: DragItem, monitor) => {
      if (!ref.current) return;
      const dragIndex = item.index;
      const hoverIndex = index;
      if (dragIndex === hoverIndex) return;

      const hoverBoundingRect = ref.current.getBoundingClientRect();
      const hoverMiddleY = (hoverBoundingRect.bottom - hoverBoundingRect.top) / 2;
      const clientOffset = monitor.getClientOffset();
      if (!clientOffset) return;
      const hoverClientY = clientOffset.y - hoverBoundingRect.top;

      if (dragIndex < hoverIndex && hoverClientY < hoverMiddleY) return;
      if (dragIndex > hoverIndex && hoverClientY > hoverMiddleY) return;

      moveSection(dragIndex, hoverIndex);
      item.index = hoverIndex;
    },
  });

  drop(ref);
  drag(handleRef);

  return (
    <div
      ref={ref}
      className={`rounded-2xl border border-border bg-card shadow-sm mb-6 transition-opacity ${
        isDragging ? 'opacity-60' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-b border-border bg-muted/30 rounded-t-2xl">
        <div className="flex items-center gap-3">
          <div ref={handleRef} className="cursor-move text-muted-foreground hover:text-gray-800">
            <GripVertical className="w-5 h-5" />
          </div>
          <span className="font-medium text-foreground">
            {sectionLabels[section.type] || section.type}
          </span>
          {!section.enabled && (
            <span className="text-xs uppercase tracking-wide text-muted-foreground border border-border rounded-full px-2 py-0.5">
              Skjult
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Vis seksjon</span>
          <Switch
            checked={section.enabled}
            onCheckedChange={(checked) => toggleSection(section.id, checked)}
          />
        </div>
      </div>
      <div className={section.enabled ? 'opacity-100' : 'opacity-60'}>
        {children}
      </div>
    </div>
  );
}

export function PageBuilder() {
  const { pages, updatePage, articles, events, loading } = useData();
  const { getAccessToken } = useAuth();
  const [pageId, setPageId] = useState<PageId>('home');
  const [draft, setDraft] = useState<PageLayout | null>(null);
  const [selectedAddType, setSelectedAddType] = useState<PageSectionType | null>('slideshow');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    const page = pages[pageId];
    if (page) {
      setDraft(clonePage(page));
      setDirty(false);
      setSaved(false);
    } else {
      setDraft(null);
    }
  }, [pageId, pages]);

  useEffect(() => {
    const firstOption = sectionOptionsByPage[pageId][0];
    if (firstOption) {
      setSelectedAddType(firstOption.type);
      return;
    }
    setSelectedAddType(null);
  }, [pageId]);

  const lastUpdatedLabel = useMemo(() => {
    if (!draft?.updatedAt) return null;
    return new Date(draft.updatedAt).toLocaleString('nb-NO');
  }, [draft?.updatedAt]);

  const updateSectionData = (sectionId: string, updater: (data: any) => any) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const sections = prev.sections.map((section) =>
        section.id === sectionId ? { ...section, data: updater(section.data) } : section,
      );
      return { ...prev, sections };
    });
    setDirty(true);
    setSaved(false);
  };

  const updateSectionBackground = (sectionId: string, value: string) => {
    const nextValue = value.trim();
    updateSectionData(sectionId, (prev) => {
      const next = { ...(prev || {}) };
      if (!nextValue) {
        delete next.backgroundColor;
        return next;
      }
      next.backgroundColor = value;
      return next;
    });
  };

  const resetSectionBackground = (sectionId: string) => {
    updateSectionData(sectionId, (prev) => {
      const next = { ...(prev || {}) };
      delete next.backgroundColor;
      return next;
    });
  };

  const toggleSection = (sectionId: string, enabled: boolean) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const sections = prev.sections.map((section) =>
        section.id === sectionId ? { ...section, enabled } : section,
      );
      return { ...prev, sections };
    });
    setDirty(true);
    setSaved(false);
  };

  const moveSection = (from: number, to: number) => {
    setDraft((prev) => {
      if (!prev) return prev;
      const nextSections = [...prev.sections];
      const [moved] = nextSections.splice(from, 1);
      nextSections.splice(to, 0, moved);
      return { ...prev, sections: nextSections };
    });
    setDirty(true);
    setSaved(false);
  };

  const handleAddSection = () => {
    if (!selectedAddType) {
      return;
    }
    const newSection = createSectionByType(selectedAddType);
    if (!newSection) {
      return;
    }

    setDraft((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        sections: [...prev.sections, newSection],
      };
    });
    setDirty(true);
    setSaved(false);
  };

  const addableSectionOptions = sectionOptionsByPage[pageId];

  const uploadImage = async (file: File) => {
    const token = await getAccessToken();
    if (!token) {
      throw new Error('Du må være innlogget for å laste opp bilder.');
    }

    const formData = new FormData();
    formData.append('file', file);

    const response = await fetchFunctionApi('/upload/image', {
      method: 'POST',
      headers: {
        apikey: publicAnonKey,
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Innloggingen har utløpt. Logg inn på nytt.');
      }
      const error = await response.json().catch(() => ({}));
      throw new Error(error.error || 'Kunne ikke laste opp bilde');
    }

    const data = await response.json();
    return data.url as string;
  };

  const handlePublish = async () => {
    if (!draft) return;
    try {
      setSaving(true);
      const payload = { ...draft, updatedAt: new Date().toISOString() };
      await updatePage(pageId, payload);
      setSaved(true);
      setDirty(false);
      setTimeout(() => setSaved(false), 3000);
    } catch (error) {
      console.error('Failed to publish page:', error);
      const message = error instanceof Error ? error.message : 'Kunne ikke publisere siden. Vennligst prøv igjen.';
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const page = pages[pageId];
    if (page) {
      setDraft(clonePage(page));
      setDirty(false);
      setSaved(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!draft) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
        <h2 className="text-xl mb-2">Sidebygger er ikke tilgjengelig ennå</h2>
        <p className="text-gray-700">
          Frontend er oppdatert, men Supabase Edge Function mangler fortsatt `/pages/:id`-endepunktene.
          Deploy backend-endringene for å aktivere visuell sidebygging.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl mb-2">Sidebygger</h1>
          <p className="text-muted-foreground">
            Klikk på tekst for å redigere. Dra seksjoner for å endre rekkefølge.
          </p>
          {lastUpdatedLabel && (
            <p className="text-sm text-muted-foreground mt-1">Sist publisert: {lastUpdatedLabel}</p>
          )}
        </div>
        <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3">
          <div className="grid grid-cols-3 sm:inline-flex rounded-lg border border-border overflow-hidden">
            {pageOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setPageId(option.id)}
                className={`px-3 sm:px-4 py-2 text-sm font-medium transition-colors ${
                  pageId === option.id
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-card text-gray-700 hover:bg-gray-100'
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          {addableSectionOptions.length > 0 && selectedAddType && (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <select
                value={selectedAddType}
                onChange={(event) => setSelectedAddType(event.target.value as PageSectionType)}
                className="px-3 py-2 rounded-lg border border-border bg-card text-sm text-gray-700"
              >
                {addableSectionOptions.map((option) => (
                  <option key={option.type} value={option.type}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddSection}
                disabled={saving}
                className="px-4 py-2 rounded-lg border border-border text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                Legg til element
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={handleReset}
            disabled={!dirty || saving}
            className="px-4 py-2 rounded-lg border border-border text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Tilbakestill
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={saving || !dirty}
            className={`px-5 py-2 rounded-lg font-medium transition-colors inline-flex items-center justify-center gap-2 ${
              saved
                ? 'bg-green-500 text-white'
                : 'bg-primary text-primary-foreground hover:bg-primary/90'
            } ${saving || !dirty ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {saving ? <Loader className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            {saved ? 'Publisert!' : saving ? 'Publiserer...' : 'Publiser'}
          </button>
        </div>
      </div>

      <DndProvider backend={HTML5Backend}>
        <div>
          {draft.sections.map((section, index) => (
            <SectionFrame
              key={section.id}
              section={section}
              index={index}
              moveSection={moveSection}
              toggleSection={toggleSection}
            >
              <div className="px-4 py-3 border-b border-border">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="text-sm font-medium text-muted-foreground">Bakgrunn</div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <input
                      type="color"
                      value={
                        (typeof section.data?.backgroundColor === 'string' &&
                          toColorInputValue(section.data.backgroundColor)) ||
                        '#ffffff'
                      }
                      onChange={(e) => updateSectionBackground(section.id, e.target.value)}
                      className="h-9 w-12 rounded-md border border-border bg-background"
                      aria-label="Velg bakgrunnsfarge"
                      title="Velg farge (setter hex-verdi)"
                    />
                    <input
                      type="text"
                      value={typeof section.data?.backgroundColor === 'string' ? section.data.backgroundColor : ''}
                      onChange={(e) => updateSectionBackground(section.id, e.target.value)}
                      className="w-full sm:w-96 px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                      placeholder="For eksempel: #ffffff eller var(--secondary)"
                    />
                    <button
                      type="button"
                      onClick={() => resetSectionBackground(section.id)}
                      className="px-3 py-2 rounded-lg border border-border text-sm text-muted-foreground hover:bg-muted/40"
                    >
                      Nullstill
                    </button>
                  </div>
                </div>
              </div>
              <SectionContent
                section={section}
                editable
                onUpdate={(updater) => updateSectionData(section.id, updater)}
                onImageUpload={uploadImage}
                articles={articles}
                events={events}
              />
            </SectionFrame>
          ))}
        </div>
      </DndProvider>
    </div>
  );
}
