import { Link } from 'react-router';
import { ReactNode, useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Heart,
  Video,
  ArrowRight,
  MapPin,
  Users,
  Target,
  Sparkles,
  BookOpen,
  HandHeart,
  MessageCircle,
  Globe,
  Phone,
  Mail,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Plus,
  Trash2,
} from 'lucide-react';
import { format } from 'date-fns';
import { nb } from 'date-fns/locale';
import { Article, Event, PageSection } from '../../context/DataContext';
import { EditableText } from './EditableText';
import { EditableImage } from './EditableImage';
import { LocationMap } from '../LocationMap';
import { ImageWithFallback } from '../figma/ImageWithFallback';

interface SectionContentProps {
  section: PageSection;
  editable?: boolean;
  onUpdate?: (updater: (data: any) => any) => void;
  onImageUpload?: (file: File) => Promise<string>;
  articles?: Article[];
  events?: Event[];
}

const makeIcon = (Icon: any, className: string) => <Icon className={className} />;

const iconOptions = [
  { value: 'heart', label: 'Hjerte', node: makeIcon(Heart, 'w-8 h-8 text-primary') },
  { value: 'users', label: 'Fellesskap', node: makeIcon(Users, 'w-8 h-8 text-primary') },
  { value: 'target', label: 'Maal', node: makeIcon(Target, 'w-8 h-8 text-primary') },
  { value: 'sparkles', label: 'Glede', node: makeIcon(Sparkles, 'w-8 h-8 text-primary') },
  { value: 'book', label: 'Bibel', node: makeIcon(BookOpen, 'w-8 h-8 text-primary') },
  { value: 'handheart', label: 'Omsorg', node: makeIcon(HandHeart, 'w-8 h-8 text-primary') },
  { value: 'message', label: 'Samtale', node: makeIcon(MessageCircle, 'w-8 h-8 text-primary') },
  { value: 'globe', label: 'Verden', node: makeIcon(Globe, 'w-8 h-8 text-primary') },
] as const;

const iconNodes: Record<string, ReactNode> = Object.fromEntries(
  iconOptions.map((opt) => [opt.value, opt.node]),
);

const defaultSubtitleText = 'Klikk for å redigere...';

type SlideshowSlide = {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
};

type HeaderLink = {
  id: string;
  label: string;
  path: string;
  enabled: boolean;
};

const createDefaultSlide = (index: number): SlideshowSlide => ({
  id: `slide-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: `Slide ${index + 1}`,
  subtitle: 'Klikk for å redigere tekst.',
  imageUrl:
    'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1600&q=80',
});

const normalizeSlides = (slides: any): SlideshowSlide[] => {
  if (!Array.isArray(slides) || slides.length === 0) {
    return [createDefaultSlide(0)];
  }

  return slides.map((slide, index) => ({
    id: slide?.id || `slide-${Date.now()}-${index}`,
    title: slide?.title || `Slide ${index + 1}`,
    subtitle: slide?.subtitle || '',
    imageUrl:
      slide?.imageUrl ||
      'https://images.unsplash.com/photo-1504052434569-70ad5836ab65?auto=format&fit=crop&w=1600&q=80',
  }));
};

const normalizeSlideshowDurationSeconds = (slideshowData: any) => {
  const fromSeconds = Number(slideshowData?.slideDurationSeconds);
  if (Number.isFinite(fromSeconds) && fromSeconds >= 1) {
    return Math.round(fromSeconds);
  }

  const fromAutoplayMs = Number(slideshowData?.autoplayMs);
  if (Number.isFinite(fromAutoplayMs) && fromAutoplayMs >= 1000) {
    return Math.max(1, Math.round(fromAutoplayMs / 1000));
  }

  return 5;
};

const defaultHeroBackgroundImage =
  'https://images.unsplash.com/photo-1636077350194-2f86d7a859a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lJTIwZmVsbG93c2hpcCUyMGxpdmluZyUyMHJvb20lMjBiaWJsZXxlbnwxfHx8fDE3NzA4OTczNTd8MA&ixlib=rb-4.1.0&q=80&w=1080';

const normalizeHeroBackgroundImages = (heroData: any): string[] => {
  const fromList = Array.isArray(heroData?.backgroundImageUrls)
    ? heroData.backgroundImageUrls
        .map((imageUrl: unknown) => (typeof imageUrl === 'string' ? imageUrl.trim() : ''))
        .filter(Boolean)
    : [];

  if (fromList.length > 0) {
    return fromList;
  }

  const singleUrl =
    typeof heroData?.backgroundImageUrl === 'string' ? heroData.backgroundImageUrl.trim() : '';

  return [singleUrl || defaultHeroBackgroundImage];
};

const normalizeHeroSlideDurationSeconds = (heroData: any) => {
  const value = Number(heroData?.slideDurationSeconds);
  if (Number.isFinite(value) && value >= 1) {
    return Math.round(value);
  }
  return 5;
};

const createDefaultHeaderLink = (index: number): HeaderLink => ({
  id: `header-link-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  label: index === 0 ? 'Hjem' : `Lenke ${index + 1}`,
  path: index === 0 ? '/' : '/',
  enabled: true,
});

const normalizeHeaderLinks = (links: any): HeaderLink[] => {
  if (!Array.isArray(links) || links.length === 0) {
    return [
      { id: 'nav-home', label: 'Hjem', path: '/', enabled: true },
      { id: 'nav-news', label: 'Nyheter', path: '/nyheter', enabled: true },
      { id: 'nav-events', label: 'Kalender', path: '/kalender', enabled: true },
      { id: 'nav-media', label: 'Media', path: '/media', enabled: true },
      { id: 'nav-about', label: 'Om oss', path: '/om-oss', enabled: true },
    ];
  }

  return links.map((link, index) => ({
    id: link?.id || `header-link-${Date.now()}-${index}`,
    label: link?.label || `Lenke ${index + 1}`,
    path: link?.path || '/',
    enabled: link?.enabled !== false,
  }));
};

const resolveSectionBackgroundStyle = (data: any) => {
  const raw = data?.backgroundColor;
  if (typeof raw !== 'string') return undefined;
  const value = raw.trim();
  if (!value) return undefined;
  return { backgroundColor: value } as const;
};

function SiteHeaderSection({
  data,
  editable,
  onUpdate,
}: {
  data: any;
  editable: boolean;
  onUpdate?: (updater: (data: any) => any) => void;
}) {
  const links = normalizeHeaderLinks(data?.links);
  const visibleLinks = links.filter((link) => link.enabled);
  const sectionStyle = resolveSectionBackgroundStyle(data);

  const updateLinks = (updater: (links: HeaderLink[]) => HeaderLink[]) => {
    if (!onUpdate) return;
    onUpdate((prev) => {
      const currentLinks = normalizeHeaderLinks(prev?.links);
      return {
        ...prev,
        links: updater(currentLinks),
      };
    });
  };

  return (
    <section className="p-6" style={sectionStyle}>
      <EditableText
        as="h3"
        value={data.siteName || 'Stange for Jesus'}
        editable={editable}
        onChange={(value) => onUpdate?.((prev) => ({ ...prev, siteName: value }))}
        className="text-2xl mb-1"
      />
      <EditableText
        as="p"
        value={data.siteSubtitle || 'Husmenighet'}
        editable={editable}
        onChange={(value) => onUpdate?.((prev) => ({ ...prev, siteSubtitle: value }))}
        className="text-muted-foreground mb-6"
      />

      <div className="space-y-3">
        {links.map((link, index) => (
          <div key={link.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
            <input
              type="text"
              value={link.label}
              onChange={(event) =>
                updateLinks((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, label: event.target.value } : item,
                  ),
                )
              }
              className="md:col-span-4 px-3 py-2 border border-border rounded-lg text-sm"
              placeholder="Lenketekst"
              disabled={!editable}
            />
            <input
              type="text"
              value={link.path}
              onChange={(event) =>
                updateLinks((current) =>
                  current.map((item, i) =>
                    i === index ? { ...item, path: event.target.value } : item,
                  ),
                )
              }
              className="md:col-span-5 px-3 py-2 border border-border rounded-lg text-sm"
              placeholder="/sti"
              disabled={!editable}
            />
            <label className="md:col-span-2 text-xs text-muted-foreground inline-flex items-center gap-2 md:justify-center">
              <input
                type="checkbox"
                checked={link.enabled}
                onChange={(event) =>
                  updateLinks((current) =>
                    current.map((item, i) =>
                      i === index ? { ...item, enabled: event.target.checked } : item,
                    ),
                  )
                }
                disabled={!editable}
              />
              Vis
            </label>
            <button
              type="button"
              onClick={() => updateLinks((current) => current.filter((_, i) => i !== index))}
              disabled={!editable || links.length <= 1}
              className="md:col-span-1 p-2 rounded-lg text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed inline-flex justify-center"
              aria-label="Fjern lenke"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {editable && (
        <button
          type="button"
          onClick={() => updateLinks((current) => [...current, createDefaultHeaderLink(current.length)])}
          className="mt-4 px-3 py-2 rounded-lg border border-border text-sm text-gray-700 hover:bg-gray-50 inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Legg til lenke
        </button>
      )}

      <div className="mt-6 rounded-xl border border-border bg-gray-50 px-4 py-3">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="font-medium text-gray-900">{data.siteName || 'Stange for Jesus'}</div>
          <div className="text-sm text-gray-700 flex items-center gap-4 flex-wrap">
            {visibleLinks.map((link) => (
              <span key={link.id}>{link.label}</span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function SiteFooterSection({
  data,
  editable,
  onUpdate,
}: {
  data: any;
  editable: boolean;
  onUpdate?: (updater: (data: any) => any) => void;
}) {
  const updateField = (key: string, value: string) => {
    onUpdate?.((prev) => ({ ...prev, [key]: value }));
  };
  const updateFlag = (key: string, value: boolean) => {
    onUpdate?.((prev) => ({ ...prev, [key]: value }));
  };
  const showContactEmail = data.showContactEmail !== false;
  const showContactPhone = data.showContactPhone !== false;
  const sectionStyle = resolveSectionBackgroundStyle(data);

  return (
    <section className="p-6" style={sectionStyle}>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Footer-tittel</label>
          <EditableText
            as="h3"
            value={data.brandTitle || 'Stange for Jesus'}
            editable={editable}
            onChange={(value) => updateField('brandTitle', value)}
            className="text-xl mb-2"
          />
          <label className="block text-sm text-muted-foreground mb-2">Om-tekst</label>
          <EditableText
            as="p"
            value={data.aboutText || 'En husmenighet som tror på kjærlighet, fellesskap og enkelhet i Jesus.'}
            editable={editable}
            onChange={(value) => updateField('aboutText', value)}
            className="text-gray-700"
          />
        </div>
        <div>
          <label className="block text-sm text-muted-foreground mb-2">Kontakt-tittel</label>
          <EditableText
            as="h4"
            value={data.contactTitle || 'Kontakt'}
            editable={editable}
            onChange={(value) => updateField('contactTitle', value)}
            className="text-xl mb-3"
          />
          <div className="mb-3 flex flex-wrap items-center gap-4">
            <label className="text-sm text-muted-foreground inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={showContactEmail}
                onChange={(event) => updateFlag('showContactEmail', event.target.checked)}
                disabled={!editable}
              />
              Vis e-post
            </label>
            <label className="text-sm text-muted-foreground inline-flex items-center gap-2">
              <input
                type="checkbox"
                checked={showContactPhone}
                onChange={(event) => updateFlag('showContactPhone', event.target.checked)}
                disabled={!editable}
              />
              Vis telefon
            </label>
          </div>
          <label className="block text-sm text-muted-foreground mb-2">Kontakt e-post</label>
          <input
            type="text"
            value={data.contactEmail || ''}
            onChange={(event) => updateField('contactEmail', event.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm mb-3"
            disabled={!editable}
          />
          <label className="block text-sm text-muted-foreground mb-2">Kontakt telefon</label>
          <input
            type="text"
            value={data.contactPhone || ''}
            onChange={(event) => updateField('contactPhone', event.target.value)}
            className="w-full px-3 py-2 border border-border rounded-lg text-sm"
            disabled={!editable}
          />
        </div>
      </div>

      <div className="mt-6">
        <label className="block text-sm text-muted-foreground mb-2">Bunntekst (etter årstall og navn)</label>
        <EditableText
          as="p"
          value={data.bottomSuffix || 'Med kjærlighet til vår Herre.'}
          editable={editable}
          onChange={(value) => updateField('bottomSuffix', value)}
          className="text-gray-700"
        />
      </div>
    </section>
  );
}

function SlideshowSection({
  data,
  editable,
  onUpdate,
  onImageUpload,
}: {
  data: any;
  editable: boolean;
  onUpdate?: (updater: (data: any) => any) => void;
  onImageUpload?: (file: File) => Promise<string>;
}) {
  const slides = normalizeSlides(data?.slides);
  const slideDurationSeconds = normalizeSlideshowDurationSeconds(data);
  const [activeIndex, setActiveIndex] = useState(0);
  const sectionStyle = resolveSectionBackgroundStyle(data);

  useEffect(() => {
    if (activeIndex > slides.length - 1) {
      setActiveIndex(Math.max(0, slides.length - 1));
    }
  }, [activeIndex, slides.length]);

  useEffect(() => {
    if (editable || slides.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, slideDurationSeconds * 1000);

    return () => window.clearInterval(timer);
  }, [editable, slideDurationSeconds, slides.length]);

  const activeSlide = slides[activeIndex] ?? slides[0];

  const updateSlide = (index: number, patch: Partial<SlideshowSlide>) => {
    if (!onUpdate) return;
    onUpdate((prev) => {
      const currentSlides = normalizeSlides(prev?.slides);
      const nextSlides = currentSlides.map((slide, i) => (i === index ? { ...slide, ...patch } : slide));
      return { ...prev, slides: nextSlides };
    });
  };

  const addSlide = () => {
    if (!onUpdate) return;
    onUpdate((prev) => {
      const currentSlides = normalizeSlides(prev?.slides);
      return {
        ...prev,
        slides: [...currentSlides, createDefaultSlide(currentSlides.length)],
      };
    });
    setActiveIndex(slides.length);
  };

  const removeCurrentSlide = () => {
    if (!onUpdate || slides.length <= 1) return;
    onUpdate((prev) => {
      const currentSlides = normalizeSlides(prev?.slides);
      const nextSlides = currentSlides.filter((_: SlideshowSlide, index: number) => index !== activeIndex);
      return { ...prev, slides: nextSlides };
    });
    setActiveIndex((prev) => Math.max(0, Math.min(prev, slides.length - 2)));
  };

  const goToPreviousSlide = () => setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  const goToNextSlide = () => setActiveIndex((prev) => (prev + 1) % slides.length);

  const updateSlideDurationSeconds = (seconds: number) => {
    if (!onUpdate || !Number.isFinite(seconds)) return;
    const normalizedSeconds = Math.max(1, Math.min(60, Math.round(seconds)));
    onUpdate((prev) => ({
      ...prev,
      slideDurationSeconds: normalizedSeconds,
      autoplayMs: normalizedSeconds * 1000,
    }));
  };

  return (
    <section className="relative h-[520px] flex items-center justify-center text-white" style={sectionStyle}>
      <EditableImage
        src={activeSlide.imageUrl}
        alt={activeSlide.title}
        editable={editable}
        variant="background"
        className="absolute inset-0"
        onUpload={onImageUpload}
        onChange={(url) => updateSlide(activeIndex, { imageUrl: url })}
      >
        <div className="absolute inset-0 bg-black/45" />
      </EditableImage>

      <div className="relative z-10 w-full h-full flex flex-col items-center justify-center px-4 text-center">
        <div className="max-w-4xl">
          <EditableText
            as="h2"
            value={activeSlide.title}
            editable={editable}
            onChange={(value) => updateSlide(activeIndex, { title: value })}
            className="text-4xl md:text-5xl mb-4"
          />
          <EditableText
            as="p"
            value={activeSlide.subtitle}
            editable={editable}
            onChange={(value) => updateSlide(activeIndex, { subtitle: value })}
            className="text-lg md:text-2xl text-white/90"
          />
        </div>

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPreviousSlide}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 hover:bg-black/50 flex items-center justify-center"
              aria-label="Forrige slide"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goToNextSlide}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/35 hover:bg-black/50 flex items-center justify-center"
              aria-label="Neste slide"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}

        <div className="absolute bottom-4 flex items-center gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={`w-2.5 h-2.5 rounded-full transition-colors ${
                index === activeIndex ? 'bg-card' : 'bg-card/50 hover:bg-card/80'
              }`}
              aria-label={`Gå til slide ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {editable && (
        <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2 rounded-xl bg-black/45 p-2">
          <button
            type="button"
            onClick={addSlide}
            className="px-3 py-2 rounded-lg bg-card/90 text-gray-900 hover:bg-card inline-flex items-center gap-2 text-sm font-medium"
          >
            <Plus className="w-4 h-4" />
            Legg til slide
          </button>
          <button
            type="button"
            onClick={removeCurrentSlide}
            disabled={slides.length <= 1}
            className="px-3 py-2 rounded-lg bg-red-500/90 text-white hover:bg-red-500 inline-flex items-center gap-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Trash2 className="w-4 h-4" />
            Fjern slide
          </button>
          <label className="inline-flex items-center gap-2 rounded-lg bg-card/90 px-3 py-2 text-sm text-gray-900">
            Sekunder per slide
            <input
              type="number"
              min={1}
              max={60}
              step={1}
              value={slideDurationSeconds}
              onChange={(event) => updateSlideDurationSeconds(event.target.valueAsNumber)}
              className="w-16 rounded border border-border px-2 py-1 text-right"
            />
          </label>
        </div>
      )}
    </section>
  );
}

export function SectionContent({
  section,
  editable = false,
  onUpdate,
  onImageUpload,
  articles = [],
  events = [],
}: SectionContentProps) {
  const data = section.data || {};
  const sectionStyle = resolveSectionBackgroundStyle(data);
  const updateData = (updater: (data: any) => any) => {
    if (!onUpdate) return;
    onUpdate(updater);
  };

  const preventNavigate = (event: React.MouseEvent) => {
    if (editable) {
      event.preventDefault();
    }
  };

  const [activeHeroBackgroundIndex, setActiveHeroBackgroundIndex] = useState(0);
  const heroAddFileInputRef = useRef<HTMLInputElement | null>(null);
  const [heroAddUploading, setHeroAddUploading] = useState(false);
  const heroBackgroundImages = normalizeHeroBackgroundImages(data);
  const heroSlideDurationSeconds = normalizeHeroSlideDurationSeconds(data);

  useEffect(() => {
    if (section.type !== 'hero') return;
    if (activeHeroBackgroundIndex > heroBackgroundImages.length - 1) {
      setActiveHeroBackgroundIndex(Math.max(0, heroBackgroundImages.length - 1));
    }
  }, [activeHeroBackgroundIndex, heroBackgroundImages.length, section.type]);

  useEffect(() => {
    if (section.type !== 'hero' || editable || heroBackgroundImages.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveHeroBackgroundIndex((prev) => (prev + 1) % heroBackgroundImages.length);
    }, heroSlideDurationSeconds * 1000);

    return () => window.clearInterval(timer);
  }, [editable, heroBackgroundImages.length, heroSlideDurationSeconds, section.type]);

  if (section.type === 'site-header') {
    return <SiteHeaderSection data={data} editable={editable} onUpdate={onUpdate} />;
  }

  if (section.type === 'site-footer') {
    return <SiteFooterSection data={data} editable={editable} onUpdate={onUpdate} />;
  }

  if (section.type === 'slideshow') {
    return (
      <SlideshowSection
        data={data}
        editable={editable}
        onUpdate={onUpdate}
        onImageUpload={onImageUpload}
      />
    );
  }

  if (section.type === 'hero') {
    const activeHeroBackgroundImage =
      heroBackgroundImages[activeHeroBackgroundIndex] || heroBackgroundImages[0];

    const updateHeroBackgroundImages = (updater: (images: string[]) => string[]) => {
      updateData((prev) => {
        const currentImages = normalizeHeroBackgroundImages(prev);
        const nextImages = updater(currentImages)
          .map((imageUrl) => (typeof imageUrl === 'string' ? imageUrl.trim() : ''))
          .filter(Boolean);
        const normalizedImages = nextImages.length > 0 ? nextImages : [defaultHeroBackgroundImage];
        return {
          ...prev,
          backgroundImageUrl: normalizedImages[0],
          backgroundImageUrls: normalizedImages,
        };
      });
    };

    const updateHeroSlideDurationSeconds = (seconds: number) => {
      if (!Number.isFinite(seconds)) return;
      const normalizedSeconds = Math.max(1, Math.min(60, Math.round(seconds)));
      updateData((prev) => ({ ...prev, slideDurationSeconds: normalizedSeconds }));
    };

    const requestAddHeroBackgroundImage = () => {
      if (!onImageUpload) {
        alert('Opplasting er ikke konfigurert for hero-bilder.');
        return;
      }
      heroAddFileInputRef.current?.click();
    };

    const handleHeroAddFileSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
      try {
        const file = event.target.files?.[0];
        if (!file) return;
        if (!onImageUpload) return;

        setHeroAddUploading(true);
        const url = await onImageUpload(file);
        updateHeroBackgroundImages((images) => [...images, url]);
        setActiveHeroBackgroundIndex(heroBackgroundImages.length);
      } catch (error) {
        console.error('Failed to upload hero image:', error);
        alert(error instanceof Error ? error.message : 'Kunne ikke laste opp bilde');
      } finally {
        setHeroAddUploading(false);
        // Allow selecting the same file again later.
        event.target.value = '';
      }
    };

    const removeCurrentHeroBackgroundImage = () => {
      if (heroBackgroundImages.length <= 1) return;
      updateHeroBackgroundImages((images) =>
        images.filter((_, index) => index !== activeHeroBackgroundIndex),
      );
      setActiveHeroBackgroundIndex((prev) => Math.max(0, Math.min(prev, heroBackgroundImages.length - 2)));
    };

    const goToPreviousHeroBackground = () =>
      setActiveHeroBackgroundIndex(
        (prev) => (prev - 1 + heroBackgroundImages.length) % heroBackgroundImages.length,
      );
    const goToNextHeroBackground = () =>
      setActiveHeroBackgroundIndex((prev) => (prev + 1) % heroBackgroundImages.length);

    return (
      <section className="relative h-[600px] flex items-center justify-center text-white" style={sectionStyle}>
        <EditableImage
          src={activeHeroBackgroundImage}
          alt="Hero bakgrunn"
          editable={editable}
          variant="background"
          className="absolute inset-0"
          onUpload={onImageUpload}
          onChange={(url) =>
            updateHeroBackgroundImages((images) =>
              images.map((imageUrl, index) =>
                index === activeHeroBackgroundIndex ? url : imageUrl,
              ),
            )
          }
        >
          <div className="absolute inset-0 bg-black/50" />
        </EditableImage>
        {heroBackgroundImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPreviousHeroBackground}
              className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/35 hover:bg-black/50 flex items-center justify-center"
              aria-label="Forrige bilde"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goToNextHeroBackground}
              className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-black/35 hover:bg-black/50 flex items-center justify-center"
              aria-label="Neste bilde"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
        <div className="relative z-10 text-center px-4 max-w-4xl">
          <EditableText
            as="h1"
            value={data.title}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
            className="text-5xl md:text-6xl mb-6"
          />
          {data?.subtitleEnabled === false ? (
            editable ? (
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    subtitleEnabled: true,
                    subtitle: String(prev.subtitle ?? '').trim() ? prev.subtitle : defaultSubtitleText,
                  }))
                }
                className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full bg-black/30 hover:bg-black/40 px-4 py-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                Legg til undertittel
              </button>
            ) : null
          ) : (
            <div className="flex items-center justify-center gap-2 mb-8">
              <EditableText
                as="p"
                value={data.subtitle}
                editable={editable}
                singleLine
                onChange={(value) => updateData((prev) => ({ ...prev, subtitle: value }))}
                className="text-xl md:text-2xl"
              />
              {editable && (
                <button
                  type="button"
                  onClick={() => updateData((prev) => ({ ...prev, subtitleEnabled: false }))}
                  className="rounded-full bg-black/30 hover:bg-black/40 p-2"
                  aria-label="Fjern undertittel"
                  title="Fjern undertittel"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to={data.primaryCtaLink || '/om-oss'}
              onClick={preventNavigate}
              className="px-8 py-3 bg-card text-gray-900 rounded-lg font-medium hover:bg-gray-100 transition-colors inline-flex items-center gap-2"
            >
              <EditableText
                as="span"
                value={data.primaryCtaLabel}
                editable={editable}
                singleLine
                onChange={(value) => updateData((prev) => ({ ...prev, primaryCtaLabel: value }))}
              />
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to={data.secondaryCtaLink || '/media'}
              onClick={preventNavigate}
              className="px-8 py-3 bg-primary text-primary-foreground rounded-lg font-medium hover:bg-primary/90 transition-colors inline-flex items-center gap-2"
            >
              <Video className="w-5 h-5" />
              <EditableText
                as="span"
                value={data.secondaryCtaLabel}
                editable={editable}
                singleLine
                onChange={(value) => updateData((prev) => ({ ...prev, secondaryCtaLabel: value }))}
              />
            </Link>
          </div>
        </div>
        {heroBackgroundImages.length > 1 && (
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {heroBackgroundImages.map((imageUrl, index) => (
              <button
                key={`${index}-${imageUrl}`}
                type="button"
                onClick={() => setActiveHeroBackgroundIndex(index)}
                className={`w-2.5 h-2.5 rounded-full transition-colors ${
                  index === activeHeroBackgroundIndex ? 'bg-card' : 'bg-card/50 hover:bg-card/80'
                }`}
                aria-label={`Gå til bilde ${index + 1}`}
              />
            ))}
          </div>
        )}
        {editable && (
          <div className="absolute left-4 top-4 z-30 flex flex-wrap items-center gap-2 rounded-xl bg-black/45 p-2">
            <input
              ref={heroAddFileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleHeroAddFileSelected}
              disabled={heroAddUploading}
            />
            <button
              type="button"
              onClick={requestAddHeroBackgroundImage}
              disabled={heroAddUploading}
              className="px-3 py-2 rounded-lg bg-card/90 text-gray-900 hover:bg-card inline-flex items-center gap-2 text-sm font-medium disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <Plus className="w-4 h-4" />
              {heroAddUploading ? 'Laster opp...' : 'Legg til bilde'}
            </button>
            <button
              type="button"
              onClick={removeCurrentHeroBackgroundImage}
              disabled={heroBackgroundImages.length <= 1}
              className="px-3 py-2 rounded-lg bg-red-500/90 text-white hover:bg-red-500 inline-flex items-center gap-2 text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Trash2 className="w-4 h-4" />
              Fjern bilde
            </button>
            <label className="inline-flex items-center gap-2 rounded-lg bg-card/90 px-3 py-2 text-sm text-gray-900">
              Sekunder per bilde
              <input
                type="number"
                min={1}
                max={60}
                step={1}
                value={heroSlideDurationSeconds}
                onChange={(event) => updateHeroSlideDurationSeconds(event.target.valueAsNumber)}
                className="w-16 rounded border border-border px-2 py-1 text-right"
              />
            </label>
          </div>
        )}
      </section>
    );
  }

  if (section.type === 'welcome') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" style={sectionStyle}>
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <EditableImage
            src={data.imageUrl}
            alt="Velkomstbilde"
            editable={editable}
            onUpload={onImageUpload}
            onChange={(url) => updateData((prev) => ({ ...prev, imageUrl: url }))}
            className="rounded-2xl overflow-hidden"
            imageClassName="w-full h-[400px] object-cover"
          />
          <div>
            <EditableText
              as="h2"
              value={data.title}
              editable={editable}
              onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
              className="text-3xl md:text-4xl mb-6"
            />
            <EditableText
              as="p"
              value={data.text1}
              editable={editable}
              onChange={(value) => updateData((prev) => ({ ...prev, text1: value }))}
              className="text-gray-700 text-lg mb-4"
            />
            <EditableText
              as="p"
              value={data.text2}
              editable={editable}
              onChange={(value) => updateData((prev) => ({ ...prev, text2: value }))}
              className="text-gray-700 text-lg mb-6"
            />
            <EditableText
              as="p"
              value={data.closingText}
              editable={editable}
              onChange={(value) => updateData((prev) => ({ ...prev, closingText: value }))}
              className="text-gray-900 font-medium"
            />
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'events') {
    const upcomingEvents = events
      .filter((event) => event.status === 'published' && new Date(event.date) >= new Date())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .slice(0, 3);

    if (!editable && upcomingEvents.length === 0) {
      return null;
    }

    return (
      <section className="bg-secondary py-16" style={sectionStyle}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <EditableText
              as="h2"
              value={data.title}
              editable={editable}
              onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
              className="text-3xl md:text-4xl mb-4"
            />
            {data?.subtitleEnabled === false ? (
              editable ? (
                <button
                  type="button"
                  onClick={() =>
                    updateData((prev) => ({
                      ...prev,
                      subtitleEnabled: true,
                      subtitle: String(prev.subtitle ?? '').trim() ? prev.subtitle : defaultSubtitleText,
                    }))
                  }
                  className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm hover:bg-muted/40"
                >
                  <Plus className="w-4 h-4" />
                  Legg til undertittel
                </button>
              ) : null
            ) : (
              <div className="flex items-center justify-center gap-2">
                <EditableText
                  as="p"
                  value={data.subtitle}
                  editable={editable}
                  singleLine
                  onChange={(value) => updateData((prev) => ({ ...prev, subtitle: value }))}
                  className="text-gray-700 text-lg"
                />
                {editable && (
                  <button
                    type="button"
                    onClick={() => updateData((prev) => ({ ...prev, subtitleEnabled: false }))}
                    className="rounded-full border border-border bg-card p-2 hover:bg-muted/40"
                    aria-label="Fjern undertittel"
                    title="Fjern undertittel"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {upcomingEvents.length === 0 ? (
              <div className="bg-card rounded-2xl p-6 shadow-lg text-center text-muted-foreground col-span-full">
                Ingen kommende arrangementer enda.
              </div>
            ) : (
              upcomingEvents.map((event) => {
                const content = (
                  <>
                    {event.image && (
                      <ImageWithFallback
                        src={event.image}
                        alt={event.title}
                        className="w-full h-44 object-contain bg-gray-100 rounded-xl mb-4"
                      />
                    )}
                    <h3 className="text-2xl mb-3">{event.title}</h3>
                    <div className="flex flex-wrap gap-4 mb-4 text-gray-700">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-primary" />
                        <span>
                          {format(new Date(event.date), 'd. MMMM yyyy', { locale: nb })}
                          {' kl. '}
                          {event.time}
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
                    {!editable && <p className="text-primary font-medium">Se detaljer</p>}
                  </>
                );

                if (editable) {
                  return (
                    <div key={event.id} className="bg-card rounded-2xl p-6 shadow-lg">
                      {content}
                    </div>
                  );
                }

                return (
                  <Link
                    key={event.id}
                    to={`/kalender/${event.id}`}
                    onClick={preventNavigate}
                    className="group block bg-card rounded-2xl p-6 shadow-lg hover:shadow-xl transition-shadow"
                  >
                    {content}
                  </Link>
                );
              })
            )}
          </div>
          <div className="text-center mt-8">
            <Link
              to={data.ctaLink || '/kalender'}
              onClick={preventNavigate}
              className="inline-flex items-center gap-2 text-primary font-medium hover:underline"
            >
              <EditableText
                as="span"
                value={data.ctaLabel}
                editable={editable}
                singleLine
                onChange={(value) => updateData((prev) => ({ ...prev, ctaLabel: value }))}
              />
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'news') {
    const publishedArticles = articles.filter((article) => article.status === 'published').slice(0, 3);

    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" style={sectionStyle}>
        <div className="text-center mb-12">
          <EditableText
            as="h2"
            value={data.title}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
            className="text-3xl md:text-4xl mb-4"
          />
          {data?.subtitleEnabled === false ? (
            editable ? (
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    subtitleEnabled: true,
                    subtitle: String(prev.subtitle ?? '').trim() ? prev.subtitle : defaultSubtitleText,
                  }))
                }
                className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm hover:bg-muted/40"
              >
                <Plus className="w-4 h-4" />
                Legg til undertittel
              </button>
            ) : null
          ) : (
            <div className="flex items-center justify-center gap-2">
              <EditableText
                as="p"
                value={data.subtitle}
                editable={editable}
                singleLine
                onChange={(value) => updateData((prev) => ({ ...prev, subtitle: value }))}
                className="text-gray-700 text-lg"
              />
              {editable && (
                <button
                  type="button"
                  onClick={() => updateData((prev) => ({ ...prev, subtitleEnabled: false }))}
                  className="rounded-full border border-border bg-card p-2 hover:bg-muted/40"
                  aria-label="Fjern undertittel"
                  title="Fjern undertittel"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
        <div className="grid md:grid-cols-3 gap-8">
          {publishedArticles.length === 0 ? (
            <div className="col-span-full text-center text-muted-foreground">
              Ingen publiserte nyheter enda.
            </div>
          ) : (
            publishedArticles.map((article) => (
              <Link
                key={article.id}
                to={`/nyheter/${article.id}`}
                onClick={preventNavigate}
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
                  <div className="text-gray-700 line-clamp-2" dangerouslySetInnerHTML={{ __html: article.content }} />
                </div>
              </Link>
            ))
          )}
        </div>
        <div className="text-center mt-12">
          <Link
            to={data.ctaLink || '/nyheter'}
            onClick={preventNavigate}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors"
          >
            <EditableText
              as="span"
              value={data.ctaLabel}
              editable={editable}
              singleLine
              onChange={(value) => updateData((prev) => ({ ...prev, ctaLabel: value }))}
            />
            <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>
    );
  }

  if (section.type === 'cta') {
    const buttonIcon = typeof data?.buttonIcon === 'string' ? data.buttonIcon : 'heart';
    return (
      <section className="bg-primary text-primary-foreground py-16" style={sectionStyle}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <EditableText
            as="h2"
            value={data.title}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
            className="text-3xl md:text-4xl mb-6"
          />
          <EditableText
            as="p"
            value={data.text}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, text: value }))}
            className="text-xl mb-8 max-w-2xl mx-auto"
          />
          {(() => {
            const fallback = makeIcon(Heart, 'w-5 h-5');
            const node = iconNodes[buttonIcon] ?? fallback;

            const iconPicker = (
              <span
                className="relative inline-flex items-center justify-center w-6 h-6"
                title={editable ? 'Klikk for å endre ikon' : undefined}
              >
                <span className="[&>svg]:w-5 [&>svg]:h-5">{node}</span>
                {editable && (
                  <>
                    <span className="absolute -right-2 -bottom-2 rounded-full bg-card text-primary shadow-sm border border-border p-0.5">
                      <ChevronDown className="w-3 h-3" />
                    </span>
                    {/* Invisible native select over the icon; shows a clear affordance via chevron */}
                    <select
                      value={buttonIcon}
                      onChange={(e) => updateData((prev) => ({ ...prev, buttonIcon: e.target.value }))}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      aria-label="Velg knapp-ikon"
                    >
                      {iconOptions.map((opt) => (
                        <option
                          key={opt.value}
                          value={opt.value}
                          style={{ color: '#111827', backgroundColor: '#ffffff' }}
                        >
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </>
                )}
              </span>
            );

            const label = (
              <EditableText
                as="span"
                value={data.buttonLabel}
                editable={editable}
                singleLine
                onChange={(value) => updateData((prev) => ({ ...prev, buttonLabel: value }))}
              />
            );

            const buttonClassName =
              "px-8 py-3 bg-card text-primary rounded-lg font-medium hover:bg-gray-100 transition-colors inline-flex items-center gap-2";

            if (editable) {
              return (
                <div className={buttonClassName} role="button" aria-label="CTA knapp">
                  {iconPicker}
                  {label}
                </div>
              );
            }

            return (
              <Link
                to={data.buttonLink || '/om-oss'}
                onClick={preventNavigate}
                className={buttonClassName}
              >
                {iconPicker}
                {label}
              </Link>
            );
          })()}
        </div>
      </section>
    );
  }

  if (section.type === 'about-hero') {
    return (
      <section className="relative h-[400px] flex items-center justify-center text-white" style={sectionStyle}>
        <EditableImage
          src={data.backgroundImageUrl}
          alt="Om oss bakgrunn"
          editable={editable}
          variant="background"
          className="absolute inset-0"
          onUpload={onImageUpload}
          onChange={(url) => updateData((prev) => ({ ...prev, backgroundImageUrl: url }))}
        >
          <div className="absolute inset-0 bg-black/50" />
        </EditableImage>
        <div className="relative z-10 text-center px-4">
          <EditableText
            as="h1"
            value={data.title}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
            className="text-5xl md:text-6xl mb-4"
          />
          {data?.subtitleEnabled === false ? (
            editable ? (
              <button
                type="button"
                onClick={() =>
                  updateData((prev) => ({
                    ...prev,
                    subtitleEnabled: true,
                    subtitle: String(prev.subtitle ?? '').trim() ? prev.subtitle : defaultSubtitleText,
                  }))
                }
                className="mx-auto mt-4 inline-flex items-center gap-2 rounded-full bg-black/30 hover:bg-black/40 px-4 py-2 text-sm"
              >
                <Plus className="w-4 h-4" />
                Legg til undertittel
              </button>
            ) : null
          ) : (
            <div className="flex items-center justify-center gap-2">
              <EditableText
                as="p"
                value={data.subtitle}
                editable={editable}
                singleLine
                onChange={(value) => updateData((prev) => ({ ...prev, subtitle: value }))}
                className="text-xl md:text-2xl"
              />
              {editable && (
                <button
                  type="button"
                  onClick={() => updateData((prev) => ({ ...prev, subtitleEnabled: false }))}
                  className="rounded-full bg-black/30 hover:bg-black/40 p-2"
                  aria-label="Fjern undertittel"
                  title="Fjern undertittel"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (section.type === 'about-intro') {
    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" style={sectionStyle}>
        <div className="max-w-3xl mx-auto text-center mb-16">
          <EditableText
            as="h2"
            value={data.title}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
            className="text-3xl md:text-4xl mb-6"
          />
          <EditableText
            as="p"
            value={data.text1}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, text1: value }))}
            className="text-lg text-gray-700 mb-4"
          />
          <EditableText
            as="p"
            value={data.text2}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, text2: value }))}
            className="text-lg text-gray-700"
          />
        </div>
      </section>
    );
  }

  if (section.type === 'values') {
    const values = Array.isArray(data.values) ? data.values : [];

    return (
      <section className="bg-secondary py-16" style={sectionStyle}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EditableText
            as="h2"
            value={data.title}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
            className="text-3xl md:text-4xl text-center mb-12"
          />
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((valueItem: any, index: number) => (
              <div key={`${valueItem.title}-${index}`} className="bg-card rounded-xl p-8 text-center">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  {iconNodes[valueItem.icon] ?? makeIcon(Heart, 'w-8 h-8 text-primary')}
                </div>
                {editable && (
                  <div className="mb-4">
                    <label className="block text-xs text-muted-foreground mb-1">Ikon</label>
                    <select
                      value={typeof valueItem.icon === 'string' && valueItem.icon ? valueItem.icon : 'heart'}
                      onChange={(e) =>
                        updateData((prev) => {
                          const nextValues = [...prev.values];
                          nextValues[index] = { ...nextValues[index], icon: e.target.value };
                          return { ...prev, values: nextValues };
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-border bg-input-background text-foreground text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                    >
                      {iconOptions.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <EditableText
                  as="h3"
                  value={valueItem.title}
                  editable={editable}
                  onChange={(value) =>
                    updateData((prev) => {
                      const nextValues = [...prev.values];
                      nextValues[index] = { ...nextValues[index], title: value };
                      return { ...prev, values: nextValues };
                    })
                  }
                  className="text-2xl mb-4"
                />
                <EditableText
                  as="p"
                  value={valueItem.text}
                  editable={editable}
                  onChange={(value) =>
                    updateData((prev) => {
                      const nextValues = [...prev.values];
                      nextValues[index] = { ...nextValues[index], text: value };
                      return { ...prev, values: nextValues };
                    })
                  }
                  className="text-gray-700"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (section.type === 'leaders') {
    const leaders = Array.isArray(data.leaders) ? data.leaders : [];

    return (
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16" style={sectionStyle}>
        <EditableText
          as="h2"
          value={data.title}
          editable={editable}
          onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
          className="text-3xl md:text-4xl text-center mb-12"
        />
        <div className="grid md:grid-cols-3 gap-8">
          {leaders.map((leader: any, index: number) => (
            <div key={`${leader.name}-${index}`} className="bg-card rounded-xl overflow-hidden shadow-md">
              <EditableImage
                src={leader.imageUrl}
                alt={leader.name}
                editable={editable}
                onUpload={onImageUpload}
                onChange={(url) =>
                  updateData((prev) => {
                    const nextLeaders = [...prev.leaders];
                    nextLeaders[index] = { ...nextLeaders[index], imageUrl: url };
                    return { ...prev, leaders: nextLeaders };
                  })
                }
                imageClassName="w-full h-64 object-cover"
              />
              <div className="p-6">
                <EditableText
                  as="h3"
                  value={leader.name}
                  editable={editable}
                  onChange={(value) =>
                    updateData((prev) => {
                      const nextLeaders = [...prev.leaders];
                      nextLeaders[index] = { ...nextLeaders[index], name: value };
                      return { ...prev, leaders: nextLeaders };
                    })
                  }
                  className="text-xl mb-1"
                />
                <EditableText
                  as="p"
                  value={leader.role}
                  editable={editable}
                  onChange={(value) =>
                    updateData((prev) => {
                      const nextLeaders = [...prev.leaders];
                      nextLeaders[index] = { ...nextLeaders[index], role: value };
                      return { ...prev, leaders: nextLeaders };
                    })
                  }
                  className="text-primary mb-3"
                />
                <EditableText
                  as="p"
                  value={leader.bio}
                  editable={editable}
                  onChange={(value) =>
                    updateData((prev) => {
                      const nextLeaders = [...prev.leaders];
                      nextLeaders[index] = { ...nextLeaders[index], bio: value };
                      return { ...prev, leaders: nextLeaders };
                    })
                  }
                  className="text-gray-700"
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (section.type === 'contact') {
    const showPlace = data.showPlace !== false;
    const showPhone = data.showPhone !== false;
    const showEmail = data.showEmail !== false;
    const showMap = showPlace;
    const showInfoColumn = showPlace || showPhone || showEmail || editable;

    return (
      <section className="bg-secondary py-16" style={sectionStyle}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <EditableText
            as="h2"
            value={data.title}
            editable={editable}
            onChange={(value) => updateData((prev) => ({ ...prev, title: value }))}
            className="text-3xl md:text-4xl text-center mb-12"
          />
          <div className="max-w-4xl mx-auto">
            <div className="bg-card rounded-xl p-8">
              <EditableText as="h3" value="Ta kontakt" className="text-2xl mb-6" />
              {editable && (
                <div className="mb-6 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-muted/20 px-4 py-3">
                  <label className="text-sm text-muted-foreground inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={showPlace}
                      onChange={(event) =>
                        updateData((prev) => ({ ...prev, showPlace: event.target.checked }))
                      }
                    />
                    Vis sted
                  </label>
                  <label className="text-sm text-muted-foreground inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={showPhone}
                      onChange={(event) =>
                        updateData((prev) => ({ ...prev, showPhone: event.target.checked }))
                      }
                    />
                    Vis telefon
                  </label>
                  <label className="text-sm text-muted-foreground inline-flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={showEmail}
                      onChange={(event) =>
                        updateData((prev) => ({ ...prev, showEmail: event.target.checked }))
                      }
                    />
                    Vis e-post
                  </label>
                </div>
              )}
              <div className={`grid gap-8 ${showMap && showInfoColumn ? 'md:grid-cols-2' : ''}`}>
                {showInfoColumn && (
                  <div className="space-y-4">
                    {showPlace && (
                      <div className="flex items-start gap-3">
                        <MapPin className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                        <div>
                          <p className="font-medium mb-1">Sted</p>
                          <EditableText
                            as="p"
                            value={data.address || ''}
                            editable={editable}
                            onChange={(value) => updateData((prev) => ({ ...prev, address: value }))}
                            className="text-gray-700"
                          />
                          <EditableText
                            as="p"
                            value={data.addressDetails || ''}
                            editable={editable}
                            onChange={(value) => updateData((prev) => ({ ...prev, addressDetails: value }))}
                            className="text-gray-700"
                          />
                        </div>
                      </div>
                    )}
                    {showPhone && (
                      <div className="flex items-start gap-3">
                        <Phone className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                        <div>
                          <p className="font-medium mb-1">Telefon</p>
                          <EditableText
                            as="p"
                            value={data.phone || ''}
                            editable={editable}
                            onChange={(value) => updateData((prev) => ({ ...prev, phone: value }))}
                            className="text-gray-700"
                          />
                        </div>
                      </div>
                    )}
                    {showEmail && (
                      <div className="flex items-start gap-3">
                        <Mail className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
                        <div>
                          <p className="font-medium mb-1">E-post</p>
                          <EditableText
                            as="p"
                            value={data.email || ''}
                            editable={editable}
                            onChange={(value) => updateData((prev) => ({ ...prev, email: value }))}
                            className="text-gray-700"
                          />
                        </div>
                      </div>
                    )}
                    {!showPlace && !showPhone && !showEmail && editable && (
                      <p className="text-sm text-muted-foreground">Ingen kontaktfelt vises.</p>
                    )}
                  </div>
                )}
                {showMap && (
                  <div>
                    <p className="font-medium mb-2">Kart</p>
                    <LocationMap
                      location={data.address}
                      details={data.addressDetails}
                      showToggle={false}
                      emptyStateText="Legg til en full adresse for å vise kart."
                      mapHeightClassName="h-[260px]"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return null;
}
