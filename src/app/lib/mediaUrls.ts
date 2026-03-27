function safeParseUrl(raw: string): URL | null {
  try {
    return new URL(raw);
  } catch {
    return null;
  }
}

export function extractYouTubeVideoId(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;

  // If the user pastes only the ID.
  if (/^[a-zA-Z0-9_-]{11}$/.test(raw)) return raw;

  const url = safeParseUrl(raw);
  if (!url) return null;

  const host = url.hostname.replace(/^www\./, '');
  const pathname = url.pathname.replace(/\/+$/, '');

  // youtu.be/<id>
  if (host === 'youtu.be') {
    const id = pathname.slice(1);
    return /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
  }

  // youtube.com/watch?v=<id>
  if (host.endsWith('youtube.com')) {
    const v = url.searchParams.get('v');
    if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;

    // youtube.com/embed/<id>
    const embedMatch = pathname.match(/^\/embed\/([a-zA-Z0-9_-]{11})$/);
    if (embedMatch) return embedMatch[1];

    // youtube.com/shorts/<id>
    const shortsMatch = pathname.match(/^\/shorts\/([a-zA-Z0-9_-]{11})$/);
    if (shortsMatch) return shortsMatch[1];
  }

  return null;
}

export function getYouTubeEmbedUrl(input: string): string | null {
  const id = extractYouTubeVideoId(input);
  if (!id) return null;

  const url = safeParseUrl(input.trim());
  const embed = new URL(`https://www.youtube.com/embed/${id}`);

  // Preserve a couple of common params when the original URL is parseable.
  if (url) {
    const list = url.searchParams.get('list');
    if (list) embed.searchParams.set('list', list);

    // time can be either t=123 or start=123 (or t=1m30s, which we ignore).
    const start = url.searchParams.get('start') || url.searchParams.get('t');
    if (start && /^\d+$/.test(start)) embed.searchParams.set('start', start);
  }

  return embed.toString();
}

export function getYouTubeThumbnailUrl(input: string): string | null {
  const id = extractYouTubeVideoId(input);
  if (!id) return null;
  return `https://img.youtube.com/vi/${id}/maxresdefault.jpg`;
}

export function getSpotifyEmbedUrl(input: string): string | null {
  const raw = input.trim();
  if (!raw) return null;

  const url = safeParseUrl(raw);
  if (!url) return null;

  const host = url.hostname.replace(/^www\./, '');
  if (host !== 'open.spotify.com') return null;

  // /track/<id>, /episode/<id>, /show/<id>, /playlist/<id>, /album/<id>
  const parts = url.pathname.split('/').filter(Boolean);
  if (parts.length < 2) return null;

  const [type, id] = parts;
  const allowed = new Set(['track', 'episode', 'show', 'playlist', 'album']);
  if (!allowed.has(type)) return null;
  if (!id) return null;

  return `https://open.spotify.com/embed/${type}/${id}`;
}

