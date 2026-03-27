import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import type {
  AdminBootstrapInput,
  AdminUpdateInput,
  AdminUserRecord,
  ArticleRecord,
  CmsStore,
  EventRecord,
  MediaRecord,
  PageId,
  PageLayout,
  SiteSettings,
} from '../contracts';
import { buildDefaultPageLayout, DEFAULT_SETTINGS } from '../defaults';

type StoredAdmin = AdminUserRecord & { passwordHash: string };
type StoredSession = { id: string; userId: string; expiresAt: string };

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function sortByDate<T extends { date?: string; id: string }>(items: T[]) {
  return [...items].sort((a, b) => `${b.date ?? b.id}`.localeCompare(`${a.date ?? a.id}`));
}

function sanitizeAdmin(user: StoredAdmin): AdminUserRecord {
  const { passwordHash: _passwordHash, ...rest } = user;
  return rest;
}

export function createInMemoryCmsStore(): CmsStore {
  const admins = new Map<string, StoredAdmin>();
  const sessions = new Map<string, StoredSession>();
  const articles = new Map<string, ArticleRecord>();
  const events = new Map<string, EventRecord>();
  const media = new Map<string, MediaRecord>();
  const pages = new Map<PageId, PageLayout>();
  let settings: SiteSettings | null = null;

  const makeAdmin = async (input: AdminBootstrapInput, createdBy: string | null) => {
    const id = randomUUID();
    const now = new Date().toISOString();
    const passwordHash = await bcrypt.hash(input.password, 10);
    const user: StoredAdmin = {
      id,
      email: input.email.trim(),
      name: (input.name ?? '').trim() || null,
      createdAt: now,
      lastSignInAt: null,
      emailConfirmedAt: now,
      isAdmin: true,
      passwordHash,
    };
    admins.set(id, user);
    void createdBy;
    return sanitizeAdmin(user);
  };

  return {
    async getAdminsCount() {
      return admins.size;
    },

    async createBootstrapAdmin(input) {
      if (admins.size > 0) {
        throw new Error('System already initialized');
      }
      return makeAdmin(input, null);
    },

    async authenticateAdmin(email, password) {
      const user = [...admins.values()].find((candidate) => candidate.email?.toLowerCase() === email.trim().toLowerCase());
      if (!user) {
        return null;
      }
      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return null;
      }
      user.lastSignInAt = new Date().toISOString();
      return sanitizeAdmin(user);
    },

    async createSession(userId, expiresAt) {
      const id = randomUUID();
      sessions.set(id, {
        id,
        userId,
        expiresAt: expiresAt.toISOString(),
      });
      return id;
    },

    async getSessionUser(sessionId) {
      const session = sessions.get(sessionId);
      if (!session) return null;
      if (Date.parse(session.expiresAt) <= Date.now()) {
        sessions.delete(sessionId);
        return null;
      }
      const user = admins.get(session.userId);
      return user ? sanitizeAdmin(user) : null;
    },

    async deleteSession(sessionId) {
      sessions.delete(sessionId);
    },

    async createAdmin(input, createdBy) {
      void createdBy;
      return makeAdmin(input, createdBy);
    },

    async listAdmins() {
      return [...admins.values()].map(sanitizeAdmin);
    },

    async updateAdmin(id, input: AdminUpdateInput) {
      const existing = admins.get(id);
      if (!existing) {
        throw new Error('User not found');
      }
      if (typeof input.email === 'string') {
        existing.email = input.email.trim();
      }
      if (typeof input.name === 'string') {
        existing.name = input.name.trim() || null;
      }
      return sanitizeAdmin(existing);
    },

    async updateAdminPassword(id, password) {
      const existing = admins.get(id);
      if (!existing) {
        throw new Error('User not found');
      }
      existing.passwordHash = await bcrypt.hash(password, 10);
    },

    async deleteAdmin(id) {
      admins.delete(id);
      for (const [sessionId, session] of sessions.entries()) {
        if (session.userId === id) {
          sessions.delete(sessionId);
        }
      }
    },

    async listArticles() {
      return sortByDate([...articles.values()]).map(clone);
    },

    async getArticle(id) {
      return clone(articles.get(id) ?? null);
    },

    async createArticle(input) {
      const record: ArticleRecord = { ...input, id: randomUUID() };
      articles.set(record.id, clone(record));
      return clone(record);
    },

    async updateArticle(id, input) {
      const existing = articles.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...input, id };
      articles.set(id, clone(updated));
      return clone(updated);
    },

    async deleteArticle(id) {
      articles.delete(id);
    },

    async listEvents() {
      return sortByDate([...events.values()]).map(clone);
    },

    async getEvent(id) {
      return clone(events.get(id) ?? null);
    },

    async createEvent(input) {
      const record: EventRecord = { ...input, id: randomUUID() };
      events.set(record.id, clone(record));
      return clone(record);
    },

    async updateEvent(id, input) {
      const existing = events.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...input, id };
      events.set(id, clone(updated));
      return clone(updated);
    },

    async deleteEvent(id) {
      events.delete(id);
    },

    async listMedia() {
      return sortByDate([...media.values()]).map(clone);
    },

    async getMedia(id) {
      return clone(media.get(id) ?? null);
    },

    async createMedia(input) {
      const record: MediaRecord = { ...input, id: randomUUID() };
      media.set(record.id, clone(record));
      return clone(record);
    },

    async updateMedia(id, input) {
      const existing = media.get(id);
      if (!existing) return null;
      const updated = { ...existing, ...input, id };
      media.set(id, clone(updated));
      return clone(updated);
    },

    async deleteMedia(id) {
      media.delete(id);
    },

    async getSettings() {
      return clone(settings);
    },

    async updateSettings(input) {
      settings = clone(input);
      return clone(input);
    },

    async getPage(id) {
      return clone(pages.get(id) ?? null);
    },

    async updatePage(id, page) {
      const updated = clone({
        ...page,
        id,
        updatedAt: new Date().toISOString(),
      });
      pages.set(id, updated);
      return clone(updated);
    },
  };
}
