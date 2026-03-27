import { randomUUID } from 'node:crypto';
import bcrypt from 'bcryptjs';
import postgres from 'postgres';
function toAdminRecord(row) {
    return {
        id: row.id,
        email: row.email,
        name: row.name,
        createdAt: row.created_at,
        lastSignInAt: row.last_sign_in_at,
        emailConfirmedAt: row.email_confirmed_at,
        isAdmin: true,
    };
}
function sortContent(items) {
    return [...items].sort((a, b) => `${b.date ?? b.id}`.localeCompare(`${a.date ?? a.id}`));
}
function jsonValue(value) {
    return JSON.stringify(value);
}
async function ensureSchema(sql) {
    await sql `
    create table if not exists admin_users (
      id text primary key,
      email text not null unique,
      name text,
      password_hash text not null,
      created_at timestamptz not null default now(),
      last_sign_in_at timestamptz,
      email_confirmed_at timestamptz,
      created_by text references admin_users(id) on delete set null
    )
  `;
    await sql `
    create table if not exists admin_sessions (
      id text primary key,
      user_id text not null references admin_users(id) on delete cascade,
      expires_at timestamptz not null,
      created_at timestamptz not null default now()
    )
  `;
    await sql `
    create table if not exists articles (
      id text primary key,
      payload jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
    await sql `
    create table if not exists events (
      id text primary key,
      payload jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
    await sql `
    create table if not exists media (
      id text primary key,
      payload jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
    await sql `
    create table if not exists site_settings (
      id text primary key,
      payload jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
    await sql `
    create table if not exists site_pages (
      id text primary key,
      payload jsonb not null,
      updated_at timestamptz not null default now()
    )
  `;
}
export function createPostgresCmsStore(databaseUrl) {
    const sql = postgres(databaseUrl, {
        max: 5,
        prepare: false,
        idle_timeout: 20,
    });
    const ready = ensureSchema(sql);
    const withReady = async (fn) => {
        await ready;
        return fn();
    };
    const getAdminById = async (id) => {
        const rows = await sql `
      select id, email, name, created_at, last_sign_in_at, email_confirmed_at, password_hash
      from admin_users
      where id = ${id}
      limit 1
    `;
        return rows[0] ?? null;
    };
    return {
        async getAdminsCount() {
            return withReady(async () => {
                const rows = await sql `select count(*)::text as count from admin_users`;
                return Number(rows[0]?.count ?? 0);
            });
        },
        async createBootstrapAdmin(input) {
            return withReady(async () => {
                const countRows = await sql `select count(*)::text as count from admin_users`;
                if (Number(countRows[0]?.count ?? 0) > 0) {
                    throw new Error('System already initialized');
                }
                const id = randomUUID();
                const passwordHash = await bcrypt.hash(input.password, 10);
                const rows = await sql `
          insert into admin_users (id, email, name, password_hash, email_confirmed_at, created_by)
          values (${id}, ${input.email.trim()}, ${input.name?.trim() || null}, ${passwordHash}, now(), null)
          returning id, email, name, created_at, last_sign_in_at, email_confirmed_at, password_hash
        `;
                return toAdminRecord(rows[0]);
            });
        },
        async authenticateAdmin(email, password) {
            return withReady(async () => {
                const rows = await sql `
          select id, email, name, created_at, last_sign_in_at, email_confirmed_at, password_hash
          from admin_users
          where lower(email) = lower(${email.trim()})
          limit 1
        `;
                const user = rows[0];
                if (!user) {
                    return null;
                }
                const isValid = await bcrypt.compare(password, user.password_hash);
                if (!isValid) {
                    return null;
                }
                await sql `
          update admin_users
          set last_sign_in_at = now()
          where id = ${user.id}
        `;
                const refreshed = await getAdminById(user.id);
                return refreshed ? toAdminRecord(refreshed) : null;
            });
        },
        async createSession(userId, expiresAt) {
            return withReady(async () => {
                const id = randomUUID();
                await sql `
          insert into admin_sessions (id, user_id, expires_at)
          values (${id}, ${userId}, ${expiresAt.toISOString()})
        `;
                return id;
            });
        },
        async getSessionUser(sessionId) {
            return withReady(async () => {
                const rows = await sql `
          select u.id, u.email, u.name, u.created_at, u.last_sign_in_at, u.email_confirmed_at, u.password_hash
          from admin_sessions s
          join admin_users u on u.id = s.user_id
          where s.id = ${sessionId}
            and s.expires_at > now()
          limit 1
        `;
                return rows[0] ? toAdminRecord(rows[0]) : null;
            });
        },
        async deleteSession(sessionId) {
            return withReady(async () => {
                await sql `delete from admin_sessions where id = ${sessionId}`;
            });
        },
        async createAdmin(input, createdBy) {
            return withReady(async () => {
                const id = randomUUID();
                const passwordHash = await bcrypt.hash(input.password, 10);
                const rows = await sql `
          insert into admin_users (id, email, name, password_hash, email_confirmed_at, created_by)
          values (${id}, ${input.email.trim()}, ${input.name?.trim() || null}, ${passwordHash}, now(), ${createdBy})
          returning id, email, name, created_at, last_sign_in_at, email_confirmed_at, password_hash
        `;
                return toAdminRecord(rows[0]);
            });
        },
        async listAdmins() {
            return withReady(async () => {
                const rows = await sql `
          select id, email, name, created_at, last_sign_in_at, email_confirmed_at, password_hash
          from admin_users
          order by created_at asc
        `;
                return rows.map(toAdminRecord);
            });
        },
        async updateAdmin(id, input) {
            return withReady(async () => {
                const rows = await sql `
          update admin_users
          set
            email = coalesce(${input.email?.trim() || null}, email),
            name = case
              when ${typeof input.name === 'string'} then ${input.name?.trim() || null}
              else name
            end
          where id = ${id}
          returning id, email, name, created_at, last_sign_in_at, email_confirmed_at, password_hash
        `;
                if (!rows[0]) {
                    throw new Error('User not found');
                }
                return toAdminRecord(rows[0]);
            });
        },
        async updateAdminPassword(id, password) {
            return withReady(async () => {
                const passwordHash = await bcrypt.hash(password, 10);
                await sql `
          update admin_users
          set password_hash = ${passwordHash}
          where id = ${id}
        `;
            });
        },
        async deleteAdmin(id) {
            return withReady(async () => {
                await sql `delete from admin_users where id = ${id}`;
            });
        },
        async listArticles() {
            return withReady(async () => {
                const rows = await sql `select id, payload, updated_at from articles`;
                return sortContent(rows.map((row) => row.payload));
            });
        },
        async getArticle(id) {
            return withReady(async () => {
                const rows = await sql `
          select id, payload, updated_at
          from articles
          where id = ${id}
          limit 1
        `;
                return rows[0]?.payload ?? null;
            });
        },
        async createArticle(input) {
            return withReady(async () => {
                const record = { ...input, id: randomUUID() };
                await sql `
          insert into articles (id, payload, updated_at)
          values (${record.id}, ${jsonValue(record)}::jsonb, now())
        `;
                return record;
            });
        },
        async updateArticle(id, input) {
            return withReady(async () => {
                const existing = await this.getArticle(id);
                if (!existing)
                    return null;
                const updated = { ...existing, ...input, id };
                await sql `
          update articles
          set payload = ${jsonValue(updated)}::jsonb, updated_at = now()
          where id = ${id}
        `;
                return updated;
            });
        },
        async deleteArticle(id) {
            return withReady(async () => {
                await sql `delete from articles where id = ${id}`;
            });
        },
        async listEvents() {
            return withReady(async () => {
                const rows = await sql `select id, payload, updated_at from events`;
                return sortContent(rows.map((row) => row.payload));
            });
        },
        async getEvent(id) {
            return withReady(async () => {
                const rows = await sql `
          select id, payload, updated_at
          from events
          where id = ${id}
          limit 1
        `;
                return rows[0]?.payload ?? null;
            });
        },
        async createEvent(input) {
            return withReady(async () => {
                const record = { ...input, id: randomUUID() };
                await sql `
          insert into events (id, payload, updated_at)
          values (${record.id}, ${jsonValue(record)}::jsonb, now())
        `;
                return record;
            });
        },
        async updateEvent(id, input) {
            return withReady(async () => {
                const existing = await this.getEvent(id);
                if (!existing)
                    return null;
                const updated = { ...existing, ...input, id };
                await sql `
          update events
          set payload = ${jsonValue(updated)}::jsonb, updated_at = now()
          where id = ${id}
        `;
                return updated;
            });
        },
        async deleteEvent(id) {
            return withReady(async () => {
                await sql `delete from events where id = ${id}`;
            });
        },
        async listMedia() {
            return withReady(async () => {
                const rows = await sql `select id, payload, updated_at from media`;
                return sortContent(rows.map((row) => row.payload));
            });
        },
        async getMedia(id) {
            return withReady(async () => {
                const rows = await sql `
          select id, payload, updated_at
          from media
          where id = ${id}
          limit 1
        `;
                return rows[0]?.payload ?? null;
            });
        },
        async createMedia(input) {
            return withReady(async () => {
                const record = { ...input, id: randomUUID() };
                await sql `
          insert into media (id, payload, updated_at)
          values (${record.id}, ${jsonValue(record)}::jsonb, now())
        `;
                return record;
            });
        },
        async updateMedia(id, input) {
            return withReady(async () => {
                const existing = await this.getMedia(id);
                if (!existing)
                    return null;
                const updated = { ...existing, ...input, id };
                await sql `
          update media
          set payload = ${jsonValue(updated)}::jsonb, updated_at = now()
          where id = ${id}
        `;
                return updated;
            });
        },
        async deleteMedia(id) {
            return withReady(async () => {
                await sql `delete from media where id = ${id}`;
            });
        },
        async getSettings() {
            return withReady(async () => {
                const rows = await sql `
          select id, payload, updated_at
          from site_settings
          where id = 'default'
          limit 1
        `;
                return rows[0]?.payload ?? null;
            });
        },
        async updateSettings(input) {
            return withReady(async () => {
                await sql `
          insert into site_settings (id, payload, updated_at)
          values ('default', ${jsonValue(input)}::jsonb, now())
          on conflict (id) do update
          set payload = excluded.payload, updated_at = excluded.updated_at
        `;
                return input;
            });
        },
        async getPage(id) {
            return withReady(async () => {
                const rows = await sql `
          select id, payload, updated_at
          from site_pages
          where id = ${id}
          limit 1
        `;
                return rows[0]?.payload ?? null;
            });
        },
        async updatePage(id, page) {
            return withReady(async () => {
                const updated = {
                    ...page,
                    id,
                    updatedAt: new Date().toISOString(),
                };
                await sql `
          insert into site_pages (id, payload, updated_at)
          values (${id}, ${jsonValue(updated)}::jsonb, now())
          on conflict (id) do update
          set payload = excluded.payload, updated_at = excluded.updated_at
        `;
                return updated;
            });
        },
    };
}
