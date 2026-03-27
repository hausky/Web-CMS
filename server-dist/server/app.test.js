import { describe, expect, it } from 'vitest';
import { createApp } from './app';
import { createInMemoryCmsStore } from './testing/inMemoryCmsStore';
import { createMemoryMediaStorage } from './testing/memoryMediaStorage';
describe('createApp', () => {
    it('supports bootstrap, login, session auth, CRUD, and meta rendering', async () => {
        const app = createApp({
            store: createInMemoryCmsStore(),
            mediaStorage: createMemoryMediaStorage(),
            appBaseUrl: 'https://example.com',
            indexHtmlTemplate: '<!doctype html><html><head><title>Default</title><meta id="meta-description" name="description" content="Default" /><meta id="meta-og-type" property="og:type" content="website" /><meta id="meta-og-site-name" property="og:site_name" content="Default" /><meta id="meta-og-title" property="og:title" content="Default" /><meta id="meta-og-description" property="og:description" content="Default" /><meta id="meta-og-image" property="og:image" content="https://example.com/default.jpg" /><meta id="meta-og-url" property="og:url" content="" /><meta id="meta-twitter-card" name="twitter:card" content="summary_large_image" /><meta id="meta-twitter-title" name="twitter:title" content="Default" /><meta id="meta-twitter-description" name="twitter:description" content="Default" /><meta id="meta-twitter-image" name="twitter:image" content="https://example.com/default.jpg" /></head><body><div id="root"></div></body></html>',
        });
        const bootstrapStatus = await app.request('/api/bootstrap/status');
        expect(bootstrapStatus.status).toBe(200);
        expect(await bootstrapStatus.json()).toEqual({ adminsCount: 0 });
        const bootstrap = await app.request('/api/bootstrap/admin', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'owner@example.com',
                password: 'supersecure',
                name: 'Owner',
            }),
        });
        expect(bootstrap.status).toBe(201);
        const login = await app.request('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'owner@example.com',
                password: 'supersecure',
            }),
        });
        expect(login.status).toBe(200);
        const cookie = login.headers.get('set-cookie');
        expect(cookie).toContain('cms_session=');
        const me = await app.request('/api/auth/me', {
            headers: { Cookie: cookie ?? '' },
        });
        expect(me.status).toBe(200);
        expect(await me.json()).toMatchObject({
            email: 'owner@example.com',
            name: 'Owner',
            isAdmin: true,
        });
        const createArticle = await app.request('/api/articles', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: cookie ?? '',
            },
            body: JSON.stringify({
                title: 'Launch update',
                content: '<p>Fresh content for previews</p>',
                image: 'https://example.com/article.jpg',
                author: 'Owner',
                date: '2026-03-27',
                status: 'published',
            }),
        });
        expect(createArticle.status).toBe(201);
        const article = await createArticle.json();
        expect(article.id).toBeTruthy();
        const publicArticles = await app.request('/api/articles');
        expect(publicArticles.status).toBe(200);
        expect(await publicArticles.json()).toHaveLength(1);
        const pageHtml = await app.request(`/nyheter/${article.id}`);
        expect(pageHtml.status).toBe(200);
        const html = await pageHtml.text();
        expect(html).toContain('Launch update');
        expect(html).toContain('Fresh content for previews');
        expect(html).toContain('https://example.com/article.jpg');
        const logout = await app.request('/api/auth/logout', {
            method: 'POST',
            headers: { Cookie: cookie ?? '' },
        });
        expect(logout.status).toBe(200);
        const meAfterLogout = await app.request('/api/auth/me', {
            headers: { Cookie: cookie ?? '' },
        });
        expect(meAfterLogout.status).toBe(401);
    });
});
