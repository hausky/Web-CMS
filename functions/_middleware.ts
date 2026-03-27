import { projectId, publicAnonKey } from "../utils/supabase/info.tsx";

const SUPABASE_FUNCTION_SLUG = "make-server-b8b528b2";
const DEFAULT_SITE_NAME = "Stange for Jesus";
const DEFAULT_SHARE_DESCRIPTION =
  "En husmenighet på Stange. Fellesskap, bønn og bibelstudium i hjem.";
const DEFAULT_SHARE_IMAGE =
  "https://images.unsplash.com/photo-1636077350194-2f86d7a859a6?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxob21lJTIwZmVsbG93c2hpcCUyMGxpdmluZyUyMHJvb20lMjBiaWJsZXxlbnwxfHx8fDE3NzA4OTczNTd8MA&ixlib=rb-4.1.0&q=80&w=1080";

type ShareMeta = {
  title: string;
  description: string;
  image: string;
  ogType: "website" | "article";
};

function trim(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function normalizePathname(pathname: string) {
  if (!pathname || pathname === "/") return "/";
  return pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
}

function stripHtml(value: string) {
  return value
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function truncate(value: string, maxLength: number) {
  if (!value) return "";
  if (value.length <= maxLength) return value;
  return `${value.slice(0, maxLength - 1).trim()}…`;
}

function toAbsoluteUrl(value: string, origin: string) {
  const v = trim(value);
  if (!v) return "";
  try {
    // Already absolute.
    // eslint-disable-next-line no-new
    new URL(v);
    return v;
  } catch {
    // Relative -> absolute.
    if (v.startsWith("/")) return `${origin}${v}`;
    return `${origin}/${v}`;
  }
}

async function fetchFunctionJson(
  requestUrl: URL,
  cacheId: string,
  endpoint: string,
  maxAgeSeconds: number,
) {
  const cacheKey = new Request(
    `${requestUrl.origin}/__social_preview_cache?key=${encodeURIComponent(cacheId)}`,
    {
      headers: { Accept: "application/json" },
    },
  );

  const cached = await caches.default.match(cacheKey);
  if (cached) {
    return cached.json().catch(() => null);
  }

  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const url = `https://${projectId}.supabase.co/functions/v1/${SUPABASE_FUNCTION_SLUG}${normalizedEndpoint}`;
  try {
    const response = await fetch(url, {
      headers: {
        apikey: publicAnonKey,
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      return null;
    }

    const json = await response.json().catch(() => null);
    if (json) {
      await caches.default.put(
        cacheKey,
        new Response(JSON.stringify(json), {
          headers: {
            "Content-Type": "application/json; charset=utf-8",
            "Cache-Control": `public, max-age=${maxAgeSeconds}`,
          },
        }),
      );
    }
    return json;
  } catch {
    return null;
  }
}

async function getSiteSettings(requestUrl: URL) {
  return fetchFunctionJson(requestUrl, "settings", "/settings", 300);
}

async function getArticleById(requestUrl: URL, id: string) {
  return fetchFunctionJson(requestUrl, `article:${id}`, `/articles/${encodeURIComponent(id)}`, 300);
}

async function getEvents(requestUrl: URL) {
  return fetchFunctionJson(requestUrl, "events", "/events", 120);
}

async function getMedia(requestUrl: URL) {
  return fetchFunctionJson(requestUrl, "media", "/media", 120);
}

function pickBaseShareDescription(settings: any) {
  return (
    trim(settings?.sharePreviewDescription) ||
    trim(settings?.siteSubtitle) ||
    trim(settings?.heroSubtitle) ||
    DEFAULT_SHARE_DESCRIPTION
  );
}

function pickBaseShareImage(settings: any) {
  return (
    trim(settings?.sharePreviewImageUrl) ||
    trim(settings?.logoUrl) ||
    trim(settings?.heroImageUrl) ||
    trim(settings?.aboutHeroImageUrl) ||
    DEFAULT_SHARE_IMAGE
  );
}

function isPublished(value: any) {
  return trim(value?.status).toLowerCase() === "published";
}

async function resolveShareMeta(requestUrl: URL, settings: any, siteName: string): Promise<ShareMeta> {
  const baseTitle = trim(settings?.sharePreviewTitle) || siteName;
  const baseDescription = pickBaseShareDescription(settings);
  const baseImage = pickBaseShareImage(settings);

  const pathname = normalizePathname(requestUrl.pathname);
  const segments = pathname.split("/").filter(Boolean);

  if (pathname === "/") {
    return {
      title: baseTitle,
      description: baseDescription,
      image: baseImage,
      ogType: "website",
    };
  }

  if (pathname === "/om-oss") {
    return {
      title: `Om oss | ${siteName}`,
      description: trim(settings?.aboutText1) || baseDescription,
      image: trim(settings?.aboutHeroImageUrl) || baseImage,
      ogType: "website",
    };
  }

  if (segments[0] === "nyheter") {
    if (segments.length === 1) {
      return {
        title: `Nyheter | ${siteName}`,
        description: "Hold deg oppdatert på hva som skjer i menigheten.",
        image: baseImage,
        ogType: "website",
      };
    }

    const articleId = segments[1];
    const article = await getArticleById(requestUrl, articleId);
    const articleTitle = trim(article?.title);
    const articleDescription = truncate(stripHtml(trim(article?.content)), 220);
    const isShareable = article && (isPublished(article) || !trim(article?.status));

    if (isShareable && articleTitle) {
      return {
        title: `${articleTitle} | ${siteName}`,
        description: articleDescription || baseDescription,
        image: trim(article?.image) || baseImage,
        ogType: "article",
      };
    }

    return {
      title: `Nyhet | ${siteName}`,
      description: baseDescription,
      image: baseImage,
      ogType: "website",
    };
  }

  if (segments[0] === "kalender") {
    if (segments.length === 1) {
      return {
        title: `Kalender | ${siteName}`,
        description: "Se kommende arrangementer og samlinger.",
        image: baseImage,
        ogType: "website",
      };
    }

    const eventId = segments[1];
    const events = await getEvents(requestUrl);
    const event = Array.isArray(events)
      ? events.find((item: any) => trim(item?.id) === eventId && isPublished(item))
      : null;

    if (event) {
      return {
        title: `${trim(event.title) || "Arrangement"} | ${siteName}`,
        description: truncate(trim(event.description), 220) || baseDescription,
        image: trim(event.image) || baseImage,
        ogType: "article",
      };
    }

    return {
      title: `Arrangement | ${siteName}`,
      description: baseDescription,
      image: baseImage,
      ogType: "website",
    };
  }

  if (segments[0] === "media") {
    if (segments.length === 1) {
      return {
        title: `Media | ${siteName}`,
        description: "Videoer, lyd og undervisning fra menigheten.",
        image: baseImage,
        ogType: "website",
      };
    }

    const mediaId = segments[1];
    const media = await getMedia(requestUrl);
    const item = Array.isArray(media)
      ? media.find((entry: any) => trim(entry?.id) === mediaId && isPublished(entry))
      : null;

    if (item) {
      const itemTitle = trim(item.title) || "Media";
      const itemDescription = truncate(trim(item.description), 220) || baseDescription;
      const itemImage = trim(item.thumbnail) || baseImage;
      return {
        title: `${itemTitle} | ${siteName}`,
        description: itemDescription,
        image: itemImage,
        ogType: "article",
      };
    }

    return {
      title: `Media | ${siteName}`,
      description: baseDescription,
      image: baseImage,
      ogType: "website",
    };
  }

  return {
    title: baseTitle,
    description: baseDescription,
    image: baseImage,
    ogType: "website",
  };
}

class TitleRewriter {
  constructor(private title: string) {}
  text(text: Text) {
    text.replace(this.title);
  }
}

class AttrRewriter {
  constructor(private name: string, private value: string) {}
  element(el: Element) {
    if (!this.value) return;
    el.setAttribute(this.name, this.value);
  }
}

export const onRequest: PagesFunction = async (context) => {
  const response = await context.next();
  const contentType = response.headers.get("content-type") || "";
  if (!contentType.includes("text/html")) {
    return response;
  }

  const requestUrl = new URL(context.request.url);

  const settings = await getSiteSettings(requestUrl);
  const siteName = trim(settings?.siteName) || DEFAULT_SITE_NAME;
  const meta = await resolveShareMeta(requestUrl, settings, siteName);

  const shareTitle = meta.title || siteName;
  const shareDescription = meta.description || DEFAULT_SHARE_DESCRIPTION;
  const ogUrl = `${requestUrl.origin}${requestUrl.pathname}${requestUrl.search}`;
  const ogImage = toAbsoluteUrl(meta.image, requestUrl.origin) || toAbsoluteUrl(DEFAULT_SHARE_IMAGE, requestUrl.origin);

  const rewriter = new HTMLRewriter()
    .on("title", new TitleRewriter(shareTitle))
    .on('#meta-og-type', new AttrRewriter("content", meta.ogType))
    .on('#meta-description', new AttrRewriter("content", shareDescription))
    .on('#meta-og-site-name', new AttrRewriter("content", siteName))
    .on('#meta-og-title', new AttrRewriter("content", shareTitle))
    .on('#meta-og-description', new AttrRewriter("content", shareDescription))
    .on('#meta-og-url', new AttrRewriter("content", ogUrl))
    .on('#meta-og-image', new AttrRewriter("content", ogImage))
    .on('#meta-twitter-title', new AttrRewriter("content", shareTitle))
    .on('#meta-twitter-description', new AttrRewriter("content", shareDescription))
    .on('#meta-twitter-image', new AttrRewriter("content", ogImage));

  return rewriter.transform(response);
};
