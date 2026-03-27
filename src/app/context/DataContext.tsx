import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import { publicAnonKey } from '/utils/supabase/info';
import { supabase } from '../lib/supabase';
import { fetchFunctionApi } from '../lib/functionApi';
import { useAuth } from './AuthContext';
import { DEFAULT_THEME_VARS, mergeThemeVars, normalizeThemeVars, type ThemeVars } from '../lib/themeVars';

export interface Article {
  id: string;
  title: string;
  content: string;
  image: string;
  author: string;
  date: string;
  status: 'published' | 'draft';
}

export interface Event {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  location: string;
  image?: string;
  status: 'published' | 'draft';
}

export interface Media {
  id: string;
  title: string;
  primarySource?: 'youtube' | 'spotify';
  videoUrl?: string;
  thumbnail?: string;
  spotifyUrl?: string;
  description: string;
  theme: string;
  pastor: string;
  verse: string;
  date: string;
  status: 'published' | 'draft';
}

export type PageId = 'home' | 'about' | 'layout';

export type PageSectionType =
  | 'slideshow'
  | 'site-header'
  | 'site-footer'
  | 'hero'
  | 'welcome'
  | 'events'
  | 'news'
  | 'cta'
  | 'about-hero'
  | 'about-intro'
  | 'values'
  | 'leaders'
  | 'contact';

export interface PageSection {
  id: string;
  type: PageSectionType;
  enabled: boolean;
  data: Record<string, any>;
}

export interface PageLayout {
  id: PageId;
  title: string;
  updatedAt: string;
  sections: PageSection[];
}

export interface SiteSettings {
  siteName: string;
  siteSubtitle: string;
  /**
   * Used for Open Graph/Twitter previews (Facebook, Messenger, etc.).
   * Note: social scrapers read the server-rendered HTML, not React.
   */
  sharePreviewTitle: string;
  sharePreviewDescription: string;
  sharePreviewImageUrl: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  welcomeTitle: string;
  welcomeText1: string;
  welcomeText2: string;
  welcomeImageUrl: string;
  aboutTitle: string;
  aboutText1: string;
  aboutText2: string;
  aboutHeroImageUrl: string;
  aboutLeader1ImageUrl: string;
  aboutLeader2ImageUrl: string;
  aboutLeader3ImageUrl: string;
  footerAbout: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactAddressDetails: string;
  meetingsSunday: string;
  meetingsWednesday: string;
  meetingsNote: string;
  logoUrl?: string | null;
  faviconUrl?: string | null;
  themeVars?: ThemeVars;
}

type CachedData = {
  articles: Article[];
  events: Event[];
  media: Media[];
  settings: SiteSettings;
  pages: Record<PageId, PageLayout | null>;
};

interface DataContextType {
  articles: Article[];
  events: Event[];
  media: Media[];
  settings: SiteSettings | null;
  pages: Record<PageId, PageLayout | null>;
  loading: boolean;
  addArticle: (article: Omit<Article, 'id'>) => Promise<void>;
  updateArticle: (id: string, article: Partial<Article>) => Promise<void>;
  deleteArticle: (id: string) => Promise<void>;
  addEvent: (event: Omit<Event, 'id'>) => Promise<void>;
  updateEvent: (id: string, event: Partial<Event>) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  addMedia: (media: Omit<Media, 'id'>) => Promise<void>;
  updateMedia: (id: string, media: Partial<Media>) => Promise<void>;
  deleteMedia: (id: string) => Promise<void>;
  updateSettings: (settings: SiteSettings) => Promise<void>;
  updatePage: (id: PageId, page: PageLayout) => Promise<void>;
  refreshData: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const defaultSettings: SiteSettings = {
  siteName: "Stange for Jesus",
  siteSubtitle: "Husmenighet",
  sharePreviewTitle: "Stange for Jesus",
  sharePreviewDescription: "En husmenighet på Stange. Fellesskap, bønn og bibelstudium i hjem.",
  sharePreviewImageUrl: "",
  heroTitle: "Velkommen til Stange for Jesus",
  heroSubtitle: "En liten menighet med stort hjerte. Vi møtes i hjem for fellesskap, bønn og bibelstudium.",
  heroImageUrl: "https://images.unsplash.com/photo-1636077350194-2f86d7a859a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lJTIwZmVsbG93c2hpcCUyMGxpdmluZyUyMHJvb20lMjBiaWJsZXxlbnwxfHx8fDE3NzA4OTczNTd8MA&ixlib=rb-4.1.0&q=80&w=1080",
  welcomeTitle: "Hjertelig velkommen!",
  welcomeText1: "Vi er en husmenighet på Stange som møtes i hjemmelige omgivelser for å dele livet sammen i Jesus. Her er det enkelt, varmt og personlig.",
  welcomeText2: "Vi tror at kirke handler om relasjoner, ikke bygninger. Om du leter etter et sted hvor du kan være deg selv, vokse i troen, og oppleve ekte fellesskap - så er du velkommen hos oss!",
  welcomeImageUrl: "https://images.unsplash.com/photo-1758599543114-248f7211fddd?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmcmllbmRseSUyMHBlb3BsZSUyMGNvZmZlZSUyMG1lZXRpbmd8ZW58MXx8fHwxNzcwODk3MzU4fDA&ixlib=rb-4.1.0&q=80&w=1080",
  aboutTitle: "Hvem vi er",
  aboutText1: "Stange for Jesus er en liten husmenighet som samles for å tilbe, studere Guds ord, og støtte hverandre i troen. Vi er en familie av troende som møtes i hjem i stedet for tradisjonelle kirkebygg.",
  aboutText2: "Her er det enkelt, personlig og varmt. Vi tror at kirke handler om relasjoner og ekte fellesskap - ikke bygninger eller formell struktur. Alle er velkomne uansett hvor du er på din reise med Jesus.",
  aboutHeroImageUrl: "https://images.unsplash.com/photo-1750797173143-538a9e0fa80f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob3VzZSUyMGNodXJjaCUyMGdhdGhlcmluZyUyMGludGltYXRlfGVufDF8fHx8MTc3MDg5NzM2Mnww&ixlib=rb-4.1.0&q=80&w=1080",
  aboutLeader1ImageUrl: "https://images.unsplash.com/photo-1605518589548-27b44b941b4e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwYXN0b3IlMjBwcmVhY2hpbmclMjBjaHVyY2h8ZW58MXx8fHwxNzcwNTQxMTE0fDA&ixlib=rb-4.1.0&q=80&w=400",
  aboutLeader2ImageUrl: "https://images.unsplash.com/photo-1529070538774-1843cb3265df?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxiaWJsZSUyMHN0dWR5JTIwZ3JvdXB8ZW58MXx8fHwxNzcwNTcxMDU3fDA&ixlib=rb-4.1.0&q=80&w=400",
  aboutLeader3ImageUrl: "https://images.unsplash.com/photo-1622598379135-3a6b01f7a20a?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxjaHJpc3RpYW4lMjB3b3JzaGlwJTIwc21hbGwlMjBncm91cHxlbnwxfHx8fDE3NzA4OTczNjF8MA&ixlib=rb-4.1.0&q=80&w=1080",
  footerAbout: "En husmenighet som tror på kjærlighet, fellesskap og enkelhet i Jesus.",
  contactEmail: "kontakt@stangeforjesus.no",
  contactPhone: "+47 XXX XX XXX",
  contactAddress: "Vi møtes i hjem på Stange",
  contactAddressDetails: "Kontakt oss for adresse",
  meetingsSunday: "Søndagssamling: 11:00",
  meetingsWednesday: "Onsdagsbønn: 19:00",
  meetingsNote: "Vi møtes i hjem - kontakt oss for adresse",
  logoUrl: null,
  faviconUrl: null,
  themeVars: DEFAULT_THEME_VARS,
};

const CACHE_KEY = 'stange-for-jesus:data:v1';
const EMPTY_PAGES: Record<PageId, PageLayout | null> = {
  home: null,
  about: null,
  layout: null,
};

const loadCachedData = (): CachedData | null => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<CachedData>;
    const cachedPages = parsed.pages || EMPTY_PAGES;
    const cachedSettings = parsed.settings || ({} as Partial<SiteSettings>);

    return {
      articles: Array.isArray(parsed.articles) ? parsed.articles : [],
      events: Array.isArray(parsed.events) ? parsed.events : [],
      media: Array.isArray(parsed.media) ? parsed.media : [],
      settings: {
        ...defaultSettings,
        ...cachedSettings,
        themeVars: mergeThemeVars(
          defaultSettings.themeVars,
          normalizeThemeVars((cachedSettings as any).themeVars),
        ),
      },
      pages: {
        home: cachedPages.home || null,
        about: cachedPages.about || null,
        layout: cachedPages.layout || null,
      },
    };
  } catch (error) {
    console.error('Failed to read cached site data:', error);
    return null;
  }
};

const cacheData = (data: CachedData) => {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to cache site data:', error);
  }
};

class ApiError extends Error {
  status: number;
  endpoint: string;

  constructor(endpoint: string, status: number, message: string) {
    super(message);
    this.status = status;
    this.endpoint = endpoint;
  }
}

const isNotFoundError = (error: unknown) =>
  error instanceof ApiError && error.status === 404;

async function getValidUserToken() {
  const { data: { session } } = await supabase.auth.getSession();
  const isExpiringSoon = (session?.expires_at ?? 0) * 1000 <= Date.now() + 30_000;

  if (session?.access_token && !isExpiringSoon) {
    return session.access_token;
  }

  const { data, error } = await supabase.auth.refreshSession();
  if (error || !data.session?.access_token) {
    throw new Error('Session expired. Please log in again.');
  }

  return data.session.access_token;
}

async function getOptionalUserToken() {
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) {
    return null;
  }

  const isExpiringSoon = (session.expires_at ?? 0) * 1000 <= Date.now() + 30_000;
  if (!isExpiringSoon) {
    return session.access_token;
  }

  const { data, error } = await supabase.auth.refreshSession();
  if (error || !data.session?.access_token) {
    return null;
  }

  return data.session.access_token;
}

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const baseHeaders: HeadersInit = {
    'Content-Type': 'application/json',
    'apikey': publicAnonKey, // Supabase Edge Functions require apikey header
    ...options?.headers,
  };

  // Determine if this endpoint requires user authentication
  const method = options?.method?.toUpperCase() ?? 'GET';
  const isWriteRequest = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  const requiresAuth =
    isWriteRequest ||
    endpoint.includes('/upload/') ||
    endpoint.includes('/auth/') ||
    (endpoint.startsWith('/pages') && method !== 'GET');

  const makeRequest = async (authToken?: string | null) => {
    const headers = new Headers(baseHeaders);
    if (authToken) {
      headers.set('Authorization', `Bearer ${authToken}`);
    }

    return fetchFunctionApi(endpoint, {
      ...options,
      headers,
    });
  };

  let response: Response;

  if (requiresAuth) {
    let token = await getValidUserToken();
    response = await makeRequest(token);

    // Session can be revoked between getSession and request; refresh once and retry.
    if (response.status === 401) {
      try {
        const { data, error } = await supabase.auth.refreshSession();
        if (error || !data.session?.access_token) {
          throw new Error('Session expired. Please log in again.');
        }
        token = data.session.access_token;
        response = await makeRequest(token);
      } catch (refreshError) {
        console.error('Auth refresh failed:', refreshError);
      }
    }
  } else {
    // Public endpoints should not depend on an end-user session.
    // Using the anon JWT avoids "Missing authorization header" and avoids expired user JWTs.
    response = await makeRequest(null);
  }
  
  if (!response.ok) {
    const error = await response.text();
    if (response.status !== 404) {
      console.error(`API Error (${endpoint}):`, error);
    }

    if (requiresAuth && response.status === 401) {
      throw new ApiError(endpoint, 401, 'Session expired or invalid. Please log in again.');
    }

    throw new ApiError(endpoint, response.status, `API request failed (${response.status}): ${error}`);
  }
  
  return response.json();
}

export function DataProvider({ children }: { children: ReactNode }) {
  const { accessToken, loading: authLoading } = useAuth();
  const [initialData] = useState<CachedData | null>(() => loadCachedData());
  const [articles, setArticles] = useState<Article[]>(() => initialData?.articles || []);
  const [events, setEvents] = useState<Event[]>(() => initialData?.events || []);
  const [media, setMedia] = useState<Media[]>(() => initialData?.media || []);
  const [settings, setSettings] = useState<SiteSettings | null>(() => initialData?.settings || null);
  const [pages, setPages] = useState<Record<PageId, PageLayout | null>>(
    () =>
      initialData?.pages || {
        ...EMPTY_PAGES,
      },
  );
  const [loading, setLoading] = useState(() => !initialData);
  const appliedThemeKeysRef = useRef<string[]>([]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const rootStyle = document.documentElement.style;

    // Remove previously applied overrides to avoid "sticky" variables when keys are removed.
    for (const key of appliedThemeKeysRef.current) {
      rootStyle.removeProperty(key);
    }
    appliedThemeKeysRef.current = [];

    const themeVars = normalizeThemeVars(settings?.themeVars);
    if (!themeVars) {
      return;
    }

    for (const [key, value] of Object.entries(themeVars)) {
      if (!value) continue;
      rootStyle.setProperty(key, value);
      appliedThemeKeysRef.current.push(key);
    }
  }, [settings?.themeVars]);

  const refreshData = async () => {
    try {
      setLoading(true);
      const [articlesData, eventsData, mediaData, settingsData] = await Promise.all([
        fetchAPI('/articles'),
        fetchAPI('/events'),
        fetchAPI('/media'),
        fetchAPI('/settings'),
      ]);

      const [homePage, aboutPage, layoutPage] = await Promise.all([
        fetchAPI('/pages/home').catch((error) => {
          if (isNotFoundError(error)) {
            return null;
          }
          throw error;
        }),
        fetchAPI('/pages/about').catch((error) => {
          if (isNotFoundError(error)) {
            return null;
          }
          throw error;
        }),
        fetchAPI('/pages/layout').catch((error) => {
          if (isNotFoundError(error)) {
            return null;
          }
          throw error;
        }),
      ]);
      
      const nextArticles = articlesData || [];
      const nextEvents = eventsData || [];
      const nextMedia = mediaData || [];
      const nextSettings = {
        ...defaultSettings,
        ...(settingsData || {}),
        themeVars: mergeThemeVars(
          defaultSettings.themeVars,
          normalizeThemeVars((settingsData as any)?.themeVars),
        ),
      };
      const nextPages = {
        home: homePage || null,
        about: aboutPage || null,
        layout: layoutPage || null,
      };

      setArticles(nextArticles);
      setEvents(nextEvents);
      setMedia(nextMedia);
      setSettings(nextSettings);
      setPages(nextPages);
      cacheData({
        articles: nextArticles,
        events: nextEvents,
        media: nextMedia,
        settings: nextSettings,
        pages: nextPages,
      });
    } catch (error) {
      console.error('Error loading data:', error);
      setSettings((prev) => prev || defaultSettings);
      setPages((prev) => {
        if (prev.home || prev.about || prev.layout) {
          return prev;
        }
        return { ...EMPTY_PAGES };
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) {
      return;
    }
    refreshData();
  }, [authLoading, accessToken]);

  useEffect(() => {
    if (!settings) {
      return;
    }

    cacheData({
      articles,
      events,
      media,
      settings,
      pages,
    });
  }, [articles, events, media, settings, pages]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }

    const siteTitle = settings?.siteName?.trim() || 'Stange for Jesus';
    document.title = siteTitle;

    const existingFavicon = document.querySelector<HTMLLinkElement>('link[data-dynamic-favicon="true"]');
    const faviconUrl = settings?.faviconUrl?.trim();

    if (!faviconUrl) {
      if (existingFavicon) {
        existingFavicon.remove();
      }
      return;
    }

    const faviconLink = existingFavicon || document.createElement('link');
    faviconLink.setAttribute('data-dynamic-favicon', 'true');
    faviconLink.setAttribute('rel', 'icon');
    faviconLink.setAttribute('href', faviconUrl);
    if (!existingFavicon) {
      document.head.appendChild(faviconLink);
    }
  }, [settings?.siteName, settings?.faviconUrl]);

  const addArticle = async (article: Omit<Article, 'id'>) => {
    try {
      const newArticle = await fetchAPI('/articles', {
        method: 'POST',
        body: JSON.stringify(article),
      });
      setArticles((prev) => [newArticle, ...prev]);
    } catch (error) {
      console.error('Error adding article:', error);
      throw error;
    }
  };

  const updateArticle = async (id: string, article: Partial<Article>) => {
    try {
      const updated = await fetchAPI(`/articles/${id}`, {
        method: 'PUT',
        body: JSON.stringify(article),
      });
      setArticles((prev) =>
        prev.map((a) => (a.id === id ? updated : a))
      );
    } catch (error) {
      console.error('Error updating article:', error);
      throw error;
    }
  };

  const deleteArticle = async (id: string) => {
    try {
      await fetchAPI(`/articles/${id}`, {
        method: 'DELETE',
      });
      setArticles((prev) => prev.filter((a) => a.id !== id));
    } catch (error) {
      console.error('Error deleting article:', error);
      throw error;
    }
  };

  const addEvent = async (event: Omit<Event, 'id'>) => {
    try {
      const newEvent = await fetchAPI('/events', {
        method: 'POST',
        body: JSON.stringify(event),
      });
      setEvents((prev) => [newEvent, ...prev]);
    } catch (error) {
      console.error('Error adding event:', error);
      throw error;
    }
  };

  const updateEvent = async (id: string, event: Partial<Event>) => {
    try {
      const updated = await fetchAPI(`/events/${id}`, {
        method: 'PUT',
        body: JSON.stringify(event),
      });
      setEvents((prev) =>
        prev.map((e) => (e.id === id ? updated : e))
      );
    } catch (error) {
      console.error('Error updating event:', error);
      throw error;
    }
  };

  const deleteEvent = async (id: string) => {
    try {
      await fetchAPI(`/events/${id}`, {
        method: 'DELETE',
      });
      setEvents((prev) => prev.filter((e) => e.id !== id));
    } catch (error) {
      console.error('Error deleting event:', error);
      throw error;
    }
  };

  const addMedia = async (media: Omit<Media, 'id'>) => {
    try {
      const newMedia = await fetchAPI('/media', {
        method: 'POST',
        body: JSON.stringify(media),
      });
      setMedia((prev) => [newMedia, ...prev]);
    } catch (error) {
      console.error('Error adding media:', error);
      throw error;
    }
  };

  const updateMedia = async (id: string, media: Partial<Media>) => {
    try {
      const updated = await fetchAPI(`/media/${id}`, {
        method: 'PUT',
        body: JSON.stringify(media),
      });
      setMedia((prev) =>
        prev.map((m) => (m.id === id ? updated : m))
      );
    } catch (error) {
      console.error('Error updating media:', error);
      throw error;
    }
  };

  const deleteMedia = async (id: string) => {
    try {
      await fetchAPI(`/media/${id}`, {
        method: 'DELETE',
      });
      setMedia((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error('Error deleting media:', error);
      throw error;
    }
  };

  const updateSettings = async (newSettings: SiteSettings) => {
    try {
      const updated = await fetchAPI('/settings', {
        method: 'PUT',
        body: JSON.stringify(newSettings),
      });
      const nextSettings = {
        ...defaultSettings,
        ...(updated || {}),
        themeVars: mergeThemeVars(
          defaultSettings.themeVars,
          normalizeThemeVars((updated as any)?.themeVars),
        ),
      };
      setSettings(nextSettings);
    } catch (error) {
      console.error('Error updating settings:', error);
      throw error;
    }
  };

  const updatePage = async (id: PageId, page: PageLayout) => {
    try {
      const updated = await fetchAPI(`/pages/${id}`, {
        method: 'PUT',
        body: JSON.stringify(page),
      });
      setPages((prev) => ({
        ...prev,
        [id]: updated,
      }));
    } catch (error) {
      if (isNotFoundError(error)) {
        throw new Error('Page builder API is not deployed yet. Deploy Edge Function changes first.');
      }
      console.error('Error updating page:', error);
      throw error;
    }
  };

  return (
    <DataContext.Provider
      value={{
        articles,
        events,
        media,
        settings,
        pages,
        loading,
        addArticle,
        updateArticle,
        deleteArticle,
        addEvent,
        updateEvent,
        deleteEvent,
        addMedia,
        updateMedia,
        deleteMedia,
        updateSettings,
        updatePage,
        refreshData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
