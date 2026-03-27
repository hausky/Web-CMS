import { randomUUID, webcrypto } from 'node:crypto';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { deleteCookie, getSignedCookie, setSignedCookie } from 'hono/cookie';
import { buildDefaultPageLayout, DEFAULT_SETTINGS, DEFAULT_SHARE_IMAGE, PAGE_IDS } from './defaults';
import { renderHtmlWithMeta } from './meta';
if (!globalThis.crypto) {
    globalThis.crypto = webcrypto;
}
function trim(value) {
    return typeof value === 'string' ? value.trim() : '';
}
function stripHtml(value) {
    return value
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, ' ')
        .trim();
}
function truncate(value, maxLength) {
    if (!value)
        return '';
    if (value.length <= maxLength)
        return value;
    return `${value.slice(0, maxLength - 1).trim()}...`;
}
function toAbsoluteUrl(value, origin) {
    const v = trim(value);
    if (!v)
        return '';
    try {
        return new URL(v).toString();
    }
    catch {
        if (v.startsWith('/'))
            return `${origin}${v}`;
        return `${origin}/${v}`;
    }
}
function isPublished(value) {
    return trim(value?.status).toLowerCase() === 'published';
}
function getSessionConfig(secret) {
    return {
        cookieName: 'cms_session',
        secret: secret || 'dev-session-secret',
        maxAgeSeconds: 60 * 60 * 24 * 7,
    };
}
async function getCurrentUser(c, store, secret) {
    const config = getSessionConfig(secret);
    const sessionId = await getSignedCookie(c, config.secret, config.cookieName);
    if (!sessionId) {
        return null;
    }
    return store.getSessionUser(sessionId);
}
async function resolveShareMeta(options) {
    const settings = (await options.store.getSettings()) ?? DEFAULT_SETTINGS;
    const siteName = trim(settings.siteName) || DEFAULT_SETTINGS.siteName;
    const baseTitle = trim(settings.sharePreviewTitle) || siteName;
    const baseDescription = trim(settings.sharePreviewDescription) ||
        trim(settings.siteSubtitle) ||
        DEFAULT_SETTINGS.sharePreviewDescription;
    const baseImage = toAbsoluteUrl(trim(settings.sharePreviewImageUrl) || trim(settings.heroImageUrl) || DEFAULT_SHARE_IMAGE, options.requestUrl.origin);
    const pathname = options.requestUrl.pathname.replace(/\/+$/, '') || '/';
    const segments = pathname.split('/').filter(Boolean);
    const base = {
        title: baseTitle,
        description: baseDescription,
        image: baseImage,
        ogType: 'website',
        url: `${options.requestUrl.origin}${options.requestUrl.pathname}`,
        siteName,
    };
    if (pathname === '/') {
        return base;
    }
    if (pathname === '/om-oss') {
        return {
            ...base,
            title: `Om oss | ${siteName}`,
            description: trim(settings.aboutText1) || baseDescription,
            image: toAbsoluteUrl(trim(settings.aboutHeroImageUrl) || baseImage, options.requestUrl.origin),
        };
    }
    if (segments[0] === 'nyheter' && segments[1]) {
        const article = await options.store.getArticle(segments[1]);
        if (article && (isPublished(article) || !trim(article.status))) {
            return {
                ...base,
                title: `${trim(article.title) || 'Nyhet'} | ${siteName}`,
                description: truncate(stripHtml(trim(article.content)), 220) || baseDescription,
                image: toAbsoluteUrl(trim(article.image) || baseImage, options.requestUrl.origin),
                ogType: 'article',
            };
        }
        return {
            ...base,
            title: `Nyheter | ${siteName}`,
        };
    }
    if (segments[0] === 'kalender' && segments[1]) {
        const event = await options.store.getEvent(segments[1]);
        if (event && (isPublished(event) || !trim(event.status))) {
            const details = [trim(event.date), trim(event.time), trim(event.location)].filter(Boolean).join(' • ');
            return {
                ...base,
                title: `${trim(event.title) || 'Arrangement'} | ${siteName}`,
                description: details || truncate(stripHtml(trim(event.description)), 220) || baseDescription,
                image: toAbsoluteUrl(trim(event.image) || baseImage, options.requestUrl.origin),
            };
        }
        return {
            ...base,
            title: `Kalender | ${siteName}`,
            description: 'Se kommende arrangementer og oppdateringer.',
        };
    }
    if (segments[0] === 'media' && segments[1]) {
        const media = await options.store.getMedia(segments[1]);
        if (media && (isPublished(media) || !trim(media.status))) {
            return {
                ...base,
                title: `${trim(media.title) || 'Media'} | ${siteName}`,
                description: truncate(stripHtml(trim(media.description)), 220) || baseDescription,
                image: toAbsoluteUrl(trim(media.thumbnail) || baseImage, options.requestUrl.origin),
            };
        }
    }
    return base;
}
function validateUpload(file, kind) {
    const commonTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/svg+xml', 'image/webp'];
    const faviconTypes = [...commonTypes, 'image/x-icon', 'image/vnd.microsoft.icon'];
    const allowedTypes = kind === 'favicon' ? faviconTypes : commonTypes;
    const fileExtension = file.name.split('.').pop()?.toLowerCase() || '';
    const allowedExtensions = kind === 'favicon'
        ? ['ico', 'png', 'svg', 'jpg', 'jpeg', 'webp']
        : ['png', 'svg', 'jpg', 'jpeg', 'webp'];
    if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
        return `Invalid file type for ${kind}.`;
    }
    const maxBytes = kind === 'favicon' ? 1024 * 1024 : 5 * 1024 * 1024;
    if (file.size > maxBytes) {
        return `File too large. Maximum size is ${kind === 'favicon' ? '1MB' : '5MB'}.`;
    }
    return null;
}
async function parseJson(c) {
    return c.req.json();
}
export function createApp(options) {
    const app = new Hono();
    const sessionConfig = getSessionConfig(options.sessionCookieSecret);
    app.use('/api/*', cors());
    app.get('/api/health', (c) => c.json({ status: 'ok' }));
    app.get('/api/bootstrap/status', async (c) => {
        const adminsCount = await options.store.getAdminsCount();
        return c.json({ adminsCount });
    });
    app.post('/api/bootstrap/admin', async (c) => {
        const adminsCount = await options.store.getAdminsCount();
        if (adminsCount > 0) {
            return c.json({ error: 'Forbidden - System already initialized' }, 403);
        }
        const body = await parseJson(c);
        if (!trim(body.email) || !trim(body.password)) {
            return c.json({ error: 'Email and password are required' }, 400);
        }
        const user = await options.store.createBootstrapAdmin(body);
        return c.json({ user, message: 'Admin user created successfully' }, 201);
    });
    app.post('/api/auth/login', async (c) => {
        const body = await parseJson(c);
        if (!trim(body.email) || !trim(body.password)) {
            return c.json({ error: 'Email and password are required' }, 400);
        }
        const user = await options.store.authenticateAdmin(body.email, body.password);
        if (!user || !user.isAdmin) {
            return c.json({ error: 'Invalid email or password' }, 401);
        }
        const expiresAt = new Date(Date.now() + sessionConfig.maxAgeSeconds * 1000);
        const sessionId = await options.store.createSession(user.id, expiresAt);
        await setSignedCookie(c, sessionConfig.cookieName, sessionId, sessionConfig.secret, {
            httpOnly: true,
            sameSite: 'Lax',
            secure: options.appBaseUrl.startsWith('https://'),
            path: '/',
            maxAge: sessionConfig.maxAgeSeconds,
            expires: expiresAt,
        });
        return c.json({
            id: user.id,
            email: user.email,
            name: user.name,
            isAdmin: user.isAdmin,
        });
    });
    app.post('/api/auth/logout', async (c) => {
        const sessionId = await getSignedCookie(c, sessionConfig.secret, sessionConfig.cookieName);
        if (sessionId) {
            await options.store.deleteSession(sessionId);
        }
        deleteCookie(c, sessionConfig.cookieName, { path: '/' });
        return c.json({ success: true });
    });
    app.get('/api/auth/me', async (c) => {
        const user = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!user) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        return c.json(user);
    });
    app.post('/api/auth/signup', async (c) => {
        const currentUser = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!currentUser?.isAdmin) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        const body = await parseJson(c);
        if (!trim(body.email) || !trim(body.password)) {
            return c.json({ error: 'Email and password are required' }, 400);
        }
        const user = await options.store.createAdmin(body, currentUser.id);
        return c.json({ user, message: 'User created successfully' }, 201);
    });
    app.get('/api/auth/users', async (c) => {
        const currentUser = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!currentUser?.isAdmin) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        return c.json({ users: await options.store.listAdmins() });
    });
    app.put('/api/auth/users/:id', async (c) => {
        const currentUser = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!currentUser?.isAdmin) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        const body = await parseJson(c);
        const user = await options.store.updateAdmin(c.req.param('id'), {
            email: body.email,
            name: body.name,
        });
        return c.json({ user, message: 'User updated successfully' });
    });
    app.put('/api/auth/users/:id/password', async (c) => {
        const currentUser = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!currentUser?.isAdmin) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        const body = await parseJson(c);
        if (!trim(body.password) || body.password.length < 8) {
            return c.json({ error: 'Password must be at least 8 characters.' }, 400);
        }
        await options.store.updateAdminPassword(c.req.param('id'), body.password);
        return c.json({ message: 'Password updated successfully' });
    });
    app.put('/api/auth/password', async (c) => {
        const currentUser = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!currentUser?.isAdmin) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        const body = await parseJson(c);
        if (!trim(body.password) || body.password.length < 8) {
            return c.json({ error: 'Password must be at least 8 characters.' }, 400);
        }
        await options.store.updateAdminPassword(currentUser.id, body.password);
        return c.json({ message: 'Password updated successfully' });
    });
    app.delete('/api/auth/users/:id', async (c) => {
        const currentUser = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!currentUser?.isAdmin) {
            return c.json({ error: 'Unauthorized' }, 401);
        }
        const targetUserId = c.req.param('id');
        if (targetUserId === currentUser.id) {
            return c.json({ error: 'You cannot delete your own user from this panel.' }, 400);
        }
        await options.store.deleteAdmin(targetUserId);
        return c.json({ success: true, message: 'User deleted successfully' });
    });
    const requireAdminJson = async (c) => {
        const currentUser = await getCurrentUser(c, options.store, options.sessionCookieSecret);
        if (!currentUser?.isAdmin) {
            return null;
        }
        return currentUser;
    };
    app.get('/api/articles', async (c) => c.json(await options.store.listArticles()));
    app.get('/api/articles/:id', async (c) => {
        const article = await options.store.getArticle(c.req.param('id'));
        return article ? c.json(article) : c.json({ error: 'Article not found' }, 404);
    });
    app.post('/api/articles', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const body = await parseJson(c);
        const article = await options.store.createArticle({
            ...body,
            author: trim(body.author) || trim(currentUser.name) || trim(currentUser.email) || 'Admin',
        });
        return c.json(article, 201);
    });
    app.put('/api/articles/:id', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const article = await options.store.updateArticle(c.req.param('id'), await parseJson(c));
        return article ? c.json(article) : c.json({ error: 'Article not found' }, 404);
    });
    app.delete('/api/articles/:id', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        await options.store.deleteArticle(c.req.param('id'));
        return c.json({ success: true });
    });
    app.get('/api/events', async (c) => c.json(await options.store.listEvents()));
    app.get('/api/events/:id', async (c) => {
        const event = await options.store.getEvent(c.req.param('id'));
        return event ? c.json(event) : c.json({ error: 'Event not found' }, 404);
    });
    app.post('/api/events', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const event = await options.store.createEvent(await parseJson(c));
        return c.json(event, 201);
    });
    app.put('/api/events/:id', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const event = await options.store.updateEvent(c.req.param('id'), await parseJson(c));
        return event ? c.json(event) : c.json({ error: 'Event not found' }, 404);
    });
    app.delete('/api/events/:id', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        await options.store.deleteEvent(c.req.param('id'));
        return c.json({ success: true });
    });
    app.get('/api/media', async (c) => c.json(await options.store.listMedia()));
    app.get('/api/media/:id', async (c) => {
        const media = await options.store.getMedia(c.req.param('id'));
        return media ? c.json(media) : c.json({ error: 'Media not found' }, 404);
    });
    app.post('/api/media', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const record = await options.store.createMedia(await parseJson(c));
        return c.json(record, 201);
    });
    app.put('/api/media/:id', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const record = await options.store.updateMedia(c.req.param('id'), await parseJson(c));
        return record ? c.json(record) : c.json({ error: 'Media not found' }, 404);
    });
    app.delete('/api/media/:id', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        await options.store.deleteMedia(c.req.param('id'));
        return c.json({ success: true });
    });
    app.get('/api/settings', async (c) => c.json((await options.store.getSettings()) ?? DEFAULT_SETTINGS));
    app.put('/api/settings', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const settings = await options.store.updateSettings(await parseJson(c));
        return c.json(settings);
    });
    app.get('/api/pages/:id', async (c) => {
        const id = c.req.param('id');
        if (!PAGE_IDS.has(id)) {
            return c.json({ error: 'Page not found' }, 404);
        }
        const settings = (await options.store.getSettings()) ?? DEFAULT_SETTINGS;
        const page = (await options.store.getPage(id)) ?? buildDefaultPageLayout(id, settings);
        return c.json(page);
    });
    app.put('/api/pages/:id', async (c) => {
        const currentUser = await requireAdminJson(c);
        if (!currentUser)
            return c.json({ error: 'Unauthorized' }, 401);
        const id = c.req.param('id');
        if (!PAGE_IDS.has(id)) {
            return c.json({ error: 'Page not found' }, 404);
        }
        const page = await options.store.updatePage(id, await parseJson(c));
        return c.json(page);
    });
    for (const kind of ['image', 'logo', 'favicon']) {
        app.post(`/api/upload/${kind}`, async (c) => {
            const currentUser = await requireAdminJson(c);
            if (!currentUser)
                return c.json({ error: 'Unauthorized' }, 401);
            const formData = await c.req.formData();
            const file = formData.get('file');
            if (!(file instanceof File)) {
                return c.json({ error: 'No file provided' }, 400);
            }
            const validationError = validateUpload(file, kind);
            if (validationError) {
                return c.json({ error: validationError }, 400);
            }
            const bytes = new Uint8Array(await file.arrayBuffer());
            const uploaded = await options.mediaStorage.upload({
                kind,
                fileName: file.name || `${kind}-${randomUUID()}`,
                contentType: file.type || 'application/octet-stream',
                bytes,
            });
            return c.json({ success: true, ...uploaded });
        });
    }
    app.get('*', async (c) => {
        const requestUrl = new URL(c.req.url);
        const meta = await resolveShareMeta({
            store: options.store,
            requestUrl,
        });
        const html = renderHtmlWithMeta(options.indexHtmlTemplate, meta);
        return c.html(html);
    });
    return app;
}
