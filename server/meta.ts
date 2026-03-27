export interface HtmlMeta {
  title: string;
  description: string;
  image: string;
  url: string;
  ogType: 'website' | 'article';
  siteName: string;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function replaceTagContent(html: string, id: string, value: string) {
  const escaped = escapeHtml(value);
  const pattern = new RegExp(`(<meta[^>]*id=["']${id}["'][^>]*content=["'])[^"']*(["'][^>]*>)`, 'i');
  return html.replace(pattern, `$1${escaped}$2`);
}

export function renderHtmlWithMeta(template: string, meta: HtmlMeta) {
  let html = template.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(meta.title)}</title>`);
  html = replaceTagContent(html, 'meta-description', meta.description);
  html = replaceTagContent(html, 'meta-og-type', meta.ogType);
  html = replaceTagContent(html, 'meta-og-site-name', meta.siteName);
  html = replaceTagContent(html, 'meta-og-title', meta.title);
  html = replaceTagContent(html, 'meta-og-description', meta.description);
  html = replaceTagContent(html, 'meta-og-image', meta.image);
  html = replaceTagContent(html, 'meta-og-url', meta.url);
  html = replaceTagContent(html, 'meta-twitter-title', meta.title);
  html = replaceTagContent(html, 'meta-twitter-description', meta.description);
  html = replaceTagContent(html, 'meta-twitter-image', meta.image);
  return html;
}
