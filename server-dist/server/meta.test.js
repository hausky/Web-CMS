import { describe, expect, it } from 'vitest';
import { renderHtmlWithMeta } from './meta';
describe('renderHtmlWithMeta', () => {
    it('injects escaped title, description, image, and url values', () => {
        const html = renderHtmlWithMeta('<html><head><title>Default</title><meta id="meta-description" name="description" content="Default" /><meta id="meta-og-type" property="og:type" content="website" /><meta id="meta-og-site-name" property="og:site_name" content="Default" /><meta id="meta-og-title" property="og:title" content="Default" /><meta id="meta-og-description" property="og:description" content="Default" /><meta id="meta-og-image" property="og:image" content="https://example.com/default.jpg" /><meta id="meta-og-url" property="og:url" content="" /><meta id="meta-twitter-card" name="twitter:card" content="summary_large_image" /><meta id="meta-twitter-title" name="twitter:title" content="Default" /><meta id="meta-twitter-description" name="twitter:description" content="Default" /><meta id="meta-twitter-image" name="twitter:image" content="https://example.com/default.jpg" /></head><body></body></html>', {
            title: 'Agency & Co',
            description: 'Build <better> websites',
            image: 'https://example.com/cover.png',
            url: 'https://example.com/path',
            ogType: 'article',
            siteName: 'Agency & Co',
        });
        expect(html).toContain('Agency &amp; Co');
        expect(html).toContain('Build &lt;better&gt; websites');
        expect(html).toContain('https://example.com/cover.png');
        expect(html).toContain('https://example.com/path');
        expect(html).toContain('content="article"');
    });
});
