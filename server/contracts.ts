export type PublishStatus = 'published' | 'draft';

export interface ArticleRecord {
  id: string;
  title: string;
  content: string;
  image: string;
  author: string;
  date: string;
  status: PublishStatus;
}

export interface EventRecord {
  id: string;
  title: string;
  date: string;
  time: string;
  description: string;
  location: string;
  image?: string;
  status: PublishStatus;
}

export interface MediaRecord {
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
  status: PublishStatus;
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

export interface ThemeVars {
  [key: string]: string;
}

export interface SiteSettings {
  siteName: string;
  siteSubtitle: string;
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

export interface AdminUserRecord {
  id: string;
  email: string | null;
  name: string | null;
  createdAt: string | null;
  lastSignInAt: string | null;
  emailConfirmedAt: string | null;
  isAdmin: boolean;
}

export interface AdminBootstrapInput {
  email: string;
  password: string;
  name?: string;
}

export interface AdminUpdateInput {
  email?: string;
  name?: string;
}

export interface UploadResult {
  url: string;
  fileName: string;
}

export interface UploadRequest {
  kind: 'image' | 'logo' | 'favicon';
  fileName: string;
  contentType: string;
  bytes: Uint8Array;
}

export interface MediaStorage {
  upload(input: UploadRequest): Promise<UploadResult>;
}

export interface CmsStore {
  getAdminsCount(): Promise<number>;
  createBootstrapAdmin(input: AdminBootstrapInput): Promise<AdminUserRecord>;
  authenticateAdmin(email: string, password: string): Promise<AdminUserRecord | null>;
  createSession(userId: string, expiresAt: Date): Promise<string>;
  getSessionUser(sessionId: string): Promise<AdminUserRecord | null>;
  deleteSession(sessionId: string): Promise<void>;
  createAdmin(input: AdminBootstrapInput, createdBy: string | null): Promise<AdminUserRecord>;
  listAdmins(): Promise<AdminUserRecord[]>;
  updateAdmin(id: string, input: AdminUpdateInput): Promise<AdminUserRecord>;
  updateAdminPassword(id: string, password: string): Promise<void>;
  deleteAdmin(id: string): Promise<void>;
  listArticles(): Promise<ArticleRecord[]>;
  getArticle(id: string): Promise<ArticleRecord | null>;
  createArticle(input: Omit<ArticleRecord, 'id'>): Promise<ArticleRecord>;
  updateArticle(id: string, input: Partial<ArticleRecord>): Promise<ArticleRecord | null>;
  deleteArticle(id: string): Promise<void>;
  listEvents(): Promise<EventRecord[]>;
  getEvent(id: string): Promise<EventRecord | null>;
  createEvent(input: Omit<EventRecord, 'id'>): Promise<EventRecord>;
  updateEvent(id: string, input: Partial<EventRecord>): Promise<EventRecord | null>;
  deleteEvent(id: string): Promise<void>;
  listMedia(): Promise<MediaRecord[]>;
  getMedia(id: string): Promise<MediaRecord | null>;
  createMedia(input: Omit<MediaRecord, 'id'>): Promise<MediaRecord>;
  updateMedia(id: string, input: Partial<MediaRecord>): Promise<MediaRecord | null>;
  deleteMedia(id: string): Promise<void>;
  getSettings(): Promise<SiteSettings | null>;
  updateSettings(input: SiteSettings): Promise<SiteSettings>;
  getPage(id: PageId): Promise<PageLayout | null>;
  updatePage(id: PageId, page: PageLayout): Promise<PageLayout>;
}
